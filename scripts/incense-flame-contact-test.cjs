'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/startup.js'),'utf8');
const code=src.split('/* PAW_TEMPLE_OWNER_CONTACT_BEGIN */')[1].split('/* PAW_TEMPLE_OWNER_CONTACT_END */')[0];
const lighting=new Function(code+';return pawIncenseLighting')();
let n=0;
for(const hand of [{x:200,y:400},{x:500,y:250}])for(const flame of [{x:300,y:300},{x:580,y:425}]){
 let prev=null;
 for(let i=0;i<=1650;i++){
  const age=i/1000,p=lighting(hand,flame,age);
  assert.ok(Number.isFinite(p.grip.x+p.grip.y+p.angle)&&p.reach>=0&&p.reach<=1);
  if(age>=.65&&age<=1.05)assert.ok(Math.hypot(p.grip.x+39*Math.sin(p.angle)-flame.x,p.grip.y-39*Math.cos(p.angle)-flame.y)<1e-7);
  if(i===0||i===1650)assert.ok(Math.hypot(p.grip.x-hand.x,p.grip.y-hand.y)<1e-7);
  if(prev)assert.ok(Math.hypot(p.grip.x-prev.grip.x,p.grip.y-prev.grip.y)<2);
  prev=p;n++;
 }
}
assert.ok(src.includes("pawIncenseLighting(hand,supply.flame,age)"));
assert.ok(src.includes("const lightAngle=lighting.angle"));
console.log('PASS '+n+' incense flame contact and continuous return frames');

// Recovered stock-free face uses its original aspect ratio and the same
// physical lip as all three dynamic stock grips.
const holder=new Function(code+';return {pawIncenseHolderCrop,pawIncenseHolderBox,pawIncenseSupply}')();
const crop=holder.pawIncenseHolderCrop;
assert.ok(crop.x>=0&&crop.y>=0&&crop.x+crop.w<=crop.iw&&crop.y+crop.h<=crop.ih);
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../assets/visual/staging/2026-11-29-recovered-temple/manifest.json'),'utf8'));
assert.deepEqual(manifest.find(v=>v.file==='incense-supply-counter.webp').size,[crop.iw,crop.ih]);
let holderChecks=0;
for(const held of [0,1,2,3])for(const age of [0,.31,.32,.71,.72]){
 const q=holder.pawIncenseSupply({x:100,y:-145,w:600,h:600*1648/928},held,'taking',age),box=holder.pawIncenseHolderBox(q.rack);
 assert.ok(Math.abs(box.w/box.h-crop.w/crop.h)<1e-9);
 assert.ok(q.slots.every(p=>p.y===box.lipY&&p.x>=box.x&&p.x<=box.x+box.w));
 assert.equal(q.remaining.length,Math.max(0,3-held-(held<3&&age>=.32?1:0)));
 holderChecks++;
}
assert.ok(src.includes('ctx.drawImage(art,crop.x,crop.y,crop.w,crop.h,box.x,box.y,box.w,box.h)'));
console.log('PASS '+holderChecks+' recovered holder stock and aspect checks');

const reach=new Function(code+';return {pawIncenseSupply,pawIncenseSideFoot,pawIncenseLighting,pawIncensePickup,pawIncenseInsertion}')();
const plate={x:100,y:-145,w:600,h:600*1648/928},foot=reach.pawIncenseSideFoot(plate);let reachChecks=0;
for(const sc of [1.55,1.7,1.85,2,2.15])for(let i=0;i<=165;i++){
 const age=i/100,shoulder={x:foot.x+7*sc,y:foot.y-48*sc},hand={x:foot.x+17*sc,y:shoulder.y};
 for(let held=0;held<3;held++){const supply=reach.pawIncenseSupply(plate,held,'taking',age);for(const g of [reach.pawIncensePickup(hand,supply.pick,age),reach.pawIncenseLighting(hand,supply.flame,age).grip]){assert.ok(Math.hypot(g.x-shoulder.x,g.y-shoulder.y)<=38*sc);reachChecks++}}
}
let previous=39;
for(let i=0;i<=2250;i++){const age=i/1000,p=reach.pawIncenseInsertion('placing',age);assert.ok(p.length<=previous+1e-8&&p.length>=25);assert.equal(p.released,age>=2.1);if(age>=2.1){assert.equal(p.length,25);assert.equal(p.spacing,3);assert.equal(p.fan,0)}previous=p.length}
console.log('PASS '+reachChecks+' bounded reach and 2251 insertion frames');

assert.ok(foot.x<=plate.x+plate.w*.72);
assert.equal(reach.pawIncenseSupply(plate,0,'collect',0).flame.x-reach.pawIncenseSupply(plate,0,'collect',0).rack.x,22);
assert.ok(src.includes('const cx=supply.flame.x'));
