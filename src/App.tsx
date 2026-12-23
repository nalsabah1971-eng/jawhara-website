import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { I18nProvider, langOf, stripLang } from "./lib/i18n";
import { MotionProvider, ScrollTrigger, getLenis, scrollToTop } from "./lib/motion";
import { uncover } from "./lib/transition";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import ContactBar from "./components/ContactBar";
import Consent from "./components/Consent";
import Stage from "./stage/Stage";
import { toneOf } from "./stage/useStage";
import Home from "./pages/Home";
import { landings } from "./data/landings";
import { listen, pageView, start } from "./lib/track";

const Portfolio = lazy(() => import("./pages/Portfolio"));
const Tower = lazy(() => import("./pages/Tower"));
const Leasing = lazy(() => import("./pages/Leasing"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Landing = lazy(() => import("./pages/Landing"));
const Privacy = lazy(() => import("./pages/Privacy"));
const NotFound = lazy(() => import("./pages/NotFound"));

const pages = [
  { path: "", el: <Home /> },
  { path: "portfolio", el: <Portfolio /> },
  { path: "towers/:slug", el: <Tower /> },
  { path: "leasing", el: <Leasing /> },
  { path: "about", el: <About /> },
  { path: "contact", el: <Contact /> },
  { path: "privacy", el: <Privacy /> },
  ...landings.map((l) => ({ path: l.slug, el: <Landing key={l.slug} landing={l} /> })),
];

const jump = (y: number) => { const l = getLenis(); if (l) { l.resize(); l.scrollTo(y, { immediate: true, force: true }); } else window.scrollTo(0, y); };

/** Rendered inside Suspense next to the routes, so its effects run only once the new page is really there. */
function RouteEffects() {
  const { pathname, hash, key } = useLocation();
  const type = useNavigationType();
  const prev = useRef<string | null>(null);
  const saved = useRef(new Map<string, number>());
  const ratio = useRef(0);

  useLayoutEffect(() => { if (!document.documentElement.dataset.sky || prev.current === null) document.documentElement.dataset.sky = toneOf(pathname); }, [pathname]);
  useLayoutEffect(() => {
    document.documentElement.dataset.at = key; // scroll events of the new page belong to the new page
    if (prev.current === pathname) saved.current.set(key, scrollY); // same page under a new address
    if (prev.current === null || prev.current === pathname) return;
    const sameInOtherLanguage = stripLang(prev.current) === stripLang(pathname) && langOf(prev.current) !== langOf(pathname);
    if (sameInOtherLanguage) { const r = ratio.current; requestAnimationFrame(() => { ScrollTrigger.refresh(); jump(r * (document.documentElement.scrollHeight - innerHeight)); }); }
    else if (type === "POP") { const y = saved.current.get(key) ?? 0; scrollToTop(true); window.setTimeout(() => { ScrollTrigger.refresh(); jump(y); }, 60); }
    else if (!hash) scrollToTop(true);
  }, [pathname, hash, key, type]);

  useEffect(() => {
    const on = () => { if (document.documentElement.dataset.at !== key) return; saved.current.set(key, scrollY); ratio.current = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight); };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [key]);

  useEffect(() => {
    if (prev.current !== null && prev.current !== pathname) {
      const h = document.querySelector<HTMLElement>("main h1"); // keyboard and screen-reader users land on the new page
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    }
    prev.current = pathname;
    uncover();
    pageView();
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    return () => window.clearTimeout(id);
  }, [pathname]);
  return null;
}

/** The other pages are fetched while the visitor reads, so that opening one never waits for the network. */
function prefetch() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (c?.saveData) return;
  void import("./pages/Tower"); void import("./pages/Leasing"); void import("./pages/Portfolio"); void import("./pages/About"); void import("./pages/Contact");
}

export default function App() {
  useEffect(() => {
    start();
    const off = listen(); let id = 0;
    const later = () => { id = window.setTimeout(prefetch, 3500); };
    if (document.readyState === "complete") later(); else window.addEventListener("load", later, { once: true });
    return () => { off(); clearTimeout(id); window.removeEventListener("load", later); };
  }, []);
  return (
    <I18nProvider>
      <MotionProvider>
        <Nav />
        <Stage />
        <main id="main">
          <Suspense fallback={<div className="route-fallback" aria-hidden="true" />}>
            <Routes>
              {["/", "/ar"].map((base) => (
                <Route key={base} path={base}>
                  {pages.map((p) => (p.path ? <Route key={p.path} path={p.path} element={p.el} /> : <Route key="index" index element={p.el} />))}
                  <Route path="*" element={<NotFound />} />
                </Route>
              ))}
            </Routes>
            <RouteEffects />
          </Suspense>
        </main>
        <Footer />
        <ContactBar />
        <Consent />
      </MotionProvider>
    </I18nProvider>
  );
}
