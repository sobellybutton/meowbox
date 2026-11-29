const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const root='assets/visual/staging/batches-13-19/prepared/batch-17/';
const m=JSON.parse(fs.readFileSync(root+'manifest.json','utf8'));
assert.equal(m.frames.length,8);
for(const [i,f] of m.frames.entries()){assert.equal(f.file,'koi-swim-'+String(i).padStart(2,'0')+'.webp');assert.deepEqual(f.canvas,[144,96]);assert.deepEqual(f.pivot,[113,46]);assert.equal(crypto.createHash('sha256').update(fs.readFileSync(root+f.file)).digest('hex'),f.sha256)}
const source=fs.readFileSync('src/koi-feed-art.js','utf8').split('/* PAW_RECOVERED_KOI_SWIM_BEGIN */')[1].split('/* PAW_RECOVERED_KOI_SWIM_END */')[0];
const ctx=vm.createContext({});vm.runInContext(source,ctx);
let checks=0;
for(let ms=0;ms<8000;ms+=11)for(let i=0;i<4;i++){const f=ctx.pawKoiSwimIndex(ms,i*220);assert.ok(f>=0&&f<8);assert.equal(f,ctx.pawKoiSwimIndex(ms+880,i*220));assert.equal(ctx.pawKoiSwimIndex(ms,i*220,true),0);checks+=3}
console.log('PASS: eight original asset hashes and '+checks+' frame checks');
