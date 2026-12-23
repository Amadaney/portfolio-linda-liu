/*
 * Revisión antes de publicar: npm run build && npm run check
 *  1. Los scripts incrustados de las demos coinciden con su hash en netlify.toml.
 *  2. No hay enlaces, imágenes ni scripts internos rotos en las páginas de Astro.
 *  3. No se cuelan borradores, páginas de trabajo ni archivos con claves.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const dist = path.resolve("dist");
const fallos = [];
const archivos = readdirSync(dist, { recursive: true }).filter((f) => statSync(path.join(dist, f)).isFile());
const leer = (f) => readFileSync(path.join(dist, f), "utf8");
const toml = readFileSync("netlify.toml", "utf8");

for (const f of archivos.filter((f) => /^(demos|app)\//.test(f) && f.endsWith(".html"))) {
  const carpeta = f.split("/").slice(0, 2).join("/");
  const regla = toml.split("[[headers]]").find((b) => b.includes(`for = "/${carpeta}/*"`));
  if (!regla) { fallos.push(`${f}: su carpeta no tiene CSP en netlify.toml`); continue; }
  for (const [, attrs, code] of leer(f).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=|application\/(ld\+)?json/.test(attrs) || !code.trim()) continue;
    const hash = `sha256-${createHash("sha256").update(code).digest("base64")}`;
    if (!regla.includes(hash)) fallos.push(`${f}: falta '${hash}' en netlify.toml`);
  }
}

// Google revoca el permiso en oauth2.googleapis.com. Si la CSP de la app lo bloquea, falla sin avisar.
for (const f of archivos.filter((f) => /^app\/.*\.html$/.test(f))) {
  const csp = leer(f).match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
  if (csp?.includes("accounts.google.com") && !/connect-src[^;]*oauth2\.googleapis\.com/.test(csp)) fallos.push(`${f}: a su CSP le falta https://oauth2.googleapis.com en connect-src`);
}

const existe = (url) => {
  const p = path.join(dist, decodeURIComponent(url));
  return url.endsWith("/") ? existsSync(path.join(p, "index.html")) : existsSync(p);
};
for (const f of archivos.filter((f) => f.endsWith(".html") && !/^(demos|app)\//.test(f))) {
  const html = leer(f);
  const urls = [...html.matchAll(/\b(?:href|src|content)="(\/(?!\/)[^"#?]*|https:\/\/linda-liu-portfolio\.netlify\.app\/[^"#?]*)/g)].map((m) => m[1]);
  for (const m of html.matchAll(/\bsrcset="([^"]+)"/g)) urls.push(...m[1].split(",").map((s) => s.trim().split(" ")[0]).filter((u) => u.startsWith("/")));
  for (const u of new Set(urls)) {
    const ruta = u.replace("https://linda-liu-portfolio.netlify.app", "");
    if (ruta !== "/404/" && !existe(ruta)) fallos.push(`${f}: enlace roto ${ruta}`);
  }
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) if (!html.includes(`id="${id}"`)) fallos.push(`${f}: el ancla #${id} no existe`);
}

const borradores = "src/content/borradores";
const ocultos = existsSync(borradores) ? readdirSync(borradores).filter((f) => f.endsWith(".yaml")).map((f) => f.replace(".yaml", "")) : [];
for (const f of archivos) {
  if (ocultos.some((s) => f.startsWith(`projects/${s}/`) || f.startsWith(`es/proyectos/${s}/`))) fallos.push(`${f}: es un borrador`);
  if (/^(design|gatos)\/|(^|\/)\.env|\.(map|pem|key)$/.test(f)) fallos.push(`${f}: no debería publicarse`);
  if (/\.(html|js|json)$/.test(f) && /AIza[\w-]{35}|sk-[\w-]{20,}|gh[pousr]_\w{30,}|service_role|-----BEGIN/.test(leer(f))) fallos.push(`${f}: parece tener una clave`);
}

if (fallos.length) { console.error(fallos.map((f) => `✗ ${f}`).join("\n")); process.exit(1); }
console.log(`✓ ${archivos.length} archivos revisados: enlaces, CSP y nada privado.`);
