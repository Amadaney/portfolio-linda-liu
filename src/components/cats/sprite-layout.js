// Formato del sprite sheet de los gatitos. Es la ÚNICA fuente de verdad:
// lo usan el script que dibuja los sprites (scripts/sprites-gatos.mjs) y el
// motor que los anima (cat.js). Si Linda redibuja los sprites con otro
// número de frames, cambia solo este archivo. Explicación en SPRITES.md.

export const FRAME = 32; // cada frame mide 32 × 32 píxeles
export const COLUMNS = 6; // el sheet tiene 6 columnas (el máximo de frames por fila)

// Una fila por animación. "frames" = cuántas columnas usa esa fila.
// Todas miran hacia la DERECHA: el motor las voltea con CSS cuando caminan a la izquierda.
export const ROWS = {
  idle: { row: 0, frames: 4 }, //   de pie: 0 normal · 1 y 2 cola · 3 parpadeo
  walk: { row: 1, frames: 6 }, //   caminar en ciclo
  sit: { row: 2, frames: 4 }, //    sentado: 0 normal · 1 parpadeo · 2 cola · 3 ojos entrecerrados ("te mira feo")
  sleep: { row: 3, frames: 3 }, //  dormido de lado: 0 y 1 respiración · 2 abre un ojo con fastidio
  jump: { row: 4, frames: 4 }, //   0 agacharse · 1 impulso · 2 en el aire · 3 aterrizar
  groom: { row: 5, frames: 4 }, //  acicalarse: 0 pata arriba · 1 lamer · 2 frotar la cabeza · 3 lamer
  meow: { row: 6, frames: 3 }, //   maullar: 0 boca pequeña · 1 boca abierta · 2 boca pequeña
  curl: { row: 7, frames: 2 }, //   acurrucado visto desde arriba (media yin-yang): 0 y 1 respiración
};

export const SHEET_WIDTH = FRAME * COLUMNS; // 192
export const SHEET_HEIGHT = FRAME * Object.keys(ROWS).length; // 256

// Archivos en public/sprites/. Daemon tiene dos: con collar rojo y sin collar.
export const SHEETS = {
  daemon: "/sprites/daemon.png",
  daemonCollar: "/sprites/daemon-collar.png",
  crystal: "/sprites/crystal.png",
};
