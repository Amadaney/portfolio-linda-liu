// Sitemap hecho a mano (portada + páginas de apps, sin dependencias extra).
// /design no aparece: es una página interna con noindex.
import type { APIRoute } from "astro";
import { availableApps, appPath } from "../lib/apps";
import { policies, privacyPath } from "../data/privacy";

// Cada página va en pareja: inglés y español.
const pairs = [
  { en: "/", es: "/es/" },
  ...availableApps.map((a) => ({ en: appPath(a.slug, "en"), es: appPath(a.slug, "es") })),
  ...policies.map((p) => ({ en: privacyPath(p.slug, "en"), es: privacyPath(p.slug, "es") })),
];

export const GET: APIRoute = ({ site }) => {
  const url = (p: string) => new URL(p, site).href;
  const alternates = (pair: { en: string; es: string }) => `
    <xhtml:link rel="alternate" hreflang="en" href="${url(pair.en)}"/>
    <xhtml:link rel="alternate" hreflang="es" href="${url(pair.es)}"/>`;
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pairs.flatMap((pair) => [pair.en, pair.es].map((p) => `  <url><loc>${url(p)}</loc>${alternates(pair)}
  </url>`)).join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
