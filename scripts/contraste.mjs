// Verifica el contraste WCAG AA de las parejas de colores del sitio.
// Uso: npm run check:contrast   (sale con error si alguna pareja falla)
// Fórmula oficial: https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio

const temas = {
  "☀️ Atardecer": {
    bg: "#FBF7F4", surface: "#FFFFFF", surface2: "#F4EEF6", text: "#2B2238", muted: "#6E647C",
    accent: "#6A4FC7", onAccent: "#FFFFFF",
    // Puntos del cielo donde va texto (el texto del héroe vive en el 0–60 %)
    sky0: "#2B2440", sky45: "#5A3F7A", sky60: "#835482", skyText: "#FFFFFF", skyMuted: "#F3E9F5", glow: "#FFE2C8",
  },
  "🌙 Noche": {
    bg: "#17171D", surface: "#24232D", surface2: "#2C2A38", text: "#F0EFF4", muted: "#A9A6B8",
    accent: "#A995F5", onAccent: "#17171D",
    sky0: "#2A2446", sky45: "#1F1D2A", sky60: "#17171D", skyText: "#F0EFF4", skyMuted: "#C9C6D6", glow: "#E6DDFB",
  },
};

// [texto, fondo, mínimo, descripción]
const parejas = [
  ["text", "bg", 4.5, "Texto sobre la página"],
  ["muted", "bg", 4.5, "Texto secundario sobre la página"],
  ["muted", "surface", 4.5, "Texto secundario en tarjeta"],
  ["accent", "bg", 4.5, "Enlace sobre la página"],
  ["accent", "surface2", 4.5, "Chip de estado"],
  ["onAccent", "accent", 4.5, "Texto del botón principal"],
  ["skyText", "sky0", 4.5, "Título del héroe (arriba)"],
  ["skyMuted", "sky45", 4.5, "Párrafo del héroe (medio)"],
  ["skyText", "sky60", 4.5, "Texto del héroe (lo más bajo)"],
  ["glow", "sky45", 3, "Palabra destacada (texto grande)"],
  ["skyMuted", "sky60", 4.5, "Texto secundario del contacto (fondo más claro)"],
  ["onAccent", "accent", 4.5, "Botón de correo en el contacto"],
];

function luminancia(hex) {
  const [r, g, b] = hex.match(/\w\w/g).map((h) => parseInt(h, 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contraste(a, b) {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

let fallas = 0;
for (const [nombre, c] of Object.entries(temas)) {
  console.log(`\n${nombre}`);
  for (const [fg, bg, min, desc] of parejas) {
    const r = contraste(c[fg], c[bg]);
    const ok = r >= min;
    if (!ok) fallas++;
    console.log(`  ${ok ? "✅" : "❌"} ${r.toFixed(2).padStart(5)} (mín ${min})  ${desc}`);
  }
}
console.log(fallas ? `\n${fallas} pareja(s) no cumplen AA.` : "\nTodo cumple WCAG AA. 🎉");
process.exit(fallas ? 1 : 0);
