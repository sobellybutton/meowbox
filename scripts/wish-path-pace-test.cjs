'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const s=fs.readFileSync('src/startup.js','utf8'),block=s.split('/* PAW_WISH_PHYSICAL_ROUTE_BEGIN */')[1].split('/* PAW_WISH_PHYSICAL_ROUTE_END */')[0];
const api=new Function(block+';return {pawWishPhysicalGeometry,pawWishPhysicalWalk}')();
let checks=0;function ck(v){assert.ok(v,'path check '+checks);checks++}
for(const w of [300,600,900]){
 const g=api.pawWishPhysicalGeometry({x:100,y:-145,w,h:w*1648/928});
 for(const rev of [false,true]){
  const p=rev?g.path.slice().reverse():g.path;let last=api.pawWishPhysicalWalk(g.path,0,false,rev);
  ck(last.x===p[0].x&&last.y===p[0].y);
  for(let i=1;i<=2000;i++){
   const q=api.pawWishPhysicalWalk(g.path,i/100,false,rev);
   ck([q.x,q.y,q.scale].every(Number.isFinite));ck(Math.hypot(q.x-last.x,q.y-last.y)<=4.1*Math.max(q.scale,last.scale)+.01);
   if(!q.done){let dx=q.x-last.x,dy=q.y-last.y;if(Math.abs(dy)>Math.abs(dx)*1.3&&Math.abs(dy)>.1&&last.facing===q.facing)ck(q.facing===(dy<0?'up':'down'))}
   last=q;
  }
  ck(last.done&&Math.abs(last.x-p.at(-1).x)<1e-8&&Math.abs(last.y-p.at(-1).y)<1e-8);ck(!api.pawWishPhysicalWalk(g.path,2.79,false,rev).done);ck(api.pawWishPhysicalWalk(g.path,2.8,false,rev).done);ck(api.pawWishPhysicalWalk(g.path,0,true,rev).done)
 }
}
console.log('PASS '+checks+' wish path pace and facing checks');
