'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium,webkit}=require('playwright');
const size=process.env.PAW_VIEWPORT||'390x844',language=process.env.PAW_LANGUAGE||'EN',cn=language!=='EN';
const [width,height]=size.split('x').map(Number),spread=Number(process.env.PAW_SPREAD||1);assert([1,3,5].includes(spread));
fs.mkdirSync('test-results/tarot-chair',{recursive:true});
(async()=>{
 const browser=await (process.env.PAW_BROWSER==='webkit'?webkit:chromium).launch(),page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const tap=loc=>loc.tap({timeout:15000}),wait=(fn,arg=null,timeout=30000)=>page.waitForFunction(fn,arg,{timeout}),shot=name=>page.screenshot({path:'test-results/tarot-chair/'+size+'-'+name+'.png'});
 try{
 await page.goto('http://127.0.0.1:8772/index.html',{waitUntil:'domcontentloaded'});
 const proposal=page.locator('#proposal'),next=proposal.locator('footer button.next');
 await next.waitFor({timeout:45000});await tap(proposal.locator('.languageChoice').getByRole('button',{name:language,exact:true}));await tap(next);
 await proposal.locator('.rail-ticket input').fill('Traveller 旅人');await tap(proposal.locator('.ticket-confirm'));await tap(next);await tap(proposal.locator('footer .actions button').first());await tap(proposal.locator('.rail-arrive'));
 await proposal.locator('.shrine-enter').waitFor({state:'visible',timeout:20000});await tap(proposal.locator('.shrine-enter'));await proposal.waitFor({state:'hidden',timeout:30000});
 await wait(()=>!transitioning&&!room&&!activity&&scene==='fortune'&&valleyRevealAt<0&&!signRoot.hidden);
 // Controlled outdoor admission only. All indoor walk and seat actions use the real game.
 await page.evaluate(()=>enter('tarot'));
 await wait(()=>room==='tarot'&&!activity&&pawReadingActive()&&continuityRoom==='tarot');
 await shot('arrival');
 await wait(()=>c.dataset.pawTarotSeat==='seated'&&pawTarotChairAt(indoor.x,indoor.y,pawReadingPlate)&&!indoor.route.length);
 await wait(()=>t-pawTarotHostLastDraw<.3);await shot('seated');assert(await page.evaluate(()=>pawRoomImageReady(pawTarotChairImage(avatar??0))));
 // The fortune teller greets the seated traveller automatically. No hidden guide.
 await wait(()=>room==='tarot'&&!activity&&talkOpen);
 const names={1:['1 card · Guidance','一张牌 · 指引'],3:['3 cards · Clarity','三张牌 · 解惑'],5:['5 cards · Reflection','五张牌 · 深思']};
 const choice=page.locator('#choices').getByRole('button',{name:names[spread][cn?1:0],exact:true});
 await choice.waitFor({state:'visible',timeout:10000});await shot('consultation');
 await tap(choice);
 if(spread>1){await wait(()=>room==='tarot'&&!activity&&talkOpen);assert.equal(await page.locator('#choices button').count(),4);await tap(page.locator('#choices button').nth(1))}
 await wait(n=>room==='tarot'&&activity===(n===1?'tarot':'love')&&state.readStage==='choose',spread);
 assert(await page.evaluate(n=>n===1||state.readSpreadSize===n,spread));
 await wait(()=>c.dataset.pawTarotSeat==='seated'&&t-pawTarotWashLastDraw<.5&&t-pawTarotHostLastDraw<.5);await shot('reading-seat');
 await wait(()=>state.readStage==='choose'&&pawTarotFanSettled(state,t,residentReducedMotion.matches)&&t-pawTarotTableLastDraw<.3&&t-pawTarotHostLastDraw<.3);await shot('selection');
 assert(await page.evaluate(()=>{const im=pawReadingImage(pawReadingAPI(),'tarot'),p=pawReadingCoverPlate(livingBounds(),im.naturalWidth,im.naturalHeight);return pawTarotTableSlots(p).every(q=>q.y-q.h/2>=p.y+p.h*.445&&q.y+q.h/2<=p.y+p.h*.505)}),'Card fan escapes painted tabletop');
 const point=async(id)=>page.evaluate(id=>{const h=hit.find(q=>q.id===id),r=c.getBoundingClientRect();if(!h)throw Error('Missing visible target '+id);return {x:r.left+(h.x+h.w/2)*cam.scale+cam.ox,y:r.top+(h.y+h.h/2)*cam.scale+cam.oy}},id);
 for(let i=0;i<spread;i++){
  const id='paw-pick-card-'+i;
  await wait(id=>hit.some(v=>v.id===id),id);
  const q=await point(id);await page.touchscreen.tap(q.x,q.y);
  await wait(n=>state.pawSelectedCards?.length===n,i+1)
 }
 await wait(n=>state.readStage==='cards'&&state.readCards?.length===n&&t-pawTarotRevealLastDraw<.3,spread);await shot('chosen');
 assert(await page.evaluate(()=>new Set(state.readCards.map(v=>v.i)).size===state.readCards.length),'Duplicate selected cards');
 if(cn){await page.emulateMedia({reducedMotion:'reduce'});await wait(()=>residentReducedMotion.matches)}
 await wait(()=>hit.some(v=>v.id==='paw-table-reveal-0'));
 const reveal=await point('paw-table-reveal-0');await page.touchscreen.tap(reveal.x,reveal.y);
 for(let i=0;i<spread;i++){
  await wait(i=>state.readStage==='focus'&&state.readFocus===i&&talkOpen&&state.readFlip[i]>=0,i);
  assert((await page.locator('#line').innerText()).trim().length>15,'Missing first interpretation');
  await wait(()=>t-pawTarotConversationTableLastDraw<.3);
  await shot('meaning-'+i);
  if(i+1<spread)await tap(page.locator('#choices').getByRole('button',{name:cn?'翻下一张牌':'Turn another card',exact:true}));
 }
 await tap(page.locator('#choices').getByRole('button',{name:cn?'聊聊整体牌意':'Bring the reading together',exact:true}));
 await shot('whole-reading');
 await tap(page.locator('#choices').getByRole('button',{name:cn?'看看牌阵':'Look at the spread',exact:true}));await wait(()=>state.readStage==='cards'&&!talkOpen);
 assert(await page.evaluate(n=>state.readFlip.length===n&&state.readFlip.every(v=>v>=0),spread));
 await tap(page.locator('#back'));await wait(()=>room==='tarot'&&!activity);
 await tap(page.locator('#back'));await wait(()=>!room&&!activity&&!transitioning);
 await shot('departed');assert.deepEqual(errors,[]);console.log('PASS Tarot indoor approach, rendered seat, consultation and return');
 }catch(e){await shot('failure').catch(()=>{});throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
