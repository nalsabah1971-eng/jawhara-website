import { site } from "@data/site";
import { useSeo } from "@shared/seo";
import { Head } from "../components/Bits";
import Icon from "../components/Icon";
import { org, share } from "../lib/ld";
import { useWords, wa } from "../lib/use";
export default function Contact() {
  const { w, t, pick, lang } = useWords(), x = w.contact; useSeo({ ...t.seo.contact, image: share("al-jawhara-tower/photo-corner"), jsonLd: org(lang) });
  return (
    <div className="page"><header className="top"><Head as="h1">{x.h1}</Head><p className="lede">{x.lead}</p><div className="row"><a className="btn is-lamp" href={wa(t.wa.general)} target="_blank" rel="noopener noreferrer"><Icon n="wa" />{w.ex.ask}</a></div></header>
      <dl className="ways"><div><dt>{w.wa}</dt><dd><a href={wa(t.wa.general)} target="_blank" rel="noopener noreferrer"><bdi dir="ltr">{site.whatsapp.display}</bdi></a></dd></div><div><dt>{x.hq}</dt><dd>{pick(site.headquarters)} <a className="textb" href={site.maps} target="_blank" rel="noopener noreferrer">{x.dir}</a></dd></div></dl>
    </div>
  );
}
