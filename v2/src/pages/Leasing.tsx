import { useSeo } from "@shared/seo";
import { Head } from "../components/Bits";
import Finder from "../components/Finder";
import { share } from "../lib/ld";
import { useWords } from "../lib/use";
export default function Leasing() {
  const { w, t } = useWords(); useSeo({ ...t.seo.leasing, image: share("downtown-tower/photo-rooftop") });
  return <div className="page"><header className="top"><Head as="h1">{w.leasing.h1}</Head><p className="lede">{w.leasing.lead}</p></header><Finder /></div>;
}
