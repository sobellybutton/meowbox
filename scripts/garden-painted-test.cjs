'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const s=fs.readFileSync(path.resolve(__dirname,'../src/startup.js'),'utf8');
const extract=(a,b)=>{const start=s.indexOf(a),end=s.indexOf(b,start);assert.ok(start>=0&&end>start);return s.slice(start,end)};
const block=extract('/* PAW_PAINTED_GARDEN_BEGIN */','/* PAW_PAINTED_GARDEN_END */');
const walk=extract('/* PAW_GARDEN_WALK_BEGIN */','/* PAW_GARDEN_WALK_END */');
const api=new Function(block+walk+';return {pawRearGardenPlate,pawRearGardenNodes,pawRearGardenEdges,pawRearGardenTargets,pawRearGardenRoute,pawRearGardenPellet,pawGardenWalkTick}')();
const {pawRearGardenPlate:p,pawRearGardenNodes:n,pawRearGardenEdges:e,pawRearGardenTargets:t,pawRearGardenRoute:route,pawRearGardenPellet:pellet,pawGardenWalkTick:tick}=api;
assert.ok(fs.existsSync(path.resolve(__dirname,'../assets/visual/staging/2026-11-27/rooms/temple/garden.webp')));
assert.equal(p.h/p.w,1631/960);
for(const [key,point] of Object.entries(n))for(const action of [...Object.keys(t),'entry']){
 const steps=route(point,action);assert.ok(steps.length);assert.deepEqual(steps.at(-1),n[action]);
 let last=key;for(const v of steps){const next=Object.keys(n).find(k=>n[k][0]===v[0]&&n[k][1]===v[1]);assert.ok(next);assert.ok(next===last||e.some(([a,b])=>a===last&&b===next||a===next&&b===last));last=next}
 const q={painted:true,pos:point.slice(),route:steps.map(v=>v.slice()),action,last:0};let found=null;
 for(let i=1;i<1000&&!found;i++)found=tick(q,i*.05,false);
 assert.equal(found,action);assert.deepEqual(q.pos,n[action]);assert.equal(q.route.length,0);assert.equal(tick(q,51,false),null);
}
assert.equal(route([.1,.1],'feed'),null);assert.equal(route(n.entry,'__proto__'),null);
const paused={painted:true,pos:n.entry.slice(),route:route(n.entry,'feed'),action:'feed',last:0};
tick(paused,1,true);assert.deepEqual(paused.pos,n.entry);
for(let i=0;i<5;i++)for(let age=.01;age<.9;age+=.02){const pt=pellet(i,age);if(pt){assert.ok(pt[0]>=.24&&pt[0]<=.53);assert.ok(pt[1]>.55&&pt[1]<.65)}}
for(const [u,v,w,h] of Object.values(t))assert.ok(u-w/2>=0&&u+w/2<=1&&v-h/2>=0&&v+h/2<=1);
const controls=extract('function pawGardenControls(run){','const pawGardenCleanupBefore=loop;');
assert(!controls.includes("'chime'")&&!controls.includes("'cats'"),'Decorative objects must not be separate activities');
assert(s.includes("if(arrive==='entry'){pawGardenClearControls();return pawRearGardenExitBefore"),'Return must complete the physical path before restoring hall');
console.log('Painted garden route, contact targets, pause and feeding geometry passed.');

