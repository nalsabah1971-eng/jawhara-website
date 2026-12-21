import { pub } from "../lib/media";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "../lib/i18n";
import { lazyVideo, loopFor, videoAllowed } from "../lib/video";

/** Silent background loop laid over a still. The still stays as poster and fallback. */
export default function VideoLoop({ name, className = "" }: { name: string; className?: string }) {
  const { t } = useI18n();
  const clip = loopFor(name);
  const ref = useRef<HTMLVideoElement>(null);
  const ctl = useRef<ReturnType<typeof lazyVideo> | null>(null);
  const [allowed, setAllowed] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => setAllowed(!!clip && videoAllowed()), [clip]);
  useEffect(() => {
    if (!allowed || !clip || !ref.current) return;
    ctl.current = lazyVideo(ref.current, clip, setPlaying);
    return () => { ctl.current?.dispose(); ctl.current = null; };
  }, [allowed, clip]);

  if (!clip || !allowed) return null;
  return (
    <div className={`vloop ${playing ? "is-playing" : ""} ${className}`}>
      <video ref={ref} muted loop playsInline preload="none" poster={`${pub(clip.base)}-poster.webp`} aria-hidden="true" tabIndex={-1} disablePictureInPicture />
      <button className="vloop-toggle" onClick={() => ctl.current?.toggle()} aria-label={playing ? t.film.pause : t.film.play}>
        <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span>
      </button>
    </div>
  );
}
