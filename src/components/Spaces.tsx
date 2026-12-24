import type { SpaceType } from "../data/types";
import { useI18n } from "../lib/i18n";
import { asset } from "../lib/media";
import { towersFor } from "../lib/need";
import Go from "./Go";
import Photo from "./Photo";
import { Arrow } from "./Bits";

/** What is let, with real photographs of such rooms. The line under each says exactly what the picture shows; the number counts towers with this kind of space, not free units. */
const KINDS: Array<[SpaceType, string, string]> = [["office", "pearl-towers/ig-office", "50% 60%"], ["headquarters", "pearl-towers/ig-executive", "50% 45%"], ["retail", "shaikha-tower/ig-retail-unit", "50% 50%"], ["dining", "al-jawhara-tower/photo-terrace", "70% 100%"]];

export default function Spaces() {
  const { t, lang, href } = useI18n(), s = t.home.spaces;
  return (
    <section className="spaces" aria-labelledby="spaces-h">
      <header className="wrap spaces-head"><h2 id="spaces-h" className="display h2">{s.title}</h2><p>{s.body}</p></header>
      <ul className="wrap">{KINDS.map(([kind, id, focus], i) => (
        <li key={kind}><Go to={`${href("/leasing")}?space=${kind}`}>
          <span className="spaces-pic"><Photo shot={{ id, focus }} tone="colour" alt="" fill={{ w: 24, h: 1, mw: 48, mh: 1 }} /></span>
          <strong>{s.kinds[i]}</strong><span className="spaces-n">{s.towers(towersFor({ space: kind, district: "" }).length)}<Arrow /></span>
          <small>{s.shown} {asset(id).alt[lang]}</small>
        </Go></li>))}
      </ul>
    </section>
  );
}
