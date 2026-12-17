// Dibuja los sprites PROVISIONALES de Daemon y Crystal y los guarda como PNG
// en public/sprites/. Linda los reemplazará por sus propios dibujos.
//
//   node scripts/sprites-gatos.mjs            → genera los PNG
//   node scripts/sprites-gatos.mjs --preview  → además guarda una vista x8 en la carpeta temporal del sistema
//
// Cómo funciona: cada frame es una cuadrícula de 32 × 32 con una LETRA por
// píxel (B pelo, S sombra, E ojo...). Las poses se dibujan con figuras simples
// (elipses, líneas, triángulos) y al final el contorno oscuro se calcula solo.
// Después cada letra se cambia por el color de la paleta de cada gato.
// No usa librerías: el PNG se arma a mano con zlib, que ya viene en Node.

import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { FRAME, COLUMNS, ROWS, SHEET_WIDTH, SHEET_HEIGHT } from "../src/components/cats/sprite-layout.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// ---------------------------------------------------------------------------
// Paletas. Letras: O contorno · B pelo · S sombra · H luz · E ojo cercano
// F ojo lejano · P pupila · N nariz · K oreja por dentro · C collar · G placa
// M boca · T lengua · Z ojo cerrado
// ---------------------------------------------------------------------------
const DAEMON = {
  O: "#1E1E26", B: "#7C7F8C", S: "#5D606D", H: "#A2A5B2",
  E: "#C8D65A", F: "#C8D65A", P: "#1E1E26", N: "#4A3F4A", K: "#C98C99",
  C: "#7C7F8C", G: "#7C7F8C", M: "#3A1E28", T: "#F08AA0", Z: "#1E1E26",
};
const DAEMON_COLLAR = { ...DAEMON, C: "#D6453D", G: "#F2C14E" };
const CRYSTAL = {
  O: "#4A4560", B: "#F4F2F7", S: "#D5CFE1", H: "#FFFFFF",
  E: "#5BA7F0", F: "#C8D65A", P: "#2B2238", N: "#F2A3B5", K: "#F2A3B5",
  C: "#F4F2F7", G: "#F4F2F7", M: "#5A2A3A", T: "#F08AA0", Z: "#4A4560",
};

// ---------------------------------------------------------------------------
// Lienzo de un frame y figuras básicas
// ---------------------------------------------------------------------------
class Grid {
  constructor() { this.px = Array.from({ length: FRAME }, () => Array(FRAME).fill(null)); }
  set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < FRAME && y < FRAME) this.px[y][x] = c;
  }
  get(x, y) { return x >= 0 && y >= 0 && x < FRAME && y < FRAME ? this.px[y][x] : null; }
  rect(x0, y0, x1, y1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, c); }
  // Elipse rellena, con giro opcional (en grados). shade(x, y) puede devolver otra letra.
  ellipse(cx, cy, rx, ry, c, angle = 0, shade) {
    const a = (angle * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
    const r = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) {
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const dx = x + 0.5 - cx - 0.5, dy = y + 0.5 - cy - 0.5;
        const u = dx * cos + dy * sin, v = -dx * sin + dy * cos;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1) this.set(x, y, shade ? shade(x, y, v / ry) : c);
      }
    }
  }
  // Línea gruesa entre puntos (para colas y patas)
  line(points, c, thick = 2) {
    for (let i = 0; i < points.length - 1; i++) {
      const [x0, y0] = points[i], [x1, y1] = points[i + 1];
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 || 1;
      for (let s = 0; s <= steps; s++) {
        const x = x0 + ((x1 - x0) * s) / steps, y = y0 + ((y1 - y0) * s) / steps;
        for (let ty = 0; ty < thick; ty++) for (let tx = 0; tx < thick; tx++) this.set(Math.floor(x) + tx, Math.floor(y) + ty, c);
      }
    }
  }
  tri([ax, ay], [bx, by], [cx, cy], c) {
    const minX = Math.floor(Math.min(ax, bx, cx)), maxX = Math.ceil(Math.max(ax, bx, cx));
    const minY = Math.floor(Math.min(ay, by, cy)), maxY = Math.ceil(Math.max(ay, by, cy));
    const sign = (p1x, p1y, p2x, p2y, p3x, p3y) => (p1x - p3x) * (p2y - p3y) - (p2x - p3x) * (p1y - p3y);
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const px = x + 0.5, py = y + 0.5;
      const d1 = sign(px, py, ax, ay, bx, by), d2 = sign(px, py, bx, by, cx, cy), d3 = sign(px, py, cx, cy, ax, ay);
      const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
      if (!(neg && pos)) this.set(x, y, c);
    }
  }
  // Contorno: todo píxel vacío que toca el gato (arriba, abajo, lados) se pinta con O.
  outline() {
    const add = [];
    for (let y = 0; y < FRAME; y++) for (let x = 0; x < FRAME; x++) {
      if (this.px[y][x]) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => this.get(x + dx, y + dy) && this.get(x + dx, y + dy) !== "O")) add.push([x, y]);
    }
    add.forEach(([x, y]) => (this.px[y][x] = "O"));
    return this;
  }
  flipV() { this.px.reverse(); return this; }
}

