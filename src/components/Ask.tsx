import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { site, spaceTypeLabels } from "../data/site";
import { bySlug } from "../data/properties";
import type { SpaceType } from "../data/types";
import { useI18n } from "../lib/i18n";
import { setNeed, useNeed } from "../lib/need";
import { compose, waLink, type Question } from "../lib/wa";
import { Ltr } from "./Bits";

export const WaIcon = () => (
  <svg className="wa-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><path d="M3.6 20.4l1.2-4.2a8.6 8.6 0 1 1 3.1 3z" /><path d="M9.1 8.1c-.9 3 3.7 7.5 6.7 6.7l.6-1.8-2.2-1.1-1.1.9c-1-.5-1.8-1.3-2.3-2.3l.9-1.1-1.1-2.2z" fill="currentColor" stroke="none" /></svg>
);

/** The tower whose page this is. */
export const useTowerHere = () => bySlug(/\/towers\/([^/]+)/.exec(useLocation().pathname)?.[1])?.slug;

/**
 * Every enquiry on the site is this link: one press, and WhatsApp opens with the message written.
 * It names the towers it is given (the unit, tower or list that was pressed), otherwise the tower of the page, otherwise none.
 * The shortlist is named only by the button of the shortlist, and a photograph never chooses a tower.
 */
export default function Ask({ intent = "ask", towers, need, unit, className = "btn", icon = true, label, children }: Question & { className?: string; icon?: boolean; label?: string; children: ReactNode }) {
  const { lang } = useI18n(), kept = useNeed().need, here = useTowerHere(), about = towers ?? (here ? [here] : []);
  return <a className={className} data-ask="" data-intent={intent} data-tower={about.length ? about.join(" ") : undefined} href={waLink(compose(lang, { intent, unit, towers: about, need: need ?? kept }))} target="_blank" rel="noopener noreferrer" aria-label={label}>{icon && <WaIcon />}<span>{children}</span></a>;
}

/** The last word of a page: choose the kind of space and the size, see the message, send it. Nothing to fill in is required. */
export function AskPanel({ id, slug }: { id: string; slug?: string }) {
  const { t, pick, lang } = useI18n(), { need } = useNeed(), p = bySlug(slug), towers = p ? [p.slug] : [];
  const kinds = (p?.spaceTypes ?? Object.keys(spaceTypeLabels)) as SpaceType[], set = need.space && kinds.includes(need.space) ? need.space : "";
  return (
    <section className="ask on-sand" id={id} aria-labelledby={`${id}-h`} data-place="ask">
      <div className="wrap ask-in">
        <div className="ask-l">
          <h2 className="display h2" id={`${id}-h`}>{p ? t.tower.enquire(pick(p.name)) : t.home.leaseTitle}</h2>
          <div className="ask-k" role="group" aria-label={t.wa.type}>{kinds.map((k) => <button key={k} type="button" aria-pressed={k === set} onClick={() => setNeed({ ...need, space: k === set ? "" : k })}>{pick(spaceTypeLabels[k])}</button>)}</div>
          <label className="ask-m"><span>{t.leasing.areaLabel}</span><input inputMode="numeric" autoComplete="off" maxLength={5} placeholder={lang === "ar" ? "٢٥٠" : "250"} value={need.area} onChange={(e) => setNeed({ ...need, area: e.target.value.replace(/[^0-9٠-٩]/g, "") })} /></label>
        </div>
        <div className="ask-r">
          <p className="ask-t">{t.wa.preview}</p>
          <p className="ask-msg" aria-live="polite">{compose(lang, { towers, need })}</p>
          <Ask towers={towers} className="btn is-big">{p ? t.tower.askRent : t.tower.wa}</Ask>
          <p className="ask-more"><Ask intent="viewing" towers={towers} className="ulink" icon={false}>{t.tower.viewing}</Ask><Ask intent="plans" towers={towers} className="ulink" icon={false}>{t.tower.askPlans}</Ask><Ltr>{site.whatsapp.display}</Ltr></p>
        </div>
      </div>
    </section>
  );
}
