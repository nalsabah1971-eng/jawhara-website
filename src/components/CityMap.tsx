import { useState } from "react";
import { properties } from "../data/properties";
import { stages } from "../data/stages";
import { districts } from "../data/site";
import type { District } from "../data/types";
import { useI18n } from "../lib/i18n";
import city from "../data/city.json";
import Go from "./Go";

/**
 * Kuwait City drawn from its real district boundaries (tools/city_map.py, © OpenStreetMap contributors).
 * The company has not supplied surveyed coordinates, so towers are listed in their district and never pinned
 * to an invented spot. The active district takes the sky of the active tower.
 */
const LABEL: Record<District, [number, number]> = { qibla: [300, 462], sharq: [545, 262] };

export default function CityMap({ tower }: { tower?: string }) {
  const { t, pick, href } = useI18n();
  const [active, setActive] = useState(tower ?? properties[0].slug);
  const cur = properties.find((p) => p.slug === active)!;
  const pickFirst = (d: District) => { if (cur.district !== d) setActive(properties.find((p) => p.district === d)!.slug); };
  return (
    <div className={`map ${tower ? "is-single" : ""}`}>
      <div className="map-canvas">
        <svg viewBox="110 20 780 640" direction="ltr" aria-hidden="true">
          <g className="map-land">{city.land.map((d) => <path key={d.slice(0, 30)} d={d} />)}</g>
          {(["qibla", "sharq"] as const).map((d) => (
            <g key={d} className={`map-district ${cur.district === d ? "is-on" : ""}`} onClick={tower ? undefined : () => pickFirst(d)}>
              <path d={city[d]} style={cur.district === d ? { fill: stages[active].sky[0] } : undefined} />
            </g>
          ))}
          {(["qibla", "sharq"] as const).map((d) => (
            <text key={d} x={LABEL[d][0]} y={LABEL[d][1]} className="map-label" textAnchor="middle" style={cur.district === d && stages[active].tone === "white" ? { fill: "#fff" } : undefined}>{pick(districts[d])}</text>
          ))}
          <text x="225" y="120" className="map-water">{t.map.bay}</text>
        </svg>
        <p className="map-note">{t.map.note}</p>
      </div>
      {!tower && (
        <div className="map-list">
          {(["qibla", "sharq"] as const).map((d) => (
            <div key={d}>
              <h3>{pick(districts[d])}</h3>
              <ul>
                {properties.filter((p) => p.district === d).map((p) => (
                  <li key={p.slug} className={p.slug === active ? "is-on" : ""} onMouseEnter={() => setActive(p.slug)} onFocus={() => setActive(p.slug)}>
                    <Go to={href(`/towers/${p.slug}`)}><span className="map-name display">{pick(p.name)}</span><span className="map-addr">{pick(p.address)}</span></Go>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
