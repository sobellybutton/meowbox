'use strict';
// Recovered artwork, not a new activity. All coordinates use the caller's
// existing world projection; anchors are measured in original image pixels.
const pawKoiFeedArt=(()=>{
 const root='assets/visual/staging/Pawradise_Recovery_12_Part_1/01-prepared-batches/batch-03/assets/visual/staging/2026-11-29-koi-feed/';
 const assets=Object.freeze({
  closed:{file:'koi-feed-jar-closed.webp',w:352,h:320,anchor:[130,294]},
  open:{file:'koi-feed-jar-open.webp',w:352,h:320,anchor:[130,294]},
  empty:{file:'koi-scoop-empty.webp',w:352,h:320,anchor:[298,44]},
  full:{file:'koi-scoop-filled.webp',w:352,h:320,anchor:[298,44]},
  pellet:{file:'koi-feed-pellet.webp',w:96,h:96,anchor:[48,80]}
 });
 const finitePoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
 function box(key,point,width){
  const a=assets[key];if(!a||!finitePoint(point)||!Number.isFinite(width)||width<=0)return null;
  const k=width/a.w;
  return {x:point[0]-a.anchor[0]*k,y:point[1]-a.anchor[1]*k,w:width,h:a.h*k};
 }
 // Bowl and handle share one transform: no independently drifting food.
 function bowl(hand,width,angle=0){
  if(!finitePoint(hand)||!Number.isFinite(width)||width<=0||!Number.isFinite(angle))return null;
  const x=(126-assets.full.anchor[0])*width/352,y=(199-assets.full.anchor[1])*width/352;
  return [hand[0]+x*Math.cos(angle)-y*Math.sin(angle),hand[1]+x*Math.sin(angle)+y*Math.cos(angle)]
 }
 function scoopAngle(age,reduced=false){
  if(reduced)return 0;
  const ease=f=>{f=Math.max(0,Math.min(1,f));return f*f*(3-2*f)};
  return -.48*ease((age-.22)/.26)*(1-ease((age-.60)/.40))
 }
 function frame(age,hand,width,targets,lift=30,reduced=false){
  if(!Number.isFinite(age)||age<0||!finitePoint(hand)||!Array.isArray(targets)||targets.length!==5||!targets.every(finitePoint)||!Number.isFinite(lift)||lift<0)return null;
  const origin=bowl(hand,width,scoopAngle(.48,reduced));if(!origin)return null;
  const release=.48,duration=.48,interval=.025,end=release+4*interval+duration;
  const particles=targets.map((to,i)=>{
   const start=release+i*interval,land=start+duration,progress=(age-start)/duration;
   if(age<start)return null;
   if(progress>=1||reduced)return {index:i,landed:true,point:to.slice(),ripple:Math.max(0,age-land)};
   return {index:i,landed:false,point:[origin[0]+(to[0]-origin[0])*progress,origin[1]+(to[1]-origin[1])*progress-lift*Math.sin(Math.PI*progress)],ripple:0};
  }).filter(Boolean);
  return {jar:age<end?'open':'closed',scoop:age<release?'full':age<end?'empty':null,origin,particles,end,angle:scoopAngle(age,reduced)};
 }
 function draw(g,images,key,point,width,angle=0){
  const b=box(key,point,width),a=assets[key],im=images?.[key];
  if(!b||!a||!im?.complete||im.naturalWidth!==a.w||im.naturalHeight!==a.h)return false;
  if(!Number.isFinite(angle))return false;
  if(!angle)g.drawImage(im,b.x,b.y,b.w,b.h);else{g.save();try{g.translate(...point);g.rotate(angle);g.drawImage(im,b.x-point[0],b.y-point[1],b.w,b.h)}finally{g.restore()}}return true;
 }
 return Object.freeze({root,assets,box,bowl,frame,draw,scoopAngle});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=pawKoiFeedArt;
