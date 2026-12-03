# Portafolio de Linda Liu

Sitio personal bilingüe (inglés / español) para presentar proyectos web, arte y
trayectoria. Sitio **estático** hecho con [Astro](https://astro.build), publicado
en Netlify. Incluye a **Daemon** y **Crystal**, dos gatitos en pixel art que
pasean por la página. 🐈‍⬛🐈

> Estado: **Fase 0 — Preparación**. Todavía no hay diseño ni contenido.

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
| `npm run preview` | Sirve `dist/` localmente para revisar el build antes de publicar. |

## Estructura de carpetas

```text
public/              Archivos que se sirven tal cual, sin procesar
├── fonts/           Fuentes autoalojadas (máx. 2 familias)
├── sprites/         Sprite sheets de Daemon y Crystal (PNG pixel art)
├── images/          Imágenes ya optimizadas (WebP)
└── cv/              CV público en PDF (EN y ES, sin teléfono)
src/
├── pages/           Cada archivo = una URL. index.astro → "/", es/ → "/es/"
├── layouts/         Esqueleto HTML común (head, SEO, tema)
├── components/
│   ├── sections/    Las secciones de la landing (Inicio, Proyectos, Arte...)
│   ├── ui/          Piezas reutilizables (botón, tarjeta, modal, carrusel)
│   └── cats/        Lógica y estilos de los gatitos
├── data/            Contenido en JSON: proyectos, arte, enlaces, perfil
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

1. Agrega la imagen optimizada en `public/images/...`.
2. Agrega una entrada en el JSON correspondiente dentro de `src/data/`.
3. Haz commit en una rama nueva, abre un Pull Request y fusiónalo. Netlify
   publica solo.

_(Los pasos exactos se documentarán en la Fase 2, cuando existan los JSON.)_

## Publicación

Netlify se conecta al repositorio de GitHub y publica automáticamente cada vez
que se fusiona algo en `main`. La configuración se hará en la Fase 5.

## Seguridad

- El sitio no tiene backend ni secretos: no hay claves de API que proteger.
- Aun así, `.gitignore` bloquea `.env`, llaves y archivos de credenciales desde
  el primer commit.
- Si alguna vez se sube un secreto real por error: **rotarlo** (revocarlo y
  crear uno nuevo). Borrarlo del repo no basta, porque queda en el historial.

## Fases

| Fase | Contenido                                                     | Estado     |
| :--: | :------------------------------------------------------------ | :--------- |
| 0    | Preparación: repo, estructura, README                         | En curso   |
| 1    | Sistema de diseño: tokens, tema sol/luna, tipografía          | Pendiente  |
| 2    | Landing bilingüe con contenido real + CV ATS (EN/ES)          | Pendiente  |
| 3    | Daemon y Crystal                                              | Pendiente  |
| 4    | Pulido: rendimiento, accesibilidad, SEO, cabeceras            | Pendiente  |
| 5    | Publicación en Netlify y dominio                              | Pendiente  |
