import { landings } from "@data/landings";
import { properties } from "@data/properties";
import { site } from "@data/site";
import { pub } from "@shared/media";
import { measured } from "@shared/track";
import { useWords } from "../lib/use";
import Go from "./Go";
export default function Footer() {
  const { t, pick, href } = useWords();
  return (
    <footer className="foot" data-place="footer">
      <div className="foot-in">
        <div className="foot-co"><img src={pub("/brand/mark.png")} alt="" width="56" height="56" loading="lazy" /><p>{pick(site.name)}</p><p>{pick(site.headquarters)}</p></div>
        <ul>{properties.map((p) => <li key={p.slug}><Go to={href(`/towers/${p.slug}`)}>{pick(p.name)}</Go></li>)}</ul>
        <ul>{landings.map((l) => <li key={l.slug}><Go to={href(`/${l.slug}`)}>{pick(l.h1)}</Go></li>)}</ul>
        <ul><li><a href={site.phone.href}><bdi dir="ltr">{site.phone.display}</bdi></a></li><li><a href={site.mobile.href}><bdi dir="ltr">{site.mobile.display}</bdi></a></li><li><a href={`mailto:${site.email}`}>{site.email}</a></li><li><a href={site.instagram} target="_blank" rel="noopener noreferrer">{t.footer.instagram}</a></li></ul>
      </div>
      <div className="foot-end"><span>© {new Date().getFullYear()} {pick(site.name)}. {t.footer.rights}</span><span><Go to={href("/privacy")}>{t.footer.privacy}</Go>{measured && <button type="button" onClick={() => window.dispatchEvent(new Event("jawhara:consent"))}>{t.footer.cookies}</button>}</span></div>
    </footer>
  );
}
