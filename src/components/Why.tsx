import { useEffect, useRef, useState } from "react";
import { useI18n } from "../lib/i18n";
import Picture from "./Picture";
import { useAhead } from "./TowerStage";

/** One photograph per reason, in the order of copy.why. */
const PICS: Array<[string, string]> = [
  ["shaikha-tower/photo-skyline", "50% 30%"], ["salwa-tower/ig-lobby", "50% 50%"], ["downtown-tower/ig-entrance", "50% 75%"],
  ["shaikha-tower/ig-facade-up", "50% 40%"], ["pearl-towers/ig-boardroom", "50% 50%"], ["pearl-towers/ig-lobby-wide", "50% 50%"],
];

/**
 * Six reasons, set like the contents page of a book. The photograph beside them follows the reader: the reason
 * nearest the middle of the screen (or under the pointer) shows its own. The text itself never waits for anything.
 */
export default function Why() {
  const { t } = useI18n();
  const [on, setOn] = useState(0);
  const ahead = useAhead();
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setOn(Number((e.target as HTMLElement).dataset.i)); }), { rootMargin: "-46% 0px -46% 0px" });
    list.current!.querySelectorAll("li").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);
  return (
    <section className="why section" aria-labelledby="why-h">
      <div className="why-pics" aria-hidden="true">
        {PICS.map(([id, focus], i) => <div key={id} className={`why-pic ${i <= on ? "is-on" : ""}`}><Picture id={id} fill focus={focus} ahead={ahead} sizes="(min-width: 900px) 42vw, 100vw" alt="" /></div>)}
      </div>
      <div className="why-text">
        <h2 id="why-h" className="why-head display">{t.home.whyTitle}</h2>
        <ol className="why-list" ref={list}>
          {t.why.map(([title, body], i) => (
            <li key={title} data-i={i} className={i === on ? "is-on" : ""} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOn(i); }}>
              <h3 className="display">{title}</h3><p>{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