// Sombreado del pelo: luz arriba, sombra abajo (t va de -1 arriba a 1 abajo)
const fur = (light = -0.55, dark = 0.45) => (x, y, t) => (t < light ? "H" : t > dark ? "S" : "B");

// ---------------------------------------------------------------------------
// Partes del gato (mirando a la derecha)
// ---------------------------------------------------------------------------
// ojos: "open" | "blink" | "squint" | "closed" | "happy" | "one"
function head(g, cx, cy, { eyes = "open", mouth = "none", tilt = 0 } = {}) {
  // orejas primero (quedan detrás de la cabeza)
  g.tri([cx - 5, cy - 1], [cx - 4 + tilt, cy - 7], [cx - 1, cy - 3], "B");
  g.tri([cx + 1, cy - 3], [cx + 4 + tilt, cy - 7], [cx + 5, cy - 1], "B");
  g.set(cx - 4 + tilt, cy - 4, "K"); g.set(cx - 3 + tilt, cy - 4, "K"); g.set(cx - 4 + tilt, cy - 5, "K");
  g.set(cx + 3 + tilt, cy - 4, "K"); g.set(cx + 4 + tilt, cy - 4, "K"); g.set(cx + 4 + tilt, cy - 5, "K");
  g.ellipse(cx, cy, 5.6, 4.4, "B", 0, fur(-0.7, 0.6));
  // hocico claro y nariz (hacia la derecha)
  g.rect(cx + 2, cy + 1, cx + 4, cy + 2, "H");
  g.set(cx + 3, cy + 1, "N");
  // mejilla sombreada del lado lejano
  g.set(cx - 5, cy + 1, "S");
  eye(g, cx - 3, cy - 1, "F", eyes, true);
  eye(g, cx + 1, cy - 1, "E", eyes, false);
  if (mouth === "small") { g.set(cx + 3, cy + 3, "M"); }
  if (mouth === "open") { g.rect(cx + 2, cy + 3, cx + 4, cy + 4, "M"); g.set(cx + 3, cy + 4, "T"); }
  if (mouth === "tongue") { g.set(cx + 4, cy + 3, "T"); g.set(cx + 5, cy + 3, "T"); }
}

// Un ojo de 2 × 2: iris + pupila vertical mirando a la derecha.
function eye(g, x, y, iris, mode, far) {
  if (mode === "open" || (mode === "one" && !far)) {
    g.set(x, y, iris); g.set(x, y + 1, iris); g.set(x + 1, y, "P"); g.set(x + 1, y + 1, "P");
  } else if (mode === "squint" || (mode === "one" && far === "never")) {
    // párpado a media asta: solo se ve la mitad de abajo
    g.set(x, y, "S"); g.set(x + 1, y, "S"); g.set(x, y + 1, iris); g.set(x + 1, y + 1, "P");
  } else if (mode === "happy") {
    g.set(x, y + 1, "Z"); g.set(x + 1, y, "Z");
  } else {
    // parpadeo / dormido: rayita
    g.set(x, y + 1, "Z"); g.set(x + 1, y + 1, "Z");
  }
}

function collar(g, x, y) {
  g.rect(x, y, x + 3, y, "C");
  g.set(x + 1, y + 1, "G");
}

function leg(g, x, top, bottom, c = "B") {
  g.rect(x, top, x + 1, bottom, c);
}

// Colas: cada una es una lista de puntos (con grosor 2)
const TAILS = {
  up: [[7, 21], [4, 18], [3, 14], [4, 10], [6, 8]],
  upL: [[7, 21], [4, 18], [2, 14], [2, 10], [3, 7]],
  upR: [[7, 21], [5, 18], [5, 14], [6, 10], [8, 8]],
  low: [[7, 21], [4, 22], [2, 24], [1, 21]],
};

