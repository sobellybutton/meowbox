'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const s=fs.readFileSync('src/startup.js','utf8');
const pick=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const api=new Function(pick('const pawWorldDialogueRooms=','let pawVisitDialogueSequence=')+pick('function pawVisitChoiceMatches','function pawVisitDialogueContext')+pick('/* PAW_WORLD_DIALOGUE_LAYOUT_BEGIN */','/* PAW_WORLD_DIALOGUE_LAYOUT_END */')+';return {pawWorldDialogueRooms,pawVisitDialogueRooms,pawVisitChoiceMatches,pawWorldDialogueLayout}')();
let checks=0;function ck(v){assert.ok(v);checks++}
const districts=[['temple','tarot','destiny','wishes'],['tea','park','fish'],['kitchen','boba','arcade','mystery'],['quiz','story','match','curiosity']];
for(const rooms of districts)for(const room of rooms){
 ck(api.pawVisitDialogueRooms.has(room));
 const q={sequence:1,scene:'fortune',room,activity:'a',run:{},open:true,transitioning:false};
 ck(api.pawVisitChoiceMatches(q,{...q}));
 for(const change of [{sequence:2},{scene:'home'},{room:null},{activity:'b'},{run:{}},{open:false},{transitioning:true}])ck(!api.pawVisitChoiceMatches(q,{...q,...change}));
}
for(const [n,want] of [[0,'none'],[1,'one'],[2,'two'],[3,'three'],[4,'four'],[5,'many'],[12,'many']])ck(api.pawWorldDialogueLayout(n)===want);
ck(s.includes('const pawChatRooms=new Set(pawWorldDialogueRooms)'));
console.log('PASS '+checks+' shared house dialogue ownership and layout checks');


const slipApi=new Function(pick('/* PAW_SLIP_REFLECTION_BEGIN */','/* PAW_SLIP_REFLECTION_END */')+';return {pawSlipReflection,pawSlipReflections}')();
const lines=Array.from({length:12},(_,i)=>['verse '+(i+1),'签 '+(i+1)]);
for(let i=1;i<=12;i++){
 const r=slipApi.pawSlipReflection(i,lines);
 ck(r.verse===lines[i-1]);ck(r.reflection.length===2);ck(r.reflection.every(v=>typeof v==='string'&&v.length>10));
}
ck(new Set(slipApi.pawSlipReflections.map(v=>v[0])).size===12);
for(const n of [0,13,1.5,NaN,null,'1'])ck(slipApi.pawSlipReflection(n,lines)===null);
ck(slipApi.pawSlipReflection(12,[])===null);
const slipFlow=new Function(`let room='temple',activity='templePaper',state={paperStage:'open',paperNumber:5},talkOpen=false,choices=[],kept=[];
const tr=(a,b)=>a,shrinePaperLines=Array.from({length:12},(_,i)=>['verse '+(i+1),'签']),pawArcadeInputBlocked=()=>talkOpen,closeTalk=()=>{talkOpen=false},say=(name,words,opts)=>{talkOpen=true;choices=opts},templePaperKeep=tie=>{kept.push(tie);state.paperStage=tie?'tied':'kept'};
${pick('/* PAW_SLIP_REFLECTION_BEGIN */','let pawPaperControlRun=')}
const run=state;pawExplainTempleSlip(run);const keep=choices[0][1];keep();keep();state={paperStage:'open',paperNumber:2};pawExplainTempleSlip(state);const stale=choices[1][1];room='wishes';stale();return {kept,talkOpen};`)();
ck(slipFlow.kept.length===1&&slipFlow.kept[0]===false);
console.log('PASS '+checks+' combined shared dialogue and first-map reflection checks');


