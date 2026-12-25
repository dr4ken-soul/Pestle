import { LABEL_PROMPT, LABEL_SCHEMA } from "@/lib/read/prompt";

const ENDPOINT = "https://api.prod.adaptionlabs.ai/api/v1/chat/completions";
/** Replies that mean "busy, try again shortly". Nothing has been read when they arrive. */
const BUSY = new Set([429, 500, 502, 503, 504]);
/** Seconds to wait before the second and third try when Adaption does not say. */
const WAITS = [1, 3];
const LONGEST_WAIT = 15;

/**
 * Works out how long to wait before asking again.
 * @param response A busy reply.
 * @param tries How many tries have been made.
 * @returns The seconds to wait, or null when there is no point in waiting.
 */
function waitBefore(response: Response, tries: number): number | null {
  if (!BUSY.has(response.status) || tries > WAITS.length) return null;
  const asked = Number(response.headers.get("retry-after") || Number.NaN);
  const seconds = Number.isFinite(asked) && asked >= 0 ? asked : WAITS[tries - 1];
  return seconds <= LONGEST_WAIT ? seconds : null;
}

/**
 * Waits, unless the reading is cancelled or times out first.
 * @param seconds How long to wait.
 * @param signal Ends the wait early with its reason.
 */
function pause(seconds: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    /** Ends the wait early. */
    const stop = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", stop);
      resolve();
    }, seconds * 1000);
    signal.addEventListener("abort", stop, { once: true });
  });
}

/**
 * Describes an error from Adaption for the log, using only its short codes.
 * @param error The error object in the reply.
 * @returns The codes. Never the message, which could repeat something from the request.
 */
function errorCodes(error: unknown): string {
  const { type, code } = (typeof error === "object" && error !== null ? error : {}) as { type?: unknown; code?: unknown };
  return [type, code].filter((part) => typeof part === "number" || (typeof part === "string" && /^[\w.-]{1,60}$/.test(part))).join(" ") || "no code";
}

/**
 * Asks the model on Adaption to read a label photo and streams its reply. The key never leaves the server
 * and Adaption is asked not to store the completion.
 * @param photo The resized photo.
 * @param signal Ends the call on timeout or when the user cancels.
 * @returns Pieces of the model's reply.
 */
export async function* readLabel(photo: Blob, signal: AbortSignal): AsyncGenerator<string> {
  const key = process.env.ADAPTION_API_KEY?.trim();
  const model = process.env.ADAPTION_MODEL?.trim();
  if (!key || !model) throw new Error("ADAPTION_API_KEY or ADAPTION_MODEL is not set");

  const base64 = Buffer.from(await photo.arrayBuffer()).toString("base64");
  /**
   * Sends the request with a chosen output format.
   * @param responseFormat The structured output setting.
   * @returns The response, before its body is read.
   */
  const ask = (responseFormat: object) => fetch(ENDPOINT, {
    method: "POST",
    signal,
    cache: "no-store",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", Accept: "text/event-stream" },
    body: JSON.stringify({
      model,
      stream: true,
      store: false,
      temperature: 0,
      max_tokens: 4000,
      response_format: responseFormat,
      messages: [
        { role: "system", content: LABEL_PROMPT },
        {
          role: "user",
          content: [
            { type: "text", text: "Read this label." },
            { type: "image_url", image_url: { url: `data:${photo.type};base64,${base64}`, detail: "high" } },
          ],
        },
      ],
    }),
  });
  /**
   * Asks, and asks again after a short wait when Adaption is busy.
   * @param responseFormat The structured output setting.
   * @returns The last response, before its body is read.
   */
  const send = async (responseFormat: object) => {
    for (let tries = 1; ; tries += 1) {
      const reply = await ask(responseFormat);
      const seconds = waitBefore(reply, tries);
      if (seconds === null) return reply;
      await reply.body?.cancel();
      await pause(seconds, signal);
    }
  };
  let response = await send({ type: "json_schema", json_schema: { name: "pesticide_label", strict: true, schema: LABEL_SCHEMA } });
  if (response.status === 400 || response.status === 422) {
    // Some models take a JSON object but not a schema. The parser validates every field either way.
    await response.body?.cancel();
    response = await send({ type: "json_object" });
  }
  if (!response.ok || !response.body) throw new Error(`Adaption replied with status ${response.status}`);
  yield* readChunks(response.body);
}

/**
 * Pulls the text out of a server-sent event stream.
 * @param body The response body.
 * @returns Pieces of the model's reply.
 */
export async function* readChunks(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.pipeThrough(new TextDecoderStream() as ReadableWritablePair<string, Uint8Array>).getReader();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      buffer += value ?? "";
      const lines = buffer.split("\n");
      buffer = done ? "" : (lines.pop() ?? "");
      for (const line of lines) {
        const data = line.startsWith("data:") ? line.slice(5).trim() : "";
        if (!data || data === "[DONE]") continue;
        const chunk = JSON.parse(data) as { error?: unknown; choices?: { delta?: { content?: string | null } }[] };
        if (chunk.error) throw new Error(`Adaption ended the stream with an error: ${errorCodes(chunk.error)}`);
        const text = chunk.choices?.[0]?.delta?.content;
        if (text) yield text;
      }
      if (done) return;
    }
  } finally {
    // Also ends the call when the caller has all it needs before the stream closes.
    await reader.cancel().catch(() => undefined);
  }
}
