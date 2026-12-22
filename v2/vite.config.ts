import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  base: process.env.VITE_BASE || "/",
  plugins: [react()],
  resolve: { alias: { "@data": at("../src/data"), "@shared": at("../src/lib") }, dedupe: ["react", "react-dom", "react-router-dom"] },
  server: { fs: { allow: [at("..")] } },
  build: { target: "es2022", chunkSizeWarningLimit: 1400 },
});
