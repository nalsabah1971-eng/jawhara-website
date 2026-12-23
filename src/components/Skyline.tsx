import { useMemo, useRef, useState } from "react";
import { bySlug } from "../data/properties";
import { districts, site, spaceTypeLabels } from "../data/site";
import { stages } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { ScrollTrigger, scrollToY, useGsap } from "../lib/motion";
import { useNeedMessage } from "../lib/need-message";
import { useNeed } from "../lib/need";
import { waLink } from "../lib/wa";
import { ask } from "../stage/bus";
import { figures, N } from "../stage/towers";
import { useStage } from "../stage/useStage";
import type { Ask } from "../stage/shots";
import Go from "./Go";
import Hits from "./Hits";
import LeaseLine from "./LeaseLine";
import { Arrow } from "./Bits";

const STEP = 0.62; // screens of scrolling from one tower to the next
const LAST = N + 1;
const at = (i: number): Ask => (i <= 0 ? { shot: "sky" } : i > N ? { shot: "far" } : { shot: `tower:${figures[i - 1].slug}` });
/** Each stop is held for a moment; between two stops the camera leaves softly and arrives softly. */
const glide = (f: number) => { const t = Math.max(0, Math.min(1, (f - 0.2) / 0.6)); return t * t * t * (t * (6 * t - 15) + 10); };

/**
 * The opening, and the way through the seven. The picture is a pure function of the scroll position, so it can be left, returned to and
 * hurried through at will; the page itself is never held. Every tower is a link from the first moment.
 */
export default function Skyline() {
  const { t, pick, href, lang } = useI18n(), h = t.home;
  const [stop, setStop] = useState(0), pos = useRef(0), over = useRef<string | null>(null);
  useStage({ from: { shot: "sky" }, pace: "quick" }, [lang]);

  const tell = () => {
    const p = pos.current, i = Math.min(LAST - 1, Math.floor(p)), f = glide(p - i), o = over.current && (p < 0.25 || p > LAST - 0.25) ? over.current : undefined;
    ask(f <= 0 ? { from: { ...at(i), over: o }, pace: o || over.current !== null ? "slow" : "quick" } : f >= 1 ? { from: { ...at(i + 1), over: o }, pace: "quick" } : { from: at(i), to: at(i + 1), t: f, pace: "quick" });
  };
  const frame = (el: HTMLElement) => (el.firstElementChild as HTMLElement).offsetHeight;
  const root = useGsap<HTMLElement>(({ scope: el }) => {
    const read = () => { const y = Math.max(0, Math.min(1, -el.getBoundingClientRect().top / (el.offsetHeight - frame(el)))) * LAST; if (Math.abs(y - pos.current) < 0.0005) return; pos.current = y; tell(); setStop(Math.round(y)); };
    const st = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom bottom", onUpdate: read, onRefresh: read });
    return () => st.kill();
  }, [lang]);
  const goTo = (i: number) => { const el = root.current!; scrollToY(el.getBoundingClientRect().top + scrollY + (i / LAST) * (el.offsetHeight - frame(el))); };
  const wide = stop === 0 || stop === LAST, lit = (slug: string | null) => { over.current = slug; tell(); };
  const order = useMemo(() => figures.map((f) => bySlug(f.slug)!), []);

  return (
    <section className="sky sees" ref={root} style={{ "--len": LAST * STEP } as React.CSSProperties} data-stop={stop} aria-label={pick(site.name)}>
      <div className="sky-frame">
        <Hits off={!wide} hold={() => pos.current > 0.3 && pos.current < LAST - 0.3}>
          {order.map((p) => (
            <Go key={p.slug} to={href(`/towers/${p.slug}`)} aria-label={`${h.enter}: ${pick(p.name)}`} onPointerEnter={(e) => { if (e.pointerType === "mouse") lit(p.slug); }} onPointerLeave={() => lit(null)} onFocus={(e) => { if (e.target.matches(":focus-visible")) lit(p.slug); }} onBlur={() => lit(null)}><span>{pick(stages[p.slug].name)}</span></Go>
          ))}
        </Hits>

        <div className={`sky-open ${stop === 0 ? "is-on" : ""}`} inert={stop !== 0}>
          <h1 className="display sky-h1"><span className="ln"><span className="ln-i">{h.h1a}</span></span> <span className="ln"><span className="ln-i">{h.h1b}</span></span></h1>
          <div className="sky-foot">
            <p>{h.lede}<small>{h.skyNote}</small></p>
            <div><button type="button" className="btn" onClick={() => goTo(1)}>{h.walk}<Arrow /></button><Go className="btn ghost" to={href("/leasing")}>{h.cta}</Go></div>
          </div>
        </div>

        {order.map((p, i) => <Panel key={p.slug} slug={p.slug} on={stop === i + 1} />)}

        <div className={`sky-end ${stop === LAST ? "is-on" : ""}`} inert={stop !== LAST}>
          <h2 className="display h2">{h.yours}</h2><LeaseLine /><p className="sky-note">{h.skyNote}</p>
        </div>

        <ol className="strand" style={{ "--at": Math.max(0, Math.min(N - 1, stop - 1)) } as React.CSSProperties} data-on={!wide || undefined}>
          {order.map((p, i) => <li key={p.slug}><button type="button" aria-current={stop === i + 1} aria-label={pick(p.name)} onClick={() => goTo(i + 1)}><span>{pick(stages[p.slug].name)}</span></button></li>)}
        </ol>
      </div>
    </section>
  );
}

function Panel({ slug, on }: { slug: string; on: boolean }) {
  const { t, pick, href, lang } = useI18n(), p = bySlug(slug)!, wa = waLink(useNeedMessage(useNeed().need, [slug]));
  return (
    <article className={`stop ${on ? "is-on" : ""}`}>
      <h2 className="display">{pick(stages[slug].name)}</h2>
      <p className="stop-tag">{pick(p.tagline)}</p>
      <dl><div><dt>{t.tower.location}</dt><dd>{pick(districts[p.district])}</dd></div><div><dt>{t.tower.spaces}</dt><dd>{p.spaceTypes.map((x) => pick(spaceTypeLabels[x])).join(lang === "ar" ? "، " : ", ")}</dd></div></dl>
      <div className="stop-go"><Go className="btn" to={href(`/towers/${slug}`)} aria-label={`${t.home.enter}: ${pick(p.name)}`}>{t.home.enter}<Arrow /></Go>
        {site.whatsapp.enabled && <a className="btn ghost" href={wa} target="_blank" rel="noopener noreferrer">{t.contact.wa}</a>}</div>
    </article>
  );
}
