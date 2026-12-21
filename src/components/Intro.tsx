import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, lockScroll, prefersReducedMotion } from "../lib/motion";
import { finishIntro } from "../lib/intro";
import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { intro as introClip, isSmall, videoAllowed } from "../lib/video";
import { properties } from "../data/properties";
import { districts } from "../data/site";
import { Mark } from "./Bits";

const HEIGHTS = [0.62, 0.78, 0.55, 0.9, 0.84, 0.68, 0.74]; // abstract skyline, used only when video can't play
const KEY = "jawhara:visited";
const START_TIMEOUT = 2600; // ms to wait for the aerial film before falling back

/**
 * Opening sequence. A drone montage of the real towers (Jawhara's own footage, each shot captioned with its
 * tower) opens from a slit; the mark arrives over the last shot, then seven panels lift to reveal the page.
 * Returning visitors see only the last shot. Without video (Save-Data, slow start, autoplay blocked) it falls
 * back to the abstract skyline. Skippable (button or Esc), and absent with reduced motion.
 */
export default function Intro() {
  const { t, lang } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const ambient = useRef<HTMLCanvasElement>(null);
  const out = useRef<gsap.core.Timeline | null>(null);
  const main = useRef<gsap.core.Timeline | null>(null);
  const [gone, setGone] = useState(() => prefersReducedMotion());
  const [film] = useState(() => (!prefersReducedMotion() && videoAllowed() ? introClip() : null));
  const [mode, setMode] = useState<"film" | "abstract">(film ? "film" : "abstract");
  const [chapter, setChapter] = useState(-1);

  useLayoutEffect(() => {
    if (gone) { finishIntro(); return; }
    const el = root.current!;
    let returning = false;
    try { returning = !!localStorage.getItem(KEY); localStorage.setItem(KEY, "1"); } catch { /* private mode */ }
    lockScroll(true);
    let timer = 0;
    let markShown = false;
    const cleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      const end = () => { lockScroll(false); setGone(true); };
      out.current = gsap.timeline({ paused: true, onStart: finishIntro, onComplete: end })
        .to(".intro-core, .intro-caption, .intro-credit", { autoAlpha: 0, y: -24, duration: 0.45, ease: "power2.in" })
        .to(".intro-line, .intro-ambient", { autoAlpha: 0, duration: 0.3 }, "<")
        .to(".intro-col, .intro-frame", { yPercent: -101, duration: 1.05, ease: "expo.inOut", stagger: { each: 0.055, from: "center" } }, "-=0.2");

      const showMark = (delay = 0) => {
        if (markShown) return;
        markShown = true;
        gsap.timeline({ delay, defaults: { ease: "expo.out" } })
          .fromTo(".intro-core", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 })
          .from(".intro-mark", { autoAlpha: 0, y: 30, duration: 0.9 })
          .from(".intro-word .wi", { yPercent: 35, autoAlpha: 0, filter: "blur(8px)", duration: 1, stagger: 0.07, ease: "power3.out" }, 0.2);
      };

      const abstract = () => {
        setMode("abstract");
        gsap.set(".intro-frame, .intro-ambient", { autoAlpha: 0 });
        gsap.set(".intro-core", { autoAlpha: 1 });
        gsap.set(".intro-line", { scaleY: 1 });
        const m = gsap.timeline({ defaults: { ease: "expo.out" } });
        if (returning) m.from(".intro-mark", { autoAlpha: 0, y: 20, duration: 0.5 }).add(() => { out.current?.play(); }, "+=0.15");
        else m
          .from(".intro-line", { scaleY: 0, duration: 1.3, stagger: 0.08, ease: "expo.inOut" })
          .from(".intro-mark", { autoAlpha: 0, y: 30, duration: 0.9 }, 0.7)
          .from(".intro-word .wi", { yPercent: 35, autoAlpha: 0, filter: "blur(8px)", duration: 1, stagger: 0.07, ease: "power3.out" }, 1.0)
          .add(() => { out.current?.play(); }, "+=0.45");
        main.current = m;
      };

      const v = video.current;
      if (!film || !v) { abstract(); return; }

      const chapters = film.chapters ?? [];
      const lastStart = chapters.at(-1)?.start ?? 0;
      gsap.set(".intro-core", { autoAlpha: 0 });
      gsap.set(".intro-frame, .intro-ambient", { autoAlpha: 0 });
      gsap.set(".intro-frame video", { scale: 1.08 });
      gsap.set(".intro-caption, .intro-credit", { autoAlpha: 0 });
      gsap.set(".intro-line", { scaleY: 0 });

      let started = false;
      const onPlaying = () => {
        if (started) return;
        started = true;
        window.clearTimeout(timer);
        main.current = gsap.timeline({ defaults: { ease: "expo.inOut" } })
          .to(".intro-frame", { autoAlpha: 1, duration: returning ? 0.6 : 1.1, ease: "power2.out" })
          .to(".intro-frame video", { scale: 1, duration: returning ? 2.4 : 3.2, ease: "power2.out" }, 0)
          .to(".intro-ambient", { autoAlpha: 0.42, duration: 1.6, ease: "power2.out" }, 0.3)
          .to(".intro-line", { scaleY: 1, duration: 1.3, stagger: 0.08 }, 0.1)
          .to(".intro-caption, .intro-credit", { autoAlpha: 1, duration: 0.6, ease: "power2.out" }, 0.6);
        if (returning) showMark(0.3);
      };
      const onTime = () => {
        const i = chapters.findIndex((c) => v.currentTime >= c.start && v.currentTime < c.end);
        if (i >= 0) setChapter(i);
        if (v.currentTime >= lastStart) showMark();
        if (v.duration && v.currentTime >= v.duration - 0.55) out.current?.play();
      };
      const onFail = () => { if (!started) { window.clearTimeout(timer); v.pause(); abstract(); } else out.current?.play(); };

      // Wide screens: a blurred, darkened copy of the footage fills the sides (drawn small, scaled up by CSS).
      const cv = ambient.current, g = cv?.getContext("2d");
      if (cv && g && !isSmall()) {
        let raf = 0;
        const draw = () => {
          if (v.readyState >= 2) { const h = (cv.width / v.videoWidth) * v.videoHeight; g.drawImage(v, 0, (cv.height - h) / 2, cv.width, h); }
          raf = requestAnimationFrame(draw);
        };
        raf = requestAnimationFrame(draw);
        cleanups.push(() => cancelAnimationFrame(raf));
      }

      v.addEventListener("playing", onPlaying);
      v.addEventListener("timeupdate", onTime);
      v.addEventListener("ended", () => out.current?.play());
      v.addEventListener("error", onFail, true); // capture: errors fire on <source>
      cleanups.push(() => { v.removeEventListener("playing", onPlaying); v.removeEventListener("timeupdate", onTime); });

      if (returning && lastStart) v.currentTime = lastStart;
      timer = window.setTimeout(onFail, START_TIMEOUT);
      v.play().catch(onFail); // autoplay blocked (e.g. iOS Low Power Mode) -> abstract version
    }, el);

    return () => { window.clearTimeout(timer); cleanups.forEach((f) => f()); ctx.revert(); lockScroll(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (gone) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") skip(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function skip() {
    main.current?.kill();
    out.current?.timeScale(2.2).play();
  }

  if (gone) return null;
  const slug = film?.chapters?.[chapter]?.slug;
  const idx = properties.findIndex((p) => p.slug === slug);
  const tower = idx >= 0 ? properties[idx] : null;
  const small = typeof window !== "undefined" && isSmall();

  return (
    <div className={`intro intro--${mode}`} ref={root} role="presentation">
      <div className="intro-cols" aria-hidden="true">
        {HEIGHTS.map((h, i) => (
          <div className="intro-col" key={i}>
            <span className="intro-line" style={{ height: `${h * 100}%` }} />
          </div>
        ))}
      </div>
      {film && <canvas className="intro-ambient" ref={ambient} width={64} height={36} aria-hidden="true" />}
      {film && (
        <div className="intro-frame" aria-hidden="true">
          <video ref={video} muted playsInline preload="auto" poster={`${pub(film.base)}-poster.webp`} disablePictureInPicture>
            {small
              ? <source src={`${pub(film.base)}-540.mp4`} type="video/mp4" />
              : <>
                  <source src={`${pub(film.base)}-720.webm`} type="video/webm" />
                  <source src={`${pub(film.base)}-720.mp4`} type="video/mp4" />
                </>}
          </video>
        </div>
      )}
      <div className="intro-core">
        <Mark className="intro-mark" />
        <p className="intro-word display" aria-hidden="true">
          {t.intro.line.split(" ").map((w, i) => (
            <Fragment key={i}><span className="w"><span className="wi">{w}</span></span>{" "}</Fragment>
          ))}
        </p>
      </div>
      {film && mode === "film" && (
        <>
          <p className="intro-caption" aria-hidden="true">
            <span className="num">{tower ? String(idx + 1).padStart(2, "0") : "··"}</span>
            <span key={slug} className="intro-caption-name">
              {tower ? tower.name[lang] : ""}
              {tower && <small>{districts[tower.district][lang]}</small>}
            </span>
          </p>
          <span className="intro-credit label" aria-hidden="true">{t.film.source}</span>
        </>
      )}
      {mode === "abstract" && <span className="intro-count num" aria-hidden="true">07</span>}
      <button className="intro-skip label bare" onClick={skip}>{t.intro.skip}</button>
    </div>
  );
}
