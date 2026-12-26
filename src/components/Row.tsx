import type { CSSProperties } from "react";
import { bySlug } from "../data/properties";
import { riwaq, riwaqPhoto } from "../data/riwaq";
import { stages } from "../data/stages";
import { useI18n } from "../lib/i18n";
import Bay from "./Bay";
import Go from "./Go";

/** The seven windows, small. With `onToggle` they are the choice of towers; without it each leads to its page, the ones that fit first. Those outside `match` step back. */
export default function Row({ match, chosen = [], onToggle }: { match?: string[]; chosen?: string[]; onToggle?: (slug: string) => void }) {
  const { t, pick, href } = useI18n();
  return (
    <div className="row7" role="group" aria-label={t.map.select}>
      {(match && !onToggle ? [...riwaq].sort((a, b) => +match.includes(b.slug) - +match.includes(a.slug)) : riwaq).map(({ slug, axis }, i) => {
        const fits = !match || match.includes(slug), on = chosen.includes(slug), name = pick(bySlug(slug)!.name), style = { "--i": i } as CSSProperties;
        const inner = <><span className="bay-w"><Bay id={riwaqPhoto(slug)} axis={axis} h="min(34vh, 24rem)" eager={i < 4} /></span><span className="bay-n">{onToggle && <i className="tick" />}{pick(stages[slug].name)}</span></>;
        return onToggle
          ? <button key={slug} type="button" className="bay" style={style} aria-pressed={on} disabled={!fits} aria-label={`${t.short.keep}: ${name}`} onClick={() => onToggle(slug)}>{inner}</button>
          : <Go key={slug} className={`bay ${fits ? "" : "is-off"}`} style={style} to={href(`/towers/${slug}`)} aria-label={`${t.home.enter}: ${name}`}>{inner}</Go>;
      })}
    </div>
  );
}
