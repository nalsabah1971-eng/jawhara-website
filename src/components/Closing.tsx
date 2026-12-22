import { site } from "../data/site";
import { useI18n } from "../lib/i18n";
import LeaseLine from "./LeaseLine";
import { Ltr } from "./Bits";

/** The last thing on every reading page: say what is needed. */
export default function Closing() {
  const { t } = useI18n();
  return (
    <section className="closing" data-place="closing" aria-labelledby="closing-h">
      <div className="wrap closing-in">
        <h2 id="closing-h" className="closing-h">{t.home.leaseTitle}</h2>
        <LeaseLine />
        <p className="closing-note">{t.home.leaseBody} <a className="ulink" href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a></p>
      </div>
    </section>
  );
}
