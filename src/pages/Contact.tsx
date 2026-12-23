import { useI18n } from "../lib/i18n";
import { asset, pub } from "../lib/media";
import { MQ, useGsap } from "../lib/motion";
import { settle } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import { site } from "../data/site";
import { useNeed } from "../lib/need";
import { useNeedMessage } from "../lib/need-message";
import { waLink } from "../lib/wa";
import Bay from "../components/Bay";
import EnquiryForm from "../components/EnquiryForm";
import { Line, Ltr } from "../components/Bits";

export default function Contact() {
  const { t, pick, lang } = useI18n(), c = t.contact;
  const { need, towers } = useNeed(), msg = useNeedMessage(need, towers);
  useSeo({ ...t.seo.contact, image: pub("/og/al-jawhara-tower.jpg") });
  const scope = useGsap<HTMLDivElement>(({ mm }) => { mm.add(MQ.motion, () => settle(".enq-head > *")); }, [lang]);
  return (
    <div ref={scope}>
      <section className="ct">
        <div className="ct-main">
          <h1 className="display page-h1"><Line>{c.title}</Line></h1>
          <p className="ct-phone display"><a href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a></p>
          <p className="ct-lede">{c.lede}</p>
          <dl className="ct-list">
            <div><dt>{c.mob}</dt><dd><a className="ulink" href={site.mobile.href}><Ltr>{site.mobile.display}</Ltr></a></dd></div>
            {site.whatsapp.enabled && <div><dt>{c.wa}</dt><dd><a className="ulink" href={waLink(msg)} target="_blank" rel="noopener noreferrer">{c.waCta}</a></dd></div>}
            <div><dt>{c.email}</dt><dd><a className="ulink" href={`mailto:${site.email}`}>{site.email}</a></dd></div>
            <div><dt>{c.hq}</dt><dd><address>{pick(site.headquarters)}</address><a className="ulink" href={site.maps} target="_blank" rel="noopener noreferrer">{t.tower.openMaps}</a></dd></div>
          </dl>
        </div>
        <div className="ct-pic"><Bay id="al-jawhara-tower/photo-corner" axis={0.46} h="100vh" alt={asset("al-jawhara-tower/photo-corner").alt[lang]} eager /></div>
      </section>
      <section className="enq" id="brief" aria-labelledby="cf-h">
        <div className="wrap enq-in"><div className="enq-head"><h2 id="cf-h" className="display h2">{t.form.title}</h2></div><EnquiryForm /></div>
      </section>
    </div>
  );
}
