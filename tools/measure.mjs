// Mobile Lighthouse on the built Pages directory. The optional test dependencies stay outside the site.
import {createServer} from "node:http";
import {readFileSync} from "node:fs";
import {extname,resolve as absolute} from "node:path";
import {createRequire} from "node:module";
import {pathToFileURL} from "node:url";
import {gzipSync} from "node:zlib";

const require = createRequire(import.meta.url);
const {urls,resolve} = require("./browser.cjs");
const deps = createRequire(absolute(process.env.LAB_DIRECTORY || ".", "package.json"));
const {default:lighthouse} = await import(pathToFileURL(deps.resolve("lighthouse")));
const {default:puppeteer} = await import(pathToFileURL(deps.resolve("puppeteer-core")));
const types = {
  html:"text/html; charset=utf-8", css:"text/css", js:"text/javascript", woff2:"font/woff2",
  avif:"image/avif", webp:"image/webp", png:"image/png", jpg:"image/jpeg", jpeg:"image/jpeg",
  svg:"image/svg+xml", xml:"application/xml", csv:"text/csv", webmanifest:"application/manifest+json",
  txt:"text/plain", json:"application/json", pdf:"application/pdf"
};

const server=createServer((req,res)=>{
  const file=resolve(new URL(req.url,urls[0]).href);
  if(!file) {
    res.writeHead(404,{"Content-Type":"text/plain"});
    res.end("Not found");
    return;
  }
  const ext=extname(file).slice(1), headers={"Content-Type":types[ext]||"application/octet-stream"};
  let body=readFileSync(file);
  if (/^(html|js|css|svg|json|csv|xml|txt)$/.test(ext) && req.headers["accept-encoding"]?.includes("gzip")) {
    headers["Content-Encoding"]="gzip";
    body=gzipSync(body);
  }
  headers["Content-Length"]=body.length;
  res.writeHead(200,headers);
  res.end(body);
});

await new Promise((ok,fail)=>{server.once("error",fail); server.listen(0,"127.0.0.1",ok)});
const host="http://127.0.0.1:"+server.address().port;
try {
  const requested=process.argv.slice(2);
  for (const id of requested.length?requested:[0,1]) {
    if(!/^\d+$/.test(String(id))||!urls[id])throw new Error("Unknown sitemap index "+id);
    const path=new URL(urls[id]).pathname;
    const browser=await puppeteer.launch({
      executablePath:process.env.CHROME_PATH,
      args:["--disable-dev-shm-usage","--disable-gpu","--disable-background-networking",
        ...(process.env.LAB_CONTAINER==="1"?["--no-sandbox"]:[])]
    });
    try {
      const page=await browser.newPage();
      const {lhr}=await lighthouse(host+path,{
        output:"json",logLevel:"error",onlyCategories:["performance","accessibility","best-practices","seo"]
      },undefined,page);
      const metrics=["first-contentful-paint","largest-contentful-paint","cumulative-layout-shift","total-blocking-time","speed-index","total-byte-weight"];
      console.log(JSON.stringify({
        path,version:lhr.lighthouseVersion,benchmark:lhr.environment.benchmarkIndex,
        scores:Object.fromEntries(Object.entries(lhr.categories).map(([k,v])=>[k,Math.round(v.score*100)])),
        metrics:Object.fromEntries(metrics.map(k=>[k,lhr.audits[k]?.numericValue])),
        warnings:lhr.runWarnings
      }));
    } finally { await browser.close() }
  }
} finally {server.close()}
