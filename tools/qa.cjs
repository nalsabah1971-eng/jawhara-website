const {browser,page,visit,size,urls,resolve}=require("./browser.cjs");
const fs=require("node:fs");
const widths=[[360,740],[375,667],[390,844],[430,932],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080],[844,390]];
const out=process.env.QA_OUT||"qa-results";
fs.mkdirSync(out,{recursive:true});
const issues=[],violations=[],metrics={documents:0,viewports:0,scans:0,screenshots:0,selections:0,links:0};
function inspect(){
 const errors=[], w=innerWidth;
 if(document.documentElement.scrollWidth>w+1)errors.push("overflow "+document.documentElement.scrollWidth);
 for(const e of document.querySelectorAll("h1,h2,h3,.ln-i,.ls-name,.next-name,.nav-word,.plate-index button,.register-info,.display:not(nav):not(.menu-links)")){
  const b=e.getBoundingClientRect();
  if(!b.width||e.closest(".cmp,.strip,[aria-hidden=true]:not(.ln),[hidden]"))continue;
  let node,it=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
  while(node=it.nextNode()){
   if(!node.textContent.trim()||node.parentElement.closest(".sr"))continue;
   const r=document.createRange();r.selectNodeContents(node);
   for(const d of r.getClientRects())if(d.width){
    let l=0,h=w;
    for(let c=node.parentElement;c&&c!==document.body;c=c.parentElement){
      if(["clip","hidden"].includes(getComputedStyle(c).overflowX)){const a=c.getBoundingClientRect();l=Math.max(l,a.left);h=Math.min(h,a.right)}
    }
    if(d.left<l-2||d.right>h+2)errors.push("clip "+node.textContent.slice(0,38)+" "+Math.round(d.left)+".."+Math.round(d.right));
   }
  }
 }
 return [...new Set(errors)];
}
async function worker(b,queue){
 const errors=[],p=await page(b,{},errors);
 while(queue.length){
  const i=queue.shift();
  try{
   await size(p,1440,900);await visit(p,i);metrics.documents++;
   const info=await p.evaluate(()=>({
    anchors:Array.from(document.links,a=>a.href),h:document.querySelectorAll('h1').length,canonical:document.querySelector('link[rel=canonical]')?.href,lang:document.documentElement.lang,
    seo:!!document.querySelector('meta[property="og:description"]')&&!!document.querySelector('meta[name=description]')&&document.querySelectorAll('link[hreflang]').length===3&&!!JSON.parse(document.querySelector('#jsonld-page')?.textContent||"null"),
    images:[...document.images].filter(e=>!e.hasAttribute("alt")||e.dataset.recovery).length
   }));
   if(!info.seo||info.h!==1||info.canonical!==urls[i]||info.lang!==(i%2?"ar":"en")||info.images)issues.push([i,"metadata/images",{...info,anchors:null}]);
   metrics.links+=info.anchors.length;
   for(const link of info.anchors.filter(x=>x.startsWith(new URL(urls[0]).origin))){
    const file=resolve(link),hash=new URL(link).hash;
    if(!file||hash&&file.endsWith(".html")&&!fs.readFileSync(file,"utf8").includes('id="'+hash.slice(1)+'"'))issues.push([i,"broken",link]);
   }
   const axe=!process.env.NO_AXE;
   if(axe)await p.addScriptTag({path:require.resolve("axe-core/axe.min.js")});
   for(const [w,h] of widths){
    await size(p,w,h);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    metrics.viewports++;
    const errorsAtWidth=await p.evaluate(inspect);if(errorsAtWidth.length)issues.push([i,w,...errorsAtWidth]);
    if([390,768,1440].includes(w)&&!process.env.NO_SHOTS){
      await p.evaluate(async()=>{await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().top<innerHeight&&i.getBoundingClientRect().width).map(i=>i.decode().catch(()=>{})))});
      await p.screenshot({path:out+"/"+i+"-"+w+".jpg",quality:82,animations:"disabled"});metrics.screenshots++;
    }
    if(axe&&[390,1440].includes(w)){
     const v=await p.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target.join(" ")).slice(0,6),v.nodes[0]?.failureSummary?.slice(0,260)]));
     metrics.scans++;if(v.length)violations.push([i,w,v]);
    }
    if(i<2){
     for(let n=1;n<=7;n++){
      await p.locator(".plate-index button").nth(n%7).evaluate(e=>e.click());
      const result=await p.evaluate(inspect);metrics.selections++;
      if(result.length||!await p.locator(".plate-index button").nth(n%7).evaluate(e=>e.getAttribute("aria-pressed")==="true"))issues.push([i,w,n%7,...result]);
     }
    }
   }
  }catch(e){issues.push([i,e.message.slice(0,300)])}
  if(errors.length)issues.push([i,errors.splice(0)]);
  console.log("checked",i);
 }
 await p.context().close();
}
(async()=>{
 const b=await browser(),queue=process.env.ONLY?process.env.ONLY.split(",").map(Number):urls.map((_,i)=>i);
 try{await Promise.all(Array.from({length:+process.env.WORKERS||3},()=>worker(b,queue)))}finally{await b.close()}
 fs.writeFileSync(out+"/report.json",JSON.stringify({metrics,issues,violations},null,2));
 console.log(metrics,"issues",issues.length,"violations",violations.length);if(issues.length||violations.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1})
