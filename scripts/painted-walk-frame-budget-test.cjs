'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const source=fs.readFileSync('src/startup.js','utf8');
const checks=(function(s){
const lane=s.slice(s.indexOf('function pawStairLane('),s.indexOf('function pawStairFoot('));
const block=s.slice(s.indexOf('/* PAW_DISTRICT_GROUND_BEGIN'),s.indexOf('/* PAW_DISTRICT_GROUND_END */'));
const api=new Function(lane+block+';return {pawDistrictFrameBudget,pawDistrictFrameAdvance,pawDistrictAdvance,pawDistrictFoot}')();
let checks=0;function check(v){assert.ok(v,'walking assertion '+checks);checks++}
const points=[[100,500,45],[300,520,45],[600,470,45],[1000,500,45],[1570,500,45]];
for(const elapsed of [.016,.033,.05,.08,.1,.15,.2,.25,.26,2])for(const cont of [true,false]){
 const dt=Math.min(.05,elapsed),budget=api.pawDistrictFrameBudget(dt,elapsed,cont);check(budget>=dt&&budget<=.15);if(!cont||elapsed>.25)check(budget===dt)
}
for(const direction of [-1,1])for(const queued of [false,true])for(const dt of [.016,.033,.05,.075,.1,.15]){
 let start={x:500,y:direction<0?1570:100},goal={x:500,y:direction<0?100:1570},velocity=0;
 for(let j=0;j<200;j++){
  const q=api.pawDistrictFrameAdvance(points,start,goal,dt,330,velocity,queued);
  check(Math.hypot(q.x-start.x,q.y-start.y)<=205*dt+3);
  check(Math.abs(q.y-goal.y)<=Math.abs(start.y-goal.y)+1e-7);
  check(Math.abs(q.x-api.pawDistrictFoot(points,q.x,q.y).x)<1e-7);
  if(dt<=.05){const orig=api.pawDistrictAdvance(points,start,goal,dt,330,velocity,queued);check(JSON.stringify(q)===JSON.stringify(orig))}
  start=q;velocity=q.velocity
 }
}
return checks;
})(source);
console.log('PASS '+checks+' bounded walking frame checks');
