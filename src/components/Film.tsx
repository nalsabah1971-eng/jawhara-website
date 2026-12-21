import { pub } from "../lib/media";
import { useEffect, useMemo, useRef, useState } from "react";
import { properties } from "../data/properties";
import { districts } from "../data/site";
import { useI18n } from "../lib/i18n";
import { lines, riseOnScroll } from "../lib/reveal";
import { gsap, MQ, useGsap } from "../lib/motion";
import { film, lazyVideo, videoAllowed } from "../lib/video";
import Go from "./Go";
import { Arrow, Line } from "./Bits";

/**
 * "Seen from the air" — the homepage film, cut from the company's own Instagram reels.
 * The frame is uncovered from the ground up as the section arrives; as the film plays, the tower on
 * screen is named beside it, and every name in the index jumps the film to that tower.
 */
export default function Film() {
  const { t, pick, href, lang } = useI18n();
  const clip = film();
  const video = useRef<HTMLVideoElement>(null);
  const ctl = useRef<ReturnType<typeof lazyVideo> | null>(null);
  const [allowed, setAllowed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [progress, setProgress] = useState(0);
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
      setProgress(v.currentTime / (v.duration || clip.duration));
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

  const scope = useGsap<HTMLElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      gsap.fromTo(".film-frame", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.3, ease: "power4.inOut", scrollTrigger: { trigger: ".film-stage", start: "top 78%" } });
      riseOnScroll(".film-head > *, .film-now");
    });
  }, [lang]);

  // Animate the tower name when the cut changes.
  const nameRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!nameRef.current || !playing) return;
    lines(nameRef.current.querySelectorAll(".ln-i"), { duration: 0.7 });
  }, [chapter, playing]);

  if (!clip) return null;
  return (
    <section className="film on-ink section" ref={scope} aria-labelledby="film-title">
      <div className="wrap film-grid">
        <header className="film-head">
          <h2 id="film-title" className="display">{t.film.title}</h2>
          <p className="muted">{t.film.body}</p>
          <ol className="film-index" aria-label={t.film.index}>
            {featured.map((p) => (
              <li key={p.slug}>
                <button className={current?.slug === p.slug ? "is-on" : ""} onClick={() => jump(p.slug)} disabled={!allowed}>
                  {pick(p.name)}
                </button>
              </li>
            ))}
          </ol>
        </header>

        <div className="film-stage">
          <div className="film-frame">
            <img src={`${pub(clip.base)}-poster.webp`} alt="" loading="lazy" decoding="async" />
            <video ref={video} muted loop playsInline preload="none" aria-label={t.film.title} disablePictureInPicture />
            <span className="film-bar" aria-hidden="true"><i style={{ transform: `scaleX(${progress})` }} /></span>
            {allowed && (
              <button className="vloop-toggle film-toggle" onClick={() => ctl.current?.toggle()} aria-label={playing ? t.film.pause : t.film.play}>
                <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span>
              </button>
            )}
          </div>
          <p className="film-credit muted">{t.film.source}</p>
        </div>

        <div className="film-now" aria-live="off">
          {current && (
            <>
              <p className="display film-name" ref={nameRef}><Line>{pick(current.name)}</Line></p>
              <p>{pick(districts[current.district])}</p>
              <Go className="more" to={href(`/towers/${current.slug}`)}>{t.home.enter}<Arrow /></Go>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
