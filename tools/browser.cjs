const pw=require('playwright-core'),fs=require('node:fs'),path=require('node:path');
const urls=Array.from(fs.readFileSync('dist/sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g), m=>m[1]);
const base=new URL(urls[0]);
function resolve(url){
  const u=new URL(url);
  if(u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
  let f=path.resolve("dist",decodeURIComponent(u.pathname.slice(base.pathname.length)));
  if(!f.startsWith(path.resolve('dist')+path.sep)&&f!==path.resolve('dist'))return;
  if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
  return fs.existsSync(f)?f:undefined;
}
async function browser(){
  const engine=process.env.QA_BROWSER||'chromium';
  return pw[engine].launch({executablePath:engine==='chromium'?process.env.CHROME_PATH:undefined});
}
async function page(b,opts={},errors=[]){
  const ctx=await b.newContext({reducedMotion:'reduce',...opts});
  if(!process.env.TEST_LIVE)await ctx.route("**/*",route=>{
    const url=route.request().url(), f=resolve(url);
    if(!f)errors.push('404 '+url);
    return route.fulfill(f?{path:f}:{status:404,body:"Not found"});
  });
  const p=await ctx.newPage();
  p.setDefaultTimeout(12000);
  p.on("pageerror",e=>errors.push("exception "+e.message));
  p.on("console",m=>{if(m.type()==="error")errors.push("console "+m.text().slice(0,230))});
  return p;
}
async function visit(p,i){
  await p.goto(typeof i==="number"?urls[i]:i,{waitUntil:"domcontentloaded"});
  await p.waitForFunction(()=>!!document.documentElement.dataset.at);
  await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.loading!=='lazy').map(i=>i.decode().catch(()=>{})))});
}
const size=(p,width,height)=>p.setViewportSize({width,height});
module.exports={browser,page,visit,size,urls,resolve};
