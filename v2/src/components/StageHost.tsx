import { Component, lazy, Suspense, useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { stripLang } from "@shared/i18n";
import { track } from "@shared/track";
import { gate } from "../lib/gate";
import { setStage, stage, useStage } from "../lib/stage";
import { calm, useWords } from "../lib/use";

const Stage = lazy(() => import("../three/Stage"));
class Safe extends Component<{ children: ReactNode }, { bad: boolean }> { state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; } componentDidCatch() { setStage({ failed: true }); } render() { return this.state.bad ? null : this.props.children; } }
export const show3d = () => { try { sessionStorage.setItem("jawhara:3d", "1"); } catch { /* private mode */ } setStage({ can: "yes" }); };

/** Stills of the model stand in until it runs, and instead of it where it cannot. */
const still = (n: string) => `${import.meta.env.BASE_URL}stills/${n}`;
function Still({ n, on, first, side = "" }: { n: string; on: boolean; first?: boolean; /** "-ar": the building on the left, for right-to-left pages */ side?: string }) {
  return <picture className={on ? "is-on" : ""}><source media="(max-aspect-ratio: 17/20)" srcSet={still(`${n}-tall.webp`)} /><img src={still(`${n}-wide${side}.webp`)} alt="" loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} /></picture>;
}
/** The one 3D model, behind every page that shows it. */
export default function StageHost() {
  const { pathname } = useLocation(), path = stripLang(pathname), s = useStage(), { dir, w } = useWords();
  const where = path === "/" ? "home" : path.startsWith("/explore") ? "explore" : path.startsWith("/map") ? "map" : "off", wanted = where !== "off";
  useEffect(() => {
    if (!wanted || stage().can !== "wait") return; let id = 0;
    const go = () => { id = window.setTimeout(() => { const g = gate(); setStage({ can: g }); }, 60); };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
    return () => { clearTimeout(id); window.removeEventListener("load", go); };
  }, [wanted]);
  useEffect(() => { if (s.ready) track("model_open", { page: where }); }, [s.ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const side = dir === "rtl" ? "-ar" : "", live = s.ready && !s.failed, stuck = s.can === "ask" || s.can === "no" || s.failed;
  return (
    <div className={`stage is-${where} ${live ? "is-live" : ""} ${s.chapter === 3 && where === "home" ? "is-night" : s.chapter === 2 && where === "home" ? "is-city" : ""}`} aria-hidden={where === "explore" ? undefined : "true"}>
      {!live && (
        <div className="stills">
          {where === "home" && <><img className={`is-on is-first ${stuck ? "is-gone" : ""}`} src={still("start.webp")} alt="" fetchPriority="high" />{stuck && <><Still n="hero" on first side={side} /><Still n="open" on={s.chapter === 1} side={side} /><Still n="city" on={s.chapter === 2} /><Still n="night" on={s.chapter === 3} side={side} /></>}</>}
          {where === "explore" && <Still n="explore" on first />}
        </div>
      )}
      {s.can === "yes" && !s.failed && <Safe><Suspense fallback={null}><div className="stage-gl"><Stage rtl={dir === "rtl"} still={calm()} /></div></Suspense></Safe>}
      {wanted && where !== "home" && s.can !== "ask" && s.can !== "no" && !s.failed && !s.ready && <p className="stage-wait" role="status"><span>{w.ex.loading}</span></p>}
    </div>
  );
}
