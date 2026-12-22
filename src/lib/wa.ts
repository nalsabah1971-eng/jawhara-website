import { site } from "../data/site";
import { plain } from "./text";
export const waLink = (text?: string) => `https://wa.me/${site.whatsapp.number}${text ? `?text=${encodeURIComponent(plain(text))}` : ""}`;
