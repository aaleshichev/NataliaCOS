import { access, cp, readFile, writeFile } from "node:fs/promises";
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
const patchedCacheHandlerLine =
  'const cacheHandler = join(PLUGIN_DIR, "netlify-runtime/run/handlers/cache.cjs");';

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
  const runConfigTarget = path.join(functionRoot, "run-config.json");
  const cacheHandlerSource = path.join(
    runtimeDist,
    "run",
    "handlers",
    "cache.cjs",
  );
  const portableRuntimeTarget = path.join(functionRoot, "netlify-runtime");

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
  const patchedConstants = replaceExactlyOnce(
    constantsSource,
    originalPluginRootLine,
    patchedPluginRootLine,
    "plugin-root",
    utils,
  );
  const patchedConfig = replaceExactlyOnce(
    configSource,
    originalCacheHandlerLine,
    patchedCacheHandlerLine,
    "cache-handler",
    utils,
  );

  await Promise.all([
    writeFile(constantsTarget, patchedConstants, "utf8"),
    writeFile(configTarget, patchedConfig, "utf8"),
    cp(runtimeDist, portableRuntimeTarget, {
      force: true,
      recursive: true,
    }),
  ]);
  console.log(
    "Applied the Windows manual-deploy path fix and portable cache runtime.",
  );
};
