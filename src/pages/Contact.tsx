import { useI18n } from "../lib/i18n";
import { asset, pub } from "../lib/media";
import { MQ, useGsap } from "../lib/motion";
import { settle } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import { site } from "../data/site";
import Ask, { AskPanel } from "../components/Ask";
import Bay from "../components/Bay";
import { Line, Ltr } from "../components/Bits";

/** One number, for every tower. */
export default function Contact() {
  const { t, pick, lang } = useI18n(), c = t.contact;
  useSeo({ ...t.seo.contact, image: pub("/og/al-jawhara-tower.jpg") });
  const scope = useGsap<HTMLDivElement>(({ mm }) => { mm.add(MQ.motion, () => settle(".ask-in > *")); }, [lang]);
  return (
    <div ref={scope}>
      <section className="ct" data-place="contact">
        <div className="ct-main">
          <h1 className="display page-h1"><Line>{c.wa}</Line></h1>
          <p className="ct-phone display"><Ask className="" icon={false} label={`${t.tower.wa}: ${site.whatsapp.display}`}><Ltr>{site.whatsapp.display}</Ltr></Ask></p>
          <p className="ct-lede">{c.lede}</p>
          <p className="ct-go"><Ask className="btn is-big">{t.tower.wa}</Ask></p>
          <dl className="ct-list">
            <div><dt>{c.hq}</dt><dd><address>{pick(site.headquarters)}</address><a className="ulink" href={site.maps} target="_blank" rel="noopener noreferrer">{t.tower.openMaps}</a></dd></div>
          </dl>
        </div>
        <div className="ct-pic"><Bay id="al-jawhara-tower/photo-corner" axis={0.46} h="100vh" alt={asset("al-jawhara-tower/photo-corner").alt[lang]} eager /></div>
      </section>
      <AskPanel id="brief" />
    </div>
  );
}
