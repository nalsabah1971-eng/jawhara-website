import { useEffect, useRef, useState } from "react";
import { stages } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { useMotion } from "../lib/motion";
import { onAsk, wanted } from "./bus";
import type { Engine } from "./engine";
import type { Ask } from "./shots";
import { figures } from "./towers";

/** Without a graphics chip the picture would stutter and hold up the page: the still one is shown at once, and three.js is never fetched. */
let able: boolean | undefined;
const canDraw = () => {
  if (able === undefined && !import.meta.env.DEV) { const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true }); const info = gl?.getExtension("WEBGL_debug_renderer_info");
    able = !!gl && !/swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))); gl?.getExtension("WEBGL_lose_context")?.loseContext(); }
  return able !== false;
};

/** The picture behind the pages: one canvas for the whole site, kept from page to page so that the camera can travel between them. */
export default function Stage() {
  const { lang } = useI18n(), { reduced } = useMotion();
  const canvas = useRef<HTMLCanvasElement>(null), engine = useRef<Engine | null>(null);
  const [on, setOn] = useState(false), [born, setBorn] = useState(false), [state, setState] = useState<"wait" | "live" | "still">("wait");
  useEffect(() => { const f = () => { const w = !!wanted(); setOn(w); if (w) setBorn(true); }; f(); return onAsk(f); }, []);
  useEffect(() => {
    if (!born || !canvas.current) return;
    let gone = false;
    if (!canDraw()) { setState("still"); return; }
    import("./engine").then(({ Engine }) => {
      if (gone) return;
      try { engine.current = new Engine({ canvas: canvas.current!, base: import.meta.env.BASE_URL, rtl: lang === "ar", reduced, names: figures.map((f) => stages[f.slug].name[lang]), font: lang === "ar" ? '"Plex Arabic"' : '"Newsreader Display"', first: () => setState("live"), fail: () => setState("still") }); }
      catch { setState("still"); }
    }, () => setState("still"));
    return () => { gone = true; engine.current?.destroy(); engine.current = null; };
  }, [born, lang, reduced]);
  return <div className={`stage is-${state}`} data-on={on || undefined} aria-hidden="true">{born && <canvas key={`${lang}${reduced}`} ref={canvas} />}{state === "still" && <Still ar={lang === "ar"} />}</div>;
}

const nameOf = (a: Ask) => (a.shot.replace("tower:", "near:") + (a.hour ? `-${a.hour}` : "")).replace("near:", "near-").replace("sky-night", "far");
/** Where the browser cannot draw the picture, one taken of it earlier (tools/stills.mjs). */
function Still({ ar }: { ar: boolean }) {
  const now = () => { const w = wanted(); return w ? (w.to && (w.t ?? 0) > 0.5 ? w.to : w.from) : null; };
  const [a, setA] = useState(now);
  useEffect(() => onAsk(() => { const n = now(); if (n) setA((o) => (o && nameOf(o) === nameOf(n) && o.tall === n.tall ? o : n)); }), []);
  const name = a && nameOf(a);
  useEffect(() => { if (name) document.documentElement.dataset.sky = /night|dusk|before|far|salwa|pearl/.test(name) ? "dark deep" : "light"; }, [name]);
  if (!a) return null;
  return <picture><source media="(max-aspect-ratio: 82/100)" srcSet={pub(`/stage/still/${nameOf(a.tall ? { ...a, shot: a.tall } : a)}-tall.webp`)} /><img src={pub(`/stage/still/${name}${ar ? "-ar" : ""}.webp`)} alt="" /></picture>;
}
