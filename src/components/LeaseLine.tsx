import { useState } from "react";
import { districts, site, spacePhrases } from "../data/site";
import { useI18n } from "../lib/i18n";
import { waLink } from "../lib/wa";
import BriefLine, { type Need } from "./BriefLine";
import Go from "./Go";
import { Arrow } from "./Bits";

/** The need, as a WhatsApp message in the visitor's language. */
export function useNeedMessage(need: Need) {
  const { t, pick, lang } = useI18n();
  if (!need.space && !need.district && !need.area) return t.wa.general;
  const and = lang === "ar" ? " أو " : " or ", space = need.space ? pick(spacePhrases[need.space]) : t.home.anySpace;
  return t.wa.need(space, need.district ? pick(districts[need.district]) : Object.values(districts).map((d) => pick(d)).join(and), need.area);
}

/** From a sentence to the matching towers, or straight to the leasing team. */
export default function LeaseLine() {
  const { t, href } = useI18n();
  const [need, setNeed] = useState<Need>({ space: "", district: "", area: "" });
  const q = new URLSearchParams(Object.entries(need).filter(([, v]) => v)).toString(), msg = useNeedMessage(need);
  return (
    <div className="lline">
      <BriefLine need={need} onNeed={setNeed} />
      <div className="lline-go">
        <Go className="btn" to={href("/leasing") + (q ? `?${q}` : "")}>{t.home.leaseCta}<Arrow /></Go>
        {site.whatsapp.enabled && <a className="ulink" href={waLink(msg)} target="_blank" rel="noopener noreferrer">{t.home.leaseWa}</a>}
      </div>
    </div>
  );
}
