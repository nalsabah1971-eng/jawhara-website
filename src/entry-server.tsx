import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import App from "./App";
import { head } from "./lib/seo";

/** The finished page as HTML, for tools/postbuild.mjs. `url` includes the sub-path the site is served from. */
export async function render(url: string, basename: string) {
  head.current = null;
  const { prelude } = await prerenderToNodeStream(<StrictMode><StaticRouter location={url} basename={basename || undefined}><App /></StaticRouter></StrictMode>);
  let html = "";
  for await (const chunk of prelude as unknown as AsyncIterable<Uint8Array | string>) html += chunk;
  return { html, head: head.current };
}
export { properties } from "./data/properties";
export { landings } from "./data/landings";
