import "server-only";

const MAX_API_BODY_BYTES = 12 * 1024 * 1024;

export const WEBHOOK_BODY_BYTES = 256 * 1024;
export const STRIPE_WEBHOOK_BODY_BYTES = 1024 * 1024;

async function readChunks(req: Request, max: number): Promise<{ chunks: Uint8Array[]; length: number } | null> {
  if (Number(req.headers.get("content-length")) > max) {
    await req.body?.cancel();
    return null;
  }
  const chunks: Uint8Array[] = [];
  if (!req.body) return { chunks, length: 0 };

  const reader = req.body.getReader();
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > max) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return { chunks, length };
}

export async function boundedRequest(req: Request): Promise<Request | null> {
  if (!req.body || req.method === "GET" || req.method === "HEAD") {
    return Number(req.headers.get("content-length")) > MAX_API_BODY_BYTES ? null : req;
  }
  const read = await readChunks(req, MAX_API_BODY_BYTES);
  if (!read) return null;
  return new Request(req, { body: Buffer.concat(read.chunks, read.length) }); // NOSONAR
}

export async function readCappedText(req: Request, max: number): Promise<string | null> {
  const read = await readChunks(req, max);
  return read ? Buffer.concat(read.chunks, read.length).toString("utf8") : null;
}

export async function readCappedJson(req: Request, max: number): Promise<{ tooLarge: boolean; json: unknown }> {
  const text = await readCappedText(req, max);
  if (text === null) return { tooLarge: true, json: null };
  try {
    return { tooLarge: false, json: JSON.parse(text) as unknown };
  } catch {
    return { tooLarge: false, json: null };
  }
}

export const tooLarge = () => new Response("Payload too large", { status: 413 });
