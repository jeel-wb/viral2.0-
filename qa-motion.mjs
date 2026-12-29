import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']});
console.log(b.version())
try{
for(const width of [1440,360,430,768]){
 const p=await b.newPage({viewport:{width,height:width===768?1024:850},isMobile:width<1000,hasTouch:width<1000})
 p.setDefaultTimeout(6000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{localStorage.setItem('tvt-guide','seen');sessionStorage.setItem('tvt-film','1')})
 await p.goto(process.env.URL||'http://localhost:5428/')
 await p.waitForSelector('body.fallback:not(.warming)')
 await p.waitForTimeout(300)
 const frames=await p.evaluate(async()=>{
  let t=performance.now(),n=0;
  while(performance.now()-t<1000){await new Promise(requestAnimationFrame);n++}
  return [n,document.getAnimations().filter(a=>a.playState==='running').length]
 })
 console.log(width,frames,'rAF per second and active animations')
 assert(frames[1]>0)
 if(width>1100){
 for(const a of await p.locator('#targets a').all()){
  const r=await a.boundingBox()
  await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
  await p.waitForSelector('main.ready')
  assert.equal(await p.locator('article:visible').getAttribute('data-world'),(await a.getAttribute('href')).slice(1))
  await p.goBack()
  await p.waitForSelector('body:not(.open,.returning)')
 }
 }else{
 const c=await p.context().newCDPSession(p)
 for(const [type,x] of [['touchStart',290],['touchMove',170],['touchMove',60],['touchEnd',0]])await c.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:410}]:[]})
 await p.waitForFunction(()=>document.querySelector('#world-title').textContent==='Services')
 await p.tap('#featured');await p.waitForSelector('main.ready');await p.click('#back');await p.waitForSelector('body:not(.open)')
 }
 assert.deepEqual(errors,[]);await p.close()
}
}finally{await b.close()}
