import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/alexandria/wght.css";
import "./styles/site.css";
import App from "./App";
const root = document.getElementById("root")!, app = <StrictMode><BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "") || undefined}><App /></BrowserRouter></StrictMode>;
if (root.firstElementChild) hydrateRoot(root, app); else createRoot(root).render(app);
