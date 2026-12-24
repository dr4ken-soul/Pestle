import type { ReadEvent } from "@/lib/types";

/**
 * Sends the photo for reading and passes on each event as its line arrives.
 * @param photo The resized photo.
 * @param signal Ends the request.
 * @param onOpen Called once the server has the photo.
 * @param onEvent Called for each event.
 */
export async function streamReading(photo: Blob, signal: AbortSignal, onOpen: () => void, onEvent: (event: ReadEvent) => void): Promise<void> {
  const form = new FormData();
  form.set("photo", photo, "label.jpg");
  const response = await fetch("/api/read", { method: "POST", body: form, signal });
  if (!response.body || (!response.ok && response.status !== 400)) throw new Error(`Reading failed with status ${response.status}`);
  onOpen();
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { value, done } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const lines = buffer.split("\n");
    buffer = done ? "" : (lines.pop() ?? "");
    for (const line of lines) if (line.trim()) onEvent(JSON.parse(line) as ReadEvent);
    if (done) return;
  }
}
