import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { bySlug } from "../data/properties";
import { riwaq, riwaqPhoto } from "../data/riwaq";
import { districts, site, spaceTypeLabels } from "../data/site";
import { stages } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { prefersReducedMotion, scrollToY } from "../lib/motion";
import { setTowers, useNeed } from "../lib/need";
import { useNeedMessage } from "../lib/need-message";
import { track } from "../lib/track";
import { waLink } from "../lib/wa";
import Bay from "./Bay";
import Go from "./Go";
import { Arrow } from "./Bits";

const H = "44vw"; // the windows are never drawn higher than this on a wide screen (riwaq.css)

/**
 * The opening of the site and its tower explorer in one: an arcade of seven windows, each a whole photograph of one tower under one sky.
 * Touch a window and it opens; the words below it change to that tower. Nothing depends on scrolling, on a video or on WebGL.
 */
export default function Riwaq() {
  const { t, pick, href, lang } = useI18n(), h = t.home;
  const [on, setOn] = useState<number | null>(null), [seen, setSeen] = useState<number[]>([]);
  const row = useRef<HTMLDivElement>(null), root = useRef<HTMLElement>(null), swipe = useRef<number | null>(null);
  const open = (i: number | null) => {
    setOn(i);
    if (i === null) return;
    setSeen((s) => (s.includes(i) ? s : [...s, i]));
    track("tower_open", { tower: riwaq[i].slug });
    if (scrollY > 8 && innerWidth < 900) scrollToY(0);
  };
  const step = (n: number) => open(((on ?? 0) + n + riwaq.length) % riwaq.length);
  useEffect(() => { // Escape closes the window, from anywhere in the arcade
    if (on === null) return;
    const key = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") { const i = on; setOn(null); row.current?.querySelectorAll<HTMLElement>(".bay")[i]?.focus({ preventScroll: true }); } };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [on]);
  const keys = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
    const all = [...row.current!.querySelectorAll<HTMLElement>(".bay")], at = all.indexOf(document.activeElement as HTMLElement); if (at < 0) return;
    e.preventDefault(); const k = (at + d * (lang === "ar" ? -1 : 1) + all.length) % all.length; all[k].focus({ preventScroll: true }); if (on !== null) open(k);
  };
  // On a phone the open window grows out of the one that was touched.
  const from = (i: number): CSSProperties => {
    const el = row.current?.querySelectorAll<HTMLElement>(".bay-w")[i], box = row.current; if (!el || !box || prefersReducedMotion()) return {};
    const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(), pc = (x: number, w: number) => `${Math.max(0, (x / w) * 100).toFixed(2)}%`;
    return { "--from": `inset(${pc(a.top - b.top, b.height)} ${pc(b.right - a.right, b.width)} ${pc(b.bottom - a.bottom, b.height)} ${pc(a.left - b.left, b.width)})` } as CSSProperties;
  };

  return (
    <section className={`rw ${on !== null ? "is-open" : ""}`} ref={root} aria-label={pick(site.name)} data-place="opening">
      <div className="rw-row" ref={row} role="group" aria-label={t.map.select} onKeyDown={keys}
        onTouchStart={(e) => { swipe.current = e.touches[0].clientX; }} onTouchEnd={(e) => { if (on === null || swipe.current === null) return; const d = e.changedTouches[0].clientX - swipe.current; if (Math.abs(d) > 46) step((d < 0 ? 1 : -1) * (lang === "ar" ? -1 : 1)); }}>
        {riwaq.map(({ slug, axis, wide }, i) => (
          <button key={slug} type="button" className={`bay ${on === i ? "is-on" : ""}`} aria-expanded={on === i} aria-controls="rw-say" aria-label={pick(bySlug(slug)!.name)} style={{ "--i": i } as CSSProperties} onClick={() => open(on === i ? null : i)}>
            <span className="bay-w"><Bay id={riwaqPhoto(slug)} axis={axis} h={`min(66vh, ${H})`} eager />{wide && seen.includes(i) && <Bay id={wide.id} axis={wide.axis} h={`min(66vh, ${H})`} eager className="is-wide" />}</span>
            <span className="bay-n">{pick(stages[slug].name)}</span>
          </button>
        ))}
        <Go className="bay-all" to={href("/portfolio")}><span>{h.allTowers}</span><Arrow /></Go>
        {on !== null && (() => { const b = riwaq[on]; return <div className="rw-big" key={b.slug} style={from(on)} aria-hidden="true" onClick={() => open(null)}><Bay id={b.wide?.id ?? riwaqPhoto(b.slug)} axis={b.wide?.axis ?? b.axis} h="110vw" eager /></div>; })()}
      </div>

      <div className="rw-say" id="rw-say" aria-live="polite">
        <div className="rw-open" inert={on !== null}>
          <h1 className="display rw-h1"><span className="ln"><span className="ln-i">{h.h1a}</span></span> <span className="ln"><span className="ln-i">{h.h1b}</span></span></h1>
          <div className="rw-side"><p>{h.lede}</p><div className="rw-go"><Go className="btn" to={href("/leasing")}>{h.cta}<Arrow /></Go><Go className="btn ghost" to={href("/portfolio")}>{h.allTowers}</Go></div></div>
        </div>
        {on !== null && <Panel key={riwaq[on].slug} slug={riwaq[on].slug} step={step} close={() => open(null)} />}
      </div>
    </section>
  );
}

function Panel({ slug, step, close }: { slug: string; step: (n: number) => void; close: () => void }) {
  const { t, pick, href, lang } = useI18n(), p = bySlug(slug)!, { need, towers } = useNeed(), wa = waLink(useNeedMessage(need, [slug])), kept = towers.includes(slug);
  return (
    <article className="rw-tower">
      <div className="rw-t">
        <h2 className="display">{pick(stages[slug].name)}</h2>
        <p>{pick(p.tagline)}</p>
      </div>
      <dl><div><dt>{t.tower.location}</dt><dd>{pick(districts[p.district])}</dd></div><div><dt>{t.tower.spaces}</dt><dd>{p.spaceTypes.map((x) => pick(spaceTypeLabels[x])).join(lang === "ar" ? "، " : ", ")}</dd></div></dl>
      <div className="rw-act">
        <Go className="btn" to={href(`/towers/${slug}`)} aria-label={`${t.home.enter}: ${pick(p.name)}`}>{t.home.enter}<Arrow /></Go>
        {site.whatsapp.enabled && <a className="btn ghost" href={wa} target="_blank" rel="noopener noreferrer">{t.contact.wa}</a>}
        <button type="button" className="keep" aria-pressed={kept} onClick={() => setTowers(kept ? towers.filter((s) => s !== slug) : [...towers, slug])}>{kept ? t.short.kept : t.short.keep}</button>
        <span className="lb-ctl"><button type="button" aria-label={t.tower.prevPhoto} onClick={() => step(-1)}><span className="is-back"><Arrow /></span></button><button type="button" aria-label={t.tower.nextPhoto} onClick={() => step(1)}><Arrow /></button><button type="button" aria-label={t.nav.close} onClick={close}><svg viewBox="0 0 12 12" width="13" aria-hidden="true"><path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.2" /></svg></button></span>
      </div>
    </article>
  );
}
