import { useState } from "react";
import { useLocation } from "react-router-dom";
import { properties } from "@data/properties";
import { useSeo } from "@shared/seo";
import { Head } from "../components/Bits";
import Lightbox, { useBox } from "../components/Lightbox";
import Photo from "../components/Photo";
import { share, shots } from "../lib/ld";
import { useWords } from "../lib/use";
export default function Gallery() {
  const { w, pick, lang } = useWords(), x = w.gallery, { state } = useLocation() as { state: { in?: boolean } | null }, [k, setK] = useState<"all" | "out" | "in">(state?.in ? "in" : "all"), [of, setOf] = useState("");
  useSeo({ title: lang === "ar" ? "صور أبراج جوهرة الشويخ من الداخل والخارج" : "Photographs of the towers, inside and out | Jawhara Al-Shuwaikh", description: lang === "ar" ? "صور خارجية وداخلية لسبعة أبراج تجارية في القبلة وشرق بمدينة الكويت." : "Exterior and interior photographs of seven commercial towers in Al-Qibla and Sharq, Kuwait City.", image: share("pearl-towers/photo-dusk") });
  const fits = (kind: string, tower: string) => shots.filter((s) => (kind === "all" || s.in === (kind === "in")) && (!tower || s.of.includes(tower))), list = fits(k, of), box = useBox(list.map((s) => s.id));
  return (
    <div className="page">
      <header className="top"><Head as="h1">{x.h1}</Head><p className="lede">{x.lead}</p>
        <div className="opts" role="group">{(["all", "out", "in"] as const).map((v) => <button key={v} type="button" className="opt" aria-pressed={k === v} disabled={!fits(v, of).length} onClick={() => setK(v)}><span>{x[v]}</span></button>)}</div>
        <div className="opts" role="group">{["", ...properties.map((p) => p.slug)].map((v) => <button key={v} type="button" className="opt is-quiet" aria-pressed={of === v} disabled={!fits(k, v).length} onClick={() => setOf(v)}><span>{v ? pick(properties.find((p) => p.slug === v)!.name) : x.any}</span></button>)}</div></header>
      <div className="wall is-page" key={k + of}>{list.map((s, i) => <button key={s.id} type="button" onClick={() => box.open(i)}><Photo id={s.id} sizes="(max-width: 700px) 50vw, 32vw" first={i < 2} /></button>)}</div>
      <Lightbox box={box} />
    </div>
  );
}
