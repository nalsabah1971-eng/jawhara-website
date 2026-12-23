import { useI18n } from "../lib/i18n";
import { useSeo } from "../lib/seo";
import Go from "../components/Go";
import Row from "../components/Row";
import { Arrow, Line } from "../components/Bits";

export default function NotFound() {
  const { t, href } = useI18n();
  useSeo({ title: `404 — ${t.notFound.title}`, description: t.notFound.title });
  return (
    <section className="nf wrap">
      <h1 className="display page-h1"><Line>{t.notFound.title}</Line></h1>
      <Go className="btn" to={href("/")}>{t.notFound.back}<Arrow /></Go>
      <Row />
    </section>
  );
}
