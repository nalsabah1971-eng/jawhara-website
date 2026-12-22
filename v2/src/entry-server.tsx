import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import { head } from "@shared/seo";
import App from "./App";
export async function render(url: string, basename: string) {
  head.current = null; const { prelude } = await prerenderToNodeStream(<StrictMode><StaticRouter location={url} basename={basename || undefined}><App /></StaticRouter></StrictMode>);
  let html = ""; for await (const chunk of prelude as unknown as AsyncIterable<Uint8Array | string>) html += chunk; return { html, head: head.current };
}
export { properties } from "@data/properties";
export { landings } from "@data/landings";
