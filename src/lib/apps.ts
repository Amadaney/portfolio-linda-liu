/*
 * Ayudas para la sección "Apps y MicroApps" (datos en src/data/apps.json).
 * Aquí se calculan cosas que no conviene escribir a mano, como el ahorro del
 * plan anual: si cambias un precio en el JSON, todo se recalcula solo.
 */
import data from "../data/apps.json";
import { pick, type Lang } from "../i18n/ui";

export type App = (typeof data.apps)[number];
export type Platform = "mac" | "android" | "web";

export const apps = data.apps;
export const pricing = data.pricing;

/** Apps con página de detalle (las "Muy pronto" todavía no tienen). */
export const availableApps = apps.filter((a) => a.status === "available");

export const appName = (app: App, lang: Lang) => pick(app.name as string | { en: string; es: string }, lang);

export const appPath = (slug: string, lang: Lang) => (lang === "es" ? `/es/apps/${slug}/` : `/apps/${slug}/`);

export const platformLabel: Record<Platform, string> = { mac: "Mac", android: "Android", web: "Web" };

/** $2.99 · $24.99 · $39 (sin ".00" cuando el precio es redondo). Con punto
    decimal en los dos idiomas, como se escriben los dólares en Ecuador y EE. UU. */
export function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: pricing.currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

/** Cuánto se ahorra al pagar el año completo frente a 12 meses (en %). */
export const yearlySavings = () => Math.round((1 - pricing.yearly / (pricing.monthly * 12)) * 100);

/** Precio del plan anual dividido en 12, para comparar con el mensual. */
export const yearlyPerMonth = () => Math.floor((pricing.yearly / 12) * 100) / 100;
