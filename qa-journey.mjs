import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']})
try{
for(const [width,height] of [[1366,768],[390,844],[768,1024],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<1200})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{localStorage.setItem('tvt-guide','seen');sessionStorage.setItem('tvt-film','1');window.lcp=0;new PerformanceObserver(l=>window.lcp=l.getEntries().at(-1).startTime).observe({type:'largest-contentful-paint',buffered:true})})
 p.setDefaultTimeout(5000)
 const url='http://localhost:5428/'
 await p.goto(url);await p.waitForTimeout(900)
 const metrics=await p.evaluate(()=>{const entries=performance.getEntriesByType('resource');return {width:innerWidth,lcp:window.lcp,art:entries.filter(e=>e.name.includes('sculptures')).length,bytes:entries.reduce((s,r)=>s+r.transferSize,0)}})
 console.log(metrics);assert.equal(metrics.art,0)
 if(width<1200){
 await p.screenshot({path:'review/'+width+'home.jpg'})
 await p.tap('#explore')
 assert.equal(await p.locator('#targets a').last().getAttribute('href'),'#earth')
 await p.tap('#targets [href="#saturn"]')
 }else await p.goto(url+'#digital')
 await p.waitForSelector('#digital:visible')
 await p.click('#digital .jump')
 await p.click('#digital .serviceIndex a:last-child')
 await p.waitForSelector('[data-part=custom]:focus')
 await p.waitForTimeout(850)
 const vis=await p.locator('[data-part=custom]').evaluate(el=>[getComputedStyle(el).opacity,el.getBoundingClientRect().y])
 assert(vis[0]==='1'&&vis[1]>55,JSON.stringify(vis))
 await p.screenshot({path:'review/'+width+'custom.jpg'})
 await p.click('.chapterBar a[href="#directory"]')
 await p.click('#directory a[href="#contact"]')
 await p.click('#contact .jump')
 await p.click('#contact form button')
 assert(await p.locator('input[name=name]').evaluate(i=>i.validity.valueMissing))
 await p.keyboard.press('Escape')
 await p.waitForSelector('body:not(.open)')
 await p.goto(url+'#offline/bqs')
 await p.waitForSelector('[data-part=bqs]:focus')
 await p.click('#back')
 await p.waitForSelector('body:not(.open)')
 assert.deepEqual(errors,[])
 await p.close()
}
}finally{await b.close()}
