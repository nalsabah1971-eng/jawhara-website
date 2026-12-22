import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, useParams } from "react-router-dom";
import { AnimatePresence, domAnimation, LazyMotion, m, useReducedMotion } from "motion/react";
import { bySlug } from "@data/properties";
import { useSeo } from "@shared/seo";
import { track } from "@shared/track";
import Go from "../components/Go";
import Icon from "../components/Icon";
import Plan from "../components/Plan";
import { show3d } from "../components/StageHost";
import { Shortlist } from "../components/Bits";
import Tag from "../components/Tag";
import { live, setStage, stage, useStage } from "../lib/stage";
import { share } from "../lib/ld";
import { num, useWords, wa } from "../lib/use";
import { useUnits } from "../lib/units";
import { sourceOf, sources } from "../three/registry";
import NotFound from "./NotFound";

export default function Explore() {
  const { slug } = useParams(), source = sourceOf(slug ?? sources[0].slug), p = bySlug(source?.slug);
  return source && p ? <Tower key={source.slug} slug={source.slug} /> : <NotFound />;
}
function Tower({ slug }: { slug: string }) {
  const { w, pick, href, lang } = useWords(), x = w.ex, source = sourceOf(slug)!, p = bySlug(slug)!, s = useStage(), [q, setQ] = useSearchParams(), calm = useReducedMotion(), [why, setWhy] = useState(false);
  const total = source.levels, level = s.level, open = level !== null, live3d = s.ready && !s.failed, flat = s.can === "ask" || s.can === "no" || s.failed;
  useSeo({ title: `${x.title} | ${lang === "ar" ? "جوهرة الشويخ" : "Jawhara Al-Shuwaikh"}`, description: w.home.openP, image: share("al-jawhara-tower/photo-corner") });

  /* the address carries the open floor, so that a floor can be sent to somebody and the browser's back button closes it */
  const read = () => { const n = Number(q.get("level")), l = Number.isInteger(n) && n >= 1 && n <= total ? n - 1 : null, a = q.get("suite") ?? ""; return { level: l, suite: l !== null && source.planOf(l)?.suites.some((r) => r.id === a) ? a : null }; };
  const mine = useRef(false);
  useEffect(() => { setStage({ mode: "explore", building: slug, hover: null, spread: false, hour: 9.3, ...read() }); mine.current = true; return () => { mine.current = false; setStage({ mode: "off", level: null, suite: null, hover: null, spread: false }); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const was = useRef(q.toString());
  useEffect(() => { if (q.toString() !== was.current) { was.current = q.toString(); setStage(read()); } }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!mine.current || stage().mode !== "explore") return; const now = read(); if (now.level === level && now.suite === s.suite) return;
    const next = new URLSearchParams(q); next.delete("level"); next.delete("suite"); if (level !== null) next.set("level", String(level + 1)); if (s.suite) next.set("suite", s.suite);
    was.current = next.toString(); setQ(next, { replace: now.level !== null && level !== null, preventScrollReset: true });
    if (level !== null && now.level !== level) track("floor_select", { tower: slug, level: level + 1 }); if (s.suite && now.suite !== s.suite) track("suite_select", { tower: slug, suite: s.suite });
  }, [level, s.suite]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === "Escape" && stage().level !== null) setStage(stage().suite ? { suite: null } : { level: null }); }; document.addEventListener("keydown", key); return () => document.removeEventListener("keydown", key); }, []);

  const rooms = useMemo(() => (level === null ? null : source.planOf(level)), [level, source]), suite = rooms?.suites.find((r) => r.id === s.suite), n = (i: number) => num(lang, i + 1), name = pick(p.name);
  // A unit is only shown on a floor of a model that has the building's real floors. Floor numbers of an illustrative model are examples.
  const real = source.standing === "measured", all = useUnits(), free = real && level !== null ? (all[slug] ?? []).filter((u) => u.available && u.floor === String(level + 1) && (!s.suite || !u.suite || u.suite === s.suite)) : [];
  const area = s.suite && free.length === 1 ? free[0].areaSqm : undefined, sqm = (v: number) => `${num(lang, v)} ${lang === "ar" ? "م²" : "m²"}`;
  const step = (d: number) => { if (level === null) return; const l = Math.min(total - 1, Math.max(0, level + d)); setStage({ level: l, suite: null }); };
  const say = (k: "msg" | "msgView") => wa(x[k](name, num(lang, (level ?? 0) + 1), suite ? pick(suite.name) : ""));
  const ease = [0.22, 1, 0.36, 1] as const, move = (dx: number, dy = 0) => ({ initial: { opacity: 0, x: dx, y: dy }, animate: { opacity: 1, x: 0, y: 0 }, exit: { opacity: 0, x: dx, y: dy }, transition: calm ? { duration: 0 } : { duration: 0.55, ease } });
  return (
    <LazyMotion features={domAnimation}>
      <div className={`ex ${open ? "is-open" : ""} ${flat ? "is-flat" : ""}`} data-place="explorer">
        <div className="ex-tags">
          {s.hover !== null && !open && <Tag kind="level" id={String(s.hover)}><b>{x.level(n(s.hover))}</b></Tag>}
          {live3d && open && rooms?.suites.map((r) => <Tag key={r.id} kind="suite" id={r.id} className={s.suite === r.id ? "is-on" : ""}><button type="button" tabIndex={-1} aria-hidden="true" onClick={() => setStage({ suite: s.suite === r.id ? null : r.id })}>{r.id}</button></Tag>)}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {!open ? (
            <m.section key="out" className="ex-intro" {...move(lang === "ar" ? 24 : -24)}>
              <h1>{name}</h1>
              <h2>{x.pick}</h2><p>{x.pickP}</p>
              <div className="row"><Go className="btn is-line" to={href(`/towers/${slug}`)}>{x.towerPage}</Go></div>
              {flat && <div className="ex-flat"><p>{s.can === "ask" && !s.failed ? x.slow3d : x.no3d}</p>{s.can === "ask" && !s.failed && <button type="button" className="btn is-line" onClick={show3d}>{x.try3d}</button>}</div>}
            </m.section>
          ) : (
            <m.section key="in" className="ex-panel" aria-live="polite" {...move(lang === "ar" ? 30 : -30, 0)}>
              <button type="button" className="ex-back" onClick={() => setStage({ level: null, suite: null })}><Icon n="back" flip />{x.back}</button>
              <div className="ex-title"><h1>{x.level(n(level))}</h1><span><button type="button" onClick={() => step(1)} disabled={level === total - 1} aria-label={x.up}><Icon n="up" /></button><button type="button" onClick={() => step(-1)} disabled={level === 0} aria-label={x.down}><Icon n="down" /></button></span></div>
              <p className="ex-of">{name}</p>
              {rooms && <Plan plan={rooms} />}
              <p className="ex-suite">{suite ? <><b>{pick(suite.name)}</b> {pick(suite.note)}</> : rooms && (real ? x.units : x.suites)}</p>
              <dl>
                <div><dt>{x.use}</dt><dd>{pick(p.propertyType)}</dd></div><div><dt>{x.area}</dt><dd>{area ? sqm(area) : x.areaV}</dd></div><div><dt>{x.avail}</dt><dd>{free.length ? free.map((u) => [u.suite ?? u.id, u.areaSqm && sqm(u.areaSqm)].filter(Boolean).join(" · ")).join(lang === "ar" ? "، " : ", ") : x.availV}</dd></div><div><dt>{x.services}</dt><dd>{pick(p.spec.services).join(lang === "ar" ? "، " : ", ")}</dd></div>
              </dl>
              <div className="ex-cta"><a className="btn is-lamp" href={say("msg")} target="_blank" rel="noopener noreferrer"><Icon n="wa" />{x.ask}</a><a className="btn is-line" href={say("msgView")} target="_blank" rel="noopener noreferrer">{x.view}</a><Shortlist slug={slug} small /></div>
              {!real && <p className="note">{x.sample}</p>}
            </m.section>
          )}
        </AnimatePresence>

        <Ruler total={total} label={x.levels} name={(i) => x.level(n(i))} show={(i) => n(i)} />

        <div className="ex-tools">
          {!open && live3d && <button type="button" className={`tool is-wide ${s.spread ? "is-on" : ""}`} aria-pressed={s.spread} onClick={() => setStage({ spread: !s.spread })}><Icon n="apart" /><span>{s.spread ? x.together : x.apart}</span></button>}
          {live3d && <><button type="button" className="tool" aria-label={x.left} onClick={() => live.nudge({ az: 0.6 })}><Icon n="left" /></button><button type="button" className="tool" aria-label={x.right} onClick={() => live.nudge({ az: -0.6 })}><Icon n="right" /></button><button type="button" className="tool" aria-label={x.zin} onClick={() => live.nudge({ zoom: 0.78 })}><Icon n="plus" /></button><button type="button" className="tool" aria-label={x.zout} onClick={() => live.nudge({ zoom: 1.28 })}><Icon n="minus" /></button><button type="button" className="tool" aria-label={x.reset} onClick={() => live.home()}><Icon n="reset" /></button>
            <label className="tool is-sun"><Icon n="sun" /><input type="range" min={6} max={21} step={0.1} value={s.hour} aria-label={x.light} aria-valuetext={`${Math.floor(s.hour)}:${String(Math.round((s.hour % 1) * 60)).padStart(2, "0")}`} onChange={(e) => setStage({ hour: Number(e.target.value) })} /></label></>}
        </div>

        <div className="ex-real"><button type="button" aria-expanded={why} onClick={() => setWhy(!why)}><b>{real ? x.real : x.illus}</b> <u>{x.illusMore}</u></button>{why && <p>{pick(source.note)}</p>}</div>
      </div>
    </LazyMotion>
  );
}
/** A measuring scale of floors. One stop for the keyboard; arrows move along it, Enter opens. Dragging a finger along it reads the floors. */
function Ruler({ total, label, name, show }: { total: number; label: string; name: (i: number) => string; show: (i: number) => string }) {
  const { level, hover } = useStage(), box = useRef<HTMLDivElement>(null), drag = useRef(false), at = hover ?? level;
  const from = (y: number) => { const b = box.current!.getBoundingClientRect(); return Math.min(total - 1, Math.max(0, total - 1 - Math.floor(((y - b.top) / b.height) * total))); };
  return (
    <div className="ruler" ref={box} role="listbox" tabIndex={0} aria-label={label} aria-activedescendant={at === null ? undefined : `lv-${at}`}
      onKeyDown={(e) => { const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if (d) { e.preventDefault(); const i = Math.min(total - 1, Math.max(0, (at ?? (d > 0 ? -1 : total)) + d)); if (level !== null) setStage({ level: i, suite: null, hover: null }); else setStage({ hover: i }); } if ((e.key === "Enter" || e.key === " ") && at !== null) { e.preventDefault(); setStage({ level: at, hover: null, suite: null }); } }}
      onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); setStage({ hover: from(e.clientY) }); }} onPointerMove={(e) => { if (drag.current || e.pointerType === "mouse") setStage({ hover: from(e.clientY) }); }} onPointerUp={(e) => { drag.current = false; setStage({ level: from(e.clientY), hover: null, suite: null }); }} onPointerCancel={() => { drag.current = false; setStage({ hover: null }); }} onPointerLeave={() => { if (!drag.current) setStage({ hover: null }); }} onBlur={() => setStage({ hover: null })}>
      {Array.from({ length: total }, (_, k) => total - 1 - k).map((i) => <div key={i} id={`lv-${i}`} role="option" aria-selected={level === i} aria-label={name(i)} className={`${at === i ? "is-at" : ""} ${level === i ? "is-on" : ""} ${(i + 1) % 5 === 0 || i === 0 ? "is-five" : ""}`}><i /><span>{show(i)}</span></div>)}
    </div>
  );
}