const ext=fs.readFileSync('src/extensions.js','utf8');
const clock=ext.slice(ext.indexOf('/* PAW_RITUAL_CLOCK_BEGIN */'),ext.indexOf('/* PAW_RITUAL_CLOCK_END */'));
const moonApi=new Function(pick('/* PAW_TEMPLE_JOURNEY_BEGIN */','/* PAW_TEMPLE_JOURNEY_END */')+';return {pawFortuneNext,pawFortuneAction,pawFortuneFailureCount}')();
const settle=new Function(`let state={},t=10,activity='moon',talkOpen=false,transitioning=false;const document={hidden:false},proposal={hidden:true},$=()=>({style:{display:'none'}});let rewards=0,notices=[];const physicalFx=()=>{},addItem=()=>rewards++,react=(en,cn)=>notices.push(en),hint=(en,cn)=>notices.push(en);${clock}
return (failures,result,blocked=false)=>{state={pawFortuneNumber:2,pawFortuneFailures:failures,result,count:1,moonPending:true,tossUntil:9};talkOpen=blocked;rewards=0;notices=[];pawRitualAdvance();pawRitualAdvance();return {state,rewards,notices}};`)();
for(const r of [1,2]){
 for(let count=0;count<3;count++){
  const x=settle(count,r);ck(x.state.pawFortuneFailures===count+1);ck(x.rewards===0);ck(x.notices.length===2);
  ck(moonApi.pawFortuneNext(x.state,'moon',11,false)===null);
  ck(moonApi.pawFortuneNext(x.state,'moon',12,false)===(count===2?'finish':'retry'));
  ck(moonApi.pawFortuneAction(x.state,x.state,'moon',12,false,'retry')===(count<2));
  ck(!moonApi.pawFortuneAction(x.state,{},'moon',12,false,'finish'));
  ck(!moonApi.pawFortuneAction(x.state,x.state,'moon',12,true,'finish'));
  if(count===2)ck(x.notices.every(v=>!/draw a new stick|draw again/i.test(v)));
 }
}
for(let count=0;count<3;count++){
 const x=settle(count,0);ck(x.rewards===1);ck(x.state.pawFortuneFailures===count);ck(moonApi.pawFortuneNext(x.state,'moon',12,false)==='receive')
}
const blocked=settle(2,1,true);ck(blocked.state.moonPending);ck(blocked.state.pawFortuneFailures===2);ck(blocked.rewards===0);
ck((s.match(/state\.pawFortuneFailures=failures;/g)||[]).length===2);
console.log('PASS '+checks+' combined dialogue and moon confirmation checks');


const stars=new Function(`let room='destiny',pawHostVisit={},yueSubject='self',choices=[],words='',profile={sign:null},calls=0;
const tr=(a,b)=>a,signNotebook=Array.from({length:12},(_,i)=>({symbol:'♍',name:['Sign '+i,'星座'],theme:['Theme '+i,'主题']})),signReading=i=>({sign:signNotebook[i],line:['Weekly line '+i,'本周提醒']}),yueProfile=()=>profile;
const button={setAttribute(){},replaceChildren(...children){this.children=children}},panel={attrs:new Set(),setAttribute(k){this.attrs.add(k)}},$=id=>id==='dialogue'?panel:id==='choices'?{querySelector:()=>button}:{style:{}};
const document={createElement:()=>({setAttribute(){}})},pawCloseYueDesk=()=>{},closeTalk=()=>{},say=(n,w,o)=>{words=w;choices=o},yueReadingHub=()=>calls++;
let starSignPage=()=>{};
${pick('/* PAW_YUE_WEEKLY_BEGIN */','/* PAW_YUE_WEEKLY_END */')}
${pick('const pawYueWeeklyPageBefore=starSignPage;','const pawYueWeeklySayBefore=say')}
pawYueWeeklyPicker();const pickerCount=choices.length;choices[5][1]();const preFlip={words,profile:profile.sign,label:choices[0][0],card:panel.attrs.has('data-paw-yue-weekly-card')};choices[0][1]();const flipped={words,sign:profile.sign,face:panel.attrs.has('data-paw-yue-weekly-face')};starSignPage();const reused=words;choices.find(v=>v[0]==='Another sign')[1]();choices[7][1]();const stale=choices[0][1];pawHostVisit={};stale();return {pickerCount,preFlip,flipped,reused,afterStale:profile.sign};`)();
ck(stars.pickerCount===12);ck(stars.preFlip.words.includes('Sign 5'));ck(stars.preFlip.profile===null);ck(stars.preFlip.label==='Flip your star card');ck(stars.preFlip.card);ck(stars.flipped.sign===5&&stars.flipped.face);ck(stars.flipped.words.includes('Weekly line 5'));ck(stars.reused.includes('Weekly line 5'));ck(stars.afterStale===5);
ck(s.includes('#line *{color:#352e29!important;text-shadow:none!important}'));
console.log('PASS '+checks+' combined dialogue, ritual and horoscope checks');