const lobby=extract('/* PAW_WISH_LOBBY_BEGIN */','/* PAW_WISH_LOBBY_END */');
const {pawWishLobbyPlate:plate,pawWishLobbyStations:stations,pawWishLobbyLabels:labels,pawWishLobbySafe:safe,pawWishLobbyCamera:camera,pawWishLobbyEntry:entry,pawWishLobbyArrival:arrival,pawWishLobbyHost:host,pawWishLobbyVisitors:visitors}=new Function(lobby+';return {pawWishLobbyPlate,pawWishLobbyStations,pawWishLobbyLabels,pawWishLobbySafe,pawWishLobbyCamera,pawWishLobbyEntry,pawWishLobbyArrival,pawWishLobbyHost,pawWishLobbyVisitors}')();
assert.ok(fs.existsSync(path.resolve(__dirname,'../assets/visual/painted/recovered/scenes/wishing_garden_portrait.webp')));
assert.deepEqual(Object.keys(stations),['wishes','coin']);
for(const pos of [entry,arrival,host,...visitors,...Object.values(stations).map(v=>v.slice(2))])assert.ok(safe(...pos));
for(const [a,b] of [[entry,arrival],...Object.values(stations).flatMap(v=>[[arrival,v.slice(2)],[v.slice(2),entry]])])for(let i=0;i<=100;i++){let f=i/100;assert.ok(safe(a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])))}
for(const [w,h] of [[320,568],[390,844],[430,932],[768,1024],[1280,720],[844,390]]){
 const c=camera(w,h);assert.ok(c.s>0);
 for(const pos of [entry,arrival,host,...visitors,...Object.values(stations).map(v=>v.slice(2)),...Object.values(labels).map(v=>v.slice(0,2))]){
  const x=pos[0]*c.s+c.ox,y=pos[1]*c.s+c.oy;
  assert.ok(x>=0&&x<=w&&y>=0&&y<=h);
 }
 if(w<h){assert.ok(plate.w*c.s>=w-.01);assert.ok(plate.h*c.s>=h-.01)}
}
assert.equal(safe(400,450),false);assert.equal(safe(250,650),false);assert.equal(safe(600,650),false);assert.equal(camera(0,800),null);
console.log('Wishing Garden painted lobby, clear floor routes and viewport coverage passed.');

const pool=new Function(extract('/* PAW_PAINTED_POOL_LAYOUT_BEGIN */','/* PAW_PAINTED_POOL_LAYOUT_END */')+';return pawPaintedPoolLayout')();
assert.ok(fs.existsSync(path.resolve(__dirname,'../assets/visual/painted/garden/wishing-pool.webp')));
for(const [w,h,f] of [[320,568,115],[390,844,120],[430,932,140],[768,1024,130],[1280,720,100],[1920,1080,105],[844,390,92],[360,900,160]]){
 const a=pool(w,h,f);assert.ok(a);
 assert.ok(a.ox<=0&&a.oy<=0&&a.ox+a.iw>=w-.01&&a.oy+a.ih>=h-.01);
 assert.ok(a.x>=0&&a.x+a.w<=w+.01&&a.w>=160);
 assert.ok(a.y+a.h*.39>=(w>h?48:90)-.01);
 assert.ok(a.y+a.h*.86<=h-Math.max(f,70)-24);
 assert.ok(Math.abs((a.y+a.h*.39-a.oy)/a.ih-(.333+.159*.39))<1e-8);
 assert.ok(Math.abs((a.y+a.h*.86-a.oy)/a.ih-(.333+.159*.86))<1e-8);
}
assert.equal(pool(0,844,100),null);assert.equal(pool(320,300,250),null);
console.log('Painted wishing-pool target, coin origin and viewport coverage passed.');

const wish=new Function(extract('/* PAW_WISH_INLINE_BEGIN */','/* PAW_WISH_INLINE_END */')+';return {pawWishInlineValid,pawWishInlineText,pawWishInlineSelection,pawPierPrivateActivity}')();
const current={gardenStage:'write'};
assert.ok(wish.pawWishInlineValid(current,current,'wishes','wishes','write'));
for(const args of [[current,{},'wishes','wishes','write'],[current,current,'fish','wishes','write'],[current,current,'wishes','riverShout','write'],[current,current,'wishes','wishes','carry']])assert.equal(wish.pawWishInlineValid(...args),false);
for(const value of ['', '  ',null,'x'.repeat(301)])assert.equal(wish.pawWishInlineText(value),null);
assert.equal(wish.pawWishInlineText('  希望平安  '),'希望平安');assert.equal(wish.pawWishInlineText('x'.repeat(300)).length,300);
const saved=[{id:1},{id:2},{id:3}];for(let i=-2;i<5;i++)assert.equal(wish.pawWishInlineSelection(saved,i).record.id,3-Math.max(0,Math.min(i,2)));
assert.equal(wish.pawWishInlineSelection([],0),null);
for(const kind of ['riverBottle','riverShout','hit',null])assert.equal(wish.pawPierPrivateActivity('fish',kind),['riverBottle','riverShout'].includes(kind));
assert.equal(wish.pawPierPrivateActivity('wishes','riverBottle'),false);
console.log('Inline wish validation, private lantern archive and pier host scope passed.');

