import { useI18n } from "../lib/i18n";
import { useSeo } from "../lib/seo";
import Colonnade from "../components/Colonnade";
import Go from "../components/Go";
import { Arrow } from "../components/Bits";

export default function NotFound() {
  const { t, href } = useI18n();
  useSeo({ title: `404 — ${t.notFound.title}`, description: t.notFound.title });
  return (
    <div className="page pf">
      <header className="pf-head wrap"><h1 className="display page-h1">{t.notFound.title}</h1><Go className="btn" to={href("/")}>{t.notFound.back}<Arrow /></Go></header>
      <Colonnade />
    </div>
  );
}
