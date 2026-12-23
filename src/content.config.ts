/*
 * Colecciones de contenido. Cada proyecto es UN archivo YAML en
 * src/content/proyectos/: los datos que no cambian con el idioma (stack,
 * links, imágenes) van una sola vez, y los textos van dentro de `es` y `en`.
 * Así nunca se desincronizan las dos versiones.
 *
 * Los casos que aún no se pueden mostrar viven en src/content/borradores/, que
 * git ignora (el repo es público). Se ven con `npm run dev`; el build ni los lee,
 * así tampoco se cuelan sus imágenes en dist/.
 *
 * El contenido no sabe nada del diseño: solo dice QUÉ se muestra. El CÓMO
 * vive en los componentes, así que sirve igual con cualquier propuesta visual.
 */
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Textos de un caso de estudio en un idioma.
const textos = z.object({
  titulo: z.string(), // Lo que resolví, en una línea
  resumen: z.string(), // 1-2 frases para la tarjeta y la meta description
  contexto: z.string(), // Para quién y dónde (ej. "Restaurante en Ridgewood, NY")
  problema: z.string(),
  hice: z.array(z.string()).min(1), // Viñetas concretas
  resultado: z.string(),
});

const proyectos = defineCollection({
  loader: glob({
    pattern: import.meta.env.DEV ? ["proyectos/*.yaml", "borradores/*.yaml"] : "proyectos/*.yaml",
    base: "./src/content",
    generateId: ({ entry }) => entry.replace(/^.*\//, "").replace(/\.yaml$/, ""),
  }),
  schema: ({ image }) =>
    z.object({
      nombre: z.string(),
      orden: z.number(), // 1 = primero en la lista
      tipo: z.enum(["cliente", "demo", "tesis"]),
      estado: z.enum(["en-vivo", "por-publicar", "en-pausa"]),
      // false = solo se ve con `npm run dev` (falta permiso o demo pública).
      publicar: z.boolean().default(true),
      anio: z.number(),
      stack: z.array(z.string()).min(1),
      links: z
        .object({
          demo: z.string().url().optional(),
          repo: z.string().url().optional(),
        })
        .default({}),
      portada: image().optional(),
      capturas: z
        .array(
          z.object({
            src: image(),
            formato: z.enum(["escritorio", "movil"]),
            alt: z.object({ es: z.string(), en: z.string() }),
          })
        )
        .default([]),
      es: textos,
      en: textos,
      // Nota interna: solo en borradores/ (lo que va en proyectos/ es público en GitHub).
      notas: z.string().optional(),
    }),
});

export const collections = { proyectos };
