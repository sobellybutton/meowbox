const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const s=fs.readFileSync(path.join(__dirname,'../src/startup.js'),'utf8');
function part(a,b){const i=s.indexOf(a),j=s.indexOf(b,i+a.length);if(i<0||j<i)throw Error('Missing '+a);return s.slice(i,j)}
const cases=new Function(part('/* PAW_HOME_WALK_BEGIN */','/* PAW_HOME_WALK_END */')+part('/* PAW_DIALOGUE_VARIETY_BEGIN */','/* PAW_DIALOGUE_VARIETY_END */')+`
let n=0;const check=(ok,name)=>{if(!ok)throw Error(name);n++};
const a={x:15,y:90},b={x:85,y:90},block={l:42,r:58,u:80,d:94};
check(pawHomeSafe(a,[]),'open floor');
check(!pawHomeSafe({x:15,y:60},[]),'not wall');
check(!pawHomeSafe({x:5,y:80},[]),'left boundary');
check(!pawHomeSafe({x:95,y:80},[]),'right boundary');
check(!pawHomeSafe({x:15,y:97},[]),'bottom boundary');
check(!pawHomeSafe({x:NaN,y:80},[]),'finite coordinates');
check(!pawHomeSafe({x:50,y:90},[block]),'occupied footprint');
check(pawHomeSegment(a,b,[]),'open segment');
check(!pawHomeSegment(a,b,[block]),'crossing blocked');
let r=pawHomeRoute(a,b,[block]);check(r&&r.length>1,'route around furniture');
let prev=a;for(const p of r){check(pawHomeSegment(prev,p,[block]),'clear route segment');prev=p}
check(r.at(-1).x===b.x,'correct endpoint');
check(pawHomeRoute(a,b,[]).length===1,'direct open walk');
check(pawHomeRoute(a,b,[{l:40,r:60,u:60,d:100}])===null,'unreachable room');
check(pawHomeRoute({x:50,y:90},b,[block])===null,'occupied start');
check(pawHomeRoute(a,{x:NaN,y:90},[])===null,'invalid goal');
r=pawHomeRoute(a,{x:50,y:90},[block]);check(r&&pawHomeSafe(r.at(-1),[block]),'nearest safe target');
check(pawHomeFootprint(50,80,20,'wall','frame')===null,'wall art nonblocking');
check(pawHomeFootprint(50,80,20,'rest','rug')===null,'rug walkable');
check(pawHomeFootprint(50,80,20,'rest','bed')!==null,'bed blocks');
check(pawHomeFootprint(50,80,NaN,'rest','bed')===null,'invalid geometry');
check(pawHomeDirection(a,b)==='right','right facing');
check(pawHomeDirection(b,a)==='left','left facing');
check(pawHomeDirection(a,{x:15,y:80})==='up','up facing');
check(pawHomeDirection(a,{x:15,y:94})==='down','down facing');
const approach=pawHomeObjectApproach(a,{x:50,y:82},[{l:40,r:60,u:76,d:88}]);check(!!approach,'object approach found');check(pawHomeSafe(approach,[{l:40,r:60,u:76,d:88}]),'approach clear');check(!!pawHomeRoute(a,approach,[{l:40,r:60,u:76,d:88}]),'approach reachable');check(pawHomeObjectApproach(a,{x:50,y:82},[{l:0,r:100,u:60,d:100}])===null,'unreachable furniture');check(pawHomeObjectApproach(a,{x:NaN,y:82},[])===null,'invalid furniture position');
for(const id of ['bed','futon','lamp','shojiLamp','shelf','retroTV','displayCabinet']){check(pawHomeObjectInteractive(id),'interactive '+id);check(pawHomeRequiresApproach(id,{x:50,y:82}),'floor approach '+id)}
for(const id of ['board','frame','chineseLantern']){check(pawHomeObjectInteractive(id),'wall interactive '+id);check(!pawHomeRequiresApproach(id,{x:50,y:82}),'wall direct '+id)}
check(!pawHomeObjectInteractive('rug'),'rug is not an action');check(!pawHomeRequiresApproach('shelf',{x:50,y:48}),'wall shelf direct');check(!pawHomeRequiresApproach('bed',{x:NaN,y:80}),'invalid anchor');
for(const id of ['readingChair','chineseBench']){
 check(pawHomeObjectInteractive(id)&&pawHomeRequiresApproach(id,{x:50,y:80}),'seating requires approach');
 const k=pawHomeSeatKind(id),art={x:70,y:120,w:95,h:100};
 for(const record of [{w:206,h:280,hip:[71,214]},{w:215,h:283,hip:[82,225]},{w:222,h:280,hip:[82,223]},{w:239,h:279,hip:[88,225]}]){
  const box=pawHomeSeatBox(k,record,art,110),px=box.x+box.w*(k.flip?1-record.hip[0]/record.w:record.hip[0]/record.w),py=box.y+box.h*record.hip[1]/record.h;
  check(Math.abs(px-box.hipX)<1e-8&&Math.abs(py-box.hipY)<1e-8,'hip aligns to furniture contact');
  check(Math.abs(box.hipX-(art.x+art.w*k.u))<1e-8&&Math.abs(box.hipY-(art.y+art.h*k.v))<1e-8,'contact matches measured art');
  check(box.flip===k.flip&&Math.abs(box.w/box.h-record.w/record.h)<1e-8,'original artwork proportions');
 }
}
check(pawHomeSeatKind('futon')===null&&pawHomeSeatKind('bed')===null,'no fabricated lying pose');
check(pawHomeSeatBox(pawHomeSeatKind('readingChair'),{w:206,h:280,hip:[71,214]},{x:0,y:0,w:0,h:100},100)===null,'invalid rendered furniture geometry');
const wideBed={l:26,r:74,u:75,d:96},bedAnchor={x:50,y:93},walker={x:15,y:90};
check(pawHomeObjectApproach(walker,bedAnchor,[wideBed])===null,'legacy fixed offsets cannot reach a wide bed');
const bedGoal=pawHomeObjectApproach(walker,bedAnchor,[wideBed],pawHomeBounds,wideBed);
check(!!bedGoal&&pawHomeSafe(bedGoal,[wideBed])&&!!pawHomeRoute(walker,bedGoal,[wideBed]),'wide furniture side is reachable');
for(const target of [{l:25,r:75,u:80,d:96},{l:7,r:40,u:69,d:81},{l:65,r:93,u:70,d:90},{l:38,r:62,u:66,d:78}]){
 const anchor={x:(target.l+target.r)/2,y:(target.u+target.d)/2};
 for(const p of pawHomeContactCandidates(anchor,target)){check(pawHomeSafe(p,[target]),'contact candidate outside furniture and on floor')}
}
check(pawHomeContactCandidates(bedAnchor,{l:0,r:100,u:0,d:100}).length===0,'fully occupied room has no interaction point');
check(pawHomeObjectApproach(walker,{x:NaN,y:80},[],pawHomeBounds,wideBed)===null,'invalid furniture anchor rejected');
for(let x=8;x<=92;x+=7)for(let y=65;y<=95;y+=3){
 const p=pawHomePlateProject({x,y}),q=pawHomePlateInverse(p);
 check(!!q&&Math.hypot(x-q.x,y-q.y)<1e-5,'painted room projection round trip');
 check(p.x>0&&p.x<100&&p.y>44&&p.y<93,'floor plate coverage');
}
const defaultFinish={wall:'plain',floor:'plain'},defaultItems=[{id:'futon',x:29,y:81,kind:'rest'},{id:'lamp',x:77,y:72,kind:'light'}];
check(pawHomeShellEligible('morning',0,defaultFinish,defaultItems,0),'starter scene uses painted plate');
check(!pawHomeShellEligible('moon',0,defaultFinish,defaultItems,0),'unmapped theme preserved');
check(pawHomeShellEligible('morning',1,defaultFinish,defaultItems,0)&&pawHomeShellEligible('morning',2,defaultFinish,defaultItems,0),'both painted expansions eligible');
for(const zone of [1,2])for(let x=8;x<=92;x+=7)for(let y=65;y<=95;y+=3){
 const p=pawHomePlateProject({x,y},zone),q=pawHomePlateInverse(p,zone);
 check(!!q&&Math.hypot(x-q.x,y-q.y)<1e-5,'expanded room projection round trip');
 check(p.x>0&&p.x<100&&p.y>40&&p.y<95,'painted floor coverage');
}
check(pawHomePlateInverse({x:55,y:90},2)===null,'L-shaped studio void rejects movement');
for(const zone of [1,2]){const p=pawHomePlateProject({x:77,y:72},zone),l=pawHomeLightPoints([{id:'lamp',x:77,y:72}],zone)[0];check(Math.abs(l.x-p.x)<1e-6&&Math.abs(l.y-p.y+2)<1e-6,'expanded fixture light anchor')}
check(!pawHomeShellEligible('morning',0,{wall:'wallBlue',floor:'plain'},defaultItems,0),'paid finish preserved');
check(!pawHomeShellEligible('morning',0,defaultFinish,[...defaultItems,{id:'frame',x:40,y:35,kind:'wall'}],0),'wall art preserved');
check(!pawHomeShellEligible('morning',0,defaultFinish,defaultItems,1),'displayed rewards preserved');
check(pawHomePlateInverse({x:NaN,y:50})===null,'invalid floor tap');
for(let id=0;id<4;id++)for(const dir of ['up','down','right']){
 const r=pawHomeIdleRecord(id,dir);check(r.path==='assets/visual/painted/player-'+id+'/walk/'+dir+'-0.webp','original painted directional identity');
 check(pawHomeFootPercent(r)>=90&&pawHomeFootPercent(r)<=100,'painted foot anchor');
}
check(pawHomeIdleRecord(4,'down')===null&&pawHomeIdleRecord(0,'left')===null,'invalid identity or direction rejected');
check(pawHomeFootPercent(null)===100&&pawHomeFootPercent({height:100,foot:[0,0]})===100,'safe legacy foot fallback');
const lightItems=[{id:'lamp',x:77,y:72},{id:'shojiLamp',x:40,y:85},{id:'futon',x:29,y:81},{id:'lamp',x:NaN,y:80}];
const lightPoints=pawHomeLightPoints(lightItems);
check(lightPoints.length===2,'only valid painted lamps illuminate the room');
for(let i=0;i<2;i++){const p=pawHomePlateProject(lightItems[i]);check(Math.abs(lightPoints[i].x-p.x)<1e-7&&Math.abs(lightPoints[i].y-(p.y-2))<1e-7,'light anchored to projected fixture')}
check(pawHomeLightPoints([]).length===0&&pawHomeLightPoints(null).length===0,'no phantom lamp glow');
check(pawHomeLightPoints(Array.from({length:8},()=>({id:'lamp',x:50,y:80}))).length===4,'bounded lighting layers');
const edgeGoal=pawHomeFloorGoal({x:9.8,y:67.9},pawHomeBounds,{x:.4,y:.3});
check(edgeGoal?.x===10&&edgeGoal?.y===68,'pixel rounding at rear floor edge');
check(pawHomeFloorGoal({x:9,y:67},pawHomeBounds,{x:.4,y:.3})===null,'wall tap rejected');
check(pawHomeFloorGoal({x:90.2,y:94.1},pawHomeBounds,{x:.4,y:.3})?.y===94,'front floor edge clamped');
check(pawHomeFloorGoal(null)===null&&pawHomeFloorGoal({x:50,y:40})===null,'invalid and wall positions rejected');
const finger={id:9,x:100,y:200};
check(pawHomeTouchTap(finger,{id:9,x:104,y:205},100),'one short floor touch');
check(pawHomeTouchTap(finger,{id:9,x:108,y:200},650),'inclusive tap threshold');
for(const [end,ms] of [[{id:8,x:100,y:200},100],[{id:9,x:109,y:200},100],[{id:9,x:100,y:209},100],[{id:9,x:100,y:200},651],[{id:9,x:NaN,y:200},100],[null,100],[finger,-1]])check(!pawHomeTouchTap(finger,end,ms),'reject moved, cancelled or invalid touch');
for(const y of [68,75,81,88,94]){
 const base=pawHomeRoomActorHeight(y,-1),starter=pawHomeRoomActorHeight(y,0);
 check(Math.abs(starter-base*.86)<1e-8,'starter scale preserved');
 for(const zone of [1,2]){const expanded=pawHomeRoomActorHeight(y,zone);check(expanded/starter>1.2&&expanded<=32,'expanded actor scale and render cap')}
}
check(pawHomeRoomActorHeight(NaN,1)===pawHomeRoomActorHeight(68,1),'invalid depth fallback');
const now=100000000;
check(pawTopicSeen('exchange','flowers',[['hong','bouquet',now-1]],now),'semantic topic across dialogue modes');
check(!pawTopicSeen('exchange','flowers',[['hong','bouquet',now-86400001]],now),'topic expires');
check(!pawTopicSeen('exchange','flowers',[['hong','cake',now-1]],now),'unrelated topic allowed');
check(pawTopicCandidates('hong',[['bouquet','a','b'],['cake','c','d']],[['exchange','flowers',now-1]],now).length===1,'candidate suppression');
return n;`);
console.log('PASS: '+cases()+' home walking and dialogue variety checks');

