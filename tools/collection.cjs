const {browser,page,visit,size,urls,resolve}=require("./browser.cjs");
const fs=require("node:fs"),assert=require("node:assert/strict");
const out=process.env.QA_OUT||"qa-results";
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await browser(),errors=[];
 let photoCount=0;
 try{
  for(const url of urls){
   const html=fs.readFileSync(resolve(url),"utf8");
   assert.match(html,/<main [^>]*>[\s\S]*?<h1[\s\S]*?<\/main>/);
   assert.ok(!html.includes('class="route-fallback"')&&!html.includes('undefined.woff2'));
  }
  const p=await page(b,{reducedMotion:"no-preference"},errors);
  const get=s=>p.locator(s),click=s=>get(s).first().click();
  const snap=async name=>p.screenshot({path:out+"/"+name+".jpg",quality:80});
  if(!process.env.SKIP_PLATES)for(const lang of [0,1]){
   await size(p,lang?375:1440,lang?812:900);await visit(p,lang);
   for(let i=0;i<7;i++){
    await get(".plate-index button").nth(i).click();
    await p.locator(".negative picture img").evaluate(img=>img.decode());
    await p.waitForTimeout(220);
    assert.equal(await get(".plate-actions a.btn").getAttribute("href"),new URL(urls[12+2*i+lang]).pathname);
    await snap("plate-"+lang+"-"+i);
   }
   await size(p,844,390);await snap("landscape-"+lang);
   await click(".nav-lang");await p.waitForURL(urls[1-lang]);await p.waitForTimeout(100);
   assert.equal(await get(".plate").getAttribute("data-slug"),"salwa-tower");
  }
  await p.emulateMedia({reducedMotion:"reduce"});
  for(let i=12;i<=25;i++){
   await size(p,i%2?390:1280,i%2?844:800);
   await visit(p,i);
   const slug=urls[i].split("/").at(-2);
   const pdf=resolve(await get('a[href*=".pdf"]').first().evaluate(a=>a.href));
   assert.ok(pdf&&pdf.endsWith(slug+"-"+(i%2?"ar":"en")+".pdf"));
   assert.equal(fs.readFileSync(pdf).slice(0,4).toString(),"%PDF");
   const all=get(".ex-rail li button"),n=await all.count();
   assert.ok(n>1);
   await get(".ex").evaluate(el=>el.scrollIntoView());
   for(let k=0;k<n;k++){
    await all.nth(k).click();
    await p.waitForFunction(k=>document.querySelectorAll(".ex-rail li button")[k]?.getAttribute("aria-current")==="true",k);
    await get('.ex-l[aria-hidden=false] .ex-pic img').evaluate(el=>el.decode());
    photoCount++;
   }
   await click('.ex-l[aria-hidden=false] .ex-pic');await get("dialog[open]").waitFor();await p.keyboard.press("Escape");await get("dialog[open]").waitFor({state:"hidden"});
   await click(".spec button");
   assert.equal(await get("form input[type=radio]").nth(2).isChecked(),true);
   await click(".tw-act button.btn");
   assert.equal(await get("form input[type=radio]").nth(1).isChecked(),true);
   assert.ok((await get('form a[href^="mailto:"]').getAttribute("href")).includes("subject="));
   await click(".next-main");await p.waitForURL(urls[i>=24?i-12:i+2]);
   await get(".hero").waitFor();
  }
  assert.deepEqual(errors,[]);
  console.log("Static pages",urls.length,"gallery images",photoCount,"tower routes",14);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
