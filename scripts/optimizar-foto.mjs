// Convierte la foto de Linda a WebP en 3 tamaños para el héroe.
// Uso:  npm run foto -- ruta/a/la/foto-nueva.png
// Crea public/images/linda-360.webp, -540.webp y -720.webp (los mismos nombres
// de siempre), así que la web toma la foto nueva sin tocar código.
// Funciona mejor con fondo transparente (PNG recortado): se ve sobre el cielo.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const origen = process.argv[2];
if (!origen) {
  console.error("Falta la foto. Ejemplo: npm run foto -- ~/Desktop/foto.png");
  process.exit(1);
}

const anchos = [360, 540, 720];
await mkdir("public/images", { recursive: true });
for (const ancho of anchos) {
  const salida = `public/images/linda-${ancho}.webp`;
  // Proporción 3:4 recortando desde arriba (la cara queda siempre adentro).
  await sharp(origen)
    .resize(ancho, Math.round((ancho * 4) / 3), { fit: "cover", position: "top" })
    .webp({ quality: 82, alphaQuality: 90 })
    .toFile(salida);
  console.log("✅", salida);
}
