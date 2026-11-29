'use strict';
const {chromium,webkit}=require('playwright'),fs=require('node:fs');
const assert=(v,m)=>{if(!v)throw Error(m)};
(async()=>{
 const browser=await (process.env.MEOW_BROWSER==='webkit'?webkit:chromium).launch();
 fs.mkdirSync('test-results',{recursive:true});
 try{
 for(const lang of ['en','zh'])for(const [name,opts] of [['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}],['desktop',{viewport:{width:1440,height:900}}]]){
  const p=await browser.newPage(opts),errors=[];p.on('pageerror',e=>errors.push(e.message));
  const cn=lang==='zh',tr=(a,b)=>cn?b:a;
  const click=async loc=>opts.hasTouch?loc.tap({timeout:10000}):loc.click({timeout:10000});
  const choose=label=>click(p.locator('#choices').getByRole('button',{name:label,exact:true}));
  const snap=stage=>p.screenshot({path:'test-results/'+name+'-'+lang+'-yue-'+stage+'.png'});
  try{
   await p.goto('http://127.0.0.1:8770/index.html',{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof pawStoryReading!=='undefined',null,{timeout:45000});
   // Isolated consultation, not a claim of physical doorway/seat acceptance.
   await p.evaluate(cn=>{proposal.hidden=true;scene='fortune';room='destiny';activity=null;pawHostVisit={id:'destiny',ready:true};zh=cn;document.documentElement.lang=cn?'zh':'en';destinyConsultMenu()},cn);
   await choose(tr('Mine','我自己'));
   assert(await p.locator('#choices button').count()===3,'reading hub must have three choices');
   assert(await p.locator('#choices').getByRole('button',{name:tr('Read for someone else','换个人看看'),exact:true}).count()===0,'duplicate subject selection');
   await choose(tr('Weekly star signs','本周星座'));
   const picker=p.locator('#dialogue[data-paw-yue-weekly-picker]');
   await picker.waitFor({state:'visible'});
   assert(await picker.locator('#choices button').count()===12,'missing sun signs');
   await click(picker.locator('#choices button').nth(2));
   assert(await p.locator('#page').isHidden(),'weekly reading detached from room');
   assert((await p.locator('#line').textContent()).includes(tr('Gemini','双子')),'sign name missing');
   await choose(tr('Work & studies','工作与学习'));
   assert((await p.locator('#line').textContent()).includes(tr('opening another tab','再打开下一个页面')),'sign-specific reply missing');
   await choose(tr('Relationships','人际与感情'));
   assert((await p.locator('#line').textContent()).includes(tr('Listen to the answer','听完对方的回答')),'relationship follow-up missing');
   await choose(tr('Another sign','换个星座'));
   await click(picker.locator('#choices button').nth(7));
   assert(await p.evaluate(()=>yueProfile().sign===7),'selected sign was not retained');
   await snap('weekly');
   await choose(tr('Other readings','看看其他解读'));
   await choose(tr('Birth chart','生辰命盘'));
   const form=p.locator('.astroForm'),next=()=>click(form.locator('.pawYueStepNav').getByRole('button',{name:tr('Continue','继续'),exact:true}));
   await form.waitFor({state:'visible'});await form.locator('input[type=date]').fill('1990-06-15');await next();
   await form.locator('input[type=time]').fill('12:30');await next();
   const city=form.locator('details select');
   assert(await city.isVisible(),'birthplace missing');assert(await city.inputValue()==='','birthplace silently assumed');
   for(const n of await form.locator('input[type=number]').all())assert(await n.isHidden(),'technical field visible');
   assert(await p.locator('.pawYueDeskOptions:visible,.yueReadingLanguage:visible').count()===0,'old controls exposed');
   await city.selectOption('0');assert(await form.locator('input[type=number]').first().inputValue()==='8','historical offset not resolved');
   await snap('location');await click(form.locator('button[type=submit]'));
   await p.locator('#page[data-paw-story-scroll=true]').waitFor({state:'visible'});
   const grid=p.locator('.ziGrid'),cells=grid.locator('article:not(.blank)');
   assert(await cells.count()===12,'not twelve palaces');
   assert(await p.locator('.astroThree:visible,.pawYueParchmentTools:visible,.chartFollowOpen:visible,.pawYueDeskOptions:visible').count()===0,'obsolete report visible');
   for(let i=0;i<12;i++){await click(cells.nth(i));assert(await cells.nth(i).getAttribute('aria-pressed')==='true','palace not selected');assert((await p.locator('.pawYuePalaceSlip').innerText()).length>10,'palace has no reading')}
   await snap('scroll');
   await click(p.locator('#pawRoomPaperClose'));await choose(tr('Love and relationships','感情与缘分'));
   assert(await p.locator('#choices').getByRole('button',{name:tr('Love and relationships','感情与缘分'),exact:true}).count()===0,'discussed topic repeated');
   assert(await p.locator('#choices').getByRole('button',{name:tr('Career and wealth','事业与财帛'),exact:true}).count()===1,'remaining topic missing');
   await snap('topic');await choose(tr('That’s enough for now','今天先聊到这儿'));
   await choose(tr('Tie and keep my scroll','系好卷轴，收入背包'));
   assert(await p.evaluate(()=>items.filter(x=>x[0]==='Observatory destiny scroll').length===1),'scroll missing or duplicated');
   assert(await p.evaluate(()=>room==='destiny'),'forced departure');
   assert(await p.evaluate(()=>!JSON.stringify(localStorage).includes('1990-06-15')),'private birth date persisted');
   assert(errors.length===0,errors.join('; '));await snap('farewell');
   console.log(name+' '+lang+' story consultation PASS');
  }catch(e){await snap('failure').catch(()=>{});throw Error(name+' '+lang+': '+e.message+' | '+errors.join('; '))}
  finally{await p.close()}
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
