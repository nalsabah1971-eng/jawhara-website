import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./styles/base.css";
import "./styles/chrome.css";
import "./styles/home.css";
import "./styles/pages.css";
import "./styles/riwaq.css";
import "./styles/facade.css";
import "./styles/atlas.css";
import "./styles/edition.css";
import App from "./App";

function recover(img: HTMLImageElement) {
  if (img.closest(".negative") || img.dataset.recovery === "unavailable") return;
  const picture = img.closest("picture");
  if (picture && !img.dataset.recovery) {
    img.dataset.recovery = "webp";
    picture.querySelectorAll("source").forEach(source => source.removeAttribute("srcset"));
    img.removeAttribute("srcset");
    img.src = img.src;
    return;
  }
  img.dataset.recovery = "unavailable";
  const label = document.documentElement.lang === "ar" ? "الصورة غير متاحة" : "Photograph unavailable";
  img.src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400"><rect width="100%" height="100%" fill="#17374e"/><text x="300" y="200" fill="white" font-family="sans-serif" font-size="16" text-anchor="middle">'+label+'</text></svg>');
}
window.addEventListener("error", e => { if(e.target instanceof HTMLImageElement) recover(e.target); }, true);
for (const img of Array.from(document.images)) if (img.complete && !img.naturalWidth) recover(img);

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>
);
// Every known address is a finished page already (tools/postbuild.mjs); only 404.html arrives empty.
if (root.firstElementChild) hydrateRoot(root, app); else createRoot(root).render(app);
