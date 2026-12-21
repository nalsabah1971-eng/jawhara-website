import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { gsap, MQ, useGsap } from "../lib/motion";
import { lines, rise } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import { skyVars } from "../data/stages";
import { site } from "../data/site";
import Cutout from "../components/Cutout";
import EnquiryForm from "../components/EnquiryForm";
import { Line, Ltr } from "../components/Bits";

export default function Contact() {
  const { t, pick, lang } = useI18n(), c = t.contact;
  useSeo({ ...t.seo.contact, image: pub("/og/al-jawhara-tower.jpg") });
  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      lines(".page-h1 .ln-i", { delay: 0.1 }); rise(".ct-lede, .ct-list > *", { delay: 0.35 });
      gsap.fromTo(".ct-tower .cut", { yPercent: 40 }, { yPercent: 0, duration: 1.5, ease: "power4.out", delay: 0.15 });
    });
  }, [lang]);
  return (
    <div ref={scope}>
      <section className="ct">
        <div className="ct-main wrap">
          <h1 className="display page-h1"><Line>{c.title}</Line></h1>
          <p className="ct-lede">{c.lede}</p>
          <dl className="ct-list">
            <div><dt>{c.tel}</dt><dd className="display"><a href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a></dd></div>
            <div><dt>{site.whatsapp.enabled ? `${c.mob}, ${c.wa}`.replace(",", lang === "ar" ? "،" : ",") : c.mob}</dt>
              <dd className="display"><a href={site.mobile.href}><Ltr>{site.mobile.display}</Ltr></a></dd>
              {site.whatsapp.enabled && <dd><a className="ulink" href={`https://wa.me/${site.whatsapp.number}`} target="_blank" rel="noopener noreferrer">{c.waCta}</a></dd>}</div>
            <div><dt>{c.email}</dt><dd><a className="ulink" href={`mailto:${site.email}`}>{site.email}</a></dd></div>
            <div><dt>{c.hq}</dt><dd><address>{pick(site.headquarters)}</address></dd></div>
          </dl>
        </div>
        <div className="ct-tower" style={skyVars("al-jawhara-tower")}><Cutout slug="al-jawhara-tower" sizes="(min-width: 900px) 30vw, 50vw" eager alt={lang === "ar" ? "برج الجوهرة" : "Al Jawhara Tower"} /></div>
      </section>
      <section className="tw-lease section" id="brief" aria-labelledby="cf-h">
        <div className="wrap tw-lease-in"><div className="tw-lease-head"><h2 id="cf-h" className="display tw-h">{t.form.title}</h2></div><EnquiryForm /></div>
      </section>
    </div>
  );
}
