import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
for(const [width,height] of [[390,844],[1440,900]]){
 const p=await b.newPage({viewport:{width,height}})
 await p.goto((process.env.URL||'http://localhost:5428/')+'?quality=lite')
 await p.locator('header img').evaluate(i=>i.decode())
 await p.screenshot({path:'/tmp/home19-'+width+'.jpg'})
 await p.click('#menu')
 await p.waitForSelector('.menu-logo')
 await p.locator('.menu-logo').evaluate(i=>i.decode())
 await p.screenshot({path:'/tmp/menu19-'+width+'.jpg'})
 assert(await p.locator('.menu-logo').evaluate(i=>i.src.endsWith('/client.svg')))
}
await b.close()
