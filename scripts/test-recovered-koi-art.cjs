'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const art=require('../src/koi-feed-art.js'),root=path.resolve(__dirname,'..',art.root),manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
let checks=0;function check(v,m){assert.ok(v,m);checks++}
for(const [key,r] of Object.entries(art.assets)){
 const m=manifest.assets.find(a=>a.path===r.file);assert(m);
 const bytes=fs.readFileSync(path.join(root,r.file));assert.equal(bytes.length,m.bytes);
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),m.sha256);
 assert.deepEqual(m.size,[r.w,r.h]);assert.deepEqual(m.anchor,r.anchor);
 const b=art.box(key,[200,300],36),calls=[];
 check(art.draw({drawImage:(...args)=>calls.push(args)},{[key]:{complete:true,naturalWidth:r.w,naturalHeight:r.h}},key,[200,300],36),'decoded art');
 assert.deepEqual(calls[0].slice(1),[b.x,b.y,b.w,b.h]);
 check(!art.draw({drawImage(){throw Error('not ready')}},{[key]:{complete:false}},key,[200,300],36),'no incomplete art');
}
const hand=[418,306],targets=Array.from({length:5},(_,i)=>[286+i*11,320+i%2*14]);
for(const width of [24,30,36,42]){
 for(const key of Object.keys(art.assets)){const b=art.box(key,hand,width),r=art.assets[key];check(Math.abs(b.x+r.anchor[0]*width/r.w-hand[0])<1e-8,'x anchor');check(Math.abs(b.y+r.anchor[1]*width/r.w-hand[1])<1e-8,'y anchor')}
 for(let i=0;i<=120;i++){
  const f=art.frame(i/100,hand,width,targets);
  check(f.particles.every(p=>p.point.every(Number.isFinite)),'finite');
  for(const p of f.particles){if(p.landed)check(p.point[0]===targets[p.index][0]&&p.point[1]===targets[p.index][1],'land');else check(p.point[0]<=Math.max(f.origin[0],targets[p.index][0])&&p.point[0]>=Math.min(f.origin[0],targets[p.index][0]),'bounds')}
 }
 const f=art.frame(.48,hand,width,targets);check(Math.hypot(f.origin[0]-f.particles[0].point[0],f.origin[1]-f.particles[0].point[1])<1e-8,'release');
 check(art.frame(1.1,hand,width,targets).scoop===null,'finish');
 check(art.frame(1.1,hand,width,targets).jar==='closed','restore lid');
}
check(art.frame(.5,hand,36,targets,30,true).particles.every(p=>p.landed),'reduced motion');
assert.equal(art.frame(-1,hand,36,targets),null);assert.equal(art.box('full',[NaN,0],36),null);
console.log('PASS '+checks+' recovered koi artwork and geometry checks');
