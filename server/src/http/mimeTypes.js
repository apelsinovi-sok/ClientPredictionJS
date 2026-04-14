import path from "node:path";

const mimeTypesByExtension = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8"
};

export function getContentType(filePath) {
  return mimeTypesByExtension[path.extname(filePath).toLowerCase()] || "application/octet-stream";
}
