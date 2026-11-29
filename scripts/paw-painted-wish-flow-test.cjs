'use strict';
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const engine=process.env.PAW_BROWSER==='webkit'?webkit:chromium,cn=process.env.PAW_LANGUAGE==='zh';
const width=cn?390:320,height=cn?844:568,out='test-results/painted-wish';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await engine.launch(),page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const wait=(f,arg=null)=>page.waitForFunction(f,arg,{timeout:25000});
 const shot=n=>page.screenshot({path:out+'/'+n+'.png'});
 const text=(a,b)=>cn?b:a;
 async function tapTarget(id){
  await wait(id=>hit.some(h=>h.id===id),id);
  const point=await page.evaluate(id=>{const h=hit.find(v=>v.id===id),r=c.getBoundingClientRect();return {x:r.left+(h.x+h.w/2)*cam.scale+cam.ox,y:r.top+(h.y+h.h/2)*cam.scale+cam.oy}},id);
  assert(point.x>=0&&point.x<width&&point.y>=0&&point.y<height,'Painted target offscreen '+id);
  await page.touchscreen.tap(point.x,point.y)
 }
 try{
  await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
  await page.locator('#proposal .languageChoice').getByRole('button',{name:cn?'中文':'EN',exact:true}).tap();
  await page.locator('#proposal footer button.next').tap();
  await page.locator('#proposal .rail-ticket input').fill('Garden Tester');
  await page.locator('#proposal .ticket-confirm').tap();await page.locator('#proposal footer button.next').tap();await page.locator('#proposal footer .actions button').first().tap();
  const skip=page.locator('#proposal .rail-arrive'),gate=page.locator('#proposal .shrine-enter');
  await skip.or(gate).first().waitFor({timeout:30000});if(await skip.isVisible())await skip.tap();
  await gate.tap({timeout:30000});await wait(()=>proposal.hidden&&!transitioning&&valleyRevealAt<0);
  // Controlled admission isolates the painted activity. All ritual inputs are real taps.
  await page.evaluate(()=>{closeTalk();$('page').style.display='none';room=null;activity=null;state={};transitioning=false;pending=null;enter('wishes')});
  await wait(()=>room==='wishes'&&!transitioning&&pawRoomImageReady(pawWishLobbyArt()));
  await page.evaluate(()=>{closeTalk();start('wishes')});
  await wait(()=>t-pawWishPhysicalLastDraw<.3);await shot('paper-on-kiosk');
  await tapTarget('paw-wish-painted-paper');
  const paper=page.locator('#dialogue.pawWishWriting textarea');
  await paper.waitFor({timeout:10000});assert(await page.evaluate(()=>$('page').style.display!=='block'));
  await paper.fill('A little sunshine');await page.locator('#dialogue').getByRole('button',{name:text('Fold into a lantern','折进心愿灯'),exact:true}).tap();
  await wait(()=>state.gardenStage==='carry'&&Number.isFinite(state.pawWishWalkAt));await shot('carry');
  await wait(()=>state.gardenStage==='carry'&&hit.some(h=>h.id==='paw-wish-painted-hook-0'));await shot('rack');
  const old=await page.evaluate(()=>gardenWishes.length);
  await tapTarget('paw-wish-painted-hook-0');
  await wait(n=>gardenWishes.length===n+1&&state.gardenStage==='rise',old);await shot('hang');
  await wait(()=>state.gardenStage==='write'&&!Number.isFinite(state.pawWishReturnAt)&&talkOpen);await shot('return-to-kiosk');
  assert.equal(await page.evaluate(()=>gardenWishes.at(-1).text),'A little sunshine');
  assert.equal(await page.evaluate(()=>gardenWishes.length),old+1);
  assert(await page.evaluate(()=>$('page').style.display!=='block'&&talkOpen&&pawWishRitualProgress.lantern));
  await page.locator('#dialogue').getByRole('button',{name:text('Toss a Paw Coin','投一枚爪爪币'),exact:true}).tap();
  await page.locator('.wishRitual').waitFor({timeout:12000});await page.locator('.pawTakeWishCoin').waitFor({state:'visible',timeout:12000});await shot('continued-to-pond');
  assert.deepEqual(errors,[]);console.log('PASS painted garden kiosk, real wish tap, lantern carry, hook, save and return');
 }catch(e){await shot('failure').catch(()=>{});throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
