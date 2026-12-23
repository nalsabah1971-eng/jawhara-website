import { useEffect, useRef, useState } from "react";
import { properties } from "../data/properties";
import { districts, spaceTypeLabels } from "../data/site";
import { stages } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { setNeed, useNeedInAddress } from "../lib/need";
import { useSeo } from "../lib/seo";
import BriefLine from "../components/BriefLine";
import Go from "../components/Go";
import { Arrow } from "../components/Bits";
import { useStage } from "../stage/useStage";

/** The index of the towers. The camera goes to whichever name is under the pointer, or nearest the middle of the screen; those that do not fit the search fall back to their drawings. */
export default function Portfolio() {
  const { t, pick, href, lang } = useI18n();
  const { need, matches } = useNeedInAddress();
  const [on, setOn] = useState(0), list = useRef<HTMLUListElement>(null), mouse = useRef(0);
  useSeo({ ...t.seo.portfolio, image: pub("/og/home.jpg") });
  const [tall, setTall] = useState(false); // a phone shows the seven together above the list
  useEffect(() => { const m = matchMedia("(max-aspect-ratio: 82/100)"), f = () => setTall(m.matches); f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  const slug = properties[on].slug, fits = matches.includes(properties[on]);
  const all = matches.map((p) => p.slug).join();
  useStage({ from: { shot: `near:${slug}`, tall: "band", build: tall ? undefined : fits ? 1 : 0, match: tall ? all.split(",") : undefined }, pace: "slow" }, [slug, fits, all, tall]);
  useEffect(() => {
    const look = () => {
      if (Date.now() - mouse.current < 600) return;
      const mid = innerHeight * 0.52; let best = 0, d = 1e9;
      [...list.current!.children].forEach((el, i) => { const r = el.getBoundingClientRect(), x = Math.abs((r.top + r.bottom) / 2 - mid); if (x < d) { d = x; best = i; } });
      setOn(scrollY < 40 ? 0 : best);
    };
    addEventListener("scroll", look, { passive: true }); return () => removeEventListener("scroll", look);
  }, []);
  return (
    <div>
      <section className="idx sees">
        <header className="idx-head">
          <h1>{t.portfolio.title}</h1>
          <BriefLine need={need} onNeed={setNeed} />
          <p aria-live="polite">{matches.length ? t.portfolio.count(matches.length) : t.portfolio.noMatch}</p>
        </header>
        <ul className="idx-list" ref={list}>
          {properties.map((p, i) => (
            <li key={p.slug} className={`${matches.includes(p) ? "" : "is-off"} ${i === on ? "is-on" : ""}`} onPointerMove={(e) => { if (e.pointerType === "mouse") { mouse.current = Date.now(); setOn(i); } }}>
              <Go to={href(`/towers/${p.slug}`)} onFocus={(e) => { if (e.target.matches(":focus-visible")) setOn(i); }}>
                <span className="display idx-name">{pick(stages[p.slug].name)}</span>
                <span className="idx-info"><span>{pick(districts[p.district])}</span><span>{p.spaceTypes.filter((x) => x !== "full-floor" && x !== "headquarters").map((x) => pick(spaceTypeLabels[x])).join(lang === "ar" ? "، " : ", ")}</span></span>
              </Go>
            </li>
          ))}
        </ul>
        <Go className="btn" to={href("/leasing")}>{t.home.leaseTitle}<Arrow /></Go>
      </section>
    </div>
  );
}
