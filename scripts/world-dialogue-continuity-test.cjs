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

const teaBlock=pick('/* PAW_TEA_TABLE_DIALOGUE_BEGIN */','/* PAW_TEA_TABLE_DIALOGUE_END */');
const teaFactory=new Function('translate',`let room='tea',activity=null,dialogue=null,calls=[];
const tr=translate,say=(name,line,choices)=>dialogue={name,line,choices},parkSerialTalk=()=>calls.push('gossip'),gatheringOfficeStory=()=>calls.push('office'),closeTalk=()=>calls.push('quiet');
${teaBlock}
return {open:()=>pawTeaTableTalk(),read:()=>dialogue,choose:i=>dialogue.choices[i][1](),calls,setRoom:r=>room=r,setActivity:a=>activity=a}`);
for(const lang of [0,1]){
 const tea=teaFactory((...pair)=>pair[lang]);const greetings=[];
 for(let i=0;i<4;i++){tea.open();greetings.push(tea.read().line);ck(tea.read().choices.length===3);ck(tea.read().choices.every(c=>c[0].trim()&&typeof c[1]==='function'))}
 ck(new Set(greetings.slice(0,3)).size===3);ck(greetings[0]===greetings[3]);
 tea.choose(0);ck(tea.calls.pop()==='gossip');
 tea.open();tea.choose(1);tea.choose(0);const opening=tea.read().line;
 tea.choose(0);const reply=tea.read().line;ck(reply!==opening);tea.choose(0);tea.choose(0);tea.choose(1);ck(tea.read().line!==reply);
 tea.choose(0);tea.choose(1);ck(tea.calls.pop()==='office');
 tea.open();tea.choose(2);tea.choose(0);ck(tea.calls.pop()==='quiet');
 const previous=tea.read();tea.setRoom('park');tea.open();ck(tea.read()===previous);tea.setRoom('tea');tea.setActivity('x');tea.open();ck(tea.read()===previous);
}
ck(s.includes("if(id==='board'){pawTeaSeatVisit=null;return pawVisitTeaAction(id)}"));ck(s.includes("owner!==pawHostVisit"));
console.log('PASS '+checks+' world dialogue checks including Tea House branches');

const teaSeatApi=new Function(pick('/* PAW_TEA_SEAT_BEGIN */','/* PAW_TEA_SEAT_END */')+';return {pawTeaSeatPlan,pawTeaSeatPhase}')();
const teaLayout=require('../assets/visual/painted/interior-layouts.js'),teaRoom=teaLayout.rooms.tea;
const teaPlate={x:245,y:235,w:550*928/1648,h:550},teaApproach=teaRoom.stations.chat.approach.map((v,i)=>v*(i?teaPlate.h:teaPlate.w)+(i?teaPlate.y:teaPlate.x));
ck(teaLayout.safe('tea',teaRoom.stations.chat.approach));ck(!!teaLayout.route('tea',teaRoom.entry,teaRoom.stations.chat.approach));ck(!!teaLayout.route('tea',teaRoom.stations.chat.approach,teaRoom.stations.board.approach));
for(let i=0;i<4;i++){const p=teaSeatApi.pawTeaSeatPlan(teaPlate,teaApproach,teaApproach,i);ck(p.hip.x===teaPlate.x+teaPlate.w*.535);ck(p.hip.y===teaPlate.y+teaPlate.h*.458);ck(p.scale>0);ck(!teaSeatApi.pawTeaSeatPlan(teaPlate,[teaApproach[0]+10,teaApproach[1]],teaApproach,i))}
const owner={},visit={owner,started:10};
ck(teaSeatApi.pawTeaSeatPhase(visit,owner,false,true,10,false)==='approach');ck(teaSeatApi.pawTeaSeatPhase(visit,owner,false,true,10.6,false)==='seated');ck(teaSeatApi.pawTeaSeatPhase(visit,owner,false,true,10,true)==='seated');
for(const [o,m,c] of [[{},false,true],[owner,true,true],[owner,false,false]])ck(teaSeatApi.pawTeaSeatPhase(visit,o,m,c,12,false)==='clear');
console.log('PASS '+checks+' world dialogue and physical Tea House seat contracts');
