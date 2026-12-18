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
    "nav.apps": "Apps",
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

    "apps.eyebrow": "Apps & MicroApps",
    "apps.title": "Small apps you can try today",
    "apps.lead": "Apps I design and build myself. Try the demo with made-up data and see how they look and work before you download them.",
    "apps.try": "Try it free",
    "apps.how": "See how it works",
    "apps.howOf": "See how it works:",
    "apps.soon": "Coming soon",
    "apps.demoTag": "Free demo",
    "apps.platforms": "Platforms",
    "apps.notify": "Tell me when it's ready",
    "apps.back": "All apps",
    "apps.demoNote": "Demo with made-up data, in Spanish. Nothing you type leaves your browser.",
    "apps.stepsTitle": "How it works",
    "apps.stylesEyebrow": "Styles",
    "apps.stylesTitle": "Your style, light or dark",
    "apps.mobileTitle": "Also on your phone",
    "apps.mobileText": "The same dashboard fits a phone screen, with a bottom bar and a quick-note button always at hand.",
    "apps.featuresTitle": "What it does",
    "apps.dataTitle": "Your data stays yours",
    "apps.dataText": "No accounts on my servers: your entries live on your device or in your own Google Drive, and you can export everything to Excel whenever you want.",
    "apps.plansEyebrow": "Plans",
    "apps.plansTitle": "Try it first, pay only if it helps",
    "apps.plansLead": "Payments aren't open yet. Write to me on WhatsApp and I'll let you know as soon as they are.",
    "apps.plan.trial": "Free trial",
    "apps.plan.trialPrice": "Free",
    "apps.plan.trialPer": "days",
    "apps.plan.trialText": "Every feature, no card needed. Your data is kept if you subscribe.",
    "apps.plan.monthly": "Monthly",
    "apps.plan.monthlyPer": "/ month",
    "apps.plan.monthlyText": "Cancel anytime. Includes updates.",
    "apps.plan.yearly": "Yearly",
    "apps.plan.yearlyPer": "/ year",
    "apps.plan.yearlyText": "The same as monthly, paid once a year.",
    "apps.plan.save": "Save",
    "apps.plan.perMonth": "per month",
    "apps.plan.lifetime": "One-time purchase",
    "apps.plan.lifetimePer": "once",
    "apps.plan.lifetimeText": "Pay once, use this version forever. Includes one year of updates.",
    "apps.plan.best": "Best value",
    "apps.plan.start": "Start free trial",
    "apps.plan.soon": "Coming soon",
    "apps.plan.ask": "Ask on WhatsApp",
    "apps.plan.prices": "Prices in US dollars. Taxes may apply depending on your country.",
    "apps.whatsappMsg": "Hi Linda, I saw {app} in your portfolio and I'd like to know when it's available.",
    "apps.stack": "Built with",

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
    "nav.apps": "Apps",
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

    "apps.eyebrow": "Apps y MicroApps",
    "apps.title": "Apps pequeñas que puedes probar hoy",
    "apps.lead": "Apps que diseño y programo yo. Prueba la demo con datos inventados y mira cómo se ven y se usan antes de descargarlas.",
    "apps.try": "Probar gratis",
    "apps.how": "Ver cómo funciona",
    "apps.howOf": "Ver cómo funciona:",
    "apps.soon": "Muy pronto",
    "apps.demoTag": "Demo gratis",
    "apps.platforms": "Plataformas",
    "apps.notify": "Avísame cuando esté lista",
    "apps.back": "Todas las apps",
    "apps.demoNote": "Demo con datos inventados. Lo que escribas no sale de tu navegador.",
    "apps.stepsTitle": "Cómo se usa",
    "apps.stylesEyebrow": "Estilos",
    "apps.stylesTitle": "A tu estilo, en claro u oscuro",
    "apps.mobileTitle": "También en el celular",
    "apps.mobileText": "El mismo panel se acomoda a la pantalla del celular, con barra abajo y el botón de anotar siempre a mano.",
    "apps.featuresTitle": "Qué hace",
    "apps.dataTitle": "Tus datos son tuyos",
    "apps.dataText": "Sin cuentas en mis servidores: lo que anotas vive en tu dispositivo o en tu propio Google Drive, y lo exportas a Excel cuando quieras.",
    "apps.plansEyebrow": "Planes",
    "apps.plansTitle": "Pruébala primero, paga solo si te sirve",
    "apps.plansLead": "Los pagos aún no están abiertos. Escríbeme por WhatsApp y te aviso apenas estén listos.",
    "apps.plan.trial": "Prueba gratis",
    "apps.plan.trialPrice": "Gratis",
    "apps.plan.trialPer": "días",
    "apps.plan.trialText": "Todas las funciones, sin tarjeta. Si te suscribes, tus datos se quedan.",
    "apps.plan.monthly": "Mensual",
    "apps.plan.monthlyPer": "/ mes",
    "apps.plan.monthlyText": "Cancela cuando quieras. Incluye actualizaciones.",
    "apps.plan.yearly": "Anual",
    "apps.plan.yearlyPer": "/ año",
    "apps.plan.yearlyText": "Lo mismo que el mensual, pagado una vez al año.",
    "apps.plan.save": "Ahorras",
    "apps.plan.perMonth": "al mes",
    "apps.plan.lifetime": "Compra única",
    "apps.plan.lifetimePer": "un solo pago",
    "apps.plan.lifetimeText": "Pagas una vez y usas esta versión para siempre. Incluye un año de actualizaciones.",
    "apps.plan.best": "Más conveniente",
    "apps.plan.start": "Empezar la prueba",
    "apps.plan.soon": "Muy pronto",
    "apps.plan.ask": "Preguntar por WhatsApp",
    "apps.plan.prices": "Precios en dólares (USD). Pueden aplicar impuestos según tu país.",
    "apps.whatsappMsg": "Hola Linda, vi {app} en tu portafolio y quiero saber cuándo estará disponible.",
    "apps.stack": "Hecha con",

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
