import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",args:['--no-sandbox']})
for(const [width,height] of [[390,844],[1440,900],[768,1024]]){
 const p=await b.newPage({viewport:{width,height}})
 p.setDefaultTimeout(3500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://localhost:5428/?quality=lite#directory')
 const menu=p.locator('#directory .serviceIndex a')
 assert.equal(await menu.count(),14)
 assert.equal(await p.locator('#offline .offer').count(),9)
 await p.locator('.serviceGroups').evaluate(x=>x.scrollIntoView({block:"center"}))
 const shot=async n=>p.screenshot({path:'/tmp/v25'+width+n+'.png'})
 await shot('menu')
 for(let i=0;i<14;i++){
  const a=menu.nth(i)
  const part=(await a.getAttribute('href')).split('/')[1]
  await a.click()
  await p.waitForSelector('section[data-part="'+part+'"]:focus')
  const stats=await p.evaluate(()=>{const m=document.querySelector('main');return [m.scrollWidth-m.clientWidth,document.activeElement.getBoundingClientRect().top-m.getBoundingClientRect().top]})
  assert(stats[0]<=1&&stats[1]>=0&&stats[1]<height*.6,JSON.stringify([part,stats]))
  const img=p.locator("section:focus img"); await img.evaluate(el=>el.decode()); assert(await img.evaluate(el=>el.naturalWidth>0)); if(i===2)await shot("hoardings");
  if(i===6)await shot('gsrtc')
  await p.goBack()
  await p.waitForSelector('#directory:visible')
 }
 await p.click('#directory a[href="#offline"]')
 await shot('physical')
 await p.click('#offline a[href="#offline/bqs"]')
 await p.waitForSelector('[data-part="bqs"]:focus')
 assert.deepEqual(errors,[])
 console.log(width,'ok')
 await p.close()
}
await b.close()
