// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // URL final del sitio. Astro la usa para el sitemap, las URLs canónicas y
  // Open Graph. Es provisional: la cambiamos cuando tengamos dominio (Fase 5).
  site: 'https://linda-liu-portfolio.netlify.app',

  // Bilingüe: inglés en la raíz (/) porque el público principal son clientes
  // de EE. UU., y español en /es/. `prefixDefaultLocale: false` evita que el
  // inglés quede en /en/ y así la URL principal se mantiene corta.
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: { prefixDefaultLocale: false },
  },
});
