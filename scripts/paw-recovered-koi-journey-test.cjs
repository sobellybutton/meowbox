'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
const language=process.env.PAW_LANGUAGE||'EN',cn=language!=='EN',size=process.env.PAW_VIEWPORT||'390x844';
const [width,height]=size.split('x').map(Number);
fs.mkdirSync('test-results/pond',{recursive:true});
(async()=>{
 const browser=await chromium.launch(),page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const tap=loc=>loc.tap({timeout:15000}),shot=name=>page.screenshot({path:'test-results/pond/'+size+'-'+(cn?'zh':'en')+'-'+name+'.png'});
 try{
 await page.goto('http://127.0.0.1:8772/index.html',{waitUntil:'domcontentloaded'});
 const proposal=page.locator('#proposal'),next=proposal.locator('footer button.next');
 await next.waitFor({timeout:45000});
 await tap(proposal.locator('.languageChoice').getByRole('button',{name:language,exact:true}));
 await tap(next);await proposal.locator('.rail-ticket input').fill('Traveller 旅人');
 await tap(proposal.locator('.ticket-confirm'));await tap(next);
 await tap(proposal.locator('footer .actions button').first());await tap(proposal.locator('.rail-arrive'));
 await proposal.locator('.shrine-enter').waitFor({state:'visible',timeout:20000});await tap(proposal.locator('.shrine-enter'));
 await proposal.waitFor({state:'hidden',timeout:30000});
 await page.waitForFunction(()=>!transitioning&&!room&&!activity&&scene==='fortune'&&valleyRevealAt<0&&!signRoot.hidden,null,{timeout:30000});
 // Controlled room admission: this isolates the pond's own normal visible interactions.
 await page.evaluate(()=>{room='wishes';activity=null;action('coin')});
 const pond=page.locator('.wishRitual'),actor=page.locator('.pawWishBankActors'),coin=pond.locator('.ritualCoin');
 await pond.waitFor({timeout:12000});await actor.waitFor({state:'visible'});
 // Confirm actual decoded original artwork, not only the manifest or a static fallback.
 const images=pond.locator('.livingKoi img');
 await page.waitForFunction(()=>{const a=[...document.querySelectorAll('.wishRitual .livingKoi img')];return a.length>=3&&a.every(im=>/\/batch-17\/koi-swim-\d\d\.webp$/.test(im.src)&&im.complete&&im.naturalWidth===144&&im.naturalHeight===96)},null,{timeout:15000});
 const seen=await images.first().evaluate(im=>new Promise(resolve=>{const frames=new Set([im.src]);const observer=new MutationObserver(()=>frames.add(im.src));observer.observe(im,{attributes:true,attributeFilter:['src']});setTimeout(()=>{observer.disconnect();resolve([...frames])},1300)}));
 assert.equal(seen.length,8,'All eight recovered frames play in the actual pond');
 await shot('recovered-koi');
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForFunction(()=>[...document.querySelectorAll('.wishRitual .livingKoi img')].every(im=>im.src.endsWith('koi-swim-00.webp')),null,{timeout:4000});
 const fixed=await images.first().evaluate(im=>new Promise(resolve=>{let changed=false;const observer=new MutationObserver(()=>changed=true);observer.observe(im,{attributes:true,attributeFilter:['src']});setTimeout(()=>{observer.disconnect();resolve(!changed)},400)}));
 assert(fixed,'Reduced motion keeps the recovered koi artwork static');
 await page.emulateMedia({reducedMotion:'no-preference'});

 const take=page.getByRole('button',{name:cn?'取一枚爪爪币':'Take a Paw Coin',exact:true});
 await tap(take);await coin.waitFor({state:'visible'});
 const held=await coin.evaluate(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();return {w:r.width,h:r.height,px:parseFloat(c.paddingLeft)+parseFloat(c.paddingRight),py:parseFloat(c.paddingTop)+parseFloat(c.paddingBottom)}});
 assert(held.w>=43.5&&held.h>=43.5,'Coin retains a usable touch area');
 assert(held.w-held.px<=25&&held.h-held.py<=25,'Visible coin must not cover the traveller torso');
 await shot('coin-held');
 assert.equal(await page.locator('.wishKeyboard').count(),0,'No redundant aiming panel');
 assert.equal(await page.locator('.wishPower').isVisible(),false,'No permanent strength bar');
 const pickup=page.locator('.pawTakeWishCoin');
 await pickup.waitFor({state:'hidden',timeout:5000});
 assert.equal(await pickup.count(),1,'Pickup remains mounted for subsequent throws');
 assert.equal(await pickup.isVisible(),false,'Pickup disappears while held');
 assert.equal(await take.count(),0,'Hidden pickup is absent from accessible button queries');
 await tap(page.getByRole('button',{name:cn?'轻轻投币':'Toss gently',exact:true}));
 await page.waitForFunction(()=>document.querySelector('.wishRitual')?.getAttribute('aria-busy')==='true',null,{timeout:5000});
 await shot('throw-flight');
 await page.waitForFunction(()=>document.querySelector('.wishRitual')?.getAttribute('aria-busy')==='false',null,{timeout:10000});
 assert.equal(await coin.isVisible(),false);await shot('throw-result');
 const bounds=await page.evaluate(()=>{const p=document.querySelector('.wishRitual'),s=p.parentElement.getBoundingClientRect(),h=Math.max(58,Math.min(132,s.height*.17,s.width*.34)),b=pawWishFishBounds(p.clientWidth,p.clientHeight,h);return [...p.querySelectorAll('.livingKoi')].map(f=>({y:parseFloat(f.style.top),max:b.bottom,min:b.top}))});
 assert(bounds.every(f=>f.y>=f.min-.01&&f.y<=f.max+.01),'Fish remain inside upper water bounds');
 await tap(page.getByRole('button',{name:cn?'写下心愿':'Write a wish',exact:true}));
 await page.locator('#page').waitFor({state:'hidden'});await page.waitForFunction(()=>activity==='wishes'&&pawWishRitualProgress.coin&&!pawWishRitualProgress.lantern);await shot('continued-to-wish');
 assert.deepEqual(errors,[]);console.log('PASS pond pickup, actual accessible throw and direct wish continuation '+size+' '+language);
 }catch(e){await shot('failure').catch(()=>{});throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
