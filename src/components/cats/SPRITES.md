# Sprites de Daemon y Crystal

Los PNG de `public/sprites/` son **provisionales** (los dibuja `node scripts/sprites-gatos.mjs`). Para poner tus dibujos, exporta con el mismo formato y reemplaza el archivo.

- **Frame:** 32 × 32 px. **Sheet:** 192 × 256 px (6 columnas × 8 filas), fondo transparente, sin espacio entre frames.
- Todo mira **a la derecha** (el motor voltea). Las patas tocan la fila 30 (la 31 queda vacía).
- Archivos: `daemon.png`, `daemon-collar.png` (40 % de las visitas), `crystal.png`.

| Fila | Animación | Frames | Qué es cada frame |
|---|---|---|---|
| 0 | idle | 4 | normal · cola izq. · cola der. · parpadeo |
| 1 | walk | 6 | ciclo de caminar |
| 2 | sit | 4 | normal · parpadeo · cola · ojos entrecerrados ("te mira feo") |
| 3 | sleep | 3 | respira 1 · respira 2 · abre un ojo |
| 4 | jump | 4 | agacharse · impulso · en el aire · aterrizar |
| 5 | groom | 4 | pata arriba · lamer · frotar cabeza · lamer |
| 6 | meow | 3 | boca pequeña · abierta · pequeña |
| 7 | curl | 2 | acurrucada vista desde arriba (media yin-yang, cabeza arriba), 2 respiraciones. El motor gira a Daemon −90° y a Crystal 90° para formar el círculo. |

**Paleta provisional.** Daemon: pelo `#7C7F8C`, sombra `#5D606D`, luz `#A2A5B2`, ojos `#C8D65A`, contorno `#1E1E26`, collar `#D6453D` + placa `#F2C14E`. Crystal: pelo `#F4F2F7`, sombra `#D5CFE1`, ojo azul `#5BA7F0`, ojo verde-amarillo `#C8D65A`, nariz/orejas `#F2A3B5`, contorno `#4A4560`.

Si cambias cuántos frames tiene una fila, edita solo `sprite-layout.js` (y las secuencias `ANIMS` de `cat.js`).