// ---------------------------------------------------------------------------
// Poses
// ---------------------------------------------------------------------------
function standing(g, { tail = TAILS.up, eyes = "open", legs = [0, 0, 0, 0], bob = 0, collarOn = true } = {}) {
  const b = bob;
  g.line(tail, "B");
  // patas lejanas (sombra) detrás del cuerpo
  leg(g, 9 + legs[2], 24 + b, 29 - Math.abs(legs[2] > 0 ? 0 : 0), "S");
  leg(g, 19 + legs[3], 24 + b, 29, "S");
  g.ellipse(14, 21 + b, 8.6, 4.6, "B", 0, fur());
  g.ellipse(20, 19 + b, 3.6, 4, "B", 0, fur());
  // patas cercanas
  leg(g, 7 + legs[0], 24 + b, 29);
  leg(g, 17 + legs[1], 24 + b, 29);
  head(g, 22, 14 + b, { eyes });
  if (collarOn) collar(g, 18, 18 + b);
}

function walking(g, i) {
  // 6 frames: las patas avanzan en diagonal (como un gato de verdad)
  const cycle = [
    [-1, 1, 1, -1],
    [0, 2, 0, -2],
    [1, 1, -1, -1],
    [1, -1, -1, 1],
    [0, -2, 0, 2],
    [-1, -1, 1, 1],
  ][i];
  const bob = i === 1 || i === 4 ? -1 : 0;
  const tail = [TAILS.up, TAILS.upR, TAILS.upR, TAILS.up, TAILS.upL, TAILS.upL][i];
  // en el aire la pata es más corta
  standing(g, { legs: cycle, bob, tail });
  if (bob < 0) for (let x = 0; x < FRAME; x++) { g.set(x, 29, null); }
  const lift = (x) => { g.set(x, 29, null); g.set(x + 1, 29, null); };
  // pata que avanza se levanta
  if (i === 1) lift(17 + cycle[1]);
  if (i === 4) lift(7 + cycle[0]);
  if (bob < 0) {
    // re-apoyar las patas que sí tocan el suelo
    [[7 + cycle[0], "B"], [9 + cycle[2], "S"], [17 + cycle[1], "B"], [19 + cycle[3], "S"]].forEach(([x, c], k) => {
      const air = (i === 1 && k === 2) || (i === 4 && k === 0);
      if (!air) { g.set(x, 29, c); g.set(x + 1, 29, c); }
    });
  }
}

function sitting(g, { eyes = "open", mouth = "none", tail = "rest", head: h = {}, paw = null, headDy = 0, collarOn = true } = {}) {
  // cola enrollada en el suelo
  const tails = {
    rest: [[9, 28], [5, 28], [3, 27], [3, 25]],
    flick: [[9, 28], [5, 28], [3, 26], [4, 23]],
    wrap: [[9, 28], [5, 28], [3, 28]],
  };
  g.line(tails[tail], "B");
  g.ellipse(12, 24, 6, 5.2, "B", 0, fur(-0.6, 0.5)); // cadera
  leg(g, 19, 20, 29, "S"); // pata delantera lejana
  g.ellipse(16, 20, 4.6, 7, "B", -10, fur(-0.8, 0.7)); // pecho
  g.rect(8, 28, 13, 29, "B"); // pata trasera apoyada
  if (paw === null) leg(g, 17, 21, 29); // pata delantera cercana
  head(g, 19, 11 + headDy, { eyes, mouth, ...h });
  if (collarOn) collar(g, 15, 15 + headDy);
  if (paw) {
    // pata levantada hacia la boca (acicalarse)
    leg(g, 17, 25, 29, "S");
    g.line(paw, "H");
  }
  g.rect(9, 29, 13, 29, "S");
}

function sleeping(g, i) {
  const breathe = i === 1 ? 0.6 : 0;
  g.line([[6, 26], [3, 26], [2, 24]], "B");
  g.ellipse(14, 24.5 - breathe / 2, 9, 5 + breathe, "B", 0, fur(-0.6, 0.55));
  head(g, 22, 22, { eyes: i === 2 ? "one" : "closed" });
  // cola rodeando por delante
  g.line([[6, 28], [20, 28]], "S", 2);
  g.rect(19, 28, 23, 29, "H"); // patitas
}

