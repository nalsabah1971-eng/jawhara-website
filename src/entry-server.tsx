import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import App from "./App";

/** The finished page as HTML, for tools/postbuild.mjs. `url` includes the sub-path the site is served from. */
export async function render(url: string, basename: string) {
  const { prelude } = await prerenderToNodeStream(<StrictMode><StaticRouter location={url} basename={basename || undefined}><App /></StaticRouter></StrictMode>);
  let html = "";
  for await (const chunk of prelude as unknown as AsyncIterable<Uint8Array | string>) html += chunk;
  return html;
}
export { copy } from "./data/copy";
export { properties } from "./data/properties";
export { site } from "./data/site";