const catalogueReturn=new Function(part('/* PAW_CATALOGUE_RETURN_BEGIN */','/* PAW_CATALOGUE_RETURN_END */')+`
let n=0;
const check=(actual,want)=>{if(actual!==want)throw Error('Catalogue context mismatch '+n);n++};
const origin={id:'lamp',back:'room',category:'lighting',style:'japanese',query:'lamp',scroll:240};
for(const back of ['room','shop','wallet'])for(const cat of ['lighting','all'])for(const style of ['japanese','all'])for(const query of ['lamp','','bed'])check(pawCatalogueReturnMatches(origin,back,cat,style,query),back==='room'&&cat==='lighting'&&style==='japanese'&&query==='lamp');
for(const record of [null,{...origin,id:4},{...origin,scroll:NaN},{...origin,scroll:Infinity},{...origin,query:undefined}])check(pawCatalogueReturnMatches(record,'room','lighting','japanese','lamp'),false);
return n;`);
assert.ok(!s.includes('pawCatalogueResume'),'only one catalogue scroll restoration owner');
assert.ok(s.includes("querySelector('.komorebiBook')!==book"),'stale rendered catalogue guard');
assert.ok(s.includes('node.dataset.furnitureId===origin.id&&!node.hidden'),'never focus a filtered-out item');
console.log('PASS: '+catalogueReturn()+' catalogue return context checks and 3 wiring checks');

assert.ok(s.includes("item.dataset.pawHomeInteraction='true'"),'physical handlers installed on furniture before accessibility decoration');
assert.ok(!s.includes("stage.querySelectorAll('.hideoutPlaced[role=button],.figureCabinetInRoom')"),'no dependency on roles assigned later');
