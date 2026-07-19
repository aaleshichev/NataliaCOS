import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const webRoot = fileURLToPath(new URL("../../../", import.meta.url));

function hasExtension(specifier) {
  return Boolean(path.extname(specifier));
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const target = path.resolve(webRoot, "src", specifier.slice(2));
    return nextResolve(pathToFileURL(hasExtension(target) ? target : `${target}.ts`).href, context);
  }

  if ((specifier.startsWith("./") || specifier.startsWith("../")) && !hasExtension(specifier)) {
    return nextResolve(`${specifier}.ts`, context);
  }

  return nextResolve(specifier, context);
}
