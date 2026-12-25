import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/read/route";
import type { ReadEvent } from "@/lib/types";

const PHOTO = new File([new Uint8Array([255, 216, 255, 224, 1, 2, 3])], "label.jpg", { type: "image/jpeg" });
const GOOD = '{"status":"ok","product":null,"ingredients":[{"name":"Atrazine","amount":"500 g/L","confidence":"high","source_text":"Atrazine 500 g/L","region":null}],"nafdac_no":null,"made_on":null,"expires_on":null}';

/**
 * Builds the request the browser sends.
 * @param photo The file to attach.
 * @param signal The caller's signal.
 * @returns The request.
 */
function requestWith(photo: File | string, signal?: AbortSignal): Request {
  const body = new FormData();
  body.set("photo", photo);
  return new Request("http://localhost/api/read", { method: "POST", body, signal });
}

/**
 * Builds a streamed reply in the provider's format.
 * @param text The model's text.
 * @returns The response.
 */
function streamed(text: string): Response {
  const pieces = text.match(/[\s\S]{1,9}/g) ?? [];
  const lines = pieces.map((content) => `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`);
  return new Response([...lines, "data: [DONE]\n\n"].join(""), { status: 200 });
}

/**
 * Reads the route's NDJSON.
 * @param response The route's response.
 * @returns Its events.
 */
async function eventsOf(response: Response): Promise<ReadEvent[]> {
  return (await response.text()).trim().split("\n").map((line) => JSON.parse(line) as ReadEvent);
}

describe("POST /api/read", () => {
  const logged: string[] = [];

  beforeEach(() => {
    vi.stubEnv("ADAPTION_API_KEY", "test-key");
    vi.stubEnv("ADAPTION_MODEL", "test-model");
    logged.length = 0;
    vi.spyOn(console, "error").mockImplementation((...parts) => void logged.push(parts.join(" ")));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("sends the photo once, asks for no storage and streams the fields", async () => {
    const call = vi.fn(async (_url: string, _init: RequestInit) => streamed(GOOD));
    vi.stubGlobal("fetch", call);
    const events = await eventsOf(await POST(requestWith(PHOTO)));
    expect(events.map((event) => event.type)).toEqual(["ingredient", "done"]);
    expect(call).toHaveBeenCalledOnce();
    const [url, init] = call.mock.calls[0];
    expect(url).toBe("https://api.prod.adaptionlabs.ai/api/v1/chat/completions");
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer test-key");
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({ model: "test-model", store: false, stream: true });
    expect(body.messages[1].content[1].image_url.url).toMatch(/^data:image\/jpeg;base64,/);
  });

  it("turns a malformed reply into unreadable", async () => {
    vi.stubGlobal("fetch", async () => streamed("Sorry, I cannot help."));
    expect(await eventsOf(await POST(requestWith(PHOTO)))).toEqual([{ type: "error", code: "unreadable" }]);
  });

  it("reports a photo that is not a label", async () => {
    vi.stubGlobal("fetch", async () => streamed('{"status":"not_label","product":null,"ingredients":[]}'));
    expect(await eventsOf(await POST(requestWith(PHOTO)))).toEqual([{ type: "error", code: "not_label" }]);
  });

  it("waits as asked when Adaption is busy, then reads the label", async () => {
    const replies = [new Response("busy", { status: 429, headers: { "Retry-After": "0" } }), streamed(GOOD)];
    const call = vi.fn(async () => replies.shift() as Response);
    vi.stubGlobal("fetch", call);
    expect((await eventsOf(await POST(requestWith(PHOTO)))).map((event) => event.type)).toEqual(["ingredient", "done"]);
    expect(call).toHaveBeenCalledTimes(2);
  });

  it("does not wait longer than the user would, and stops after three tries", async () => {
    const long = vi.fn(async () => new Response("busy", { status: 429, headers: { "Retry-After": "60" } }));
    vi.stubGlobal("fetch", long);
    expect(await eventsOf(await POST(requestWith(PHOTO)))).toEqual([{ type: "error", code: "service_error" }]);
    expect(long).toHaveBeenCalledOnce();
    const busy = vi.fn(async () => new Response("busy", { status: 503, headers: { "Retry-After": "0" } }));
    vi.stubGlobal("fetch", busy);
    expect(await eventsOf(await POST(requestWith(PHOTO)))).toEqual([{ type: "error", code: "service_error" }]);
    expect(busy).toHaveBeenCalledTimes(3);
  });

  it("keeps a complete reading when the stream breaks after it, and only then", async () => {
    const broken = `data: ${JSON.stringify({ error: { code: "server_error", message: "secret detail" } })}\n\n`;
    const good = await streamed(GOOD).text();
    vi.stubGlobal("fetch", async () => new Response(good.replace("data: [DONE]\n\n", broken)));
    expect((await eventsOf(await POST(requestWith(PHOTO)))).at(-1)).toEqual({ type: "done" });
    vi.stubGlobal("fetch", async () => new Response(good.slice(0, good.length / 2 - (good.length / 2) % 1).replace(/data:[^\n]*$/, "") + broken));
    expect((await eventsOf(await POST(requestWith(PHOTO)))).at(-1)).toEqual({ type: "error", code: "service_error" });
    expect(logged.join(" ")).toContain("server_error");
    expect(logged.join(" ")).not.toContain("secret detail");
  });

  it("reports a refused call or a missing key as a service error, without logging the photo or the key", async () => {
    vi.stubGlobal("fetch", async () => new Response("no", { status: 401 }));
    expect(await eventsOf(await POST(requestWith(PHOTO)))).toEqual([{ type: "error", code: "service_error" }]);
    vi.stubEnv("ADAPTION_API_KEY", "");
    expect(await eventsOf(await POST(requestWith(PHOTO)))).toEqual([{ type: "error", code: "service_error" }]);
    expect(logged.join(" ")).not.toMatch(/base64|test-key/);
  });

  it("gives up on a stalled read after 30 seconds", async () => {
    const limits: number[] = [];
    const timeout = AbortSignal.timeout.bind(AbortSignal);
    vi.spyOn(AbortSignal, "timeout").mockImplementation((delay) => { limits.push(delay); return timeout(20); });
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) => new Promise((_, reject) => {
      init.signal?.addEventListener("abort", () => reject(init.signal?.reason));
    }));
    expect(await eventsOf(await POST(requestWith(PHOTO)))).toEqual([{ type: "error", code: "service_error" }]);
    expect(limits).toEqual([30_000]);
  });

  it("ends the call to the model when the user cancels", async () => {
    const seen: AbortSignal[] = [];
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) => new Promise((_, reject) => {
      if (init.signal) seen.push(init.signal);
      init.signal?.addEventListener("abort", () => reject(init.signal?.reason));
    }));
    const response = await POST(requestWith(PHOTO));
    await vi.waitFor(() => expect(seen).toHaveLength(1));
    await response.body?.cancel();
    expect(seen[0].aborted).toBe(true);
  });

  it("refuses anything that is not a photo", async () => {
    expect((await POST(requestWith("text"))).status).toBe(400);
    expect((await POST(requestWith(new File(["%PDF"], "label.pdf", { type: "application/pdf" })))).status).toBe(400);
  });
});
