const fs=require("node:fs"),assert=require("node:assert/strict");
const {browser,page,visit,urls}=require("./browser.cjs");
const out=process.env.QA_OUT||"qa-results";
fs.mkdirSync(out,{recursive:true});
let completed=0;
async function user(b,width,ar){
 const errors=[],height=width<600?844:900;
 const p=await page(b,{viewport:{width,height},hasTouch:width<600},errors);
 const get=s=>p.locator(s),click=async(s,i=0)=>get(s).nth(i).click(),go=i=>visit(p,i+ar);
 const snap=async id=>p.screenshot({path:out+"/"+id+"-"+ar+"-"+width+".jpg",quality:86,animations:"disabled"});
 const msg=async()=>{
   const mail=new URL(await get('form a[href^="mailto:"]').getAttribute('href')),wa=new URL(await get('form a[href*="wa.me"]').getAttribute('href'));
   assert.equal(mail.pathname.toLowerCase(),'waleed.elgohary@outlook.com');
   assert.equal(wa.pathname,'/96551905666');
   const body=mail.searchParams.get('body');
   assert.equal(body,wa.searchParams.get('text'));return {body,subject:mail.searchParams.get("subject")};
 };
 try{
  await go(0);
  assert.ok(await get('a[href="tel:+96522433335"]').count());
  assert.ok(await p.evaluate(()=>matchMedia("(prefers-reduced-motion:reduce)").matches));
  if(width<600){
   await click(".nav-toggle");await get(".menu-links").waitFor();await snap("menu");
   await p.keyboard.press("Escape");await get("#menu").waitFor({state:"hidden"});
   assert.equal(await p.evaluate(()=>document.activeElement.className),"nav-toggle");
  }
  await get(".plate-index button").first().focus();await p.keyboard.press(ar?"ArrowLeft":"ArrowRight");
  assert.equal(await get(".plate").getAttribute("data-slug"),"shaikha-tower");
  await p.keyboard.press("End");assert.equal(await get(".plate").getAttribute("data-slug"),"salwa-tower");
  await p.keyboard.press("Home");await click(".switch-study");await get(".tracing.drawn").waitFor();await snap("drawing");
  await click(".switch-study");await click(".plate-actions .save");
  await click(".strip .shot");await get("dialog[open]").waitFor();await p.keyboard.press("Escape");
  await get("dialog[open]").waitFor({state:"hidden"});
  await get("#locations").evaluate(el=>el.scrollIntoView());await p.waitForTimeout(180);
  await snap("atlas");
  for(const [v,n] of [[1,5],[2,2]]){
    await click(".atlas-switch button",v);await get("button.pin").first().waitFor();
    assert.equal(await get("button.pin").count(),n);
    const rects=await get("button.pin").evaluateAll(els=>els.map(e=>e.getBoundingClientRect().toJSON()));
    for(let a=0;a<n;a++)for(let j=a+1;j<n;j++){
      const r=rects[a],s=rects[j];
      assert.ok(r.left>=s.right||s.left>=r.right||r.top>=s.bottom||s.top>=r.bottom,JSON.stringify([width,r,s]));
    }
    await click("button.pin",n-1);assert.equal(await get(".atlas-links a").first().getAttribute("href"),new URL(urls[(v===1?24:22)+ar]).pathname);
    assert.ok((await get(".atlas-links a").last().getAttribute("href")).includes('google.com/maps/search/?api=1&query='));
    assert.ok(await get(".city-frame").evaluate(e=>!e.scrollTop&&!e.scrollLeft));if(v===1)await snap("qibla");
  }
  await click(".atlas-list button",2);await click(".atlas-links a",1);
  await get("form").waitFor();await p.waitForURL(urls[16+ar]+"#enquire");
  await click(".spec button");assert.ok(await get('form input[type=radio]').nth(2).isChecked());
  const plans=await msg();assert.match(plans.subject,/plan|مخطط/i);assert.match(plans.body,/Downtown|داون تاون/);assert.doesNotMatch(plans.body,/Al Jawhara Tower|برج الجوهرة/);
  await click(".tw-act button.btn");assert.ok(await get("form input[type=radio]").nth(1).isChecked());
  assert.match((await msg()).subject,/view|معاينة/i);
  const date=get('input[id$="-date"]');assert.ok(await date.getAttribute("min"));
  await get('input[id$="-name"]').fill("Tenant");await get('input[type=tel]').fill("--------");assert.equal(await get("form").evaluate(f=>f.checkValidity()),false);
  await get('input[type=tel]').fill("١٢٣٤٥٦٧٨");assert.equal(await get("form").evaluate(f=>f.checkValidity()),true);
  await get('input[id$="-budget"]').fill("3150");assert.match((await msg()).body,/3150/);await snap("viewing");
  await click(".ex-ctl button",1);
  await p.waitForFunction(()=>document.querySelector(".ex-l:nth-child(2)").getAttribute("aria-hidden")==="false");
  await click('.ex-l[aria-hidden=false] .ex-pic');await get("dialog[open]").waitFor();
  await p.keyboard.press("ArrowRight");await p.keyboard.press("Escape");await get("dialog[open]").waitFor({state:"hidden"});
  if(width<600){await click(".nav-toggle");await click(".menu-links a")}
  else await click(".nav-links a");
  await get(".register-list").waitFor();assert.equal(await get(".register-list .save[aria-pressed=true]").count(),1);
  await click(".register-list .save",1);await click(".register-list .save",2);await click(".tray button.btn");
  assert.equal(await get(".cmp thead th").count(),3);
  await snap("compare");
  if(width<600){await click(".compare-controls button",1);await p.waitForFunction(()=>Math.abs(document.querySelector(".cmp").scrollLeft)>0)}
  await click(".cmp thead button",1);assert.equal(await get(".cmp thead th").count(),2);
  await click(".nav-lang");await p.waitForURL(urls[3-ar]);assert.equal(await get(".cmp thead th").count(),2);
  await click(".nav-lang");await p.waitForURL(urls[2+ar]);
  await click(".tray button.ulink");await get(".tray.is-on").waitFor({state:"hidden"});
  await get(".filters select").first().selectOption("sharq");await get(".filters select").last().selectOption("showroom");assert.equal(await get(".register-list li").count(),1);
  await p.route("**/assets/Leasing-*.js",async r=>{await new Promise(done=>setTimeout(done,450));await r.fallback()});
  await click(".register-list .save");await click(".tray a.btn:not(.is-wa)");
  await get("form").waitFor();await p.waitForURL(/leasing.*#brief/);
  await get('form input[id$="-area"]').fill("٣٥٠");await p.waitForTimeout(460);
  assert.ok(p.url().endsWith("#brief"));assert.match((await msg()).body,/Silk|الحرير/);assert.match((await msg()).body,/٣٥٠/);
  assert.equal(await get(".ls-pick li").count(),1);
  await go(8);assert.equal(await get("form input[type=checkbox]:checked").count(),0);
  assert.doesNotMatch((await msg()).body,/Silk|الحرير|٣٥٠|3150/);
  await go(2);await click(".filters button");assert.equal(await get(".register-list li").count(),7);
  await p.route("**/data/availability.csv",r=>r.fulfill({body:"tower,unit,type,area_sqm,status\nsilk-tower,A1,office,360,available\nsilk-tower,A2,office,,available\nsilk-tower,A3,office,319,available\nsilk-tower,A4,office,350,let\nsilk-tower,A5,office,380bad,available\n",contentType:"text/csv"}));
  await visit(p,urls[4+ar]+"?tower=silk-tower&space=office&area=350");
  await get(".un-act").first().waitFor();assert.equal(await get(".un-act").count(),1);
  await click(".un-act button");assert.match((await msg()).body,/A1/);await click(".unit-request button");assert.doesNotMatch((await msg()).body,/A1/);
  assert.deepEqual(errors,[]);completed++;console.log('journey passed',width,ar);
 }catch(e){console.error(p.url(),errors);await snap("error");throw e}
 finally{await p.context().close()}
}
async function fallbacks(b){
 const p=await page(b,{viewport:{width:390,height:844},reducedMotion:"no-preference"});
 try{
  let release;const gate=new Promise(r=>release=r);
  await p.route("**/media/riwaq/**",async r=>{await gate;r.abort().catch(()=>{})});
  await p.goto(urls[0],{waitUntil:"domcontentloaded"});
  await p.waitForFunction(()=>!!document.documentElement.dataset.at);
  await p.locator(".plate-index button").nth(2).click();
  assert.equal(await p.locator(".plate").getAttribute("data-slug"),"downtown-tower");
  await p.waitForTimeout(2000);release();await p.locator(".tracing.drawn").waitFor();
  await visit(p,2);await p.locator('.register-thumb img[data-recovery="unavailable"]:visible').first().waitFor();
  console.log("Delayed and unavailable image paths passed");
 }finally{await p.context().close()}
}
(async()=>{
 const b=await browser();let failures=0;
 try{
  for(const width of [390,1440])for(const ar of [0,1]){
   try{await user(b,width,ar)}catch(e){failures++;console.error(e.stack?.slice(0,850))}
  }
  if(!process.env.TEST_LIVE)await fallbacks(b);
 }finally{await b.close()}
 console.log({completed,failures});if(failures)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
