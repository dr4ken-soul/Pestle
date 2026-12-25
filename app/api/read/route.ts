import { readLabel } from "@/lib/read/adaption";
import { LabelReader } from "@/lib/read/parse";
import type { ReadEvent } from "@/lib/types";

export const maxDuration = 60;

const MAX_BYTES = 4 * 1024 * 1024;
const TIMEOUT_MS = 30_000;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

/**
 * Reads one label photo and streams each validated field as a line of JSON.
 * The photo is held in memory for this request only. It is never stored or logged.
 * @param request A multipart request with one `photo`.
 * @returns An NDJSON stream of read events.
 */
export async function POST(request: Request): Promise<Response> {
  let photo: FormDataEntryValue | null = null;
  try {
    photo = (await request.formData()).get("photo");
  } catch {
    // A body that is not multipart is answered below.
  }
  if (!(photo instanceof File) || !IMAGE_TYPES.has(photo.type) || photo.size === 0 || photo.size > MAX_BYTES) {
    return Response.json({ type: "error", code: "unreadable" } satisfies ReadEvent, { status: 400 });
  }
  const file = photo;
  const cancel = new AbortController();
  const signal = AbortSignal.any([request.signal, cancel.signal, AbortSignal.timeout(TIMEOUT_MS)]);
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      /** Writes one event as a line of JSON. @param event The event. */
      const send = (event: ReadEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      try {
        const label = new LabelReader();
        for await (const chunk of readLabel(file, signal)) {
          label.push(chunk).forEach(send);
          if (label.isFinished) break;
        }
        send(label.finish());
      } catch (error) {
        if (cancel.signal.aborted || request.signal.aborted) return;
        console.error("Label reading failed:", error instanceof Error ? error.message : "unknown error");
        send({ type: "error", code: "service_error" });
      }
      controller.close();
    },
    cancel() {
      cancel.abort();
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
