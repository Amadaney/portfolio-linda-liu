// Sitemap hecho a mano (2 páginas, sin dependencias extra).
// /design no aparece: es una página interna con noindex.
import type { APIRoute } from "astro";

const pages = ["/", "/es/"];

export const GET: APIRoute = ({ site }) => {
  const url = (p: string) => new URL(p, site).href;
  const alternates = `
    <xhtml:link rel="alternate" hreflang="en" href="${url("/")}"/>
    <xhtml:link rel="alternate" hreflang="es" href="${url("/es/")}"/>`;
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.map((p) => `  <url><loc>${url(p)}</loc>${alternates}
  </url>`).join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
