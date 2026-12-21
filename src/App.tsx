import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { I18nProvider } from "./lib/i18n";
import { MotionProvider, ScrollTrigger, scrollToTop } from "./lib/motion";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import Intro from "./components/Intro";
import LevelRail from "./components/LevelRail";
import Home from "./pages/Home";

const Portfolio = lazy(() => import("./pages/Portfolio"));
const Tower = lazy(() => import("./pages/Tower"));
const Leasing = lazy(() => import("./pages/Leasing"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));

const pages = [
  { path: "", el: <Home /> },
  { path: "portfolio", el: <Portfolio /> },
  { path: "towers/:slug", el: <Tower /> },
  { path: "leasing", el: <Leasing /> },
  { path: "about", el: <About /> },
  { path: "contact", el: <Contact /> },
];

function RouteEffects() {
  const { pathname, hash } = useLocation();
  const first = useRef(true);
  const mounted = useRef(false);
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!hash) scrollToTop(true);
  }, [pathname, hash]);
  useEffect(() => {
    // Move focus to the new page's heading for keyboard / screen-reader users, then re-measure.
    const h = document.querySelector<HTMLElement>("main h1");
    if (h && mounted.current) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    mounted.current = true;
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(id);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <I18nProvider>
      <MotionProvider>
        <RouteEffects />
        <Intro />
        <Nav />
        <LevelRail />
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
          </Suspense>
        </main>
        <Footer />
      </MotionProvider>
    </I18nProvider>
  );
}
