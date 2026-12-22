import type { ReactNode } from "react";
import { properties } from "../data/properties";
import { skyVars, stages } from "../data/stages";
import { districts } from "../data/site";
import { useI18n } from "../lib/i18n";
import Cutout from "./Cutout";
import Go from "./Go";

interface Props { shown?: string[]; selected?: string[]; onToggle?: (slug: string) => void; eager?: boolean }

/**
 * The colonnade: seven towers side by side, each bay in its own sky, each tower whole.
 * Bays link to the towers, or (with onToggle) select them for a leasing brief. Bays that a filter
 * excludes fold shut and the rest open up.
 */
export default function Colonnade({ shown, selected, onToggle, eager }: Props) {
  const { t, pick, href } = useI18n();
  return (
    <ul className={`col ${onToggle ? "is-select" : ""}`}>
      {properties.map((p) => {
        const s = stages[p.slug], off = !!shown && !shown.includes(p.slug), on = !!selected?.includes(p.slug);
        const body: ReactNode = (
          <>
            <span className="bay-label">
              <span className="bay-name">{pick(s.name)}</span>
              <span className="bay-district">{pick(districts[p.district])}</span>
            </span>
            <span className="bay-tower" style={{ width: `${s.bay}%` }}><Cutout slug={p.slug} sizes={eager && !shown ? "(min-width: 900px) 14vw, 26vw" : "(min-width: 900px) 20vw, 50vw"} eager={eager} /></span>
            {onToggle && <span className="bay-check" aria-hidden="true">{on ? "✓" : "+"}</span>}
          </>
        );
        return (
          <li key={p.slug} className={`bay bay-${s.comp} ${off ? "is-off" : ""} ${on ? "is-on" : ""}`} style={skyVars(p.slug)} inert={off}>
            {onToggle
              ? <button type="button" className="bay-hit" aria-pressed={on} aria-label={`${on ? t.leasing.added : t.leasing.addTower}: ${pick(stages[p.slug].name)}`} onClick={() => onToggle(p.slug)}>{body}</button>
              : <Go className="bay-hit" to={href(`/towers/${p.slug}`)} aria-label={`${pick(stages[p.slug].name)}, ${pick(districts[p.district])}`}>{body}</Go>}
          </li>
        );
      })}
    </ul>
  );
}
