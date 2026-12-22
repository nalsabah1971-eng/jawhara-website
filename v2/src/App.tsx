import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { I18nProvider, stripLang } from "@shared/i18n";
import { listen, pageView, start } from "@shared/track";
import { Consent, Dock } from "./components/Bits";
import Footer from "./components/Footer";
import { Floors } from "./components/Go";
import Nav from "./components/Nav";
import StageHost from "./components/StageHost";
import { openBrief } from "./lib/brief";
import { openUnits } from "./lib/units";
import { ScrollTrigger, startScroll } from "./lib/scroll";
import Company from "./pages/Company";
import Contact from "./pages/Contact";
import Explore from "./pages/Explore";
import Gallery from "./pages/Gallery";
import Home from "./pages/Home";
import Landing from "./pages/Landing";
import Leasing from "./pages/Leasing";
import List from "./pages/List";
import Map from "./pages/Map";
import NotFound from "./pages/NotFound";
import Privacy from "./pages/Privacy";
import Tower from "./pages/Tower";
import Towers from "./pages/Towers";

const pages = [["", <Home />], ["explore/:slug?", <Explore />], ["towers", <Towers />], ["towers/:slug", <Tower />], ["map", <Map />], ["gallery", <Gallery />], ["leasing", <Leasing />], ["shortlist", <List />], ["company", <Company />], ["contact", <Contact />], ["privacy", <Privacy />], [":page", <Landing />], ["*", <NotFound />]] as const;
function Frame() {
  const { pathname } = useLocation(), path = stripLang(pathname), full = /^\/(explore|map)/.test(path);
  useEffect(() => { openBrief(); void openUnits(); startScroll(); start(); return listen(); }, []);
  useEffect(() => { const id = setTimeout(() => { pageView(); ScrollTrigger.refresh(); }, 60); return () => clearTimeout(id); }, [pathname]);
  return (
    <>
      <StageHost /><Nav />
      <main id="main" tabIndex={-1} className={full ? "is-full" : ""}><Routes>{pages.flatMap(([p, e]) => [<Route key={p} path={`/${p}`} element={e} />, <Route key={`ar${p}`} path={`/ar/${p}`} element={e} />])}</Routes></main>
      {!full && <Footer />}<Dock /><Consent /><Floors />
    </>
  );
}
export default function App() { return <I18nProvider><Frame /></I18nProvider>; }
