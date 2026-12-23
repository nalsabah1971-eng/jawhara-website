import type { Sign as S } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { asset } from "../lib/media";
import Photo from "./Photo";

/** What sets one tower apart, in a composition of its own. The curve of "curve" follows the line on the front of Silk Tower. */
export default function Sign({ sign }: { sign: S }) {
  const { pick } = useI18n(), { kind, ids } = sign;
  const pic = (id: string, sizes: string) => <figure><div><Photo shot={id} sizes={sizes} /></div><figcaption>{pick(asset(id).alt)}</figcaption></figure>;
  const text = <div className="sg-text"><h2 className="display h2">{pick(sign.title)}</h2><p>{pick(sign.body)}</p></div>;
  return (
    <section className={`sg is-${kind}`}>
      {kind === "curve" && <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true"><clipPath id="sg-curve" clipPathUnits="objectBoundingBox"><path d="M0 0H.8C.8 .2 .82 .28 .9 .4S1 .6 1 .74V1H0Z" /></clipPath></svg>}
      {pic(ids[0], kind === "wide" ? "100vw" : kind === "pair" ? "(min-width: 900px) 36vw, 60vw" : "(min-width: 900px) 58vw, 100vw")}
      {text}
      {ids[1] && pic(ids[1], "(min-width: 900px) 26vw, 40vw")}
    </section>
  );
}
