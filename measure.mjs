import {chromium} from 'playwright'
import fs from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",args:['--no-sandbox','--enable-unsafe-swiftshader']})
for(const mode of process.argv.slice(2)){
const mobile=/slow|ios/.test(mode),live=mode==='live'
const p=await b.newPage({ignoreHTTPSErrors:true,viewport:mobile?{width:390,height:844}:{width:1366,height:768},hasTouch:mobile,isMobile:mobile})
const d=await p.context().newCDPSession(p);await d.send('Performance.enable')
if(mode==='slow'){await d.send('Network.enable');await d.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:90000});await d.send('Emulation.setCPUThrottlingRate',{rate:4})}
await p.addInitScript(mode=>{
if(mode==='original'||mode==='after'||mode==='before'){Object.defineProperty(navigator,'hardwareConcurrency',{value:12});Object.defineProperty(navigator,'deviceMemory',{value:8})}
try{localStorage.setItem('tvt-guide','seen');if(!/intro|slow/.test(mode))sessionStorage.setItem('tvt-film','1')}catch{}
let m=window.stats={cls:0,long:[],frames:[],draw:0,texMiB:0,compile:0,errors:[]},now=()=>performance.now()
if(mode==='disabled')HTMLCanvasElement.prototype.getContext=new Proxy(HTMLCanvasElement.prototype.getContext,{apply(t,o,a){return a[0].includes('webgl')?null:t.apply(o,a)}})
for(let t of ['largest-contentful-paint','layout-shift','longtask','event'])new PerformanceObserver(l=>{for(let e of l.getEntries())if(t==='event')m.event=Math.max(m.event||0,e.duration);else if(t==='longtask')m.long.push(Math.round(e.duration));else if(t==='layout-shift'){if(!e.hadRecentInput)m.cls+=e.value}else m.lcp=Math.round(e.startTime)}).observe({type:t,buffered:true,durationThreshold:16})
let last=0,draw=0
for(let k of ['compileShader','linkProgram','texStorage2D','drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
let proto=WebGL2RenderingContext.prototype,f=proto[k];proto[k]=function(...a){let start=now();if(k.startsWith('draw')){if(!m.first)m.first=start;if(start-last>9){if(last)m.frames.push(start-last);m.draw=Math.max(m.draw,draw);draw=0}last=start;draw++}
if(k==='texStorage2D')m.texMiB+=a[3]*a[4]*4*1.33/1048576
let r=f.apply(this,a);if(k==='compileShader'||k==='linkProgram')m.compile+=now()-start;return r}}
},mode)
p.on('pageerror',e=>console.log(mode,e.message))
for(let i=0;i<(/before|after|live/.test(mode)?2:1);i++){
try{
await p.goto((live?'https://viral-theory.onrender.com/':'http://localhost:'+(/original|before/.test(mode)?5427:5428)+'/')+(['original','full'].includes(mode)?'?quality=3d':''),{waitUntil:'domcontentloaded',timeout:20000})
await p.waitForTimeout(mode==='slow'?21000:mode==='intro'?10000:5000)
let path='evidence/'+mode+i
await p.screenshot({path:path+'.jpg',quality:86})
await p.click('#menu',{timeout:3000}).catch(()=>{});await p.waitForTimeout(450)
let data=await p.evaluate(()=>{let n=performance.getEntriesByType('navigation')[0],r=performance.getEntriesByType('resource');return {...stats,ttfb:n.responseStart,dcl:n.domContentLoadedEventEnd,bytes:r.reduce((s,e)=>s+e.transferSize,n.transferSize),waterfall:r.map(e=>[e.name.split('/').pop(),e.startTime,e.duration,e.transferSize,e.responseStatus])}})
data.metrics=(await d.send('Performance.getMetrics')).metrics.filter(m=>/ScriptDuration|Compile|TaskDuration/.test(m.name))
fs.writeFileSync(path+'.json',JSON.stringify(data));console.log(mode,i,data.bytes,data.lcp,data.draw,data.first)
}catch(e){console.log(e.message.slice(0,100))}}
await p.close()}
await b.close()
