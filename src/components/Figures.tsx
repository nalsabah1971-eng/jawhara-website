import { useI18n } from "../lib/i18n";

/** Counts that can be checked against the list of towers, and one service named in the company profile. */
export default function Figures() {
  const { t } = useI18n();
  return <dl className="figures">{t.home.facts.map(([n, l]) => <div key={l}><dt>{l}</dt><dd className="display">{n}</dd></div>)}</dl>;
}
