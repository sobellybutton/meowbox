'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const s=fs.readFileSync('src/startup.js','utf8');
const api=new Function(s.split('/* PAW_WISH_PHYSICAL_ROUTE_BEGIN */')[1].split('/* PAW_WISH_PHYSICAL_ROUTE_END */')[0]+';return {pawWishLanternGrip,pawWishLanternTransfer,pawWishPhysicalGeometry,pawWishPhysicalWalk}')();
const g=api.pawWishPhysicalGeometry({x:100,y:-145,w:600,h:600*1648/928});
let count=0;function near(a,b){assert(Math.abs(a-b)<1e-8);count++}
for(const reduced of [false,true])for(let i=0;i<=280;i++){
 const t=i/100,p=api.pawWishPhysicalWalk(g.path,t,reduced),h={x:p.x+16*p.scale,y:p.y-37*p.scale},a=api.pawWishLanternGrip(h,p.scale,0,t,reduced),angle=reduced?0:Math.sin(t*1.35)*.045;
 near(a.x+47*a.scale*Math.sin(angle),h.x);near(a.y-47*a.scale*Math.cos(angle),h.y);near(a.scale,.32*p.scale);
 for(const q of g.slots){const start=api.pawWishLanternTransfer(a,q,0),end=api.pawWishLanternTransfer(a,q,1);near(start.x,a.x);near(start.y,a.y);near(start.scale,a.scale);near(end.x,q.x);near(end.y,q.y);near(end.scale,q.scale)}
}
assert.equal(api.pawWishLanternGrip(null,1,0,0),null);
assert.equal(api.pawWishLanternTransfer(null,g.slots[0],.5),null);
console.log('PASS '+count+' wish lantern projected grip and transfer assertions');
