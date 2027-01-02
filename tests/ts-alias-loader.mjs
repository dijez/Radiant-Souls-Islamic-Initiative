import { access } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const projectRoot = process.cwd();

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier === "next/server") {
    return nextResolve("next/server.js", context);
  }

  if (specifier.startsWith("@/")) {
    const rel = specifier.slice(2);
    const candidates = [
      path.join(projectRoot, "src", `${rel}.ts`),
      path.join(projectRoot, "src", `${rel}.tsx`),
      path.join(projectRoot, "src", rel, "index.ts"),
      path.join(projectRoot, "src", rel),
    ];
    for (const candidate of candidates) {
      if (await fileExists(candidate)) {
        return {
          shortCircuit: true,
          url: pathToFileURL(candidate).href,
        };
      }
    }
  }

  return nextResolve(specifier, context);
}
