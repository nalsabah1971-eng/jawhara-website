import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import Ask, { useTowerHere } from "./Ask";

/** A WhatsApp button of the page itself, or of the navigation, that can be pressed now. */
const seen = () => [...document.querySelectorAll<HTMLElement>(".btn[data-ask], .nav-cta")].some((e) => {
  if (e.closest(".cbar, .menu")) return false;
  const r = e.getBoundingClientRect(); return r.height > 0 && r.top > -r.height / 3 && r.bottom < innerHeight + r.height / 3 && getComputedStyle(e).visibility !== "hidden";
});
/** On wide screens the floating button would lie on a card of the towers, a photograph's name or the film. The cards and the film have their own; the gallery leaves the one in the navigation. */
const onCards = () => innerWidth >= 900 && [...document.querySelectorAll(".fd-row, .gal-row, .tour")].some((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight - 40 && r.bottom > innerHeight - 130; });
/** Typing (the keyboard covers the foot of the screen), an open menu, a photograph full screen, or the shortlist, which has its own button. */
const busy = () => !!document.querySelector("dialog[open], .menu:not([hidden]), .tray.is-on") || !!document.activeElement?.matches("input, select, textarea");

/** WhatsApp is always one press away: this appears whenever no other such button is on the screen, and only then. */
export default function ContactBar() {
  const { t, lang } = useI18n(), { pathname } = useLocation(), [on, setOn] = useState(false), tower = useTowerHere();
  useEffect(() => {
    let id = 0, sure = 0;
    const needed = () => !busy() && !seen() && !onCards();
    // It leaves at once, and comes only when it is still needed a moment later: no flicker while a page arrives or the navigation moves.
    const check = () => { cancelAnimationFrame(id); id = requestAnimationFrame(() => { if (!needed()) { clearTimeout(sure); sure = 0; setOn(false); } else if (!sure) sure = window.setTimeout(() => { sure = 0; if (needed()) setOn(true); }, 180); }); };
    // The first look waits until the page has been put together; after that, everything that can change the answer asks again.
    const later = [250, 900, 1800].map((ms) => window.setTimeout(check, ms)), events = ["scroll", "scrollend", "resize", "focusin", "focusout", "click", "toggle"] as const;
    events.forEach((e) => addEventListener(e, check, { passive: true, capture: true })); document.querySelector(".nav")?.addEventListener("transitionend", check);
    return () => { cancelAnimationFrame(id); clearTimeout(sure); later.forEach(clearTimeout); events.forEach((e) => removeEventListener(e, check, { capture: true })); document.querySelector(".nav")?.removeEventListener("transitionend", check); };
  }, [pathname, lang]);
  return <div className={`cbar ${on ? "is-on" : ""}`} inert={!on} data-place="bar"><Ask>{tower ? t.tower.askRent : t.tower.wa}</Ask></div>;
}
