const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const src=fs.readFileSync('src/startup.js','utf8');
const part=src.split('/* PAW_RECOVERED_INCENSE_HOLD_BEGIN */')[1].split('/* PAW_RECOVERED_INCENSE_HOLD_END */')[0];
const ops=[];const context=vm.createContext({pawRecoveredImage:path=>({path}),pawRoomImageReady:im=>!!im?.complete,ellipse:(...a)=>ops.push(['shadow',...a]),ctx:{save:()=>ops.push(['save']),restore:()=>ops.push(['restore']),drawImage:(...a)=>ops.push(['image',...a])}});
vm.runInContext(part,context);
let count=0;
for(const stage of ['approach','collect','taking','lightReady','lighting','walkMat','hold','bow','offer','placing','returnMat','complete'])for(let held=0;held<=3;held++)for(const lit of [false,true])for(const placed of [false,true])for(const dir of ['up','down','left','right'])for(const walking of [false,true]){
 assert.equal(context.pawRecoveredIncenseHoldAllowed(stage,held,lit,placed,dir,walking),stage==='lightReady'&&held===3&&!lit&&!placed&&dir==='right'&&!walking);count++;
}
for(const x of [-40,0,400,900])for(const y of [0,400,900])for(const sc of [.5,1,1.55,2.15,3]){
 const b=context.pawRecoveredIncenseHoldBox(x,y,sc);
 assert.ok(Math.abs(b.x+230*b.k-x)<1e-8);assert.ok(Math.abs(b.y+546*b.k-y)<1e-8);assert.ok(Math.abs(516*b.k-94*sc)<1e-8);count+=3;
}
const root='assets/visual/staging/batches-21-onwards/candidate/ritual-21-25/Pawradise_Incense_Batch_21/';
const manifest=JSON.parse(fs.readFileSync(root+'manifest.json','utf8'));
for(let kind=0;kind<4;kind++){
 const file='player-'+kind+'-hold.webp',rec=manifest.assets.find(a=>a.file===file);
 assert.ok(rec.incense_baked);assert.deepEqual(rec.canvas,[512,560]);assert.deepEqual(rec.nominal_foot,[230,546]);
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync(root+file)).digest('hex'),rec.sha256);
 assert.equal(context.pawRecoveredIncenseHoldImage(kind).path,root+file);count+=5;
}
assert.equal(context.pawDrawRecoveredIncenseHold({complete:false,naturalWidth:512,naturalHeight:560},{x:10,y:20},1),false);
assert.equal(ops.length,0);
assert.equal(context.pawDrawRecoveredIncenseHold({complete:true,naturalWidth:512,naturalHeight:560},{x:10,y:20},1),true);
assert.deepEqual(ops.map(a=>a[0]),['save','shadow','image','restore']);
assert.ok(src.includes('else if(q.walking&&!shown&&!pick)backHuman'));
console.log('PASS: '+(count+5)+' recovered incense asset, phase and placement checks');
