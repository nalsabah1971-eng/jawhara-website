import { site } from "../data/site";
import { useI18n } from "../lib/i18n";
import Ask from "./Ask";
import { Ltr } from "./Bits";

/** The last thing on every reading page: ask, or come and see. */
export default function Closing() {
  const { t } = useI18n();
  return (
    <section className="closing" data-place="closing" aria-labelledby="closing-h">
      <div className="wrap closing-in">
        <h2 id="closing-h" className="display h2">{t.home.leaseTitle}</h2>
        <p className="closing-note">{t.home.leaseBody} <Ltr>{site.whatsapp.display}</Ltr></p>
        <p className="closing-go"><Ask className="btn is-big">{t.tower.wa}</Ask><Ask intent="viewing" className="more ulink" icon={false}>{t.tower.viewing}</Ask></p>
      </div>
    </section>
  );
}
