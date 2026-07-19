import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import * as plugin from "./index.mjs";
import { createPortableCacheBundle } from "./portable-cache.mjs";

assert.deepEqual(Object.keys(plugin), ["onBuild"]);

const pluginDirectory = path.dirname(fileURLToPath(import.meta.url));
const webDirectory = path.resolve(pluginDirectory, "..", "..");
const runtimeDist = path.join(webDirectory, "node_modules", "@netlify", "plugin-nextjs", "dist");
const testDirectory = await mkdtemp(path.join(tmpdir(), "natalya-netlify-runtime-test-"));

try {
  const bundle = await createPortableCacheBundle(runtimeDist, webDirectory);
  const cacheHandlerPath = path.join(testDirectory, "cache.cjs");
  await writeFile(cacheHandlerPath, bundle, {
    encoding: "utf8",
    mode: 0o600,
  });

  const require = createRequire(import.meta.url);
  const originalBlobsContext = globalThis.netlifyBlobsContext;
  const originalFetch = globalThis.fetch;
  const signedUrl = "https://portable-cache.test/blob";
  const fetchCalls = [];
  let storedBlob = null;

  try {
    globalThis.netlifyBlobsContext = Buffer.from(
      JSON.stringify({
        deployID: "portablecachetest",
        siteID: "portablecachetest",
        token: "portablecachetest",
      }),
    ).toString("base64");
    globalThis.fetch = async (input, init = {}) => {
      const url = String(input);
      const method = String(
        init.method ?? (input instanceof Request ? input.method : "GET"),
      ).toUpperCase();
      const scope = url.startsWith("https://api.netlify.com/") ? "api" : "signed";
      fetchCalls.push(`${scope}:${method}`);

      if (scope === "api") {
        return new Response(JSON.stringify({ url: signedUrl }), {
          headers: { "content-type": "application/json" },
          status: 200,
        });
      }

      assert.equal(url, signedUrl);
      if (method === "PUT") {
        storedBlob = Buffer.from(await new Response(init.body).arrayBuffer());
        return new Response(null, {
          headers: { etag: '"portable-cache-etag"' },
          status: 200,
        });
      }
      if (method === "GET" && storedBlob) {
        return new Response(storedBlob, {
          headers: {
            "content-type": "application/json",
            etag: '"portable-cache-etag"',
          },
          status: 200,
        });
      }
      if (method === "GET") {
        return new Response(null, { status: 404 });
      }

      assert.fail(`Unexpected signed URL method: ${method}`);
    };
    const cacheModule = require(cacheHandlerPath);

    assert.equal(typeof cacheModule.default, "function");
    assert.equal(typeof cacheModule.NetlifyCacheHandler, "function");
    assert.ok(bundle.includes('"run/handlers/cache.cjs"'));
    assert.ok(bundle.includes('"shared/blobkey.cjs"'));
    assert.ok(bundle.includes('"next/dist/lib/constants.js"'));

    const cacheHandler = new cacheModule.NetlifyCacheHandler({});
    assert.equal(await cacheHandler.get("portable-cache-miss"), null);
    fetchCalls.length = 0;

    const key = "portable-cache-probe";
    const value = {
      kind: "REDIRECT",
      props: { destination: "/he" },
    };
    await cacheHandler.set(key, value, {});
    assert.ok(storedBlob?.byteLength > 0);

    const hit = await cacheHandler.get(key, {});
    assert.equal(typeof hit.lastModified, "number");
    assert.deepEqual(hit.value, value);
    assert.deepEqual(fetchCalls, ["api:PUT", "signed:PUT", "api:GET", "signed:GET"]);
    console.log("Portable Netlify cache runtime loaded and completed cache miss/set/get.");
  } finally {
    globalThis.netlifyBlobsContext = originalBlobsContext;
    globalThis.fetch = originalFetch;
  }
} finally {
  await rm(testDirectory, { force: true, recursive: true });
}
