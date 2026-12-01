// Serves the built viewer with the fixture output of the Go build mounted at /content.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const port = Number(process.env.PLAYWRIGHT_PORT ?? 4173);

async function find(pathname) {
  const base = pathname.startsWith("/content/") ? join(root, "tests/fixtures", pathname) : join(root, "dist", pathname);
  const file = normalize(base);
  if (!file.startsWith(root)) return undefined;
  try { return (await stat(file)).isFile() ? file : undefined; } catch { return undefined; }
}
createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  const file = await find(decodeURIComponent(pathname)) ?? (pathname.startsWith("/content/") ? undefined : join(root, "dist/index.html"));
  if (!file) { response.writeHead(404).end(); return; }
  response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(await readFile(file));
}).listen(port, "127.0.0.1");
