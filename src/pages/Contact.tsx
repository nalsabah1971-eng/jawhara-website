import { useI18n } from "../lib/i18n";
import { riseIn, wordsIn } from "../lib/apple";
import { gsap, MQ, useGsap } from "../lib/motion";
import { useSeo } from "../lib/seo";
import { site } from "../data/site";
import EnquiryForm from "../components/EnquiryForm";
import { ArrowUpRight, Ltr, Words } from "../components/Bits";

export default function Contact() {
  const { t, pick, lang } = useI18n();
  useSeo(t.seo.contact);
  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      wordsIn(".ph-title .wi", { delay: 0.1 });
      riseIn(".ph-head > :not(h1), .ph > :not(h1):not(.ph-title)", { delay: 0.35 });
      gsap.from(".direct > *", { "--draw": 0, autoAlpha: 0, y: 24, duration: 0.9, stagger: 0.08, delay: 0.4, ease: "expo.out" });
    });
  }, [lang]);
  const rows = [
    { k: t.contact.tel, v: <Ltr>{site.phone.display}</Ltr>, href: site.phone.href },
    { k: t.contact.mob, v: <Ltr>{site.mobile.display}</Ltr>, href: site.mobile.href },
    ...(site.whatsapp.enabled ? [{ k: t.contact.wa, v: t.contact.waCta, href: `https://wa.me/${site.whatsapp.number}`, ext: true }] : []),
    { k: t.contact.email, v: site.email, href: `mailto:${site.email}` },
  ];
  return (
    <div ref={scope} className="page contact">
      <header className="ph wrap">
        <p className="label">{pick(site.division)}</p>
        <h1 className="display ph-title"><Words text={t.contact.h1} /></h1>
        <p className="lede">{t.contact.lede}</p>
      </header>
      <section className="wrap direct" aria-label={t.contact.title}>
        {rows.map((r) => (
          <a key={r.k} className="direct-row" href={r.href} {...("ext" in r ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            <span className="label bare">{r.k}</span>
            <span className="display direct-v">{r.v}</span>
            <ArrowUpRight />
          </a>
        ))}
        <div className="direct-row is-static">
          <span className="label bare">{t.contact.hq}</span>
          <address className="display direct-v">{pick(site.headquarters)}</address>
        </div>
      </section>
      <section className="brief on-paper2 section" id="brief" aria-labelledby="cform-h">
        <div className="wrap brief-grid">
          <div className="brief-head">
            <p className="label">{t.nav.enquire}</p>
            <h2 id="cform-h" className="display">{t.form.title}</h2>
          </div>
          <EnquiryForm />
        </div>
      </section>
    </div>
  );
}
