import { site } from "@data/site";
import { useSeo } from "@shared/seo";
import { measured } from "@shared/track";
import { Head } from "../components/Bits";
import { share } from "../lib/ld";
import { useWords } from "../lib/use";
export default function Privacy() {
  const { t, w } = useWords(), p = t.privacy; useSeo({ ...t.seo.privacy, image: share("al-jawhara-tower/photo-avenue") });
  const rows = [p.always[0], w.keep, ...p.always.slice(2), ...(site.enquiryEndpoint ? p.service : p.handoff), ...(measured ? p.measured : p.unmeasured), ...p.rights];
  return <div className="page"><header className="top"><Head as="h1">{p.title}</Head><p className="lede">{p.lede}</p></header><section className="prose">{rows.map(([h, x]) => <div key={h}><h2>{h}</h2><p>{x}</p></div>)}<p><a href={`mailto:${site.email}`}>{site.email}</a></p></section></div>;
}
