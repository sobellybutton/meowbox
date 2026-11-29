'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),s=fs.readFileSync('src/startup.js','utf8');
const fn=s.slice(s.indexOf('function pawVisitGuideSpec('),s.indexOf('function pawVisitGuideUpdate('));
const guide=new Function(fn+';return pawVisitGuideSpec')();let checks=0;
for(const world of ['fortune','island','home','wonder'])for(const room of [null,'tarot','destiny','tea','fish','temple'])for(const activity of [null,'hit'])for(const blocked of [false,true])for(const ready of [false,true])for(const desktop of [false,true]){
 const expected=blocked||activity?null:!room&&world==='fortune'&&ready?'station':desktop&&['tarot','destiny'].includes(room)?room:null;
 assert.equal(guide(world,room,activity,blocked,ready,desktop),expected);checks++;
}
assert(s.includes("walkDoor('station');return"));assert(s.includes("indoorDestination(a[2],a[3],arrive,'up')"));
assert(s.includes("run.pawRearGuidedFeed=run.gardenFeedCount"));assert(s.includes("run.pawBellGuidedAt=run.bellAt"));
console.log('PASS '+(checks+4)+' guided visit contracts');
