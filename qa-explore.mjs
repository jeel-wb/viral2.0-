import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",args:['--no-sandbox','--enable-unsafe-swiftshader']})
for(const [width,height,quality] of [[390,844,'lite'],[1440,900,'3d'],[768,1024,'lite']]){
const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'})
p.setDefaultTimeout(5500)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
await p.goto((process.env.URL||'http://localhost:5428/')+'?quality='+quality)
const shot=async id=>p.screenshot({path:'/tmp/'+width+'-'+id+'.jpg'})
await p.waitForSelector('#guide[open]')
await shot('guide')
await p.click('#begin')
await p.reload()
await p.waitForTimeout(1500)
assert.equal(await p.locator('#guide[open]').count(),0)
await shot('home')
if(width<1100)await p.click('#explore')
await shot('overview')
console.log(width,await p.locator('body').getAttribute('class'))
await p.click('#targets a[href="#saturn"] span')
for(const id of ['digital','offline','about']){
if(id!='digital')await p.evaluate(x=>location.hash=x,id)
await p.waitForSelector('main.ready #'+id+':visible')
await p.waitForTimeout(250)
await shot(id)
assert.equal(await p.locator('#'+id+' .illustration').count(),id==='digital'?5:id==='offline'?9:0)
for(const img of await p.locator('#'+id+' img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode())}
await p.locator('footer').scrollIntoViewIfNeeded()
await shot('footer')
assert.equal(await p.locator('.expand,.facts,details').count(),0)
}
await p.click('footer .networks a:first-child')
await p.waitForSelector('main.ready #contact form')
await p.click('#back')
await p.click('#menu')
await p.click('#help')
await p.waitForSelector('#guide[open]')
assert.deepEqual(errors,[])
await p.close()
}
await b.close()