const town=fs.readFileSync('src/town-access.js','utf8');
const zodiacEngine=ext.slice(ext.indexOf('const yueZodiacAnimals='),ext.indexOf('function yueZodiacAlmanac('));
const dateEngine=town.slice(town.indexOf('function yueValidDate('),town.indexOf('function yueAcceptChart('));
const zodiac=new Function(zodiacEngine+dateEngine+pick('/* PAW_YUE_ZODIAC_DIALOGUE_BEGIN */','/* PAW_YUE_ZODIAC_DIALOGUE_END */')+';return {pawYueZodiacData,yueAcceptDate,yueZodiacYear}')();
const today='2026-11-29';
for(const [date,animal,element] of [['1992-02-04','Monkey','Water'],['1992-02-03','Goat','Metal'],['1990-06-15','Horse','Metal'],['2026-02-16','Snake','Wood'],['2026-02-17','Horse','Fire']]){
 const d=zodiac.pawYueZodiacData(date,2026,today);
 ck(d&&d.animal[0]===animal&&d.element[0]===element);ck(d.topics.length===4);ck(d.topics.every(v=>v.length===2));
}
ck(zodiac.yueZodiacYear('2027-02-05')===2026);ck(zodiac.yueZodiacYear('2027-02-06')===2027);
for(const date of ['','2026-12-01','2026-02-30','1899-12-01'])ck(zodiac.pawYueZodiacData(date,2026,today)===null);
for(const year of [2025,2028,NaN,'2026'])ck(zodiac.pawYueZodiacData('1990-06-15',year,today)===null);
const own=zodiac.pawYueZodiacData('1990-06-15',2026,today);ck(own.flags.some(v=>v[1]==='值太岁'));ck(own.yearAnimal[0]==='Horse');
const ctx={date:'1990-06-15',chart:{id:1},sign:2,almanacReady:true};ck(zodiac.yueAcceptDate(ctx,ctx.date,today)&&ctx.chart.id===1);ck(zodiac.yueAcceptDate(ctx,'1992-02-04',today)&&ctx.chart===null&&ctx.sign===null&&!ctx.almanacReady);
console.log('PASS '+checks+' cumulative first-map dialogue and zodiac calculations');

const outcome=new Function(pick('/* PAW_TEMPLE_DIALOGUE_OUTCOME_BEGIN */','/* PAW_TEMPLE_DIALOGUE_OUTCOME_END */')+';return pawTempleDialogueOutcome')();
for(const [kind,q,now,want] of [
 ['templeWater',{waterStage:3,waterRewarded:true},9,'water'],['templeWater',{waterStage:2,waterRewarded:true},9,null],['templeWater',{waterStage:3},9,null],
 ['prayer',{prayerStage:'complete',prayerRewarded:true},9,'prayer'],['prayer',{prayerStage:'placing',prayerRewarded:true},9,null],['prayer',{prayerStage:'complete'},9,null],
 ['templeBell',{bellRung:true,bellAt:5},7.5,'bell'],['templeBell',{bellRung:true,bellAt:5},7.49,null],['templeBell',{bellRung:false,bellAt:5},9,null],
 ['secretGarden',{waterStage:3,waterRewarded:true},9,null]
]){ck(outcome(kind,q,now,false)===want);ck(outcome(kind,q,now,true)===null);ck(outcome(kind,{...q,pawTempleOutcomeSpoken:true},now,false)===null)}
console.log('PASS '+checks+' cumulative first-map dialogue, ritual and consultation checks');
