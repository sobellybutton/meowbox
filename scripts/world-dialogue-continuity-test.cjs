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
