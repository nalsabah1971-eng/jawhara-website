// Not part of the site: a bare page for making the still pictures (npm run dev → /lab.html).
import { createRoot } from "react-dom/client"; import Stage from "./three/Stage"; import { live, setStage, stage } from "./lib/stage";
Object.assign(window, { live, setStage, stage }); setStage({ mode: "home" }); createRoot(document.getElementById("root")!).render(<Stage rtl={location.search === "?rtl"} still={location.search !== "?start"} />);
