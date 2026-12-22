import { useSeo } from "@shared/seo";
import { Head } from "../components/Bits";
import Go from "../components/Go";
import { useWords } from "../lib/use";
export default function NotFound() { const { t, href } = useWords(); useSeo({ title: t.notFound.title, description: t.notFound.title }); return <div className="page"><header className="top"><Head as="h1">{t.notFound.title}</Head><div className="row"><Go className="btn" to={href("/")}>{t.notFound.back}</Go></div></header></div>; }