const reflect=new Function(extract('/* PAW_NATIVE_REFLECTION_BEGIN */','/* PAW_NATIVE_REFLECTION_END */')+';return {pawReflectionOwns,pawReflectionStep,pawStressGroupPage,pawReflectionRoomTitle}')();
const view={run:{},token:5,mode:'type',result:{},room:'quiz',activity:'wonderScene',phase:'result'};
assert.ok(reflect.pawReflectionOwns(view,{...view}));
for(const [key,value] of Object.entries({run:{},token:6,mode:'care',result:{},room:'story',activity:'hit',phase:'question'}))assert.equal(reflect.pawReflectionOwns(view,{...view,[key]:value}),false);
assert.equal(reflect.pawReflectionOwns(null,view),false);
for(let count=1;count<15;count++)for(let i=0;i<count;i++)for(const d of [-1,0,1])assert.equal(reflect.pawReflectionStep(count,i,d),Math.max(0,Math.min(count-1,i+d)));
const stressFixture=[{targets:[1,2,3,4,5]},{targets:[6,7,8]},{targets:[9]}];
assert.equal(reflect.pawStressGroupPage(stressFixture,0,0).entries.length,4);
assert.equal(reflect.pawStressGroupPage(stressFixture,0,1).entries[0].index,4);
assert.equal(reflect.pawStressGroupPage(stressFixture,1,0).entries[2].index,7);
assert.equal(reflect.pawStressGroupPage(stressFixture,2,0).entries[0].index,8);
assert.equal(reflect.pawStressGroupPage(stressFixture,0,2),null);
assert.equal(reflect.pawStressGroupPage(stressFixture,-1,0),null);
assert.ok(reflect.pawStressGroupPage(stressFixture,0,0).next);
assert.ok(reflect.pawStressGroupPage(stressFixture,0,1).previous);
assert.equal(reflect.pawReflectionRoomTitle('match')[0],'The Heart Café');
console.log('Live reflection ownership, page bounds and contextual worry slip indices passed.');

const localTV=new Function(extract('/* PAW_LOCAL_HOME_TV_BEGIN */','/* PAW_LOCAL_HOME_TV_END */')+';return {pawHomeTVChannel,pawWheelReturnKind}')();
for(let count=1;count<12;count++)for(let i=0;i<count;i++)for(let d=-5;d<=5;d++)assert.equal(localTV.pawHomeTVChannel(count,i,d),((i+d)%count+count)%count);
for(const [w,t,p,expected] of [[true,false,null,'wallet'],[false,true,'wallet','today'],[false,false,'wallet','wallet'],[false,false,null,'today']])assert.equal(localTV.pawWheelReturnKind(w,t,p),expected);
assert.equal(localTV.pawHomeTVChannel(0,0,1),0);
console.log('Local television channel bounds and daily wheel parent resolution passed.');

