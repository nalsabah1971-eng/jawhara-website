import { pub } from "../lib/media";
import { useEffect, useMemo, useRef, useState } from "react";
import { properties } from "../data/properties";
import { site } from "../data/site";
import { stages } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { film, lazyVideo, videoAllowed } from "../lib/video";
import Go from "./Go";
import { Arrow } from "./Bits";

/**
 * The towers from the air. The section takes the colour at the edge of the take that is playing (measured by
 * tools/film.py) and the picture dissolves into it, so the footage has no frame. The name of the tower on screen
 * stands beside it, and every name in the index moves the film to that tower.
 */
export default function Film() {
  const { t, pick, href, lang } = useI18n();
  const clip = film();
  const video = useRef<HTMLVideoElement>(null);
  const ctl = useRef<ReturnType<typeof lazyVideo> | null>(null);
  const [allowed, setAllowed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [chapter, setChapter] = useState(0);
  const bar = useRef<HTMLElement>(null);
  const chapters = useMemo(() => clip?.chapters ?? [], [clip]);
  const featured = useMemo(() => properties.filter((p) => chapters.some((c) => c.slug === p.slug)), [chapters]);
  const current = properties.find((p) => p.slug === chapters[chapter]?.slug);

  useEffect(() => setAllowed(!!clip && videoAllowed()), [clip]);
  useEffect(() => {
    const v = video.current;
    if (!allowed || !clip || !v) return;
    ctl.current = lazyVideo(v, clip, setPlaying);
    const onTime = () => {
      const i = chapters.findIndex((c) => v.currentTime >= c.start && v.currentTime < c.end);
      if (i >= 0) setChapter(i);
      if (bar.current) bar.current.style.transform = `scaleX(${v.currentTime / (v.duration || clip.duration)})`;
    };
    v.addEventListener("timeupdate", onTime);
    return () => { v.removeEventListener("timeupdate", onTime); ctl.current?.dispose(); ctl.current = null; };
  }, [allowed, clip, chapters]);

  const jump = (slug: string) => {
    const c = chapters.find((x) => x.slug === slug);
    const v = video.current;
    if (!c || !v) return;
    v.currentTime = c.start + 0.05;
    setChapter(chapters.indexOf(c));
    if (v.paused) ctl.current?.toggle();
  };

  if (!clip) return null;
  return (
    <section className="film on-ink" aria-labelledby="film-title">
      {chapters.map((c, i) => <div key={i} className={`film-air ${i === chapter ? "is-on" : ""}`} style={{ background: `linear-gradient(${c.edge!.join(", ")})` }} aria-hidden="true" />)}
      <div className="film-frame">
        <img src={`${pub(clip.base)}-poster.webp`} alt="" loading="lazy" decoding="async" />
        <video ref={video} muted loop playsInline preload="none" aria-label={t.film.title} disablePictureInPicture />
      </div>
      <div className="film-text wrap">
        <h2 id="film-title">{t.film.title}</h2>
        <div className="film-now" aria-live="off">
          {current && <p className="display film-name" key={current.slug + lang}><Go to={href(`/towers/${current.slug}`)}>{pick(stages[current.slug].name)}<Arrow /></Go></p>}
          <ol className="film-index" aria-label={t.film.index}>
            {featured.map((p) => (
              <li key={p.slug}><button className={current?.slug === p.slug ? "is-on" : ""} aria-pressed={current?.slug === p.slug} onClick={() => jump(p.slug)} disabled={!allowed}>{pick(stages[p.slug].name)}</button></li>
            ))}
          </ol>
          <p className="film-tools">
            {allowed && <button className="ulink" onClick={() => ctl.current?.toggle()}>{playing ? t.film.pause : t.film.play}</button>}
            <a className="ulink" href={site.instagram} target="_blank" rel="noopener noreferrer">{t.film.more}</a>
          </p>
        </div>
      </div>
      <span className="film-bar" aria-hidden="true"><i ref={bar} /></span>
    </section>
  );
}
