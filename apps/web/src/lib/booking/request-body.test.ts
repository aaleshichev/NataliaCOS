import assert from "node:assert/strict";
import test from "node:test";

import { BookingPayloadTooLargeError, readJsonBodyWithinLimit } from "./request-body.ts";

function streamingRequest(chunks: string[]): Request {
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });

  return new Request("https://example.test/api/booking", {
    body,
    duplex: "half",
    method: "POST",
  } as RequestInit & { duplex: "half" });
}

test("reads a chunked JSON body below the byte limit", async () => {
  const result = await readJsonBodyWithinLimit(streamingRequest(['{"name":"', 'Natalya"}']), 64);
  assert.deepEqual(result, { name: "Natalya" });
});

test("rejects chunked and declared bodies above the byte limit", async () => {
  await assert.rejects(
    readJsonBodyWithinLimit(streamingRequest(['{"value":"', "x".repeat(80), '"}']), 32),
    BookingPayloadTooLargeError,
  );

  const declared = new Request("https://example.test/api/booking", {
    body: "{}",
    headers: { "content-length": "12001" },
    method: "POST",
  });
  await assert.rejects(readJsonBodyWithinLimit(declared, 12_000), BookingPayloadTooLargeError);
});

test("counts UTF-8 bytes and rejects malformed JSON", async () => {
  await assert.rejects(
    readJsonBodyWithinLimit(streamingRequest(['{"value":"אב"}']), 14),
    BookingPayloadTooLargeError,
  );
  await assert.rejects(readJsonBodyWithinLimit(streamingRequest(["not-json"]), 64), SyntaxError);
});
