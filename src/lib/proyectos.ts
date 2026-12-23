// Acceso único a la colección de proyectos: orden, filtro de borradores y URLs.
import { getCollection, type CollectionEntry } from "astro:content";
import type { Lang } from "../i18n/casos";

export type Proyecto = CollectionEntry<"proyectos">;

// Los proyectos con `publicar: false` solo aparecen en `npm run dev`, para
// revisarlos sin que lleguen a la web publicada.
export async function getProyectos(): Promise<Proyecto[]> {
  const todos = await getCollection("proyectos", (p) => p.data.publicar || import.meta.env.DEV);
  return todos.sort((a, b) => a.data.orden - b.data.orden);
}

// EN en la raíz (/projects/...), ES bajo /es/proyectos/... (ver astro.config.mjs).
export function rutaProyectos(lang: Lang): string {
  return lang === "es" ? "/es/proyectos/" : "/projects/";
}

export function rutaProyecto(lang: Lang, id: string): string {
  return `${rutaProyectos(lang)}${id}/`;
}