const discoveryReturn=new Function(extract('/* PAW_DISCOVERY_RETURN_BEGIN */','/* PAW_DISCOVERY_RETURN_END */')+';return {pawDiscoveryReturnMatches,pawDiscoveryScroll}')();
const storyOrigin={kind:'story',room:'story',run:{},token:3,result:'endTea',district:'wonder',finished:true};
assert.ok(discoveryReturn.pawDiscoveryReturnMatches(storyOrigin,{...storyOrigin}));
for(const [key,value] of Object.entries({kind:'cafe',room:'match',run:{},token:4,result:'endNap',district:'home',finished:false}))assert.equal(discoveryReturn.pawDiscoveryReturnMatches(storyOrigin,{...storyOrigin,[key]:value}),false);
for(const sh of [0,100,400,1000])for(const ch of [0,80,600])for(const y of [-100,0,50,500,1500])assert.equal(discoveryReturn.pawDiscoveryScroll(y,sh,ch),Math.max(0,Math.min(y,Math.max(0,sh-ch))));
assert.equal(discoveryReturn.pawDiscoveryScroll(NaN,100,20),0);
console.log('Discovery share return ownership and scroll restoration bounds passed.');

const catalogueReturn=new Function(extract('/* PAW_CATALOGUE_RETURN_BEGIN */','/* PAW_CATALOGUE_RETURN_END */')+';return {pawCatalogueReturnMatches,pawCollectionReturnMatches}')();
const catalogueOrigin={id:'futon',back:'room',category:'rest',style:'japanese',scroll:120};
assert.ok(catalogueReturn.pawCatalogueReturnMatches(catalogueOrigin,'room','rest','japanese'));
for(const [a,b,c] of [['shop','rest','japanese'],['room','all','japanese'],['room','rest','all']])assert.equal(catalogueReturn.pawCatalogueReturnMatches(catalogueOrigin,a,b,c),false);
assert.equal(catalogueReturn.pawCatalogueReturnMatches({...catalogueOrigin,scroll:NaN},'room','rest','japanese'),false);
assert.equal(catalogueReturn.pawCatalogueReturnMatches(null,'room','rest','japanese'),false);
const collectionOrigin={run:{},room:'mystery',district:'island',activity:'blindBox'};
assert.ok(catalogueReturn.pawCollectionReturnMatches(collectionOrigin,{...collectionOrigin}));
for(const [key,value] of Object.entries({run:{},room:'arcade',district:'home',activity:'claw'}))assert.equal(catalogueReturn.pawCollectionReturnMatches(collectionOrigin,{...collectionOrigin,[key]:value}),false);
assert.equal(catalogueReturn.pawCollectionReturnMatches(collectionOrigin,null),false);
console.log('Catalogue return and blind box scene ownership passed.');

/* A throw belongs to the exact active pond visit, even while the old DOM
   remains attached behind the room or a newer activity. */
{
 const src=fs.readFileSync(path.resolve(__dirname,'../src/town-access.js'),'utf8');
 const guard=new Function(src.split('/* PAW_WISH_VISIT_BEGIN */')[1].split('/* PAW_WISH_VISIT_END */')[0]+';return pawWishVisitCurrent')();
 let count=0;
 for(const connected of [true,false])for(const display of ['block','none'])for(const sameRoom of [true,false])for(const sameActivity of [true,false])for(const sameState of [true,false]){
  const run={};assert.equal(guard(connected,display,'wishes',sameRoom?'wishes':'park',null,sameActivity?null:'wishes',run,sameState?run:{}),connected&&display==='block'&&sameRoom&&sameActivity&&sameState);count++
 }
 for(const callback of ['function frame(now)','function rebound(at)','function finish()'])assert.ok(src.includes(callback+'{if(!current()){cancelFlight();return;}'));
 assert.ok(src.includes("tr('Return to the garden','回到花园')"));
 console.log('PASS '+count+' wishing-pool visit ownership combinations and 4 runtime wiring checks');
}

