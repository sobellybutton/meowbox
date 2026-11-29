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
