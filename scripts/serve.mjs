import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const port = Number(process.env.PORT ?? 4173);

const mime = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
};

const server = createServer((request, response) => {
  const rawPath = decodeURIComponent(new URL(request.url, `http://${request.headers.host}`).pathname);
  const relativePath = rawPath === "/" ? "index.html" : rawPath.replace(/^\/+/, "");
  const safePath = normalize(relativePath);

  if (safePath.startsWith("..") || safePath.includes("\0")) {
    response.writeHead(400).end("Bad request");
    return;
  }

  let filePath = join(root, safePath);
  try {
    if (statSync(filePath).isDirectory()) {
      filePath = join(filePath, "index.html");
      statSync(filePath);
    }
    const headers = {
      "cache-control": "no-store",
      "content-type": mime[extname(filePath)] || "application/octet-stream",
    };
    const stream = createReadStream(filePath);
    stream.on("error", () => {
      if (!response.headersSent) response.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
      response.end("Unable to read file");
    });
    response.writeHead(200, headers);
    stream.pipe(response);
  } catch {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("Not found");
  }
});

server.listen(port, "127.0.0.1", () => {
  const address = server.address();
  process.stdout.write(`Feel Wheel test server: http://127.0.0.1:${address.port}\n`);
});