{
 const source=fs.readFileSync(path.resolve(__dirname,'../src/town-access.js'),'utf8');
 const f=new Function(source.split('/* PAW_WISH_BANK_BEGIN */')[1].split('/* PAW_WISH_BANK_END */')[0]+';return {pawWishBankGeometry,pawWishCoinOrigin,pawWishApproach}')();
 let n=0;
 for(const [width,height] of [[320,568],[390,844],[430,932],[768,1024],[1440,900],[844,390]]){
  const pond={x:width*.13,y:height*.3,w:width*.74,h:height*.24},g=f.pawWishBankGeometry({width,height},pond),o=f.pawWishCoinOrigin(g,pond);
  assert.ok(g.foot.y>pond.y+pond.h);assert.ok(g.keeper.y>pond.y+pond.h);
  assert.ok(Math.abs(pond.x+o.x*pond.w/100-g.hand.x)<1e-8);
  assert.ok(Math.abs(pond.y+o.y*pond.h/100-g.hand.y)<1e-8);n+=4
 }
 for(const [age,reduced,want] of [[-1,false,0],[475,false,.5],[950,false,1],[1500,false,1],[0,true,1]]){assert.equal(f.pawWishApproach(age,reduced),want);n++}
 for(const needle of ["!bankReady||!held||busy||done","coin.hidden=!bankReady||!held||done","tr('Take a Paw Coin','取一枚爪爪币')","from.x+(x-from.x)*f","from.y+(y-from.y)*f","garden-keeper/standing.webp"]){assert.ok(source.includes(needle));n++}
 console.log('PASS '+n+' bank anchor, approach, pickup and launch checks');
}


// All throw paths share pickup, flight and completion state. The retired aiming panel is not part of the contract.
{
 const source=fs.readFileSync(path.resolve(__dirname,'../src/town-access.js'),'utf8');
 const sync=source.split('const syncToss=()=>{')[1].split('};')[0];
 const apply=new Function('busy','done','bankReady','held','gentle','takeCoin','nextWish','returnGarden','again','landed','pawWishRitualProgress','pond',sync);
 let n=0;
 for(const busy of [false,true])for(const done of [false,true])for(const bankReady of [false,true])for(const held of [false,true])for(const landed of [false,true])for(const lantern of [false,true]){
  const gentle={},takeCoin={},nextWish={},returnGarden={},again={},pond={setAttribute(k,v){this[k]=v}};
  apply(busy,done,bankReady,held,gentle,takeCoin,nextWish,returnGarden,again,landed,{lantern},pond);
  assert.equal(gentle.hidden,!held||busy||done);assert.equal(gentle.disabled,!bankReady||busy||done);
  assert.equal(takeCoin.hidden,held||done||!bankReady||busy);assert.equal(takeCoin.disabled,!bankReady||busy);
  assert.equal(nextWish.hidden,!landed||busy||lantern);assert.equal(returnGarden.hidden,!landed||busy);
  assert.equal(again.hidden,!done||busy);assert.equal(pond['aria-busy'],String(busy));n+=8
 }
 assert.ok(!source.includes("keyboardButtons.push(btn)"));
 assert.ok(source.includes("gentle=b(q,tr('Toss gently','轻轻投币')"));
 console.log('PASS '+n+' pickup, toss and connected ritual control checks');
}


// Ambient chime remains attached to its eave and is never an activity.
{
 const source=fs.readFileSync(path.resolve(__dirname,'../src/startup.js'),'utf8');
 const line=source.split('\n').find(l=>l.includes('ctx.translate(wx,wy)')&&l.includes('gardenWindChime(0,0)'));
 assert.ok(line&&line.includes('if(!residentReducedMotion.matches)ctx.rotate('));
 const frame=new Function('ctx','wx','wy','residentReducedMotion','t','gardenWindChime',line);
 for(const reduced of [false,true])for(const t of [0,.5,1,2,3,8]){
  const transforms=[];let drawn=0;
  const ctx={save(){},restore(){},translate(x,y){transforms.push(['translate',x,y])},rotate(a){transforms.push(['rotate',a])},scale(x,y){transforms.push(['scale',x,y])}};
  frame(ctx,12,34,{matches:reduced},t,()=>drawn++);
  assert.equal(drawn,1);assert.deepEqual(transforms[0],['translate',12,34]);
  const swing=transforms.find(x=>x[0]==='rotate');assert.equal(!!swing,!reduced);if(swing)assert.ok(Math.abs(swing[1])<=.049);
 }
 assert.ok(!source.includes("pawGardenChoose(run,'chime')"));
 console.log('PASS ambient chime sway, reduced motion and non-interactive garden');
}


