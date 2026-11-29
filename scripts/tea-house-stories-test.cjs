'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const ext=fs.readFileSync('src/extensions.js','utf8'),start=fs.readFileSync('src/startup.js','utf8');
const a=ext.indexOf('const parkSerials=['),b=ext.indexOf('\nfunction parkProgress',a);
const episodes=new Function(ext.slice(a,b)+';return parkSerials')();
const fn=ext.slice(b,ext.indexOf('function parkSerialTalk()',b));
const talk=start.slice(start.indexOf('parkSerialTalk=function(){'),start.indexOf('const townContinuityBefore=action;'));
let raw=null,today='2026-11-29',dialogue,friend=0,room='tea';
const api=new Function('parkSerials','load','save','shrineClock','say','tr','closeTalk','lifeFriend','getRoom',fn+';let parkSerialTalk;'+talk.replace("if(room!=='park'&&room!=='tea')","if(getRoom()!=='park'&&getRoom()!=='tea')")+';return {parkProgress,parkSerialTalk}')(episodes,()=>raw,(_k,v)=>raw=v,()=>({day:today}),(name,line,choices)=>dialogue={name,line,choices},(a,b)=>a,()=>{},()=>friend++,()=>room);
assert.equal(episodes.length,10);let checks=1;
for(let i=0;i<episodes.length;i++){
 const e=episodes[i];assert.equal(e.choices.length,2);assert.equal(e.outcomes.length,2);assert.notDeepEqual(e.outcomes[0],e.outcomes[1]);checks+=3;
 for(const pair of [e.title,e.opening,e.twist,e.after,...e.choices,...e.outcomes]){assert(pair.every(s=>typeof s==='string'&&s.trim()));checks++}
 for(let choice=0;choice<2;choice++){
  raw={episode:i,beat:0,choice:0,day:''};friend=0;api.parkSerialTalk();assert.equal(dialogue.line,e.opening[0]);
  dialogue.choices[0][1]();assert.equal(raw.beat,1);assert.equal(dialogue.line,e.twist[0]);dialogue.choices[choice][1]();
  assert.equal(raw.choice,choice);assert.equal(dialogue.line,e.outcomes[choice][0]);dialogue.choices[0][1]();assert.equal(raw.beat,3);assert.equal(friend,2);assert.equal(raw.day,today);
  api.parkSerialTalk();assert.equal(friend,2);assert.equal(raw.episode,i);checks+=10;
 }
}
raw={episode:9,beat:3,choice:1,day:'2026-11-28'};api.parkSerialTalk();assert.equal(raw.episode,0);assert.equal(raw.beat,0);assert.equal(raw.choice,0);checks+=3;
console.log('PASS '+checks+' bilingual story, reply branch, daily rotation and saved progress checks');
