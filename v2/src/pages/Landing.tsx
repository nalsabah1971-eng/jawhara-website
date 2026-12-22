import { useParams } from "react-router-dom";
import { landings } from "@data/landings";
import { site } from "@data/site";
import { useSeo } from "@shared/seo";
import { Head } from "../components/Bits";
import Finder from "../components/Finder";
import Icon from "../components/Icon";
import Photo from "../components/Photo";
import { org, share } from "../lib/ld";
import { briefText, useWords, wa } from "../lib/use";
import { EMPTY } from "../lib/brief";
import NotFound from "./NotFound";
export default function Landing() { const { page } = useParams(), l = landings.find((x) => x.slug === page); return l ? <Page key={l.slug} slug={l.slug} /> : <NotFound />; }
function Page({ slug }: { slug: string }) {
  const l = landings.find((x) => x.slug === slug)!, { w, pick, lang } = useWords(); useSeo({ ...pick(l.seo), image: share(l.picture.id), jsonLd: org(lang) });
  return (
    <div className="page land"><header className="tw-top"><div className="tw-pic"><Photo id={l.picture.m ?? l.picture.id} sizes="(max-width: 900px) 100vw, 46vw" first /></div><div className="tw-text"><Head as="h1">{pick(l.h1)}</Head><p className="lede">{pick(l.lead)}</p><div className="row"><a className="btn is-lamp" href={wa(briefText({ ...EMPTY, space: l.need.space ?? "", district: l.need.district ?? "" }, lang))} target="_blank" rel="noopener noreferrer"><Icon n="wa" />{w.ex.ask}</a><a className="btn is-line" href={site.phone.href}><Icon n="call" /><bdi dir="ltr">{site.phone.display}</bdi></a></div></div></header>
      <section className="three">{pick(l.body).map(([h, p]) => <div key={h}><h2>{h}</h2><p>{p}</p></div>)}</section>
      <Finder preset={{ space: l.need.space ?? "", district: l.need.district ?? "" }} />
    </div>
  );
}
