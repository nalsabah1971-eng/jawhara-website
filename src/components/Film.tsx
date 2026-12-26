import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";

export interface Reel { seek: (at: number) => void }

/**
 * A silent film (tools/film.py). Its first frame stands there as a picture; the film itself is fetched and played only while it is in sight, and stops for good at a
 * press. With reduced motion, or a visitor who saves data, it waits for the press.
 */
export default function Film({ name, label, onTime, ref }: { name: string; label: string; onTime?: (at: number) => void; ref?: Ref<Reel> }) {
  const { t } = useI18n(), box = useRef<HTMLDivElement>(null), v = useRef<HTMLVideoElement>(null), stopped = useRef(false), [on, setOn] = useState(false);
  const load = () => { const el = v.current!; if (!el.getAttribute("src")) el.src = pub(`/media/video/${name}-${el.clientWidth * Math.min(devicePixelRatio, 3) > 800 ? 1080 : 720}.mp4`); return el; };
  const play = () => { const el = load(); el.muted = true; el.play().catch(() => { /* not allowed: the picture and the button stay */ }); };
  useImperativeHandle(ref, () => ({ seek: (at) => { stopped.current = false; const el = load(), go = () => { el.currentTime = at + 0.05; play(); }; if (el.readyState) go(); else { el.addEventListener("loadedmetadata", go, { once: true }); el.load(); } } }));
  useEffect(() => {
    const save = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    stopped.current = matchMedia("(prefers-reduced-motion: reduce)").matches || !!save;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.current?.pause(); else if (!stopped.current) play(); }, { threshold: 0.35 });
    io.observe(box.current!); return () => io.disconnect();
  }, [name]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="film" ref={box}>
      <img src={pub(`/media/video/${name}-poster.webp`)} alt="" width={720} height={1280} loading="lazy" decoding="async" />
      <video ref={v} muted loop playsInline disablePictureInPicture preload="none" aria-label={label} onPlay={() => setOn(true)} onPause={() => setOn(false)} onTimeUpdate={(e) => onTime?.(e.currentTarget.currentTime)} />
      <button type="button" aria-label={`${on ? t.film.pause : t.film.play}: ${label}`} onClick={() => { stopped.current = on; if (on) v.current!.pause(); else play(); }}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{on ? <path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="2.4" /> : <path d="M8 4.5v15l12-7.5z" fill="currentColor" />}</svg>
      </button>
    </div>
  );
}