// A saved wish belongs to the same active visit, never to a stale hook.
{
 const source=fs.readFileSync(path.resolve(__dirname,'../src/extensions.js'),'utf8');
 const a=new Function(source.split('/* PAW_WISH_HOOK_BEGIN */')[1].split('/* PAW_WISH_HOOK_END */')[0]+';return {pawWishHookCurrent,pawWishRiseProgress}')();
 let n=0;
 for(const same of [true,false])for(const room of ['wishes','tarot'])for(const kind of ['wishes','tarot'])for(const blocked of [true,false])for(const stage of ['write','carry','rise'])for(const value of ['', 'a private wish','x'.repeat(301)]){
  const run={gardenStage:stage,pendingGardenWish:value};assert.equal(a.pawWishHookCurrent(run,same?run:{},'wishes',room,kind,blocked),same&&room==='wishes'&&kind==='wishes'&&!blocked&&stage==='carry'&&value==='a private wish');n++;
 }
 for(const [age,reduced,want] of [[-1,false,0],[0,false,0],[.8,false,.5],[1.6,false,1],[3,false,1],[0,true,1]]){assert.equal(a.pawWishRiseProgress(age,reduced),want);n++}
 assert.ok(source.includes('pawWishHookCurrent(visit,state,visitRoom,room,activity,pawArcadeInputBlocked())'));
 console.log('PASS '+n+' lantern visit ownership and reduced-motion checks');
}


// The wish is written at the painted kiosk and carried along the bridge.
{
 const a=new Function(extract('/* PAW_WISH_PHYSICAL_ROUTE_BEGIN */','/* PAW_WISH_PHYSICAL_ROUTE_END */')+';return {pawWishPhysicalGeometry,pawWishPhysicalWalk,pawWishPhysicalAssigned}')();
 const p={x:100,y:-65,w:600,h:600*1648/928},g=a.pawWishPhysicalGeometry(p);
 assert.equal(g.slots.length,12);assert.equal(g.path.length,7);assert.ok(g.paper.x<p.x+p.w*.25);
 assert.ok(g.path[0].x-g.paper.x>p.w*.12,'Traveller must not overlap kiosk paper');
 assert.ok(g.writeLabel.y-g.path[0].y>p.h*.045,'Writing label must remain below the traveller');
 assert.ok(g.path.at(-1).scale>=.58&&g.path.at(-1).x-g.rack.x>p.w*.14,'Rack label must not cover the traveller');
 assert.ok(g.slots.every(q=>q.x>p.x+p.w*.7&&q.x<p.x+p.w*.92&&q.y<p.y+p.h*.26));
 let n=0;
 for(const reverse of [false,true])for(const reduced of [false,true])for(const age of [-1,0,.2,1,2,2.8,4]){
  const pose=a.pawWishPhysicalWalk(g.path,age,reduced,reverse);assert.ok(g.path.every(q=>Number.isFinite(q.scale)));assert.ok([pose.x,pose.y,pose.scale].every(Number.isFinite));
  assert.equal(pose.done,reduced||age>=2.8);if(pose.done){const end=reverse?g.path[0]:g.path.at(-1);assert.ok(Math.hypot(pose.x-end.x,pose.y-end.y)<1e-8)}n++
 }
 for(const count of [0,1,11,12,20])for(const carrying of [false,true]){
  const rows=a.pawWishPhysicalAssigned(Array.from({length:count},(_,i)=>({id:i,slot:i%3})),carrying);assert.equal(rows.length,Math.min(count,carrying?11:12));assert.equal(new Set(rows.map(r=>r.slot)).size,rows.length);n++
 }
 assert.ok(s.includes('paw-wish-painted-paper'));assert.ok(s.includes('paw-wish-painted-hook-'));assert.ok(s.includes("pawWishHookCurrent(run,state,'wishes',room,activity,pawArcadeInputBlocked())"));
 console.log('PASS '+n+' painted wish route, placement and saved slot checks');
}



