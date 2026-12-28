import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/** When something is measured, a visitor who has not answered yet sees the question: its room is made before the first paint, so nothing jumps (Consent.tsx). */
const measured = ["VITE_GTM_ID", "VITE_GA4_ID", "VITE_GADS_ID", "VITE_META_PIXEL_ID", "VITE_CLARITY_ID"].some((k) => process.env[k]);
const ask: Plugin = {
  name: "ask",
  transformIndexHtml: () => measured ? [{ tag: "script", injectTo: "head-prepend", children: `try{if(!localStorage.getItem("jawhara:consent"))document.documentElement.classList.add("asking")}catch(e){}` }] : [],
};

export default defineConfig({
  base: process.env.VITE_BASE || "/",
  plugins: [react(), ask],
  build: { target: "es2022", chunkSizeWarningLimit: 900 },
});
