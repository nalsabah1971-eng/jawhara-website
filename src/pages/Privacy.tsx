import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { useSeo } from "../lib/seo";
import { site } from "../data/site";
import { measured } from "../lib/track";
import { Line } from "../components/Bits";

export default function Privacy() {
  const { t } = useI18n(), p = t.privacy;
  useSeo({ ...t.seo.privacy, image: pub("/og/home.jpg") });
  const parts = [...p.always, ...(site.enquiryEndpoint ? p.service : p.handoff), ...(measured ? p.measured : p.unmeasured), ...p.rights];
  return (
    <section className="prv wrap">
      <h1 className="ls-h1"><Line>{p.title}</Line></h1>
      <p className="display h3">{p.lede}</p>
      <dl className="spec">{parts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p><a className="ulink" href={`mailto:${site.email}`}>{site.email}</a></p>
    </section>
  );
}
