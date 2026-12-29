import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1152,height:648},deviceScaleFactor:.55,reducedMotion:'reduce'})
await p.addInitScript(()=>localStorage.setItem('tvt-guide','seen'))
const cd=await p.context().newCDPSession(p)
const trace=[]
cd.on('Tracing.dataCollected',e=>trace.push(...e.value))
await cd.send('Tracing.start',{categories:'v8,devtools.timeline,disabled-by-default-v8.compile',transferMode:'ReportEvents'})
await p.goto('http://localhost:5428/?profile=1&quality=3d')
await p.waitForFunction(()=>window.tvtProfile?.frames>0)
const done=new Promise(resolve=>cd.once('Tracing.tracingComplete',resolve))
await cd.send('Tracing.end');await done
const profile=await p.evaluate(()=>window.tvtProfile)
const events={}
for(const t of trace)if(/parse|compile/i.test(t.name)&&t.dur)events[t.name]=(events[t.name]||0)+t.dur/1000
console.log(profile,events)
fs.writeFileSync('evidence/gpu.json',JSON.stringify({profile,events},null,2))
assert(profile.drawCalls>0&&profile.drawCalls<100)
await p.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.endsWith('milky8.jpg')),null,{timeout:90000})
await p.waitForTimeout(1000)
await p.screenshot({path:'evidence/upgraded.jpg'})
await p.click('#targets a[href="#earth"]')
await p.waitForSelector('#contact:visible')
await p.goBack()
await p.waitForSelector('body:not(.open,.returning)')
await p.evaluate(()=>document.querySelector("canvas").getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
await p.waitForSelector('body.fallback')
console.log('upgrade, Back, context loss passed')
}finally{await b.close()}
