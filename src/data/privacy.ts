/*
 * Políticas de privacidad: una por app (Life 2027 y las MicroApps con Google).
 * Lo común está en components/Privacy.astro; aquí va solo lo que cambia.
 * Cada frase sale de revisar el código de la app (22 dic 2026). Si una app
 * guarda algo nuevo, pide otro permiso o suma un servicio, cambia esto primero.
 */
export const contactEmail = "linliu.dev@gmail.com";
/** Fecha de publicación. Cámbiala cada vez que cambie el texto. */
export const updated = "2026-12-22";

type Bi<T = string> = { en: T; es: T };
export interface Policy {
  slug: string;
  name: string;
  /** Lo que la persona escribe en la app */
  content: Bi;
  /** Qué crea la app en Google Drive */
  drive: Bi;
  /** Qué queda en el navegador */
  browser: Bi;
  /** Cómo borrar lo del navegador */
  erase: Bi;
  /** La app guarda el enlace a la foto de perfil de Google (campo `foto` en su google.ts) */
  googlePhoto?: boolean;
  /** Carga sus letras desde Google Fonts (enlace en su index.html) */
  googleFonts?: boolean;
  /** Otros servicios, además de Google y Netlify */
  extra?: Bi<{ title: string; items: string[] }>;
}

export const policies: Policy[] = [
  {
    slug: "life-2027",
    name: "Life 2027",
    googleFonts: true,
    content: {
      es: "tus hábitos y registro diario (sueño, ejercicio, pasos, ánimo y notas), tu dinero (movimientos, cuentas, saldos, categorías y topes de gasto), tus metas, cursos y postulaciones de trabajo.",
      en: "your habits and daily log (sleep, exercise, steps, mood and notes), your money (transactions, accounts, balances, categories and spending limits), your goals, courses and job applications.",
    },
    drive: {
      es: "Con tu permiso, la app crea la carpeta “Life 2027” y la hoja “Life 2027 · Mis datos” en tu propio Google Drive. Ahí se guardan tus movimientos, cuentas y saldos, y tu registro diario. Cada movimiento lleva en la columna “Nota” un código interno para no anotarlo dos veces. Tus topes por categoría, metas, cursos y postulaciones se quedan solo en tu navegador.",
      en: "With your permission, the app creates a “Life 2027” folder and a “Life 2027 · Mis datos” spreadsheet in your own Google Drive. Your transactions, accounts and balances, and your daily log are saved there. Each transaction carries an internal code in the “Nota” (note) column so it is not added twice. Your spending limits per category, goals, courses and job applications stay only in your browser.",
    },
    browser: {
      es: "Una copia de lo que anotas y tus ajustes se guardan en tu navegador (localStorage), para que la app funcione también sin internet. Si conectas Google, también se guarda ahí cómo estaba tu registro diario en la hoja la última vez que se leyó, para saber qué falta sincronizar.",
      en: "A copy of what you enter and your settings are kept in your browser (localStorage), so the app also works offline. If you connect Google, it also keeps there how your daily log looked in the spreadsheet the last time it was read, to know what still needs syncing.",
    },
    erase: {
      es: "En Ajustes, “Borrar todos mis datos” borra del navegador lo que anotaste, tus ajustes, la copia para sincronizar y la cuenta recordada. Si en ese momento tienes la sesión de Google abierta, también le quita a la app el permiso. No borra tus archivos de Google Drive. “Borrar y empezar de cero” borra solo lo que anotaste: deja tus ajustes, tu cuenta y la copia para sincronizar.",
      en: "In Settings, “Borrar todos mis datos” (delete all my data) deletes from the browser what you entered, your settings, the sync copy and the remembered account. If your Google session is open at that moment, it also removes the app's permission. It does not delete your Google Drive files. “Borrar y empezar de cero” (erase and start over) deletes only what you entered: it keeps your settings, your account and the sync copy.",
    },
  },
  {
    slug: "inventario-negocio",
    name: "Mi Inventario",
    content: {
      es: "el nombre de tu negocio, productos, stock, costos y precios, ventas, compras y gastos, y los nombres de clientes o proveedores que decidas anotar.",
      en: "your business name, products, stock, costs and prices, sales, purchases and expenses, and any customer or supplier names you choose to add.",
    },
    drive: {
      es: "Si conectas Google, la app guarda una copia de esos datos en tu propio Google Drive, en el archivo “Mi Inventario · copia.json”.",
      en: "If you connect Google, the app saves a copy of that data in your own Google Drive, in the file “Mi Inventario · copia.json”.",
    },
    browser: {
      es: "Tus datos y ajustes se guardan en tu navegador (localStorage). Si activas la IA, tu clave también se guarda solo ahí y no se incluye en la copia de Drive.",
      en: "Your data and settings are kept in your browser (localStorage). If you turn on AI, your key is also stored only there and is not included in the Drive copy.",
    },
    erase: {
      es: "Para borrar del navegador tu inventario, los ajustes, la clave de IA y la cuenta recordada, usa “Borrar todos mis datos” en Ajustes. También puedes borrar los datos de este sitio en tu navegador.",
      en: "To delete your inventory, settings, AI key and remembered account from the browser, use “Borrar todos mis datos” (delete all my data) in Settings. You can also clear this site's data in your browser.",
    },
    extra: {
      es: {
        title: "Inteligencia artificial (opcional)",
        items: [
          "Viene apagada. Solo funciona si la activas en Ajustes con tu propia clave.",
          "Cuando la usas en “Anotar rápido”, la app envía al servicio que elegiste la nota que escribiste (con los nombres que contenga) y la lista de nombres, tipos y unidades de tus productos.",
          "Puedes elegir Google Gemini, Groq, OpenRouter, DeepSeek u otro servicio compatible. Cada uno trata los datos según su propia política. En la capa gratis de Gemini, Google puede usar lo enviado para mejorar sus modelos; DeepSeek tiene sus servidores en China.",
          "No incluyas datos sensibles ni datos personales de tus clientes en las notas que envíes a la IA.",
        ],
      },
      en: {
        title: "Artificial intelligence (optional)",
        items: [
          "It is off by default. It only works if you turn it on in Settings with your own key.",
          "When you use it in “Anotar rápido” (quick note), the app sends the service you chose the note you typed (with any names in it) and the list of your products' names, types and units.",
          "You can choose Google Gemini, Groq, OpenRouter, DeepSeek or another compatible service. Each one handles data under its own policy. On Gemini's free tier, Google may use what is sent to improve its models; DeepSeek's servers are in China.",
          "Do not include sensitive data or your customers' personal data in notes you send to the AI.",
        ],
      },
    },
  },
  {
    slug: "mis-pasatiempos",
    name: "Mis pasatiempos",
    googleFonts: true,
    googlePhoto: true,
    content: {
      es: "tus pasatiempos, metas semanales, sesiones (fecha, minutos, avances, notas y cómo te sentiste) y las fotos que agregues.",
      en: "your hobbies, weekly goals, sessions (date, minutes, progress, notes and how you felt) and any photos you add.",
    },
    drive: {
      es: "Si conectas Google, la app guarda una copia de esos datos, con tus fotos, en tu propio Google Drive, en el archivo “Mis pasatiempos · copia.json”.",
      en: "If you connect Google, the app saves a copy of that data, including your photos, in your own Google Drive, in the file “Mis pasatiempos · copia.json”.",
    },
    browser: {
      es: "Tus datos, fotos y ajustes se guardan en tu navegador (IndexedDB).",
      en: "Your data, photos and settings are kept in your browser (IndexedDB).",
    },
    erase: {
      es: "Para borrar tus datos y fotos del navegador, usa “Borrar todo” en Ajustes o borra los datos de este sitio en tu navegador.",
      en: "To delete your data and photos from the browser, use “Borrar todo” (delete all) in Settings or clear this site's data in your browser.",
    },
  },
  {
    slug: "mis-mascotas",
    name: "Mis mascotas",
    googleFonts: true,
    googlePhoto: true,
    content: {
      es: "los datos de tus mascotas (nombre, raza, nacimiento, chip, comida y alergias), sus vacunas, visitas al veterinario, medicinas, peso, costos y notas, y las fotos que agregues.",
      en: "your pets' details (name, breed, birth date, chip, food and allergies), their vaccines, vet visits, medicines, weight, costs and notes, and any photos you add.",
    },
    drive: {
      es: "Si conectas Google, la app guarda una copia de esos datos, con tus fotos, en tu propio Google Drive, en el archivo “Mis mascotas · copia.json”.",
      en: "If you connect Google, the app saves a copy of that data, including your photos, in your own Google Drive, in the file “Mis mascotas · copia.json”.",
    },
    browser: {
      es: "Tus datos, fotos y ajustes se guardan en tu navegador (IndexedDB).",
      en: "Your data, photos and settings are kept in your browser (IndexedDB).",
    },
    erase: {
      es: "Para borrar tus datos y fotos del navegador, usa “Borrar todo” en Ajustes o borra los datos de este sitio en tu navegador.",
      en: "To delete your data and photos from the browser, use “Borrar todo” (delete all) in Settings or clear this site's data in your browser.",
    },
    extra: {
      es: { title: "Enlaces a Google Maps", items: ["“Buscar veterinaria cerca” abre Google Maps en otra pestaña. La app no pide ni recibe tu ubicación; Maps aplica su propia política."] },
      en: { title: "Google Maps links", items: ["“Buscar veterinaria cerca” (find a vet nearby) opens Google Maps in another tab. The app does not ask for or receive your location; Maps applies its own policy."] },
    },
  },
];

export const privacyPath = (slug: string, lang: "en" | "es") =>
  lang === "es" ? `/es/apps/${slug}/privacidad/` : `/apps/${slug}/privacy/`;
