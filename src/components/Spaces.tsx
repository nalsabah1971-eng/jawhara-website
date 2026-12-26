import { bySlug } from "../data/properties";
import type { SpaceType } from "../data/types";
import { useI18n } from "../lib/i18n";
import { asset } from "../lib/media";
import { towersFor, useNeed } from "../lib/need";
import Ask from "./Ask";
import Go from "./Go";
import Photo from "./Photo";

/**
 * What is let, one kind at a time. A press asks about it on WhatsApp. The line under each says exactly what the picture shows and
 * leads to that building; the Pearl rooms belong to both Pearl towers. The number counts towers with this kind of space, not free units.
 */
const KINDS: { kind: SpaceType; id: string; focus: string; at: string[] }[] = [
  { kind: "office", id: "pearl-towers/ig-office", focus: "50% 60%", at: ["pearl-tower-1", "pearl-tower-2"] },
  { kind: "full-floor", id: "pearl-towers/ig-boardroom", focus: "50% 55%", at: ["pearl-tower-1", "pearl-tower-2"] },
  { kind: "headquarters", id: "salwa-tower/ig-reception", focus: "50% 60%", at: ["salwa-tower"] },
  { kind: "retail", id: "shaikha-tower/ig-retail-unit", focus: "50% 50%", at: ["shaikha-tower"] },
  { kind: "showroom", id: "salwa-tower/ig-retail-unit", focus: "50% 50%", at: ["salwa-tower"] },
  { kind: "dining", id: "al-jawhara-tower/photo-terrace", focus: "70% 100%", at: ["al-jawhara-tower"] },
];

export default function Spaces() {
  const { t, lang, pick, href } = useI18n(), s = t.home.spaces, { need } = useNeed();
  return (
    <section className="spaces" aria-labelledby="spaces-h" data-place="spaces">
      <header className="wrap spaces-head"><h2 id="spaces-h" className="display h2">{s.title}</h2><p>{s.body}</p></header>
      <ul className="wrap">{KINDS.map(({ kind, id, focus, at }) => {
        // The district and size chosen above come along when they were meant for this kind of space, or for no kind in particular.
        const kept = !need.space || need.space === kind, district = kept && towersFor({ space: kind, district: need.district }).length ? need.district : "";
        return (
          <li key={kind}>
            <Ask towers={[]} need={{ space: kind, district, area: kept ? need.area : "" }} className="spaces-a" icon={false}>
              <span className="spaces-pic"><Photo shot={{ id, focus }} tone="colour" alt="" fill={{ w: 32, h: 1, mw: 48, mh: 1 }} /></span>
              <strong>{s.kinds[kind]}</strong><span className="spaces-n">{s.towers(towersFor({ space: kind, district: "" }).length)}</span>
              <span className="spaces-go">{s.ask}</span>
            </Ask>
            <small>{s.shown} {asset(id).alt[lang]}. {at.map((slug, i) => <span key={slug}>{i > 0 && (lang === "ar" ? "، " : ", ")}<Go className="ulink" to={href(`/towers/${slug}`)}>{pick(bySlug(slug)!.name)}</Go></span>)}</small>
          </li>
        );
      })}</ul>
    </section>
  );
}
