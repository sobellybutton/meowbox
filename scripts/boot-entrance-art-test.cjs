'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8');
const block=source.match(/\/\* PAW_BOOT_ART_BEGIN \*\/([\s\S]*?)\/\* PAW_BOOT_ART_END \*\//);
assert(block,'missing first entrance selection');
const pick=new Function(block[1]+';return bootEntranceArt')();
let n=0;
for(const value of [null,'null','0','1','2','3','invalid','','-1','4','1.5','false','true','{}','[]','"2"']){
 for(const wide of [false,true]){
  const v=pick({getItem:()=>value},wide),ret=['0','1','2','3'].includes(value);
  assert.equal(v.kind,ret?'gate':'station');
  assert.equal(v.path,ret?'assets/visual/painted/worlds/gateway/scene.webp':'assets/visual/painted/recovered/scenes/station_'+(wide?'landscape':'portrait')+'.webp');
  assert(fs.existsSync(v.path),'selected painting missing');n+=3;
 }
}
for(const wide of [false,true]){
 assert.equal(pick({getItem(){throw Error('blocked storage')}},wide).path,'assets/visual/painted/recovered/scenes/station_'+(wide?'landscape':'portrait')+'.webp');
 assert.equal(pick(null,wide).path,'assets/visual/painted/recovered/scenes/station_'+(wide?'landscape':'portrait')+'.webp');n+=2;
}
for(const m of source.matchAll(/<script>([\s\S]*?)<\/script>/g)){new Function(m[1]);n++}
assert(source.includes("bootPreload.href=bootEntrance.path")&&source.includes("document.querySelector('.bootGate').src=bootEntrance.path"),'preload and displayed art diverge');n++;
assert(source.includes('const bootEntrance=bootEntranceArt(bootStorage,bootWide)'),'blocked storage must not discard viewport orientation');n++;
assert(source.includes('<small role="status" aria-live="polite"></small>'),'no initial untranslated status flash');n++;
console.log('PASS '+n+' first entrance painting assertions');

// A failed critical source must cancel sibling requests and pending script
// admission without starting further retries or recording false readiness.
(async()=>{
 const requests=source.split('/* PAW_BOOT_REQUESTS_BEGIN */')[1].split('/* PAW_BOOT_REQUESTS_END */')[0];
 const status=source.split('/* PAW_BOOT_STATUS_BEGIN */')[1].split('/* PAW_BOOT_STATUS_END */')[0];
 const calls=[],marks=[],scripts=[];
 const doc={createElement(){return {remove(){this.removed=true}}},head:{append(s){scripts.push(s)}}};
 let mode='retry',attempt=0;
 const fetchMock=(path,{signal})=>{
  calls.push({path,signal});attempt++;
  if(mode==='retry'&&attempt===1)return Promise.resolve({ok:false,status:503});
  if(mode==='missing')return Promise.resolve({ok:false,status:404});
  if(mode==='pending')return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}));
  return Promise.resolve({ok:true,text:async()=>path});
 };
 const api=new Function('fetch','bootMark','document','AbortController','setTimeout','clearTimeout',status+requests+';return {fetchText,loadAssembler}')(fetchMock,v=>marks.push(v),doc,AbortController,setTimeout,clearTimeout);
 let c=new AbortController();
 assert.equal(await api.fetchText('retry.js',c.signal),'retry.js');assert.equal(calls.length,2);
 mode='missing';await assert.rejects(api.fetchText('missing.js',c.signal),/404/);assert.equal(calls.length,3);
 mode='pending';const pending=api.fetchText('pending.js',c.signal),script=api.loadAssembler(c.signal);
 assert.equal(scripts.length,1);c.abort(Error('critical sibling failed'));
 await assert.rejects(pending,/critical sibling failed/);await assert.rejects(script,/critical sibling failed/);
 assert.equal(calls.length,4);assert.equal(calls.at(-1).signal.aborted,true);
 assert.equal(scripts[0].removed,true);assert.equal(scripts[0].onload,null);assert.equal(scripts[0].onerror,null);
 await assert.rejects(api.fetchText('late.js',c.signal),/critical sibling failed/);
 await assert.rejects(api.loadAssembler(c.signal),/critical sibling failed/);
 assert.equal(calls.length,4);assert.equal(scripts.length,1);assert.deepEqual(marks,['source-ready:retry.js']);
 assert.ok(source.includes('session.abort(error);throw error'));
 console.log('PASS boot retry, permanent failure, sibling cancellation and stale readiness checks');
})().catch(e=>{console.error(e);process.exitCode=1});
