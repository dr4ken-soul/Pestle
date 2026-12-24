import { LABEL_PROMPT, LABEL_SCHEMA } from "@/lib/read/prompt";

const ENDPOINT = "https://api.prod.adaptionlabs.ai/api/v1/chat/completions";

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
  const send = (responseFormat: object) => fetch(ENDPOINT, {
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
        if (chunk.error) throw new Error("Adaption ended the stream with an error");
        const text = chunk.choices?.[0]?.delta?.content;
        if (text) yield text;
      }
      if (done) return;
    }
  } finally {
    reader.releaseLock();
  }
}
