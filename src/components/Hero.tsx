import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { properties } from "../data/properties";
import { districts } from "../data/site";
import { useI18n } from "../lib/i18n";
import { gsap, MQ, scrollToEl, useGsap } from "../lib/motion";
import { onIntroDone } from "../lib/intro";
import { pub } from "../lib/media";
import { heroFilm, isSmall, lazyVideo, videoAllowed } from "../lib/video";
import { Arrow } from "./Bits";

/**
 * Homepage hero: the towers from the air. A looping drone montage of six of the seven towers
 * (media/instagram/edl.json > hero; Jawhara's own footage, no Silk Tower footage exists), shown the way the
 * opening sequence shows it: a full-height portrait frame over a blurred wash of the same footage on wide
 * screens, full screen on phones. The tower on screen is named, with a progress bar per tower; each name
 * jumps the film to that tower. Without video (reduced motion, data saver) the poster still stands in.
 */
export default function Hero() {
  const { t, href, pick } = useI18n();
  const clip = heroFilm();
  const chapters = useMemo(() => clip?.chapters ?? [], [clip]);
  const towers = useMemo(() => chapters.map((c) => properties.find((p) => p.slug === c.slug)!).filter(Boolean), [chapters]);
  const video = useRef<HTMLVideoElement>(null);
  const ambient = useRef<HTMLCanvasElement>(null);
  const ctl = useRef<ReturnType<typeof lazyVideo> | null>(null);
  const [playing, setPlaying] = useState(false);
  const [live, setLive] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [prog, setProg] = useState(0);

  useEffect(() => {
    const v = video.current;
    if (!clip || !v || !videoAllowed()) return;
    let raf = 0;
    const onTime = () => {
      const i = chapters.findIndex((c) => v.currentTime >= c.start && v.currentTime < c.end);
      if (i < 0) return;
      setChapter(i);
      const c = chapters[i];
      setProg(Math.min(1, (v.currentTime - c.start) / (c.end - c.start)));
    };
    // Start the film only once the opening sequence has gone, so the two never decode at once.
    const off = onIntroDone(() => {
      ctl.current = lazyVideo(v, clip, setPlaying, true);
      setLive(true);
      const cv = ambient.current, g = cv?.getContext("2d");
      if (cv && g && !isSmall()) {
        const draw = () => {
          if (v.readyState >= 2 && !v.paused) { const h = (cv.width / v.videoWidth) * v.videoHeight; g.drawImage(v, 0, (cv.height - h) / 2, cv.width, h); }
          raf = requestAnimationFrame(draw);
        };
        raf = requestAnimationFrame(draw);
      }
    });
    v.addEventListener("timeupdate", onTime);
    return () => { off?.(); cancelAnimationFrame(raf); v.removeEventListener("timeupdate", onTime); ctl.current?.dispose(); ctl.current = null; };
  }, [clip, chapters]);

  const jump = (i: number) => {
    const v = video.current;
    if (!v || !chapters[i]) return;
    v.currentTime = chapters[i].start + 0.05;
    setChapter(i); setProg(0);
    if (v.paused) ctl.current?.toggle();
  };

  const scope = useGsap<HTMLElement>(({ mm, reduced }) => {
    if (reduced) return;
    gsap.set(".fh-rise", { autoAlpha: 0, y: 34, filter: "blur(12px)" });
    gsap.set(".fh-index li, .fh-now", { autoAlpha: 0, y: 20 });
    gsap.set(".fh-frame video", { scale: 1.08 });
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } })
      .to(".fh-frame video", { scale: 1, duration: 3, ease: "power2.out" }, 0)
      .to(".fh-rise", { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1.25, stagger: 0.09, clearProps: "filter" }, 0.2)
      .to(".fh-index li, .fh-now", { autoAlpha: 1, y: 0, duration: 1, stagger: 0.06, ease: "expo.out" }, 0.5);
    const off = onIntroDone(() => tl.play());

    // Scroll: the copy recedes and, on wide screens, the film frame draws back into a rounded card.
    gsap.timeline({ scrollTrigger: { trigger: ".fhero", start: "top top", end: "bottom top", scrub: 0.7 } })
      .to(".fh-copy, .fh-index, .fh-now", { y: -70, autoAlpha: 0, ease: "none" }, 0);
    mm.add(MQ.desktop, () => {
      gsap.timeline({ scrollTrigger: { trigger: ".fhero", start: "top top", end: "bottom top", scrub: 0.7 } })
        .to(".fh-frame", { scale: 0.86, borderRadius: 28, ease: "none" }, 0)
        .to(".fh-ambient", { autoAlpha: 0, ease: "none" }, 0);
    });
    return off;
  }, []);

  const current = towers[chapter];
  const poster = clip ? `${pub(clip.base)}-poster.webp` : undefined;

  return (
    <section className="fhero on-ink" ref={scope} aria-labelledby="hero-title">
      {clip && <canvas className="fh-ambient" ref={ambient} width={64} height={36} aria-hidden="true" />}
      <div className="fh-frame">
        {clip && <video ref={video} muted loop playsInline preload="none" poster={poster} aria-hidden="true" tabIndex={-1} disablePictureInPicture />}
      </div>

      <div className="fh-copy">
        <p className="label fh-rise">{t.home.eyebrow}</p>
        <h1 id="hero-title" className="display fh-title">
          <span className="fh-rise">{t.home.h1a}</span>{" "}
          <span className="fh-rise"><em>{t.home.h1b}</em></span>{" "}
          <span className="fh-rise">{t.home.h1c}</span>
        </h1>
        <p className="lede fh-rise fh-lede">{t.home.lede}</p>
        <div className="fh-actions fh-rise">
          <button className="pill light" onClick={() => scrollToEl("#collection")}>{t.home.sevenTitle}<Arrow /></button>
          <Link className="pill ghost-light" to={href("/leasing")}>{t.home.leaseCta}<Arrow /></Link>
        </div>
      </div>

      {towers.length > 0 && (
        <>
          <ol className="fh-index" aria-label={t.film.index}>
            {towers.map((p, i) => (
              <li key={p.slug} className={i === chapter ? "is-on" : ""}>
                <button onClick={() => jump(i)} aria-current={i === chapter ? "true" : undefined}>
                  <span className="num">{p.index}</span>
                  <span className="fh-name">{pick(p.name)}<small>{pick(districts[p.district])}</small></span>
                  <i className="fh-bar" aria-hidden="true"><b style={{ transform: `scaleX(${i === chapter ? prog : i < chapter ? 1 : 0})` }} /></i>
                </button>
              </li>
            ))}
          </ol>
          {current && (
            <p className="fh-now">
              <span key={current.slug} className="fh-now-name" aria-hidden="true">
                <span className="num">{current.index}</span> {pick(current.name)} <small>{pick(districts[current.district])}</small>
              </span>
              <Link to={href(`/towers/${current.slug}`)} aria-label={`${t.film.enter}: ${pick(current.name)}`}>{t.film.enter} →</Link>
            </p>
          )}
          <p className="fh-credit label bare">{t.film.source}</p>
          {live && (
            <button className="vloop-toggle fh-toggle" onClick={() => ctl.current?.toggle()} aria-label={playing ? t.film.pause : t.film.play}>
              <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span>
            </button>
          )}
        </>
      )}
    </section>
  );
}
