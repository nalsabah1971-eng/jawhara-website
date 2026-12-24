import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { I18nProvider, langOf, stripLang } from "./lib/i18n";
import { scrollToTop } from "./lib/motion";

import Nav from "./components/Nav";
import Footer from "./components/Footer";
import ContactBar from "./components/ContactBar";
import Consent from "./components/Consent";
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

const jump = (y:number)=>window.scrollTo({top:y,behavior:"instant"});

/** Rendered inside Suspense next to the routes, so its effects run only once the new page is really there. */
function RouteEffects() {
  const { pathname, hash, key } = useLocation();
  const type = useNavigationType();
  const prev = useRef<string | null>(null);
  const saved = useRef(new Map<string, number>());
  const ratio = useRef(0);

  useLayoutEffect(() => {
    document.documentElement.dataset.at = key; // scroll events of the new page belong to the new page
    if (prev.current === pathname) saved.current.set(key, scrollY); // same page under a new address
    if (prev.current === null || prev.current === pathname) return;
    const sameInOtherLanguage = stripLang(prev.current) === stripLang(pathname) && langOf(prev.current) !== langOf(pathname);
    if (sameInOtherLanguage) { const r = document.querySelector(".facade") && scrollY<innerHeight*.65 ? 0 : ratio.current; requestAnimationFrame(() => { jump(r * (document.documentElement.scrollHeight - innerHeight)); }); }
    else if (type === "POP") { const y = saved.current.get(key) ?? 0; scrollToTop(true); window.setTimeout(() => { jump(y); }, 60); }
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
    pageView();
  },[pathname]);
  useEffect(()=>{
    if(!hash||!/^#[a-zA-Z][-a-zA-Z0-9]*$/.test(hash))return;
    const frame=requestAnimationFrame(()=>{
      const el=document.getElementById(hash.slice(1));
      if(el){el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:"start",behavior:"instant"})}
    });
    return ()=>cancelAnimationFrame(frame);
  },[hash,pathname]);
  return null;
}
export default function App(){
  useEffect(()=>{start();return listen()},[]);
  return (
    <I18nProvider>
        <Nav />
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

    </I18nProvider>
  );
}
