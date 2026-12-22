import { useEffect, useState, type ReactNode } from "react";
import { bySlug } from "../data/properties";
import { cutOf, skyVars, stages } from "../data/stages";
import { districts } from "../data/site";
import { useI18n } from "../lib/i18n";
import Cutout from "./Cutout";
import Go from "./Go";
import { Arrow, Line } from "./Bits";

/**
 * One tower, full screen, on the sky it was photographed against. Its name stands behind it.
 * The composition (.comp-*) is chosen per tower in data/stages.ts: a slender tower is climbed, a sculpted one
 * is brought close, a twin faces its twin.
 * On the homepage it is a chapter; on the tower page (`children`) it is the header.
 */
export default function TowerStage({ slug, children }: { slug: string; children?: ReactNode }) {
  const { t, pick, href } = useI18n();
  const p = bySlug(slug)!, s = stages[slug], page = !!children;
  const ahead = useAhead();
  const Name = page ? "h1" : "h2";
  return (
    <section className={`stage comp-${s.comp} ${page ? "is-page" : ""}`} data-slug={slug} style={{ ...skyVars(slug), "--r": cutOf(slug).ratio } as React.CSSProperties} aria-label={pick(p.name)}>
      <Name className="stage-name display" aria-label={pick(p.name)}><Line>{pick(s.name)}</Line></Name>
      <div className="stage-tower"><Cutout slug={slug} sizes="(min-width: 900px) 45vw, 80vw" eager={page} ahead={ahead} alt={pick(p.name)} /></div>
      <div className="stage-info">
        <p className="stage-tag">{pick(p.tagline)}</p>
        {children ?? (
          <>
            <p className="stage-addr">{pick(districts[p.district])}</p>
            <Go className="more" to={href(`/towers/${slug}`)}>{t.home.enter}<Arrow /></Go>
          </>
        )}
      </div>
    </section>
  );
}

/** Every tower of the homepage is fetched as soon as the opening has loaded, so a fast scroll never meets an empty sky. */
export function useAhead() {
  const [ahead, setAhead] = useState(false);
  useEffect(() => { const go = () => window.setTimeout(() => setAhead(true), 300); if (document.readyState === "complete") { const id = go(); return () => clearTimeout(id); } addEventListener("load", go, { once: true }); return () => removeEventListener("load", go); }, []);
  return ahead;
}

/** The Pearl development: two towers, two skies, one screen. */
export function TwinStage({ slugs }: { slugs: [string, string] }) {
  const { t, pick, href } = useI18n();
  const ahead = useAhead();
  return (
    <section className="stage twins" aria-label={slugs.map((s) => pick(bySlug(s)!.name)).join(", ")}>
      {slugs.map((slug) => {
        const p = bySlug(slug)!;
        return (
          <div className="twin" key={slug} data-slug={slug} style={skyVars(slug)}>
            <h2 className="stage-name display" aria-label={pick(p.name)}><Line>{pick(stages[slug].name)}</Line></h2>
            <div className="stage-tower"><Cutout slug={slug} sizes="(min-width: 900px) 32vw, 50vw" ahead={ahead} alt={pick(p.name)} /></div>
            <div className="stage-info">
              <p className="stage-tag">{pick(p.tagline)}</p>
              <Go className="more" to={href(`/towers/${slug}`)}>{t.home.enter}<Arrow /></Go>
            </div>
          </div>
        );
      })}
    </section>
  );
}
