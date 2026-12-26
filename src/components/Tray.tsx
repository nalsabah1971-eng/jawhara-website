import { bySlug } from "../data/properties";
import { stages } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { scrollToEl } from "../lib/motion";
import { setTowers, useNeed } from "../lib/need";
import Ask from "./Ask";

/** The shortlist, at the foot of the screen while there is one: compare the towers in it, or ask about them. */
export default function Tray() {
  const { t, pick, lang } = useI18n(), { towers } = useNeed(), on = towers.length > 0;
  return (
    <aside className={`tray ${on ? "is-on" : ""}`} aria-label={t.short.title} inert={!on} data-place="shortlist">
      <p aria-live="polite"><b>{t.short.title}</b> <span>{towers.map((s) => pick(stages[bySlug(s)!.slug].name)).join(lang === "ar" ? "، " : ", ")}</span></p>
      <div>
        <button type="button" className="ulink tray-x" onClick={() => setTowers([])}>{t.short.clear}</button>
        {towers.length > 1 && <button type="button" className="btn ghost" onClick={() => scrollToEl("#compare", -80)}>{t.compare.go}</button>}
        <Ask towers={towers}>{t.short.ask}</Ask>
      </div>
    </aside>
  );
}
