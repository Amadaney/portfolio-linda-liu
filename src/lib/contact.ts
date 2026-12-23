// Un solo lugar para armar los enlaces de WhatsApp (el número vive en profile.json).
import profile from "../data/profile.json";

export const waLink = (message: string) => `https://wa.me/${profile.whatsapp.number}?text=${encodeURIComponent(message)}`;
