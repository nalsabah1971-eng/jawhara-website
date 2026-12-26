import { useEffect, useState } from "react";
import { useI18n } from "../lib/i18n";
import { NONE, isSet, query, setNeed, towersFor, useNeed, type Need } from "../lib/need";
import { track } from "../lib/track";
import Ask, { useAsk } from "./Ask";
import BriefLine from "./BriefLine";
import Go from "./Go";
import { Arrow } from "./Bits";

/** The sentence, and WhatsApp with exactly that in the message. `preset`: what the page is about, shown from the first paint. */
export default function LeaseLine({ preset }: { preset?: Partial<Need> }) {
  const { t, href } = useI18n(), ask = useAsk();
  const kept = useNeed(), [ready, setReady] = useState(!preset);
  useEffect(() => setReady(true), []);
  const need = ready ? kept.need : { ...NONE, ...preset }, n = towersFor(need).length, q = query(need);
  return (
    <div className="lline">
      <BriefLine need={need} onNeed={setNeed} onEnter={() => window.open(ask({ need, towers: [] }), "_blank", "noopener")} />
      <div className="lline-go">
        <Ask need={need} towers={[]} className="btn is-big">{t.tower.wa}</Ask>
        <Go className="more" to={href("/leasing") + (q ? `?${q}` : "")} onClick={() => track("property_search", { ...need })}>{isSet({ ...need, area: "" }) ? t.home.leaseCtaN(n) : t.home.leaseCta}<Arrow /></Go>
      </div>
    </div>
  );
}
