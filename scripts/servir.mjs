/*
 * Sirve el build (dist/) en local con las MISMAS cabeceras que Netlify:
 * lee los bloques [[headers]] de netlify.toml. Así la CSP se prueba antes de
 * publicar. `astro preview` no las pone y por eso no sirve para esto.
 *   npm run build && npm run servir            → http://127.0.0.1:4355
 *   node scripts/servir.mjs <carpeta> <puerto>
 */
import http from "node:http";
import { readFileSync, createReadStream, statSync } from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const root = path.resolve(process.argv[2] ?? "dist");
const port = Number(process.argv[3] ?? 4355);

// Lector mínimo de netlify.toml: solo for = "..." y Clave = "valor" en [[headers]].
export function readRules(toml) {
  return toml.split("[[headers]]").slice(1).map((block) => {
    const body = block.split(/^\[(?!headers\.values)/m)[0];
    const pairs = [...body.matchAll(/^\s*([\w-]+)\s*=\s*"(.*)"\s*$/gm)].map((m) => [m[1], m[2]]);
    const rule = pairs.find(([k]) => k === "for")?.[1] ?? "/*";
    const regex = new RegExp(`^${rule.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`);
    return { regex, headers: pairs.filter(([k]) => k !== "for") };
  });
}
const rules = readRules(readFileSync(new URL("../netlify.toml", import.meta.url), "utf8"));

const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".ico": "image/x-icon",
  ".mp4": "video/mp4", ".woff2": "font/woff2", ".woff": "font/woff", ".pdf": "application/pdf",
  ".json": "application/json", ".webmanifest": "application/manifest+json", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8",
};
const isFile = (f) => { try { return statSync(f).isFile(); } catch { return false; } };

http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  // Si dos reglas ponen la misma cabecera se mandan las dos: el navegador exige cumplir ambas (lo más estricto).
  for (const { regex, headers } of rules) if (regex.test(url)) for (const [k, v] of headers) res.appendHeader(k, v);

  let file = path.join(root, url);
  if (file !== root && !file.startsWith(root + path.sep)) return res.writeHead(403).end();
  if (url.endsWith("/")) file = path.join(file, "index.html");
  else if (!isFile(file) && isFile(path.join(file, "index.html"))) return res.writeHead(301, { Location: `${url}/` }).end();
  let status = 200;
  if (!isFile(file)) { status = 404; file = path.join(root, "404.html"); if (!isFile(file)) return res.writeHead(404).end("404"); }

  const type = types[path.extname(file)] ?? "application/octet-stream";
  const { size } = statSync(file);
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
  if (range && status === 200) {
    const start = Number(range[1]);
    const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start > end) return res.writeHead(416, { "Content-Range": `bytes */${size}` }).end();
    res.writeHead(206, { "Content-Type": type, "Content-Range": `bytes ${start}-${end}/${size}`, "Accept-Ranges": "bytes", "Content-Length": end - start + 1 });
    return createReadStream(file, { start, end }).pipe(res);
  }
  if (/text|javascript|json|svg|xml/.test(type) && /gzip/.test(req.headers["accept-encoding"] ?? "")) {
    res.writeHead(status, { "Content-Type": type, "Content-Encoding": "gzip", Vary: "Accept-Encoding" });
    return createReadStream(file).pipe(zlib.createGzip()).pipe(res);
  }
  res.writeHead(status, { "Content-Type": type, "Content-Length": size, "Accept-Ranges": "bytes" });
  createReadStream(file).pipe(res);
}).listen(port, "127.0.0.1", () => console.log(`Sirviendo ${root} en http://127.0.0.1:${port}`));
