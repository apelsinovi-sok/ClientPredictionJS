import fs from "node:fs/promises";
import path from "node:path";
import { getContentType } from "./mimeTypes.js";

export function createStaticRequestHandler({ publicRoot, clientRoot, sharedRoot }) {
  return async function handleStaticRequest(request, response) {
    const resolvedAsset = resolveStaticAssetPath(request.url, {
      publicRoot,
      clientRoot,
      sharedRoot
    });

    if (!resolvedAsset) {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }

    try {
      const content = await fs.readFile(resolvedAsset);
      response.writeHead(200, {
        "cache-control": "no-store",
        "content-type": getContentType(resolvedAsset)
      });
      response.end(content);
    } catch (error) {
      if (error?.code === "ENOENT") {
        response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
        response.end("Not found");
        return;
      }

      response.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
      response.end("Failed to load file");
    }
  };
}

function resolveStaticAssetPath(requestUrl, { publicRoot, clientRoot, sharedRoot }) {
  const pathname = decodePathname(requestUrl);

  if (!pathname) {
    return null;
  }

  if (pathname === "/") {
    return path.join(publicRoot, "index.html");
  }

  if (pathname.startsWith("/client/")) {
    return resolveWithinRoot(clientRoot, pathname.slice("/client/".length));
  }

  if (pathname.startsWith("/shared/")) {
    return resolveWithinRoot(sharedRoot, pathname.slice("/shared/".length));
  }

  return resolveWithinRoot(publicRoot, pathname.slice(1));
}

function decodePathname(requestUrl) {
  try {
    return decodeURIComponent(new URL(requestUrl || "/", "http://localhost").pathname);
  } catch (error) {
    return null;
  }
}

function resolveWithinRoot(rootPath, relativePath) {
  const sanitizedRelativePath = relativePath.replace(/^[/\\]+/, "");
  const resolvedPath = path.resolve(rootPath, sanitizedRelativePath);
  const relativeToRoot = path.relative(rootPath, resolvedPath);

  if (relativeToRoot.startsWith("..") || path.isAbsolute(relativeToRoot)) {
    return null;
  }

  return resolvedPath;
}