function jumping(g, i) {
  if (i === 0) {
    // agacharse
    g.line([[7, 24], [3, 24], [1, 22], [1, 19]], "B");
    leg(g, 9, 26, 29, "S"); leg(g, 19, 26, 29, "S");
    g.ellipse(14, 24, 8.6, 4.2, "B", 0, fur());
    leg(g, 7, 27, 29); leg(g, 17, 27, 29);
    head(g, 22, 18, { eyes: "open" });
    collar(g, 18, 22);
  } else if (i === 1) {
    // impulso: cuerpo estirado hacia arriba
    g.line([[8, 24], [4, 26], [1, 28]], "B");
    g.line([[10, 25], [7, 28], [5, 29]], "S");
    g.ellipse(15, 19, 9, 4.2, "B", -28, fur());
    g.line([[12, 24], [9, 28], [8, 29]], "B");
    g.line([[21, 14], [24, 15], [26, 17]], "B");
    head(g, 23, 10, { eyes: "open" });
    collar(g, 19, 14);
  } else if (i === 2) {
    // en el aire: patas recogidas
    g.line([[7, 19], [4, 17], [2, 14], [3, 11]], "B");
    g.line([[10, 23], [8, 25]], "S"); g.line([[19, 23], [21, 25]], "S");
    g.ellipse(14, 19, 9, 4.6, "B", 0, fur());
    g.line([[8, 22], [5, 24]], "B"); g.line([[20, 22], [23, 23]], "B");
    head(g, 22, 13, { eyes: "open" });
    collar(g, 18, 17);
  } else {
    // aterrizar: patas delanteras primero
    g.line([[7, 18], [4, 15], [3, 11], [5, 9]], "B");
    leg(g, 8, 22, 26, "S");
    g.ellipse(14, 20, 9, 4.4, "B", 18, fur());
    g.line([[20, 23], [21, 29]], "S");
    g.line([[18, 24], [19, 29]], "B");
    leg(g, 6, 21, 25);
    head(g, 23, 19, { eyes: "open" });
    collar(g, 19, 23);
  }
}

function curled(g, i) {
  // Visto desde arriba: media yin-yang (forma de coma). La cabeza es la parte
  // redonda de arriba y el cuerpo + la cola bajan por la izquierda hasta la
  // punta. Dos comas, una girada 180°, forman un círculo (el motor las gira).
  const cx = 16, cy = 16, R = 12 + (i === 1 ? 0.6 : 0);
  const hx = cx, hy = cy - 6, hr = 6; // cabeza
  const inDisk = (x, y, ox, oy, r) => (x + 0.5 - ox) ** 2 + (y + 0.5 - oy) ** 2 <= r * r;
  // orejas: salen del borde de la cabeza hacia afuera
  g.tri([10, 8], [9, 2], [14, 5], "B"); g.set(10, 5, "K"); g.set(11, 6, "K");
  g.tri([18, 5], [23, 2], [22, 8], "B"); g.set(21, 5, "K"); g.set(20, 6, "K");
  for (let y = 0; y < FRAME; y++) for (let x = 0; x < FRAME; x++) {
    const inside = inDisk(x, y, cx, cy, R)
      && ((x + 0.5 < cx && !inDisk(x, y, cx, cy + R / 2, R / 2)) || inDisk(x, y, hx, hy, hr));
    if (!inside) continue;
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / R;
    // lomo (borde de afuera) en sombra, luz suave en la curva de adentro
    g.set(x, y, d > 0.84 && !inDisk(x, y, hx, hy, hr) ? "S" : "B");
  }
  // cuello: rayita de sombra entre cabeza y cuerpo
  g.set(9, 15, "S"); g.set(10, 16, "S"); g.set(11, 16, "S");
  // punta de la cola, clara, abajo en el centro
  g.rect(14, 26, 15, 27, "H"); g.set(13, 27, "H");
  // carita: ojos cerrados ( ‿ ‿ ), nariz y patitas escondidas bajo la barbilla
  g.set(12, 9, "Z"); g.set(13, 10, "Z"); g.set(14, 9, "Z");
  g.set(17, 9, "Z"); g.set(18, 10, "Z"); g.set(19, 9, "Z");
  g.set(16, 11, "N"); g.set(15, 11, "N");
  g.rect(12, 14, 13, 15, "H"); g.rect(18, 14, 19, 15, "H");
}

