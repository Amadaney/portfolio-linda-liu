/*
 * Textos de la interfaz (botones, títulos, etiquetas) en inglés y español.
 * El contenido largo (proyectos, servicios, certificados) vive en src/data/*.json.
 * Para cambiar un texto: edítalo aquí en los dos idiomas.
 */
export const languages = { en: "English", es: "Español" } as const;
export type Lang = keyof typeof languages;

export const ui = {
  en: {
    "meta.title": "Linda Liu · Web developer for small businesses",
    "meta.description":
      "Linda Liu builds fast, bilingual websites for small businesses in the US and Latin America: landing pages, WhatsApp orders and bookings, digital menus.",
    "nav.label": "Main",
    "nav.projects": "Projects",
    "nav.services": "Services",
    "nav.art": "Art",
    "nav.about": "About",
    "nav.contact": "Contact",
    "nav.langSwitch": "Leer en español",
    "nav.langShort": "ES",

    "hero.eyebrow": "Web developer · Ecuador",
    "hero.title.before": "Websites that make small businesses",
    "hero.title.em": "look big.",
    "hero.lead":
      "I'm Linda, an IT engineer who builds bilingual sites for restaurants, salons and local shops: clear on a phone, quick to load and easy to update.",
    "hero.ctaProjects": "See projects",
    "hero.ctaCv": "Download CV",
    "hero.timezone": "UTC-5 · same as New York",
    "hero.languages": "EN / ES",
    "hero.photoAlt": "Linda Liu smiling, wearing a dark blazer",

    "projects.eyebrow": "Selected work",
    "projects.title": "Projects, real and in the making",
    "projects.lead":
      "One restaurant already uses its site every day. The rest are works in progress, a thesis and five demo businesses you can click through.",
    "projects.prev": "Previous projects",
    "projects.next": "Next projects",
    "projects.details": "View details",
    "projects.detailsOf": "View details of",
    "projects.close": "Close",
    "projects.built": "What I built",
    "projects.stack": "Stack",
    "projects.visit": "Visit site",
    "projects.repo": "See the code",
    "projects.paper": "Read the thesis",
    "projects.noDemo": "No public demo",
    "projects.counter": "of",

    "services.eyebrow": "What I build",
    "services.title": "Sites that bring you messages, not just visits",
    "services.from": "from",
    "services.note": "Every site is bilingual on request, works on any phone and you get the files. 30–50 % upfront, the rest on delivery.",
    "services.cta": "Ask for a quote",

    "certs.eyebrow": "Learning",
    "certs.title": "Certificates",
    "certs.view": "Open full size",

    "art.eyebrow": "Off the clock",
    "art.title": "Drawings and art",
    "art.all": "All",

    "about.eyebrow": "About me",
    "about.title": "Customer service first, code second",
    "about.p1":
      "I spent six years at the counter: selling, answering questions, fixing orders. That's why my sites start with the question a customer asks first, and why I explain things in plain words.",
    "about.p2":
      "I'm early in my career and I say so. What I offer is care, quick replies and a site I'll keep improving with you.",
    "about.education": "Education",
    "about.educationValue": "IT Engineering, UNESUM · degree June 2026",
    "about.before": "Also",
    "about.beforeValue": "6 years of customer service · video editing",
    "about.off": "Off screen",
    "about.offValue": "Drawing, video games, and my cats Daemon (grey) and Crystal (white)",
    "about.where": "Based in",
    "about.whereValue": "Jipijapa, Ecuador · remote · open to relocation",

    "contact.eyebrow": "Contact",
    "contact.title.before": "Have a business that deserves to",
    "contact.title.em": "look big?",
    "contact.lead": "Tell me what you sell and who buys it. I reply within a day, in English or Spanish.",
    "contact.email": "Email me",
    "contact.whatsapp": "WhatsApp me",
    "contact.copy": "Copy email",
    "contact.copied": "Copied!",

    "footer.made": "Built with Astro and plain CSS. Daemon and Crystal approve.",
    "footer.top": "Back to top",
    "external": "(opens in a new tab)",
  },
  es: {
    "meta.title": "Linda Liu · Desarrolladora web para negocios pequeños",
    "meta.description":
      "Linda Liu hace webs rápidas y bilingües para negocios pequeños de EE. UU. y Latinoamérica: landing pages, pedidos y reservas por WhatsApp, menús digitales.",
    "nav.label": "Principal",
    "nav.projects": "Proyectos",
    "nav.services": "Servicios",
    "nav.art": "Arte",
    "nav.about": "Sobre mí",
    "nav.contact": "Contacto",
    "nav.langSwitch": "Read in English",
    "nav.langShort": "EN",

    "hero.eyebrow": "Desarrolladora web · Ecuador",
    "hero.title.before": "Webs que hacen ver a los negocios pequeños",
    "hero.title.em": "en grande.",
    "hero.lead":
      "Soy Linda, ingeniera en TI. Hago webs bilingües para restaurantes, salones y tiendas: claras en el celular, rápidas y fáciles de actualizar.",
    "hero.ctaProjects": "Ver proyectos",
    "hero.ctaCv": "Descargar CV",
    "hero.timezone": "UTC-5 · misma hora que Nueva York",
    "hero.languages": "EN / ES",
    "hero.photoAlt": "Linda Liu sonriendo, con un blazer oscuro",

    "projects.eyebrow": "Trabajo",
    "projects.title": "Proyectos reales y en camino",
    "projects.lead":
      "Un restaurante ya usa su web todos los días. Los demás son trabajos en curso, una tesis y cinco negocios demo que puedes recorrer.",
    "projects.prev": "Proyectos anteriores",
    "projects.next": "Proyectos siguientes",
    "projects.details": "Ver detalles",
    "projects.detailsOf": "Ver detalles de",
    "projects.close": "Cerrar",
    "projects.built": "Qué hice",
    "projects.stack": "Tecnologías",
    "projects.visit": "Visitar sitio",
    "projects.repo": "Ver el código",
    "projects.paper": "Leer la tesis",
    "projects.noDemo": "Sin demo pública",
    "projects.counter": "de",

    "services.eyebrow": "Qué hago",
    "services.title": "Webs que te traen mensajes, no solo visitas",
    "services.from": "desde",
    "services.note": "Todas pueden ser bilingües, funcionan en cualquier celular y los archivos son tuyos. Anticipo del 30–50 %, el resto al entregar.",
    "services.cta": "Pedir una cotización",

    "certs.eyebrow": "Aprendizaje",
    "certs.title": "Certificados",
    "certs.view": "Ver en grande",

    "art.eyebrow": "Fuera del trabajo",
    "art.title": "Dibujos y arte",
    "art.all": "Todo",

    "about.eyebrow": "Sobre mí",
    "about.title": "Primero atención al cliente, después código",
    "about.p1":
      "Pasé seis años detrás del mostrador: vendiendo, respondiendo dudas, arreglando pedidos. Por eso mis webs empiezan por la pregunta que el cliente hace primero, y por eso explico todo en palabras sencillas.",
    "about.p2":
      "Estoy empezando mi carrera y lo digo de frente. Lo que ofrezco es cuidado, respuestas rápidas y una web que sigo mejorando contigo.",
    "about.education": "Estudios",
    "about.educationValue": "Ingeniería en TI, UNESUM · título en junio de 2026",
    "about.before": "También",
    "about.beforeValue": "6 años de atención al cliente · edición de video",
    "about.off": "Fuera de la pantalla",
    "about.offValue": "Dibujo, videojuegos y mis gatitos Daemon (gris) y Crystal (blanca)",
    "about.where": "Vivo en",
    "about.whereValue": "Jipijapa, Ecuador · remoto · dispuesta a mudarme",

    "contact.eyebrow": "Contacto",
    "contact.title.before": "¿Tu negocio merece verse",
    "contact.title.em": "en grande?",
    "contact.lead": "Cuéntame qué vendes y a quién. Respondo en menos de un día, en español o inglés.",
    "contact.email": "Escríbeme",
    "contact.whatsapp": "Escríbeme por WhatsApp",
    "contact.copy": "Copiar correo",
    "contact.copied": "¡Copiado!",

    "footer.made": "Hecho con Astro y CSS propio. Aprobado por Daemon y Crystal.",
    "footer.top": "Volver arriba",
    "external": "(se abre en otra pestaña)",
  },
} as const;

export type UiKey = keyof (typeof ui)["en"];

/** Devuelve la función t("clave") para un idioma. */
export function useTranslations(lang: Lang) {
  return (key: UiKey) => ui[lang][key] ?? ui.en[key];
}

/** Toma un campo bilingüe { en, es } del JSON y devuelve el del idioma. */
export function pick<T>(value: { en: T; es: T } | T, lang: Lang): T {
  if (value && typeof value === "object" && "en" in (value as object)) {
    return (value as { en: T; es: T })[lang];
  }
  return value as T;
}

/** Ruta de la portada en cada idioma. */
export const homePath = (lang: Lang) => (lang === "es" ? "/es/" : "/");
