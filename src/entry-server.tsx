import { renderToString } from "react-dom/server";
import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import App from "./App";
import { head } from "./lib/seo";

/** The finished page as HTML, for tools/postbuild.mjs. `url` includes the sub-path the site is served from. */
export async function render(url: string, basename: string) {
  head.current = null;
  const tree = <StrictMode><StaticRouter location={url} basename={basename || undefined}><App /></StaticRouter></StrictMode>;
  // Settle the lazy imports first. A streamed prelude may otherwise put the footer before
  // the primary page and depend on inline JS to move a hidden fragment into place.
  const { prelude } = await prerenderToNodeStream(tree);
  for await (const _ of prelude as unknown as AsyncIterable<Uint8Array | string>) { /* drain */ }
  const html = renderToString(tree);
  if (html.includes('class="route-fallback"') || !html.includes('<h1')) throw new Error("Incomplete static route " + url);
  return { html, head: head.current };
}
export { properties } from "./data/properties";
export { landings } from "./data/landings";
