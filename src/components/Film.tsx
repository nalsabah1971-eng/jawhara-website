import { useEffect, useMemo, useRef, useState } from "react";
import { bySlug } from "../data/properties";
import { site } from "../data/site";
import { stages } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { film, lazyVideo, videoAllowed } from "../lib/video";
import Go from "./Go";
import { Arrow } from "./Bits";

/** The company, and its towers from the air. The footage is shown at the size it was filmed for, printed like the photographs. */
export default function Film() {
  const { t, pick, href, lang } = useI18n(), h = t.home;
  const clip = film();
  const video = useRef<HTMLVideoElement>(null), ctl = useRef<ReturnType<typeof lazyVideo> | null>(null);
  const [allowed, setAllowed] = useState(false), [playing, setPlaying] = useState(false), [chapter, setChapter] = useState(0);
  const chapters = useMemo(() => clip?.chapters ?? [], [clip]);

  useEffect(() => setAllowed(!!clip && videoAllowed()), [clip]);
  useEffect(() => {
    const v = video.current; if (!allowed || !clip || !v) return;
    ctl.current = lazyVideo(v, clip, setPlaying);
    const onTime = () => { const i = chapters.findIndex((c) => v.currentTime >= c.start && v.currentTime < c.end); if (i >= 0) setChapter(i); };
    v.addEventListener("timeupdate", onTime);
    return () => { v.removeEventListener("timeupdate", onTime); ctl.current?.dispose(); ctl.current = null; };
  }, [allowed, clip, chapters]);
  const jump = (i: number) => { const v = video.current; if (!v) return; v.currentTime = chapters[i].start + 0.05; setChapter(i); if (v.paused) ctl.current?.toggle(); };

  if (!clip) return null;
  return (
    <section className="air" aria-labelledby="air-h">
      <div className="air-frame">
        <img src={`${pub(clip.base)}-poster.webp`} alt="" loading="lazy" />
        {allowed && <video ref={video} muted loop playsInline preload="none" disablePictureInPicture aria-label={t.film.title} />}
      </div>
      <div className="air-text">
        <h2 id="air-h" className="display h2">{h.companyTitle}</h2>
        <p className="lead">{t.about.lede}</p>
        <Go className="more" to={href("/about")}>{h.companyCta}<Arrow /></Go>
        <div className="air-index" role="group" aria-label={t.film.index}>
          <p>{t.film.title}</p>
          {chapters.map((c, i) => <button key={c.slug} type="button" disabled={!allowed} aria-pressed={i === chapter} onClick={() => jump(i)}>{pick(stages[bySlug(c.slug)!.slug].name)}</button>)}
          <p className="air-ctl">{allowed && <button type="button" onClick={() => ctl.current?.toggle()}>{playing ? t.film.pause : t.film.play}</button>}<a href={site.instagram} target="_blank" rel="noopener noreferrer" lang={lang}>{t.film.more}</a></p>
        </div>
      </div>
    </section>
  );
}
