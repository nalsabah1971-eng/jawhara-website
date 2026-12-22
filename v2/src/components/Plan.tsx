import { span, type P, type Plan as Rooms, type Thing } from "../three/plan";
import { setStage, useStage } from "../lib/stage";
import { useWords } from "../lib/use";
const path = (p: P[]) => `M${p.map(([x, z]) => `${x.toFixed(2)} ${z.toFixed(2)}`).join("L")}Z`;
const SIZE: Partial<Record<Thing["t"], [number, number]>> = { desk: [1.7, 0.8], bench: [3, 1.6], executive: [2, 0.95], sofa: [2.1, 0.85], reception: [2.6, 0.55], shelf: [2.4, 0.36] };
/** The same rooms as the model, drawn flat. Works with the keyboard and without WebGL. */
export default function Plan({ plan: p }: { plan: Rooms }) {
  const [l, t, across, deep] = span(p.ring), { suite, suiteHover } = useStage(), { w, pick } = useWords();
  return (
    <svg className="plan" viewBox={`${l - 1.2} ${t - 1.4} ${across + 2.4} ${deep + 2.8}`} role="group" aria-label={w.ex.planLabel}>
      <path className="plan-ring" d={path(p.ring)} />
      {p.suites.map((s) => (
        <path key={s.id} d={path(s.poly)} className={`plan-suite ${suite === s.id ? "is-on" : ""} ${suiteHover === s.id ? "is-over" : ""}`} role="button" tabIndex={0} aria-pressed={suite === s.id} aria-label={pick(s.name)}
          onClick={() => setStage({ suite: suite === s.id ? null : s.id })} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setStage({ suite: suite === s.id ? null : s.id }); } }} onPointerEnter={() => setStage({ suiteHover: s.id })} onPointerLeave={() => setStage({ suiteHover: null })} />
      ))}
      <g className="plan-things">{p.suites.flatMap((s) => s.things.map((t, i) => { const k = SIZE[t.t]; if (k) return <rect key={s.id + i} x={-k[0] / 2} y={-k[1] / 2} width={k[0]} height={k[1]} rx="0.12" transform={`translate(${t.x} ${t.z}) rotate(${(-(t.r ?? 0) * 180) / Math.PI})`} />; if (t.t === "round") return <circle key={s.id + i} cx={t.x} cy={t.z} r={(t.n ?? 0) > 6 ? 1.45 : 0.85} />; if (t.t === "table") return <rect key={s.id + i} x={-((t.n ?? 4) * 0.82 + 0.4) / 2} y={-0.62} width={(t.n ?? 4) * 0.82 + 0.4} height={1.25} rx="0.15" transform={`translate(${t.x} ${t.z}) rotate(${(-(t.r ?? 0) * 180) / Math.PI})`} />; return null; }))}</g>
      {p.block && <rect className="plan-core" x={p.block[0]} y={p.block[1]} width={p.block[2]} height={p.block[3]} />}
      <g className="plan-walls">{[...p.core, ...p.suites.flatMap((s) => s.walls)].map((q, i) => <line key={i} x1={q.a[0]} y1={q.a[1]} x2={q.b[0]} y2={q.b[1]} className={q.glass ? "is-glass" : ""} />)}</g>
    </svg>
  );
}
