import { access, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const functionRootPath = path.join(
  ".netlify",
  "functions-internal",
  "___netlify-server-handler",
);
const runtimeDistPath = path.join(functionRootPath, ".netlify", "dist");
const runtimeConstantsPath = path.join(
  runtimeDistPath,
  "run",
  "constants.js",
);
const runtimeConfigPath = path.join(runtimeDistPath, "run", "config.js");

const originalPluginRootLine =
  "var PLUGIN_DIR = resolve(`${MODULE_DIR}../../..`);";
const patchedPluginRootLine =
  "var PLUGIN_DIR = process.env.LAMBDA_TASK_ROOT || resolve(`${MODULE_DIR}../../..`);";
const originalCacheHandlerLine =
  'const cacheHandler = join(PLUGIN_DIR, ".netlify/dist/run/handlers/cache.cjs");';
const patchedCacheHandlerBlock = [
  'let cacheHandler = join(PLUGIN_DIR, ".netlify/dist/run/handlers/cache.cjs");',
  "  if (!existsSync(cacheHandler)) {",
  "    cacheHandler = materializePortableCacheHandler();",
  "  }",
].join("\n");
const originalFsImport = 'import { existsSync } from "node:fs";';
const patchedFsImport =
  'import { existsSync, mkdirSync, writeFileSync } from "node:fs";';
const originalPathImport = 'import { join, resolve } from "node:path";';
const patchedPathImport = [
  'import { tmpdir } from "node:os";',
  originalPathImport,
].join("\n");
const originalRunConfigMarker = "var getRunConfig = async () => {";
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
const storageBlobKeyImport =
  'await import("../../shared/blobkey.js")';
const portableStorageBlobKeyImport =
  'await Promise.resolve(require("../../shared/blobkey.cjs"))';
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

function replaceExactlyOnce(source, original, replacement, label, utils) {
  const occurrences = source.split(original).length - 1;

  if (occurrences !== 1) {
    utils.build.failPlugin(
      `Expected one ${label} marker in the generated Netlify runtime, found ${occurrences}.`,
    );
  }

  return source.replace(original, replacement);
}

export async function createPortableCacheBundle(runtimeDist, appDirectory) {
  const moduleFiles = [
    ...portableModuleIds.map((id) => ({
      id,
      sourcePath: path.join(runtimeDist, ...id.split("/")),
    })),
    {
      id: "next/dist/lib/constants.js",
      sourcePath: path.join(
        appDirectory,
        "node_modules",
        "next",
        "dist",
        "lib",
        "constants.js",
      ),
    },
  ];
  const modules = await Promise.all(
    moduleFiles.map(async ({ id, sourcePath }) => ({
      id,
      source: await readFile(sourcePath, "utf8"),
    })),
  );
  const storageModule = modules.find(
    ({ id }) => id === "run/storage/storage.cjs",
  );

  if (!storageModule) {
    throw new Error("Portable cache bundle is missing storage.cjs.");
  }

  const blobKeyImportOccurrences =
    storageModule.source.split(storageBlobKeyImport).length - 1;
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
    '  if (!factory) throw new Error(`Portable cache module not found: ${id}`);',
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

export const onBuild = async ({ constants, utils }) => {
  if (process.platform !== "win32") {
    return;
  }

  const appDirectory = path.dirname(constants.PUBLISH_DIR);
  const functionRoot = path.join(appDirectory, functionRootPath);
  const runtimeDist = path.join(appDirectory, runtimeDistPath);
  const constantsTarget = path.join(appDirectory, runtimeConstantsPath);
  const configTarget = path.join(appDirectory, runtimeConfigPath);
  const runConfigTarget = path.join(functionRoot, "run-config.json");
  const cacheHandlerSource = path.join(
    runtimeDist,
    "run",
    "handlers",
    "cache.cjs",
  );

  await Promise.all([
    access(runConfigTarget),
    access(cacheHandlerSource),
    access(constantsTarget),
    access(configTarget),
  ]).catch((error) => {
    utils.build.failPlugin(
      `Generated Netlify Next runtime is incomplete: ${error.message}`,
    );
  });

  const [constantsSource, configSource] = await Promise.all([
    readFile(constantsTarget, "utf8"),
    readFile(configTarget, "utf8"),
  ]);
  const portableCacheBundle = await createPortableCacheBundle(
    runtimeDist,
    appDirectory,
  );
  const patchedConstants = replaceExactlyOnce(
    constantsSource,
    originalPluginRootLine,
    patchedPluginRootLine,
    "plugin-root",
    utils,
  );
  const portableRuntimeBootstrap = [
    `const portableCacheBundle = ${JSON.stringify(portableCacheBundle)};`,
    "const materializePortableCacheHandler = () => {",
    '  const portableRoot = join(tmpdir(), "natalya-netlify-runtime");',
    '  const portableCacheHandler = join(portableRoot, "cache.cjs");',
    "  mkdirSync(portableRoot, { recursive: true });",
    "  writeFileSync(portableCacheHandler, portableCacheBundle, {",
    '    encoding: "utf8",',
    "    mode: 0o600,",
    "  });",
    "  return portableCacheHandler;",
    "};",
    originalRunConfigMarker,
  ].join("\n");
  const patchedConfig = [
    [originalFsImport, patchedFsImport, "filesystem-import"],
    [originalPathImport, patchedPathImport, "path-import"],
    [
      originalRunConfigMarker,
      portableRuntimeBootstrap,
      "portable-runtime-bootstrap",
    ],
    [
      originalCacheHandlerLine,
      patchedCacheHandlerBlock,
      "cache-handler",
    ],
  ].reduce(
    (source, [original, replacement, label]) =>
      replaceExactlyOnce(source, original, replacement, label, utils),
    configSource,
  );

  await Promise.all([
    writeFile(constantsTarget, patchedConstants, "utf8"),
    writeFile(configTarget, patchedConfig, "utf8"),
  ]);
  console.log(
    "Applied the Windows manual-deploy path fix and embedded cache runtime.",
  );
};
