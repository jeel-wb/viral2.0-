import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
fs.mkdirSync('review',{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
try{
for(const [width,height] of [[1440,900],[390,844],[768,1024],[1024,768],[360,800],[430,932],[1920,1080]]){
const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<1200})
p.setDefaultTimeout(4500)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
await p.addInitScript(()=>localStorage.setItem('tvt-guide','seen'))
await p.goto(process.env.URL||'http://localhost:5428/?quality=lite')
if(width<1200){
assert.equal(await p.locator('#world-title').innerText(),'The Viral Theory')
for(let i=1;i<10;i++)await p.tap('#next')
assert.equal(await p.locator('#world-title').innerText(),'Contact Us')
await p.tap('#next')
}
const shot=id=>p.screenshot({path:'review/'+width+id+'.jpg'})
for(const id of ['about','digital','offline','contact','process','why','theory','solutions','branding','services']){
 await p.evaluate(id=>location.hash=id,id)
 await p.waitForSelector('main.ready #'+id+':visible')
 await p.locator('#'+id+' .plane img').evaluate(i=>i.decode())
 if(width===1440||width===390||id==='about'){await p.waitForTimeout(130);await shot(id)}
 if(id==='digital'||id==='offline'){
 await p.click('#'+id+' .jump')
 await p.click('#'+id+' .serviceIndex a:first-child')
 await p.waitForSelector('.offer:focus')
 if(width===1440||width===390)await shot(id+'detail')
 }
 const overflow=await p.locator('main').evaluate(m=>m.scrollWidth-m.clientWidth)
 assert(overflow<=1,JSON.stringify([width,id,overflow]))
 await p.locator('main footer').scrollIntoViewIfNeeded()
}
await p.click('#back')
await p.waitForSelector('body:not(.open)')
assert.deepEqual(errors,[])
console.log(width,'ok')
await p.close()
}
}finally{await b.close()}
