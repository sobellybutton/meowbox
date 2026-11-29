'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
const size=process.env.PAW_VIEWPORT||'390x844',language=process.env.PAW_LANGUAGE||'EN';
const [width,height]=size.split('x').map(Number),touch=width<900;
const tag=size+'-'+(language==='EN'?'en':'zh');
fs.mkdirSync('test-results/organic-flow',{recursive:true});
(async()=>{
 const browser=await chromium.launch();
 const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const click=loc=>touch?loc.tap({timeout:15000}):loc.click({timeout:15000});
 const wait=(fn,arg=null,timeout=30000)=>page.waitForFunction(fn,arg,{timeout});
 const shot=async label=>{
  const visible=await page.locator('body').innerText();
  assert(!/\bNPCs?\b|non.player character|fictional (?:residents?|guests?|visitors?|characters?)|虚构(?:居民|来客|角色)|非玩家角色/i.test(visible),'Out-of-world wording: '+label);
  await page.screenshot({path:'test-results/organic-flow/'+tag+'-'+label+'.png'});
 };
 try{
  await page.goto('http://127.0.0.1:8772/index.html',{waitUntil:'domcontentloaded'});
  const proposal=page.locator('#proposal'),next=proposal.locator('footer button.next');
  await next.waitFor({timeout:45000});
  await click(proposal.locator('.languageChoice').getByRole('button',{name:language,exact:true}));
  await click(next);await proposal.locator('.rail-ticket input').fill('Traveller 旅人');
  await click(proposal.locator('.ticket-confirm'));await click(next);
  await click(proposal.locator('footer .actions button').first());
  await click(proposal.locator('.rail-arrive'));
  await proposal.locator('.shrine-enter').waitFor({state:'visible',timeout:20000});
  await proposal.locator('.mbGatePainting').evaluate(im=>im.decode());
  await shot('gate');await click(proposal.locator('.shrine-enter'));
  await proposal.waitFor({state:'hidden',timeout:30000});
  await wait(()=>!transitioning&&!room&&!activity&&scene==='fortune'&&valleyRevealAt<0&&!signRoot.hidden);
  await shot('arrival');
  assert.equal(await page.locator('.pawRailEdge:visible,button[data-door="station"]:visible').count(),0);
  const temple=page.locator('#worldSigns .worldSign[data-door="temple"]');
  const reachable=()=>page.evaluate(()=>{
   const e=document.querySelector('#worldSigns .worldSign[data-door="temple"]');if(!e||e.hidden)return false;
   const r=e.getBoundingClientRect(),s=getComputedStyle(e);
   return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&s.visibility==='visible'&&e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
  });
  for(let i=0;i<14&&!await reachable();i++){
   const before=await page.evaluate(()=>({x:p.x,y:p.y}));
   // Project a real point on the traced stone route into the visible canvas.
   // Never set player, room, or activity state from the test.
   const point=await page.evaluate(()=>{
    const r=c.getBoundingClientRect();
    for(const delta of [160,120,90,65,40])for(const shift of [0,-18,18,-35,35]){
     const target=pawDistrictFoot(pawFortunePainting.player,p.x+shift,p.y-delta);
     const x=r.left+cam.ox+target.x*cam.scale,y=r.top+cam.oy+target.y*cam.scale;
     if(x>10&&x<innerWidth-10&&y>70&&y<innerHeight-85&&document.elementFromPoint(x,y)===c&&!at(target)&&p.y-target.y>10)return {x,y,world:target};
    }
    return null;
   });
   assert(point,'No unobstructed walking path to the temple');
   if(touch)await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);
   try{await wait(prev=>p.y<prev.y-8,before,12000)}catch(error){
    console.error('Walk input diagnostic',JSON.stringify(await page.evaluate(({before,screen})=>({before,screen,now:{x:p.x,y:p.y,tx:p.tx,ty:p.ty,walk:p.walk},scene,room,activity,pending,talkOpen,transitioning,hit:at(screen.world)?.id||null,camera:{x:cam.x,y:cam.y,scale:cam.scale},blocked:pawCanvasBlocked()}),{before,screen:point})));
    throw error;
   }
   await wait(()=>!p.walk&&!transitioning,null,12000);
   assert(await page.evaluate(()=>!room&&scene==='fortune'),'Ordinary path tap entered an unrelated room');
   await page.waitForTimeout(250);
  }
  assert(await reachable(),'Temple never became reachable through normal walking');
  await shot('temple-discovered');
  const before=await page.evaluate(()=>({x:p.x,y:p.y}));
  await click(temple);
  await wait(prev=>Math.hypot(p.x-prev.x,p.y-prev.y)>8,before,12000);
  await shot('temple-approach');
  await wait(()=>room==='temple'&&activity==='templeForecourt',null,35000);
  assert(await page.evaluate(()=>state.pawForecourt?.destination==='hall'),'Forecourt stopped and requested another admission');
  assert.equal(await page.locator('[data-paw-forecourt-control="cat"]:visible').count(),0,'Unnecessary cat greeting');
  await shot('forecourt-walking');
  // No click from the forecourt into the hall.
  await wait(()=>room==='temple'&&!activity&&!transitioning&&pawHallEnabled(),null,20000);
  await shot('hall');
  // Use the actual rendered station or its in-room directory, not start().
  const gardenPoint=await page.evaluate(()=>{
   const rect=c.getBoundingClientRect();
   for(const h of hit.filter(v=>v.stationId==='secretGarden')){
    const x=h.x+h.w/2,y=h.y+h.h/2,sx=rect.left+cam.ox+x*cam.scale,sy=rect.top+cam.oy+y*cam.scale;
    if(document.elementFromPoint(sx,sy)===c&&at({x,y})?.stationId==='secretGarden')return {x:sx,y:sy};
   }return null;
  });
  if(gardenPoint){if(touch)await page.touchscreen.tap(gardenPoint.x,gardenPoint.y);else await page.mouse.click(gardenPoint.x,gardenPoint.y)}
  else {await click(page.locator('#pawRoomGuideToggle'));await click(page.locator('#roomStationGuide [data-station="secretGarden"]'))}
  await wait(()=>activity==='secretGarden'&&pawRearGardenActive()&&!state.pawGardenWalk.route.length,null,25000);
  assert.equal(await page.locator('[data-paw-garden-control]:visible').count(),2);
  assert.equal(await page.locator('[data-paw-garden-control="chime"]:visible,[data-paw-garden-control="cats"]:visible').count(),0);
  assert(await page.locator('#gameControls').evaluate(el=>el.classList.contains('pawRearObjects')&&getComputedStyle(el).backgroundColor==='rgba(0, 0, 0, 0)'),'No permanent menu panel');
  assert.equal(await page.locator('#back').getAttribute('aria-label'),language==='EN'?'Return to temple hall':'返回大殿');
  for(const id of ['feed','seat']){const r=await page.locator('[data-paw-garden-control="'+id+'"]').boundingBox();assert(r&&r.width>=44&&r.height>=44&&r.y<height*.86,'Physical object hit region '+id)}
  await shot('rear-garden');
  const idleKoi=await page.evaluate(()=>state.pawRearKoiMotion.map(v=>v.shift));
  await wait(old=>state.pawRearKoiMotion.some((v,i)=>Math.abs(v.shift-old[i])>.4),idleKoi,5000);
  if(process.env.PAW_RECOVERED_KOI==='1'){
   await page.evaluate(async()=>{await Promise.all(Object.values(pawRearFeedImages).map(im=>im.decode()))});
   const before=await page.evaluate(()=>state.gardenFeedCount);
   await click(page.locator('[data-paw-garden-control="feed"]'));
   await wait(()=>activity==='secretGarden'&&state.pawRearFeedVisual==='retrieve',null,15000);
   await shot('koi-retrieval');
   await wait(()=>activity==='secretGarden'&&state.pawRearFeedVisual==='lift',null,5000);
   await shot('koi-lift');
   await wait(()=>activity==='secretGarden'&&state.pawRearFeedVisual==='full',null,15000);
   await shot('koi-held-scoop');
   await wait(()=>state.pawRearFeedVisual==='empty',null,5000);
   await shot('koi-releasing-pellets');
   await wait(()=>t-state.gardenFeedAt>=1.2,null,5000);
   assert.equal(await page.evaluate(()=>state.gardenFeedCount),before+1,'Exactly one feeding reward');
   assert(await page.evaluate(()=>!state.pawGardenWalk.route.length&&Math.hypot(state.pawGardenWalk.pos[0]-pawRearGardenNodes.feed[0],state.pawGardenWalk.pos[1]-pawRearGardenNodes.feed[1])<.001),'Feeding retained traveller position');
   await wait(()=>state.pawRearKoiMotion.every(v=>v.gather>.85),null,5000);
   await shot('koi-response');
   await shot('koi-feeding-complete');
   await click(page.locator('#dialogue').getByRole('button',{name:language==='EN'?'Rest on the bench':'长椅小坐',exact:true}));
  }else await click(page.locator('[data-paw-garden-control="seat"]'));
  await wait(()=>activity==='secretGarden'&&state.gardenSitting&&!state.pawGardenWalk.route.length,null,20000);
  await wait(()=>state.pawRearSeatRendered===true&&t-state.gardenSeatAt>=.45,null,8000);
  assert(await page.evaluate(()=>{const q=state.pawGardenWalk,p=pawRearGardenPlate,a=pawRearBenchPose(p,pawRearContactScale(q.pos[1])),box=pawRearSeatedBox(avatar??0,a.hip,a.scale);return !!box&&Math.abs(box.x+box.w-box.hipX-a.hip.x)<.01&&Math.abs(box.y+box.hipY-a.hip.y)<.01}),'Seated pose must use the painted hip anchor');
  await shot('garden-seated');
  const beforeReturn=await page.evaluate(()=>state.pawGardenWalk.pos.slice());
  const gardenBack=page.locator('#back');await click(gardenBack);
  await wait(()=>activity==='secretGarden'&&state.pawGardenLeaving&&!state.gardenSitting&&state.pawGardenWalk.action==='entry',null,12000);
  await wait(prev=>activity==='secretGarden'&&Math.hypot(state.pawGardenWalk.pos[0]-prev[0],state.pawGardenWalk.pos[1]-prev[1])>.012,beforeReturn,12000);
  await shot('garden-return-walking');
  await wait(()=>room==='temple'&&!activity&&!transitioning,null,25000);
  await shot('garden-hall-return');
  const back=page.locator('#back');await back.waitFor({state:'visible',timeout:10000});
  await click(back);
  await wait(()=>activity==='templeForecourt'&&state.pawForecourt?.destination==='exit',null,20000);
  await shot('temple-departure');
  await wait(()=>!room&&!activity&&!transitioning&&scene==='fortune',null,30000);
  const returnPos=await page.evaluate(()=>({x:p.x,y:p.y,door:pawFortunePainting.doors.temple.approach}));
  assert(Math.hypot(returnPos.x-returnPos.door[0],returnPos.y-returnPos.door[1])<200,'Returned away from the temple doorway: '+JSON.stringify(returnPos));
  await shot('valley-return');
  await wait(()=>!document.querySelector('.pawVisitDirection').hidden||pawRailNearStation(p,maps[scene].st.find(v=>v[0]==='station')));
  assert.deepEqual(errors,[]);console.log('PASS real arrival, physical rear garden seating and return, temple departure '+tag);
 }catch(e){await shot('failure').catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
