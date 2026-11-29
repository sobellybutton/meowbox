const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('src/painted-lobby-runtime.js','utf8');
const chunk=source.split('/* PAW_FORTUNE_LOBBY_SCALE_BEGIN */')[1].split('/* PAW_FORTUNE_LOBBY_SCALE_END */')[0];
const base=(h,c)=>Math.max(.65,Math.min(2.4,Math.min(h*.28,Math.max(54,Math.min(110,Math.max(100,h-230)*.195)))/(94*Math.max(.1,c))));
const context=vm.createContext({travellerRoomScale:base,W:390,scene:'fortune',room:'temple',activity:null});
vm.runInContext(chunk,context);
let count=0;
for(const [w,h] of [[360,640],[390,844],[430,932],[768,1024],[1366,768],[1920,1080],[844,390]])for(const c of [.25,.5,.8,1,1.5,2,3]){
 context.W=w;
 for(const room of ['temple','tarot','destiny','wishes']){
  context.room=room;context.scene='fortune';context.activity=null;
  const actual=context.travellerRoomScale(h,c),px=94*actual*c,old=94*base(h,c)*c;
  assert.ok(Number.isFinite(actual)&&actual>0);assert.ok(actual<=2.4+1e-9);assert.ok(px<=Math.min(128,w*.27,h*.22)+1e-8);
  if(old<=Math.min(128,w*.27,h*.22))assert.ok(px+1e-8>=old);
  context.activity='ritual';assert.equal(context.travellerRoomScale(h,c),base(h,c));
  context.activity=null;context.scene='other';assert.equal(context.travellerRoomScale(h,c),base(h,c));
  count++;
 }
 context.scene='fortune';context.room='unknown';assert.equal(context.travellerRoomScale(h,c),base(h,c));
}
console.log('PASS: '+count+' lobby configurations, plus activity and map isolation.');
