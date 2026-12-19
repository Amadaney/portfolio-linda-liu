# DESIGN.md · Portafolio de Linda Liu
**Decidido el 14 dic 2026.** Antes de cambiar algo de aquí, compáralo con esta hoja: si rompe la idea, se habla primero.

## La idea en una línea
Un solo sitio con **dos cielos**: ☀️ **Atardecer ilustrado** (modo claro) y 🌙 **Noche lavanda** (modo oscuro). El botón sol/luna cambia el cielo **y** el humor de Daemon y Crystal: de día juegan, de noche duermen.

**Por qué:** Linda se enamoró de las dos propuestas (A y B). En vez de elegir, cada una vive en su tema. Así el botón de tema deja de ser un detalle técnico y se vuelve parte de la historia.

## Paleta
| Token | ☀️ Atardecer (claro) | 🌙 Noche (oscuro) | Uso |
|---|---|---|---|
| `--bg` | `#FBF7F4` papel | `#17171D` carbón | Fondo de página |
| `--surface` | `#FFFFFF` | `#24232D` grafito | Tarjetas |
| `--surface-2` | `#F6EEEA` | `#2C2A38` | Fondos suaves, chips |
| `--line` | `#EADFD9` | `#34323F` | Bordes |
| `--text` | `#2B2238` | `#F0EFF4` blanco humo | Texto principal |
| `--muted` | `#6E647C` | `#A9A6B8` | Texto secundario |
| `--accent` | `#A13F58` rosa atardecer (antes #6A4FC7: el violeta es la marca n.º 1 de "web de IA", cambiado el 18 dic) | `#A995F5` lavanda | Botones, enlaces, foco |
| `--on-accent` | `#FFFFFF` | `#17171D` | Texto sobre el acento |
| `--accent-soft` | `#F9E9EC` | `#E6DDFB` lila claro | Chips, resaltados |
| `--glow` | `#FFE2C8` durazno | `#E6DDFB` lila | Palabra destacada del título |

**Cielos del héroe:**
- ☀️ Degradado `#2B2440 → #5A3F7A → #B9718C → #E8B49A`, con sol durazno y nubes.
- 🌙 Carbón con brillo radial `#3B2F6B`, estrellas y luna.

El contraste se verifica con `npm run check:contrast` (WCAG AA: 4.5 para texto normal, 3 para texto grande).

## Tipografía (solo 2 familias autoalojadas)
- **Fraunces** (serif con carácter "mágico"): títulos y la palabra destacada en cursiva.
- **Pixelify Sans**: **solo** etiquetas cortas (eyebrows, chips de estado). Nunca párrafos.
- **Texto:** la fuente del sistema (`system-ui`). Es la más rápida, porque no se descarga, y se lee bien en cualquier equipo.

## Forma
- **Botones:** píldora (`999px`).
- **Tarjetas:** radio de `24px`, borde de 1 px y sombra suave solo en modo claro.
- **Espaciado:** escala de 4 px (`--space-1` = 4 px … `--space-10` = 128 px).
- **Ancho máximo del contenido:** 1120 px, con 24 px de margen lateral (16 px en móvil).

## Movimiento
- Solo `transform` y `opacity`. Las entradas duran 400–600 ms con curva suave.
- Con `prefers-reduced-motion`: sin desplazamientos; los gatitos quedan quietos.

## Pixel art
- **Máximo 3 elementos pixel por pantalla:** Daemon y Crystal cuentan como 2.
- Siempre con `aria-hidden="true"` e `image-rendering: pixelated`.

## Pendiente (no bloquea)
- Una nueva foto de Linda: la actual es provisional.
