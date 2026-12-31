import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { site, spaceTypeLabels } from "../data/site";
import { bySlug } from "../data/properties";
import type { SpaceType } from "../data/types";
import { useI18n } from "../lib/i18n";
import { setNeed, useNeed } from "../lib/need";
import { compose, waLink, type Question } from "../lib/wa";
import { Ltr } from "./Bits";

/** The WhatsApp mark, in the colour of the words beside it. */
const WaMark = () => <svg className="wa-i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>;

/** The tower whose page this is. */
export const useTowerHere = () => bySlug(/\/towers\/([^/]+)/.exec(useLocation().pathname)?.[1])?.slug;

/**
 * Every enquiry on the site is this link: one press, and WhatsApp opens with the message written.
 * It names the towers it is given (the unit, tower or list that was pressed), otherwise the tower of the page, otherwise none.
 * The shortlist is named only by the button of the shortlist, and a photograph never chooses a tower.
 */
export default function Ask({ intent = "ask", towers, need, unit, className = "btn", label, children }: Question & { className?: string; label?: string; children: ReactNode }) {
  const { lang } = useI18n(), kept = useNeed().need, here = useTowerHere(), about = towers ?? (here ? [here] : []);
  return <a className={className} data-ask="" data-intent={intent} data-tower={about.length ? about.join(" ") : undefined} href={waLink(compose(lang, { intent, unit, towers: about, need: need ?? kept }))} target="_blank" rel="noopener noreferrer" aria-label={label}>{/\b(btn|nav-cta)\b/.test(className) && <WaMark />}<span>{children}</span></a>;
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
          <p className="ask-more"><Ask intent="viewing" towers={towers} className="ulink">{t.tower.viewing}</Ask><Ask intent="plans" towers={towers} className="ulink">{t.tower.askPlans}</Ask><Ltr>{site.whatsapp.display}</Ltr></p>
        </div>
      </div>
    </section>
  );
}
