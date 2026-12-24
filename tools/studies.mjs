// Graphic outlines from the exact approved portraits, never measured construction documents.
import sharp from "sharp";
import { readdir, mkdir } from "node:fs/promises";
const source="public/media/riwaq", output="public/media/studies";
await mkdir(output,{recursive:true});
for(const file of (await readdir(source)).filter(f=>f.endsWith("-1200.webp"))){
  const {data:p,info:{width:w,height:h}}=await sharp(source+"/"+file).resize({height:1440}).greyscale().blur(1.05).raw().toBuffer({resolveWithObject:true});
  const strength=new Float32Array(w*h),dir=new Int32Array(w*h),ink=Buffer.alloc(w*h);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x,a=p[i+w+1]-p[i-w-1],b=p[i-w+1]-p[i+w-1];
    const dx=a+b+2*(p[i+1]-p[i-1]),dy=a-b+2*(p[i+w]-p[i-w]);
    strength[i]=Math.hypot(dx,dy);
    dir[i]=Math.abs(dx)>2.4*Math.abs(dy)?1:Math.abs(dy)>2.4*Math.abs(dx)?w:dx*dy>0?w+1:w-1;
  }
  for(let i=w+1;i<w*(h-1)-1;i++){
    const d=dir[i],v=strength[i]; if(v<17||!d)continue;
    const ridge=v>=strength[i+d]&&v>=strength[i-d];
    ink[i]=Math.min(255,(v-17)*2.5)*(ridge?1:.17);
  }
  await sharp(ink,{raw:{width:w,height:h,channels:1}}).webp({quality:87}).toFile(output+"/"+file.replace("-1200",""));
}
