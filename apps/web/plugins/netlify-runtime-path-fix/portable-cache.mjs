import { readFile } from "node:fs/promises";
import path from "node:path";

const portableModuleIds = [
  "run/handlers/cache.cjs",
  "run/handlers/request-context.cjs",
  "run/handlers/tags-handler.cjs",
  "run/handlers/tracer.cjs",
  "run/storage/regional-blob-store.cjs",
  "run/storage/request-scoped-in-memory-cache.cjs",
  "run/storage/storage.cjs",
  "shared/blob-types.cjs",
  "shared/cache-types.cjs",
];
const storageBlobKeyImport = 'await import("../../shared/blobkey.js")';
const portableStorageBlobKeyImport = 'await Promise.resolve(require("../../shared/blobkey.cjs"))';
const portableBlobKeySource = [
  '"use strict";',
  'const { Buffer } = require("node:buffer");',
  'const { webcrypto: crypto } = require("node:crypto");',
  "const maxLength = 180;",
  "async function encodeBlobKey(key) {",
  "  const buffer = Buffer.from(key);",
  '  const base64 = buffer.toString("base64url");',
  "  if (base64.length <= maxLength) return base64;",
  '  const digest = await crypto.subtle.digest("SHA-256", buffer);',
  '  const hash = Buffer.from(digest).toString("base64url");',
  "  return `${base64.slice(0, maxLength - hash.length - 1)}-${hash}`;",
  "}",
  "module.exports = { encodeBlobKey };",
].join("\n");

export async function createPortableCacheBundle(runtimeDist, appDirectory) {
  const moduleFiles = [
    ...portableModuleIds.map((id) => ({
      id,
      sourcePath: path.join(runtimeDist, ...id.split("/")),
    })),
    {
      id: "next/dist/lib/constants.js",
      sourcePath: path.join(appDirectory, "node_modules", "next", "dist", "lib", "constants.js"),
    },
  ];
  const modules = await Promise.all(
    moduleFiles.map(async ({ id, sourcePath }) => ({
      id,
      source: await readFile(sourcePath, "utf8"),
    })),
  );
  const storageModule = modules.find(({ id }) => id === "run/storage/storage.cjs");

  if (!storageModule) {
    throw new Error("Portable cache bundle is missing storage.cjs.");
  }

  const blobKeyImportOccurrences = storageModule.source.split(storageBlobKeyImport).length - 1;
  if (blobKeyImportOccurrences !== 1) {
    throw new Error(
      `Expected one blobkey import in storage.cjs, found ${blobKeyImportOccurrences}.`,
    );
  }

  storageModule.source = storageModule.source.replace(
    storageBlobKeyImport,
    portableStorageBlobKeyImport,
  );
  modules.push({
    id: "shared/blobkey.cjs",
    source: portableBlobKeySource,
  });
  const moduleFactories = modules
    .map(
      ({ id, source }) =>
        `${JSON.stringify(id)}: function (require, module, exports) {\n${source}\n}`,
    )
    .join(",\n");

  return [
    '"use strict";',
    "const __nativeRequire = require;",
    `const __modules = {\n${moduleFactories}\n};`,
    "const __cache = Object.create(null);",
    "function __resolve(specifier, parentId) {",
    '  if (specifier === "next/dist/lib/constants.js") return specifier;',
    '  if (!specifier.startsWith(".")) return null;',
    '  const parts = parentId.split("/");',
    "  parts.pop();",
    '  for (const segment of specifier.split("/")) {',
    '    if (!segment || segment === ".") continue;',
    '    if (segment === "..") parts.pop();',
    "    else parts.push(segment);",
    "  }",
    '  return parts.join("/");',
    "}",
    "function __load(id) {",
    "  if (__cache[id]) return __cache[id].exports;",
    "  const factory = __modules[id];",
    "  if (!factory) throw new Error(`Portable cache module not found: ${id}`);",
    "  const module = { exports: {} };",
    "  __cache[id] = module;",
    "  const localRequire = (specifier) => {",
    "    const internalId = __resolve(specifier, id);",
    "    return internalId ? __load(internalId) : __nativeRequire(specifier);",
    "  };",
    "  factory(localRequire, module, module.exports);",
    "  return module.exports;",
    "}",
    'module.exports = __load("run/handlers/cache.cjs");',
    "",
  ].join("\n");
}
