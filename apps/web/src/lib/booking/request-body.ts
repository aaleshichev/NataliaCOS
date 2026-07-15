export class BookingPayloadTooLargeError extends Error {
  constructor(message = "The booking request body is too large.") {
    super(message);
    this.name = "BookingPayloadTooLargeError";
  }
}

export async function readJsonBodyWithinLimit(
  request: Request,
  maximumBytes: number,
): Promise<unknown> {
  const contentLengthHeader = request.headers.get("content-length");
  const contentLength = contentLengthHeader ? Number(contentLengthHeader) : null;

  if (contentLength !== null && Number.isFinite(contentLength) && contentLength > maximumBytes) {
    throw new BookingPayloadTooLargeError();
  }

  if (!request.body) {
    throw new SyntaxError("The booking request body is empty.");
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      totalBytes += value.byteLength;

      if (totalBytes > maximumBytes) {
        await reader.cancel().catch(() => undefined);
        throw new BookingPayloadTooLargeError();
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;

  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(body)) as unknown;
  } catch {
    throw new SyntaxError("The booking request body is not valid JSON.");
  }
}
