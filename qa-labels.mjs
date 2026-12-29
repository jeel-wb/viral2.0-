import {chromium} from 'playwright';
const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",args:['--no-sandbox','--enable-unsafe-swiftshader']});
const p=await b.newPage({reducedMotion:'reduce',deviceScaleFactor:.65});
await p.addInitScript(()=>localStorage.setItem('tvt-guide','seen'));
await p.goto('http://localhost:5428/?quality=3d');
await p.waitForSelector('#targets a[style*="--r"]');
for(const [width,height] of [[1440,900],[1101,750],[1280,720],[1920,1080],[390,844],[768,1024]]){
 await p.setViewportSize({width,height});
 if(width<=768){await p.waitForSelector("body.single,body.grid"); if(await p.locator("body.single").count())await p.click("#explore");await p.waitForSelector("body.grid");}
 await p.waitForTimeout(900);
 const result=await p.evaluate(()=>{
 const rects=[...document.querySelectorAll('#targets span')].map(s=>{
 const range=document.createRange();range.selectNodeContents(s);return range.getBoundingClientRect()});
 return rects.map((r,i)=>[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),i?Math.round(r.left-rects[i-1].right):0])
 });
 for(const [x,y,w,h] of result)if(!w||x<0||x+w>width)throw Error("Label bounds "+width); for(const [i,[x,y,w,h]] of result.entries())for(const [a,b,c,d] of result.slice(i+1))if(x<a+c&&a<x+w&&y<b+d&&b<y+h)throw Error("Overlap "+width+" "+i);console.log(width,"ok");
 await p.screenshot({path:'/tmp/tvt27-'+width+'.jpg'});
}
await b.close();
