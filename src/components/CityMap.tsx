import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { properties } from "../data/properties";
import { districts } from "../data/site";
import { useI18n } from "../lib/i18n";
import { setHandoff } from "../lib/transition";
import Picture from "./Picture";
import { Arrow } from "./Bits";

/**
 * A drawn, schematic map of the Kuwait City headland — deliberately not a third-party widget.
 * Tower positions come from each property's `coordinates` (currently district-level approximations,
 * flagged as such in the UI). Replace them in src/data/properties.ts with verified values and set
 * precision: "verified" — nothing here needs to change.
 */
const W = 1000, H = 700;
const BOX = { west: 47.94, east: 48.02, north: 29.3965 };
const PX_PER_LNG = W / (BOX.east - BOX.west);
const PX_PER_LAT = PX_PER_LNG / Math.cos((29.372 * Math.PI) / 180);
const project = (lat: number, lng: number) => [(lng - BOX.west) * PX_PER_LNG, (BOX.north - lat) * PX_PER_LAT] as const;

// Simplified shoreline (schematic). West → east along Kuwait Bay, round the headland, south along the Gulf.
const COAST: Array<[number, number]> = [
  [29.3545, 47.936], [29.3585, 47.946], [29.3655, 47.955], [29.372, 47.9625], [29.38, 47.972], [29.3865, 47.981],
  [29.3915, 47.992], [29.3897, 48.0035], [29.381, 48.0085], [29.371, 48.013], [29.358, 48.02], [29.346, 48.027],
];
// Well-known reference landmarks, for orientation only (approximate).
const LANDMARKS = [
  { lat: 29.3897, lng: 48.0033, en: "Kuwait Towers", ar: "أبراج الكويت", dx: -12, anchor: "end" as const },
  { lat: 29.379, lng: 47.9934, en: "Al Hamra Tower", ar: "برج الحمراء", dx: 12, anchor: "start" as const },
  { lat: 29.3683, lng: 47.9795, en: "Liberation Tower", ar: "برج التحرير", dx: 12, anchor: "start" as const },
];

