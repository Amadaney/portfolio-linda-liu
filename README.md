# Portafolio de Linda Liu

Sitio personal bilingüe (inglés / español) para presentar proyectos web, arte y
trayectoria. Sitio **estático** hecho con [Astro](https://astro.build), publicado
en Netlify. Incluye a **Daemon** y **Crystal**, dos gatitos en pixel art que
pasean por la página. 🐈‍⬛🐈

> En línea: <https://linda-liu-portfolio.netlify.app>. Netlify publica la rama
> **`apps-microapps`** con cada push.

---

## Requisitos

- **Node.js 22 o superior** (`node -v` para revisarlo). El archivo `.nvmrc`
  le dice a Netlify (y a `nvm`, si lo usas) qué versión usar.
- npm (viene con Node).

## Cómo correrlo en tu computadora

```bash
npm install      # instala Astro (solo la primera vez o si cambia package.json)
npm run dev      # servidor local en http://localhost:4321 con recarga automática
```

Otros comandos:

| Comando           | Qué hace                                                        |
| :---------------- | :-------------------------------------------------------------- |
| `npm run build`   | Genera el sitio final en `dist/` (lo mismo que hará Netlify).   |
| `npm run servir`  | Sirve `dist/` en <http://127.0.0.1:4355> con las mismas cabeceras que Netlify (CSP incluida). Úsalo antes de publicar. |
| `npm run check`   | Revisa `dist/`: enlaces rotos, borradores o datos que no deben salir y los hashes de la CSP. |
| `npm run check:contrast` | Revisa el contraste de los colores en sol y luna. |

Las páginas de trabajo `/design/` y `/gatos/` solo existen con `npm run dev`
(viven en `src/dev/`); no se publican.

## Estructura de carpetas

```text
public/              Archivos que se sirven tal cual, sin procesar
├── fonts/           Fuentes autoalojadas (máx. 2 familias)
├── sprites/         Sprite sheets de Daemon y Crystal (PNG pixel art)
├── images/          Imágenes ya optimizadas (WebP)
└── cv/              CV público en PDF (EN y ES)
src/
├── pages/           Cada archivo = una URL. index.astro → "/", es/ → "/es/"
├── layouts/         Esqueleto HTML común (head, SEO, tema)
├── components/
│   ├── sections/    Las secciones de la landing (Inicio, Proyectos, Arte...)
│   ├── ui/          Piezas reutilizables (botón, tarjeta, modal, carrusel)
│   └── cats/        Lógica y estilos de los gatitos
├── data/            Contenido en JSON: proyectos, arte, enlaces, perfil
├── content/         Casos de estudio (un YAML por proyecto)
├── dev/             Páginas que solo se ven en desarrollo
├── i18n/            Textos de la interfaz en inglés y español
├── lib/             Funciones de ayuda en JavaScript
└── styles/          tokens.css, themes.css, global.css, motion.css
```

Las carpetas vacías llevan un `.gitkeep` solo para que git las guarde; se borra
cuando la carpeta tenga contenido real.

## Cómo actualizar el contenido

No hay panel de administración (decisión de la Fase 0: el sitio cambia poco y
así evitamos login, base de datos y riesgos de seguridad). Para agregar un
proyecto, un certificado o un dibujo:

- **Proyecto de la portada:** imagen en `public/images/projects/` y entrada en
  `src/data/projects.json`.
- **Precio de un servicio:** `price` en `src/data/services.json`. El precio de
  la portada sale de ahí. Sin precio se muestra "Según tu caso".
- **Caso de estudio:** `src/content/proyectos/<slug>.yaml` y sus capturas en
  `src/assets/proyectos/<slug>/`. El `<slug>` es la URL. Copia la forma de
  `dulce-cacao.yaml`.
- **Borradores** (sin permiso del cliente todavía): `src/content/borradores/`.
  Git los ignora porque **este repositorio es público**; se ven solo con
  `npm run dev`. Haz tú la copia de seguridad.
- **Imagen para compartir:** `public/og-en.jpg`, `og-es.jpg` y
  `og-life-2027.jpg` (1200 × 630, JPG).
- **Política de privacidad de una app:** `src/data/privacy.ts`. Cámbiala junto
  con la app, no después.

## Seguridad

- El sitio no tiene backend ni secretos: no hay claves de API que proteger.
- Aun así, `.gitignore` bloquea `.env`, llaves y archivos de credenciales desde
  el primer commit.
- **CSP:** Astro calcula la de sus páginas (`astro.config.mjs`); la de cada demo
  está en `netlify.toml`. Si una demo o app nueva usa un servicio externo, hay
  que sumarlo ahí o el navegador lo bloquea.
- El sitio no usa cookies, analítica ni letras de terceros. En el navegador solo
  recuerda el tema, los gatitos y el "me gusta". Si eso cambia, hará falta una
  política propia.
- Si alguna vez se sube un secreto real por error: **rotarlo** (revocarlo y
  crear uno nuevo). Borrarlo del repo no basta, porque queda en el historial.

## Apps y MicroApps

Sección `#apps` de la portada y una página "Ver cómo funciona" por app
(`/apps/<slug>/` y `/es/apps/<slug>/`). Todo sale de **`src/data/apps.json`**.

- **Cambiar precios o días de prueba:** solo los números de `pricing` en
  `apps.json` (`trialDays` puede ser 7 o 30). El ahorro del plan anual y el
  precio por mes se calculan solos (`src/lib/apps.ts`).
- **Activar un botón de pago:** pega el link de pago en `pricing.checkoutUrl`
  (`monthly`, `yearly`, `lifetime`). Vacío = "Muy pronto" + enlace a WhatsApp.
- **Pasar una app de "Muy pronto" a disponible:** cambia `status` a
  `"available"` y agrega `image`, `demo`, `intro`, `steps`, `styles`, `mobile`,
  `features` y `stack` (copia la forma de `life-2027`). La página de detalle se
  crea sola.
- **Capturas:** siempre con la **demo** (datos inventados), nunca con datos
  reales. Van en `public/images/apps/<slug>/` en WebP (640 y 1120 px de ancho).
- **Demo web de Life 2027:** `public/demos/life-2027/` es el build de la app
  hecho desde una copia **sin** `linda.local.ts` (solo la usuaria de ejemplo
  "Ana"). Para actualizarla: copia la carpeta de la app sin `linda.local.ts` ni
  `.env*`, corre `npx vite build`, reemplaza esa carpeta y revisa que no
  aparezcan datos reales.

### Precios propuestos (USD, placeholders)

| Plan | Precio | Por qué |
| :--- | :--- | :--- |
| Prueba gratis | 7 días (o 30) | Suficiente para armar el panel y anotar una semana. |
| Mensual | $2.99 | Accesible en Latam y por debajo de los planners de EE. UU. ($4–8). |
| Anual | $24.99 | ≈ $2.08 al mes, ahorra 30 %. Es el plan a empujar (ver comisiones). |
| Compra única | $39 | ≈ 13 meses del mensual; incluye 1 año de actualizaciones. |

Ojo: las plataformas cobran un fijo por venta (≈ $0.50). En un pago de $2.99
eso es ~20 %; en el anual baja a ~7 %. Por eso conviene destacar el anual.

### ¿Con qué cobrar? (freelance en Ecuador)

> Comisiones y países según la información pública a mediados de 2026:
> **revisa las páginas de precios antes de abrir la cuenta.**

| Plataforma | Comisión aprox. | Suscripción + prueba gratis | Licencias / activación | Ecuador |
| :--- | :--- | :--- | :--- | :--- |
| **Lemon Squeezy** | 5 % + $0.50 | Sí | **Sí, incluidas** (API para activar y validar) | Cobras como persona; paga por banco o PayPal. Es *merchant of record*: ellos cobran y declaran el IVA/impuestos de cada país. |
| **Gumroad** | 10 % + $0.50 | Sí (membresías) | Sí, básicas (verificar clave) | Muy fácil de abrir; pago por PayPal. También *merchant of record*. |
| **Paddle** | 5 % + $0.50 | Sí | No incluidas: hay que programarlas | Revisión de negocio más estricta; pensado para empresas SaaS. |
| **Stripe** | 2.9 % + $0.30 | Sí | No incluidas | **No abre cuentas a personas en Ecuador.** Haría falta una LLC en EE. UU. (Stripe Atlas, ~$500 + gastos anuales) y declarar impuestos tú misma. |

**Recomendación: Lemon Squeezy.** Trae suscripciones, prueba gratis y claves
de licencia con activación en el mismo lugar, se encarga de los impuestos de
cada país y paga a Ecuador. Gumroad es el plan B si quieres empezar en una
tarde (cobra el doble). Lemon Squeezy ahora es de Stripe: si cambian sus
condiciones, Paddle es la alternativa con el mismo modelo.

### Qué falta para cobrar de verdad

1. **Cuenta** en la plataforma elegida (la abre Linda) y un producto por app
   con 3 variantes: mensual, anual y compra única, más la prueba gratis.
2. **Licencias en la app:** pantalla "Activar" donde se pega la clave; la app
   la valida con la API de la plataforma, guarda el estado y vuelve a validar
   cada cierto tiempo (con unos días de gracia sin internet). La prueba cuenta
   7/30 días desde el primer uso.
3. **Descargas:** Mac (app de escritorio, por ejemplo con Tauri, firmada y
   notarizada con una cuenta de Apple Developer, $99/año) y Android (PWA o APK
   fuera de la tienda). En Google Play y la Mac App Store las suscripciones
   *dentro* de la app deben pasar por su sistema de cobro (15–30 %), así que
   conviene vender por la web.
4. **Páginas legales:** términos, privacidad y reembolsos (las pide la
   plataforma de pago).
5. **SRI:** los ingresos del exterior se declaran con el RUC como cualquier
   otro ingreso de la freelance.
