import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { site } from "../data/site";
import { useI18n } from "../lib/i18n";
import { NONE, isSet, query, setNeed, towersFor, useNeed, type Need } from "../lib/need";
import { useNeedMessage } from "../lib/need-message";
import { track } from "../lib/track";
import { waLink } from "../lib/wa";
import BriefLine from "./BriefLine";
import Go from "./Go";
import { Arrow } from "./Bits";

/** From a sentence to the matching towers, or straight to the leasing team. `preset`: what the page is about, shown from the first paint. */
export default function LeaseLine({ preset }: { preset?: Partial<Need> }) {
  const { t, href } = useI18n(), nav = useNavigate();
  const kept = useNeed(), [ready, setReady] = useState(!preset);
  useEffect(() => setReady(true), []);
  const need = ready ? kept.need : { ...NONE, ...preset }, n = towersFor(need).length, q = query(need), to = href("/leasing") + (q ? `?${q}` : "");
  const msg = useNeedMessage(need), found = () => track("property_search", { ...need });
  return (
    <div className="lline">
      <BriefLine need={need} onNeed={setNeed} onEnter={() => { found(); nav(to); }} />
      <div className="lline-go">
        <Go className="btn" to={to} onClick={found}>{isSet({ ...need, area: "" }) ? t.home.leaseCtaN(n) : t.home.leaseCta}<Arrow /></Go>
        {site.whatsapp.enabled && <a className="btn ghost" href={waLink(msg)} target="_blank" rel="noopener noreferrer" aria-label={t.home.leaseWa}><span className="is-long">{t.home.leaseWa}</span><span className="is-short">{t.contact.wa}</span></a>}
      </div>
    </div>
  );
}
