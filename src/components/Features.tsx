import type { Feature } from "../data/stages";
import { useI18n } from "../lib/i18n";
import Photo from "./Photo";

/** What makes one tower recognisable, up close. Each picture is a part of a real photograph; the words say only what it shows or what the company has stated. */
export default function Features({ features, flip }: { features: Feature[]; flip: boolean }) {
  const { t, pick } = useI18n();
  return (
    <section className={`ft ${flip ? "is-flip" : ""}`} aria-labelledby="ft-h">
      <h2 id="ft-h" className="display h2 wrap">{t.tower.features}</h2>
      <ul data-lenis-prevent-horizontal="">{features.map((f) => (
        <li key={f.id}><span className="ft-pic"><Photo tone="colour" shot={{ id: f.id, focus: "50% 50%" }} fill={{ w: 32, h: 1, mw: 78, mh: 1 }} /></span><h3 className="display">{pick(f.title)}</h3><p>{pick(f.body)}</p></li>
      ))}</ul>
    </section>
  );
}
