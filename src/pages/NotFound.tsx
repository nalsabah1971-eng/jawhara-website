import { properties } from "../data/properties";
import { stages } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { useSeo } from "../lib/seo";
import Go from "../components/Go";
import { Arrow, Line } from "../components/Bits";
import { useStage } from "../stage/useStage";

export default function NotFound() {
  const { t, href, pick } = useI18n();
  useSeo({ title: `404 — ${t.notFound.title}`, description: t.notFound.title });
  useStage({ from: { shot: "band", hour: "before", build: 0 }, pace: "slow" }, []); // not built: only the drawing
  return (
    <section className="nf sees">
      <h1 className="display page-h1"><Line>{t.notFound.title}</Line></h1>
      <Go className="btn" to={href("/")}>{t.notFound.back}<Arrow /></Go>
      <ul>{properties.map((p) => <li key={p.slug}><Go className="ulink" to={href(`/towers/${p.slug}`)}>{pick(stages[p.slug].name)}</Go></li>)}</ul>
    </section>
  );
}
