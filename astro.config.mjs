// @ts-check
import { defineConfig } from 'astro/config';

/**
 * Páginas de trabajo (sistema de diseño y pruebas de los gatitos): existen
 * solo con `npm run dev`. No se publican, así no suman páginas a medias.
 * @type {import('astro').AstroIntegration}
 */
const paginasDeTrabajo = {
  name: 'paginas-de-trabajo',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command !== 'dev') return;
      injectRoute({ pattern: '/design', entrypoint: './src/dev/design.astro' });
      injectRoute({ pattern: '/gatos', entrypoint: './src/dev/gatos.astro' });
    },
  },
};

// https://astro.build/config
export default defineConfig({
  // URL final del sitio. Astro la usa para el sitemap, las URLs canónicas y
  // Open Graph. Es provisional: la cambiamos cuando tengamos dominio (Fase 5).
  site: 'https://linda-liu-portfolio.netlify.app',

  integrations: [paginasDeTrabajo],

  // Bilingüe: inglés en la raíz (/) porque el público principal son clientes
  // de EE. UU., y español en /es/. `prefixDefaultLocale: false` evita que el
  // inglés quede en /en/ y así la URL principal se mantiene corta.
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: { prefixDefaultLocale: false },
  },

  // CSP de las páginas de Astro: va en un <meta> y Astro calcula sola la huella
  // (hash) de cada script y estilo incrustado; si cambia uno, no hay que tocar
  // nada. Lo que un <meta> no puede poner (frame-ancestors) y las demos y apps
  // de public/ se configuran en netlify.toml.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self' data:",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      styleDirective: {
        // Los atributos style="" (posición de las estrellas, retrasos) no pueden
        // llevar hash. Solo se permiten en atributos, no en etiquetas <style>.
        resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }],
      },
    },
  },
});
