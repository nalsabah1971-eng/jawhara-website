import { Link } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import { useSeo } from "../lib/seo";
import { Arrow } from "../components/Bits";

export default function NotFound() {
  const { t, href } = useI18n();
  useSeo({ title: `404 — ${t.notFound.title}`, description: t.notFound.title });
  return (
    <div className="page notfound wrap">
      <p className="display notfound-num num" aria-hidden="true">404</p>
      <h1 className="display">{t.notFound.title}</h1>
      <Link className="btn" to={href("/")}>{t.notFound.back}<Arrow /></Link>
    </div>
  );
}
