import {chromium} from 'playwright';
const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",args:['--no-sandbox','--enable-unsafe-swiftshader']});
for(const [quality,width] of [['lite',1440],['auto',1366],['lite',390],['auto',768]]){
 const p=await b.newPage({viewport:{width,height:850}});
 p.on('pageerror',e=>console.error(e));
 await p.addInitScript(()=>{localStorage.setItem('tvt-guide','seen');if(innerWidth!==1366)sessionStorage.setItem('tvt-film','1')});
 await p.goto('http://localhost:5428/?quality='+quality);
 if(width===1366){
 await p.waitForSelector('#cinema.playing');await p.waitForSelector('#cinema',{state:'detached'});
 console.log('intro done',await p.evaluate(()=>performance.now()));
 }
 await p.waitForSelector('body:not(.warming)');
 console.log(width,await p.locator('body').getAttribute('class'));
 if(quality==='lite'&&!await p.locator('body.lite').count())throw Error('wrong mode')
 await p.screenshot({path:'/tmp/check'+width+'.jpg'});
 const r=await p.locator(width>1100?'#targets a[href="#mercury"]':'#featured').boundingBox();
 await p.mouse.click(r.x+r.width/2,r.y+r.height/2);
 await p.waitForSelector('main.ready');await p.goBack();
 await p.waitForSelector('body:not(.open,.returning)');
 await p.waitForTimeout(500);
 console.log('back',width,await p.locator(width>1100?'#targets':'#world-stage').evaluate(e=>getComputedStyle(e).opacity));
 await p.close()
}
await b.close()