function spline(points: Array<readonly [number, number]>) {
  let d = `M${points[0][0].toFixed(1)},${points[0][1].toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

export default function CityMap({ initial, compact = false }: { initial?: string; compact?: boolean }) {
  const { t, pick, href, lang } = useI18n();
  const [active, setActive] = useState(initial ?? properties[0].slug);
  const coast = useMemo(() => spline(COAST.map(([la, ln]) => project(la, ln))), []);
  const land = `${coast} L${W + 40},${H + 40} L-40,${H + 40} Z`;
  const current = properties.find((p) => p.slug === active)!;
  const allApprox = properties.every((p) => p.coordinates.precision !== "verified");

  return (
    <div className={`citymap ${compact ? "is-compact" : ""}`}>
      <div className="citymap-canvas">
        <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={t.map.listLabel} direction="ltr">
          <defs>
            <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
              <line x1="0" y1="0" x2="0" y2="9" stroke="currentColor" strokeWidth="0.6" opacity="0.35" />
            </pattern>
            <clipPath id="landclip"><path d={land} /></clipPath>
          </defs>
          <path d={land} className="citymap-land" />
          <g clipPath="url(#landclip)" className="citymap-grid">
            {Array.from({ length: 14 }, (_, i) => <line key={`v${i}`} x1={i * 80} y1="0" x2={i * 80 - 180} y2={H} />)}
            {Array.from({ length: 12 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 70 + 120} x2={W} y2={i * 70 - 40} />)}
          </g>
          <path d={coast} className="citymap-coast" pathLength={1} />
          <path d={coast} className="citymap-coast2" transform="translate(0,-9)" />
          <text x="150" y="150" className="citymap-water">{t.map.bay}</text>
          <text x="925" y="210" className="citymap-water" textAnchor="middle">{t.map.gulf}</text>
          {(["qibla", "sharq"] as const).map((d) => {
            const pts = properties.filter((p) => p.district === d).map((p) => project(p.coordinates.lat, p.coordinates.lng));
            const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
            return (
              <g key={d} className={`citymap-district ${current.district === d ? "is-on" : ""}`}>
                <circle cx={cx} cy={cy} r={d === "qibla" ? 96 : 78} fill="url(#hatch)" />
                <circle cx={cx} cy={cy} r={d === "qibla" ? 96 : 78} className="citymap-ring" />
                <text x={cx} y={cy + (d === "qibla" ? 128 : 108)} textAnchor="middle" className="citymap-dname">{pick(districts[d])}</text>
              </g>
            );
          })}
          {LANDMARKS.map((l) => {
            const [x, y] = project(l.lat, l.lng);
            return (
              <g key={l.en} className="citymap-landmark">
                <path d={`M${x - 5},${y}h10M${x},${y - 5}v10`} />
                <text x={x + l.dx} y={y + 4} textAnchor={l.anchor}>{lang === "ar" ? l.ar : l.en}</text>
              </g>
            );
          })}
          {properties.map((p) => {
            const [x, y] = project(p.coordinates.lat, p.coordinates.lng);
            const on = p.slug === active;
            return (
              <g
                key={p.slug} className={`citymap-pin ${on ? "is-on" : ""}`} transform={`translate(${x.toFixed(1)},${y.toFixed(1)})`}
                role="button" tabIndex={0} aria-pressed={on} aria-label={`${p.index} ${pick(p.name)}, ${pick(districts[p.district])}`}
                onClick={() => setActive(p.slug)} onMouseEnter={() => setActive(p.slug)} onFocus={() => setActive(p.slug)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(p.slug); } }}
              >
                <circle r="22" className="citymap-hit" />
                <line y1="0" y2="-30" className="citymap-stem" />
                <rect x="-13" y="-52" width="26" height="22" className="citymap-flag" />
                <text y="-36" textAnchor="middle" className="citymap-idx">{p.index}</text>
                <circle r="3.2" className="citymap-dot" />
              </g>
            );
          })}
          <g className="citymap-north" transform={`translate(${W - 60},70)`} aria-hidden="true">
            <path d="M0,-26 L7,10 L0,4 L-7,10 Z" /><text y="30" textAnchor="middle">N</text>
          </g>
        </svg>
        <p className="citymap-note">{allApprox ? t.map.note : ""}</p>
      </div>

      <div className="citymap-side">
        {!compact && (
          <ul className="citymap-list" aria-label={t.map.listLabel}>
            {(["qibla", "sharq"] as const).map((d) => (
              <li key={d}>
                <p className="label bare muted">{pick(districts[d])}</p>
                <ul>
                  {properties.filter((p) => p.district === d).map((p) => (
                    <li key={p.slug}>
                      <button className={p.slug === active ? "is-on" : ""} aria-pressed={p.slug === active} onClick={() => setActive(p.slug)} onMouseEnter={() => setActive(p.slug)}>
                        <span className="num">{p.index}</span>{pick(p.name)}
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
        <article className="citymap-card" aria-live="polite" key={current.slug}>
          <Link to={href(`/towers/${current.slug}`)} className="citymap-card-img" onClick={(e) => setHandoff(e.currentTarget, current.media.hero)} tabIndex={-1} aria-hidden="true">
            <Picture id={current.media.hero} fill sizes="(min-width: 900px) 14vw, 30vw" alt="" />
          </Link>
          <div className="citymap-card-body">
            <p className="label bare"><span className="num">{current.index}</span> · {pick(districts[current.district])}</p>
            <h3 className="display">{pick(current.name)}</h3>
            <p className="citymap-card-tag">{pick(current.tagline)}</p>
            <p className="muted citymap-card-addr">{pick(current.address)}</p>
            <div className="citymap-card-actions">
              <Link className="btn light" to={href(`/towers/${current.slug}`)}>{t.portfolio.view}<Arrow /></Link>
              <Link className="btn ghost" to={href(`/leasing?tower=${current.slug}`) + "#brief"}>{t.nav.enquire}<Arrow /></Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
