import { access, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { createPortableCacheBundle } from "./portable-cache.mjs";

const functionRootPath = path.join(".netlify", "functions-internal", "___netlify-server-handler");
const runtimeDistPath = path.join(functionRootPath, ".netlify", "dist");
const runtimeConstantsPath = path.join(runtimeDistPath, "run", "constants.js");
const runtimeConfigPath = path.join(runtimeDistPath, "run", "config.js");
const functionEntryPath = path.join(functionRootPath, "___netlify-server-handler.mjs");
const functionBundleMarker = "// natalya-netlify-manual-runtime-package-v2";

const originalPluginRootLine = "var PLUGIN_DIR = resolve(`${MODULE_DIR}../../..`);";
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
const patchedFsImport = 'import { existsSync, mkdirSync, writeFileSync } from "node:fs";';
const originalPathImport = 'import { join, resolve } from "node:path";';
const patchedPathImport = ['import { tmpdir } from "node:os";', originalPathImport].join("\n");
const originalRunConfigMarker = "var getRunConfig = async () => {";
function replaceExactlyOnce(source, original, replacement, label, utils) {
  const occurrences = source.split(original).length - 1;

  if (occurrences !== 1) {
    utils.build.failPlugin(
      `Expected one ${label} marker in the generated Netlify runtime, found ${occurrences}.`,
    );
  }

  return source.replace(original, replacement);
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
  const functionEntryTarget = path.join(appDirectory, functionEntryPath);
  const runConfigTarget = path.join(functionRoot, "run-config.json");
  const cacheHandlerSource = path.join(runtimeDist, "run", "handlers", "cache.cjs");

  await Promise.all([
    access(runConfigTarget),
    access(cacheHandlerSource),
    access(constantsTarget),
    access(configTarget),
    access(functionEntryTarget),
  ]).catch((error) => {
    utils.build.failPlugin(`Generated Netlify Next runtime is incomplete: ${error.message}`);
  });

  const [constantsSource, configSource, functionEntrySource] = await Promise.all([
    readFile(constantsTarget, "utf8"),
    readFile(configTarget, "utf8"),
    readFile(functionEntryTarget, "utf8"),
  ]);
  const portableCacheBundle = await createPortableCacheBundle(runtimeDist, appDirectory);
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
    [originalRunConfigMarker, portableRuntimeBootstrap, "portable-runtime-bootstrap"],
    [originalCacheHandlerLine, patchedCacheHandlerBlock, "cache-handler"],
  ].reduce(
    (source, [original, replacement, label]) =>
      replaceExactlyOnce(source, original, replacement, label, utils),
    configSource,
  );
  const patchedFunctionEntry = functionEntrySource.includes(functionBundleMarker)
    ? functionEntrySource
    : `${functionEntrySource.trimEnd()}\n${functionBundleMarker}\n`;

  await Promise.all([
    writeFile(constantsTarget, patchedConstants, "utf8"),
    writeFile(configTarget, patchedConfig, "utf8"),
    writeFile(functionEntryTarget, patchedFunctionEntry, "utf8"),
  ]);
  console.log("Applied the Windows manual-deploy path fix and embedded cache runtime.");
};
