// Serves this folder for painting, and saves what the export pages paint into public/art.
// Run `node art/serve.mjs`, then open http://localhost:4110/castle/export.html (or /letter/)

import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, extname, join, normalize } from "node:path";

const here = import.meta.dirname;
const out = join(here, "..", "public", "art");
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript" };

const port = Number(process.env.PORT ?? 4110);

createServer(async (request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, "http://x").pathname));
  try {
    if (request.method === "PUT") {
      const chunks = [];
      for await (const chunk of request) chunks.push(chunk);
      await mkdir(out, { recursive: true });
      await writeFile(join(out, basename(path)), Buffer.concat(chunks));
      return response.end();
    }
    // the club's logo is pressed into the seal
    const file = path === "/logo.png" ? join(out, "..", "woc-logo-gold.png") : join(here, path.endsWith("/") ? `${path}index.html` : path);
    const body = await readFile(file);
    response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}/castle/`));
