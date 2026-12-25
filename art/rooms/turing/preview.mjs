// Shows the exported library with everything moving, using the site's own lib/scene/rooms/turing.ts.
// Run `node art/rooms/turing/preview.mjs`, then open http://localhost:4111/art/rooms/turing/
// ?at=12 stops at 12 seconds, ?phone shows the square that phones see, ?shift slides the layers as the site does.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { extname, join, normalize } from "node:path";

const root = join(import.meta.dirname, "..", "..", "..");
const shown = ["/art/", "/public/art/", "/lib/scene/rooms/"];
const types = { ".html": "text/html", ".js": "text/javascript", ".ts": "text/javascript", ".webp": "image/webp" };
const port = Number(process.env.PORT ?? 4111);

createServer(async (request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, "http://x").pathname));
  try {
    if (!shown.some((folder) => path.startsWith(folder))) throw new Error("Not shown");
    const file = join(root, path.endsWith("/") ? `${path}index.html` : path);
    const body = await readFile(file);
    response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
    response.end(extname(file) === ".ts" ? stripTypeScriptTypes(body.toString()) : body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}/art/rooms/turing/`));
