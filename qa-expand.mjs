import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",args:['--no-sandbox','--disable-webgl']})
for(const [width,height,section,count] of [[1440,900,'offline',9],[390,844,'digital',5]]){
const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'})
await p.goto((process.env.URL||'http://localhost:5428/')+'#'+section)
assert.equal(await p.locator(".expand").count(),0)
assert.equal(await p.locator("article:visible .offer").count(),count)
await p.locator("footer").scrollIntoViewIfNeeded()
assert(await p.locator("main").evaluate(m=>m.scrollWidth<=m.clientWidth+1 && m.scrollTop>0))
await p.click("#back")
await p.waitForSelector("body:not(.open)")
console.log(section,'passed')
}
await b.close()