// A slow image decode must not lock the traveller into fallback art for the whole seat visit.
{
 const source=fs.readFileSync(path.resolve(__dirname,'../src/startup.js'),'utf8');
 const line=source.split('\n').find(l=>l.includes('run.pawRearSeatArt=true;'));
 assert.ok(line);
 const update=new Function('seatAmount','run','record','pawPictureDecoded','im',line);
 let checks=0;
 for(const record of [{w:206,h:280},{w:215,h:283},{w:222,h:280},{w:239,h:279}]){
  const run={},im={naturalWidth:record.w,naturalHeight:record.h};
  update(1,run,record,()=>false,im);assert.notEqual(run.pawRearSeatArt,true);checks++;
  update(.5,run,record,()=>true,im);assert.notEqual(run.pawRearSeatArt,true);checks++;
  update(1,run,record,()=>true,{...im,naturalWidth:0});assert.notEqual(run.pawRearSeatArt,true);checks++;
  update(1,run,record,()=>true,im);assert.equal(run.pawRearSeatArt,true);checks++;
  update(1,run,record,()=>false,im);assert.equal(run.pawRearSeatArt,true);checks++;
 }
 const draw=source.slice(source.indexOf('const pawRearGardenDrawBefore=drawActivity;'),source.indexOf('const pawRearGardenExitBefore='));
 assert.match(draw,/delete run\.pawRearSeatArt;delete run\.pawRearSeatRendered;\s*if\(prep&&hand&&lean\)/);
 assert.match(draw,/else backHuman\(x,y,avatar\?\?0,moving/);
 assert.ok(draw.includes('pawDrawRearSeated(im,id,a.hip,scale)'));
 console.log('PASS '+checks+' delayed seated artwork checks across four travellers');
}

// The carry, hang and return phases keep their visible progress through interruptions.
{
 const a=new Function(extract('/* PAW_WISH_PHYSICAL_ROUTE_BEGIN */','/* PAW_WISH_PHYSICAL_ROUTE_END */')+';return pawWishPhysicalClock')();
 let n=0;
 for(const [stage,key] of [['carry','pawWishWalkAt'],['rise','gardenRise'],['write','pawWishReturnAt']])for(const gap of [1,5,30,300]){
  const q={gardenStage:stage,[key]:10};a(q,10,false);a(q,10.25,false);a(q,10.5,true);a(q,10.5+gap,true);a(q,11+gap,false);assert.ok(Math.abs(11+gap-q[key]-.25)<1e-7);n++;
  a(q,12+gap,false);assert.ok(Math.abs(12+gap-q[key]-1.25)<1e-7);n++;
  q.gardenStage='idle';assert.equal(a(q,13+gap,false),false);assert.equal(q.pawWishClock,undefined);n+=2;
 }
 console.log('PASS '+n+' physical wish pause, resume and stage ownership checks');
}

{
 const a=new Function(extract('/* PAW_REAR_OBJECT_CONTACT_BEGIN */','/* PAW_REAR_OBJECT_CONTACT_END */')+';return {pawRearContactScale,pawRearObjectRect}')();
 let n=0;for(const [w,h] of [[320,568],[360,640],[390,844],[768,1024],[1280,720]]){
  const k=Math.min(w/p.w,h/p.h),cam={scale:k,ox:(w-p.w*k)/2-p.x*k,oy:(h-p.h*k)/2-p.y*k};
  for(const id of ['feed','seat']){const q=a.pawRearObjectRect(p,t[id],cam,{w,h});assert(q&&q.w>=44&&q.h>=44&&q.x>=0&&q.y>=0&&q.x+q.w<=w+.01&&q.y+q.h<=h+.01);n++}
 }
 for(let v=.4;v<=.85;v+=.01){const k=a.pawRearContactScale(v);assert(k>=1.25&&k<=1.72);n++}
 assert(a.pawRearContactScale(.75)>a.pawRearContactScale(.55));
 console.log('PASS '+n+' physical object touch bounds and perspective checks');
}

{
 const a=new Function(extract('/* PAW_REAR_FEED_PREP_BEGIN */','/* PAW_REAR_FEED_PREP_END */')+';return {pawRearFeedTick,pawRearFeedLean,pawRearFeedRotate,pawRearFeedPrepAngle}')();
 const q={age:0,last:0};assert.equal(a.pawRearFeedTick(q,0,false),false);for(let i=1;i<=6;i++)a.pawRearFeedTick(q,i*.05,false);const age=q.age;
 assert.equal(a.pawRearFeedTick(q,500,true),false);assert.equal(q.age,age);assert.equal(a.pawRearFeedTick(q,500.05,false),false);assert(q.age>age&&q.age<age+.051);
 for(let i=0;i<=85;i++){const angle=a.pawRearFeedLean(i/100),foot=[300,500],hand=[275,450],v=a.pawRearFeedRotate(hand,foot,angle);assert(angle<=0&&angle>=-.19);assert(Math.abs(Math.hypot(v[0]-foot[0],v[1]-foot[1])-Math.hypot(25,50))<1e-8)}
 assert.equal(a.pawRearFeedTick(q,501,false,true),true);assert.equal(q.age,.85);
 console.log('PASS retrieval timing, interruption and planted pivot geometry');
}

{
 const clock=new Function(extract('/* PAW_REAR_CONTACT_CLOCK_BEGIN */','/* PAW_REAR_CONTACT_CLOCK_END */')+';return pawRearContactClock')();
 let n=0;for(const gap of [1,5,30,300])for(const k of ['gardenFeedAt','gardenSeatAt','pawRearStandAt']){
  const q={[k]:10};if(k==='gardenFeedAt')q.pawRearFeedOrigin={at:10,hand:[20,30]};clock(q,10,false);clock(q,10.1,false);clock(q,10.1+gap,true);clock(q,10.2+gap,false);
  assert(Math.abs(10.2+gap-q[k]-.1)<1e-8);if(k==='gardenFeedAt')assert.equal(q.pawRearFeedOrigin.at,q[k]);n++;
 }
 const q={pawGardenLeaving:{stoodAt:10}};clock(q,10.1,false);clock(q,40.1,true);clock(q,40.2,false);assert(Math.abs(40.2-q.pawGardenLeaving.stoodAt-.1)<1e-8);
 console.log('PASS '+(n+1)+' rear garden interaction pause and ownership checks');
}

{
 const api=new Function(extract('/* PAW_REAR_PAINTED_KOI_BEGIN */','/* PAW_REAR_PAINTED_KOI_END */')+';return {pawRearKoiRegions,pawRearKoiResponse}')();
 let count=0;
 for(let age=-1;age<4;age+=.025)for(let now=0;now<5;now+=.1){
  const motion=api.pawRearKoiResponse(now,age),quiet=api.pawRearKoiResponse(now,age,true);
  for(let i=0;i<motion.length;i++){
   const q=motion[i],w=(q.box[2]-q.box[0])*600;
   assert(Number.isFinite(q.shift)&&Math.abs(q.shift)<w*.28&&q.gather>=0&&q.gather<=1);assert.equal(quiet[i].shift,0);count++;
  }
 }
 const idle=api.pawRearKoiResponse(0,-1),fed=api.pawRearKoiResponse(0,1.4),rest=api.pawRearKoiResponse(0,3);
 assert.equal(fed[0].gather,1);assert(fed[2].shift>idle[2].shift);assert.deepEqual(rest,idle);
 for(let i=0;i<idle.length;i++)for(let j=i+1;j<idle.length;j++){const a=idle[i].box,b=idle[j].box;assert(!(a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]))}
 console.log('PASS '+count+' painted koi displacement and water mesh bounds');
}
