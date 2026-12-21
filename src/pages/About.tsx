import { Link } from "react-router-dom";
import { properties } from "../data/properties";
import { useI18n } from "../lib/i18n";
import { gsap, MQ, useGsap } from "../lib/motion";
import { useSeo } from "../lib/seo";
import Picture from "../components/Picture";
import { Arrow, Words } from "../components/Bits";

const CHAPTER_IMAGES = [properties[0], properties[5], properties[1]]; // real towers, captioned by name

export default function About() {
  const { t, href, pick, lang } = useI18n();
  useSeo(t.seo.about);
  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      gsap.from(".ph-title .wi", { yPercent: 115, duration: 1.2, stagger: 0.05, ease: "expo.out", delay: 0.1 });
      gsap.utils.toArray<HTMLElement>(".chapter").forEach((c) => {
        gsap.fromTo(c.querySelector(".chapter-img"), { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: c, start: "top 78%" } });
        gsap.from(c.querySelectorAll(".chapter-text > *"), { autoAlpha: 0, y: 30, duration: 1, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 74%" } });
      });
      gsap.from(".values li", { "--draw": 0, autoAlpha: 0, y: 20, duration: 0.9, stagger: 0.07, ease: "expo.out", scrollTrigger: { trigger: ".values", start: "top 80%" } });
      gsap.fromTo(".quote .wi", { opacity: 0.16 }, { opacity: 1, stagger: 0.4, ease: "none", scrollTrigger: { trigger: ".quote", start: "top 80%", end: "bottom 55%", scrub: 0.4 } });
    });
    mm.add(MQ.desktop, () => {
      gsap.utils.toArray<HTMLElement>(".chapter-img .pic").forEach((el) => gsap.fromTo(el, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }));
    });
  }, [lang]);

  return (
    <div ref={scope} className="page about">
      <header className="ph wrap">
        <p className="label">{t.about.title}</p>
        <h1 className="display ph-title"><Words text={t.about.h1} /></h1>
        <p className="lede">{t.about.lede}</p>
      </header>

      <div className="chapters wrap">
        {t.about.chapters.map(([label, title, body], i) => (
          <section className="chapter" key={label}>
            <figure className="chapter-img">
              <Picture id={CHAPTER_IMAGES[i].media.hero} fill sizes="(min-width: 900px) 24vw, 60vw" />
              <figcaption><span className="num">{CHAPTER_IMAGES[i].index}</span> {pick(CHAPTER_IMAGES[i].name)}</figcaption>
            </figure>
            <div className="chapter-text">
              <p className="label"><span className="num">0{i + 1}</span> {label}</p>
              <h2 className="display">{title}</h2>
              <p className="lede">{body}</p>
            </div>
          </section>
        ))}
      </div>

      <section className="quote on-ink section">
        <p className="display wrap"><Words text={t.about.quote} /></p>
      </section>

      <section className="section wrap">
        <p className="label">{t.about.valuesLabel}</p>
        <ol className="values">
          {t.about.values.map(([title, body], i) => (
            <li key={title}><span className="num">0{i + 1}</span><h3 className="display">{title}</h3><p>{body}</p></li>
          ))}
        </ol>
        <div className="about-cta">
          <Link className="btn" to={href("/portfolio")}>{t.home.allTowers}<Arrow /></Link>
          <Link className="btn ghost" to={href("/contact")}>{t.nav.contact}<Arrow /></Link>
        </div>
      </section>
    </div>
  );
}
