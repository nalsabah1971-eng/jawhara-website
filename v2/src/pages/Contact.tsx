import { site } from "@data/site";
import { useSeo } from "@shared/seo";
import { Head } from "../components/Bits";
import Enquiry from "../components/Enquiry";
import Icon from "../components/Icon";
import { org, share } from "../lib/ld";
import { useWords, wa } from "../lib/use";
export default function Contact() {
  const { w, t, pick, lang } = useWords(), x = w.contact; useSeo({ ...t.seo.contact, image: share("al-jawhara-tower/photo-corner"), jsonLd: org(lang) });
  return (
    <div className="page"><header className="top"><Head as="h1">{x.h1}</Head><p className="lede">{x.lead}</p><div className="row"><a className="btn is-lamp" href={wa(t.wa.general)} target="_blank" rel="noopener noreferrer"><Icon n="wa" />{w.ex.ask}</a></div></header>
      <dl className="ways"><div><dt>{x.mobile}</dt><dd><a href={site.mobile.href}><bdi dir="ltr">{site.mobile.display}</bdi></a></dd></div><div><dt>{x.office}</dt><dd><a href={site.phone.href}><bdi dir="ltr">{site.phone.display}</bdi></a></dd></div><div><dt>{x.email}</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div><div><dt>{x.hq}</dt><dd>{pick(site.headquarters)} <a className="textb" href={site.maps} target="_blank" rel="noopener noreferrer">{x.dir}</a></dd></div></dl>
      <section className="enq-wrap"><Head>{x.form}</Head><Enquiry /></section>
    </div>
  );
}