// ---------------------------------------------------------------------------
// Lista de frames por fila (en el mismo orden que ROWS en sprite-layout.js)
// ---------------------------------------------------------------------------
const PAW_UP = [[19, 25], [22, 21], [23, 16]];
const PAW_HEAD = [[19, 25], [23, 20], [24, 14], [23, 10]];
const FRAMES = {
  idle: [
    (g) => standing(g),
    (g) => standing(g, { tail: TAILS.upL }),
    (g) => standing(g, { tail: TAILS.upR }),
    (g) => standing(g, { eyes: "blink" }),
  ],
  walk: [0, 1, 2, 3, 4, 5].map((i) => (g) => walking(g, i)),
  sit: [
    (g) => sitting(g),
    (g) => sitting(g, { eyes: "blink" }),
    (g) => sitting(g, { tail: "flick" }),
    (g) => sitting(g, { eyes: "squint" }),
  ],
  sleep: [0, 1, 2].map((i) => (g) => sleeping(g, i)),
  jump: [0, 1, 2, 3].map((i) => (g) => jumping(g, i)),
  groom: [
    (g) => sitting(g, { paw: PAW_UP, eyes: "blink", headDy: 1 }),
    (g) => sitting(g, { paw: PAW_UP, eyes: "closed", mouth: "tongue", headDy: 1 }),
    (g) => sitting(g, { paw: PAW_HEAD, eyes: "closed", head: { tilt: -1 } }),
    (g) => sitting(g, { paw: PAW_UP, eyes: "closed", mouth: "tongue", headDy: 1, tail: "flick" }),
  ],
  meow: [
    (g) => sitting(g, { eyes: "happy", mouth: "small", headDy: -1 }),
    (g) => sitting(g, { eyes: "happy", mouth: "open", headDy: -1, tail: "flick" }),
    (g) => sitting(g, { eyes: "happy", mouth: "small", headDy: -1 }),
  ],
  curl: [0, 1].map((i) => (g) => curled(g, i)),
};

// ---------------------------------------------------------------------------
// PNG mínimo (RGBA, sin librerías)
// ---------------------------------------------------------------------------
const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8 bits, RGBA
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// Armar los sheets
// ---------------------------------------------------------------------------
function buildGrids() {
  const grids = {};
  for (const [name, fns] of Object.entries(FRAMES)) {
    if (fns.length !== ROWS[name].frames) throw new Error(`${name}: ${fns.length} frames, sprite-layout dice ${ROWS[name].frames}`);
    grids[name] = fns.map((fn) => { const g = new Grid(); fn(g); return g.outline(); });
  }
  return grids;
}

function sheet(grids, palette, scale = 1, bg = null) {
  const w = SHEET_WIDTH * scale, h = SHEET_HEIGHT * scale;
  const buf = Buffer.alloc(w * h * 4);
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  if (bg) for (let i = 0; i < w * h; i++) { const [r, gg, b] = hex(bg); buf.set([r, gg, b, 255], i * 4); }
  for (const [name, frames] of Object.entries(grids)) {
    frames.forEach((g, col) => {
      for (let y = 0; y < FRAME; y++) for (let x = 0; x < FRAME; x++) {
        const k = g.px[y][x];
        if (!k) continue;
        const [r, gg, b] = hex(palette[k]);
        for (let sy = 0; sy < scale; sy++) for (let sx = 0; sx < scale; sx++) {
          const px = (col * FRAME + x) * scale + sx, py = (ROWS[name].row * FRAME + y) * scale + sy;
          buf.set([r, gg, b, 255], (py * w + px) * 4);
        }
      }
    });
  }
  return png(w, h, buf);
}

const grids = buildGrids();
const out = join(root, "public/sprites");
mkdirSync(out, { recursive: true });
const sheets = { daemon: DAEMON, "daemon-collar": DAEMON_COLLAR, crystal: CRYSTAL };
for (const [name, palette] of Object.entries(sheets)) {
  writeFileSync(join(out, `${name}.png`), sheet(grids, palette));
  console.log(`✓ public/sprites/${name}.png (${SHEET_WIDTH} × ${SHEET_HEIGHT}, ${COLUMNS} columnas)`);
}

if (process.argv.includes("--preview")) {
  const dir = join(process.env.SPRITES_PREVIEW_DIR || tmpdir(), "gatos-preview");
  mkdirSync(dir, { recursive: true });
  for (const [name, palette] of Object.entries(sheets)) {
    writeFileSync(join(dir, `${name}-x8.png`), sheet(grids, palette, 8, "#B9A9D9"));
  }
  console.log(`✓ vista previa x8 en ${dir}`);
}
