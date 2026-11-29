'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const c=fs.readFileSync(path.join(__dirname,'../src/startup.js'),'utf8');
new Function(c);
function excerpt(a,b){const i=c.indexOf(a),j=c.indexOf(b,i);assert(i>=0&&j>i);return c.slice(i,j)}
const tarot=new Function(`let room='tarot',activity=null,state={},scene='fortune',action=()=>{},choice,topic=null;const pawHostVisit={},readingTopics=[['Love'],['Career'],['Money'],['General']],tr=(a,b)=>a,closeTalk=()=>{},start=id=>{activity=id;state={}},readingTopic=i=>{topic=i;state.readStage='deck'},pawOpenCardChoice=()=>{state.readStage='choose'},say=(n,l,o)=>choice=o;${excerpt('function pawTarotStartTopic(size){','/* The existing café')}
action('tarot');const spread=choice;return spread.map(([label,fn],i)=>{activity=null;state={};topic=null;fn();if(i>0){if(activity!==null||choice.length!==4)throw Error('topic dialogue must precede activity');choice[1][1]()}return [label,activity,state.readSpreadSize,topic,state.readStage]});`)();
assert.equal(tarot.length,3);
assert.deepEqual(tarot.map(v=>v.slice(1)),[['tarot',undefined,null,undefined],['love',3,1,'choose'],['love',5,1,'choose']]);
assert(tarot.every(v=>!/leave|explor/i.test(v[0])));
const talk=new Function(`let activity='love',state={readStage:'topic'},calls=[];const readingTopics=[[],[],[],[]],closeTalk=()=>{},$=()=>{},readingTopicBase=i=>{calls.push(i);state.readStage='deck'};let readingTopic=readingTopicBase;${excerpt('const tarotMoodTopicBefore=readingTopic;','/* PAW_TAROT_SNAPSHOT_BEGIN */')}
readingTopic(1);readingTopic(2);return {calls,tone:state.tarotTone};`)();
assert.deepEqual(talk,{calls:[1],tone:'gentle'});
const result=new Function(`let room='destiny',activity=null,transitioning=false,pawHostVisit={id:'destiny',ready:true},yueSubject='self',yueReadingHub,destinyConsultMenu,choice,reads=[],clears=0;const tr=(a,b)=>a,say=(n,l,o)=>{choice=o},closeTalk=()=>{},pawCloseYueDesk=()=>{},$=()=>({style:{}}),pawYueAdoptSeatedVisit=()=>{},pawHostFamilyReady=()=>true,pawWarmReadingHost=()=>{},yueClearProfile=s=>{if(s==='other')clears++},destinyPage=()=>reads.push([yueSubject,'chart']),yueZodiacAlmanac=()=>reads.push([yueSubject,'year']),starSignPage=()=>reads.push([yueSubject,'stars']);${excerpt('function pawYueChooseSubject(){','const pawYueDeskPageBefore=page;')}
yueReadingHub();const initial=choice.map(x=>x[0]);choice[0][1]();const hub=choice.map(x=>x[0]);choice[0][1]();yueReadingHub();choice[1][1]();yueReadingHub();choice[2][1]();yueReadingHub();choice[3][1]();choice[1][1]();choice[1][1]();yueReadingHub();choice[2][1]();yueReadingHub();choice[3][1]();choice[0][1]();choice[0][1]();return {initial,hub,reads,clears};`)();
assert.equal(result.initial.length,2);
assert.equal(result.hub.length,4);
assert.deepEqual(result.reads,[['self','year'],['self','chart'],['self','stars'],['other','chart'],['other','stars'],['self','year']]);
assert.equal(result.clears,1);
assert(c.includes('position:sticky!important;top:0!important;z-index:12!important'));
assert(c.includes('pawExitView #back:not([hidden])::before'));
console.log('Story RPG focused source and stubbed dispatch checks passed (not browser or visual acceptance).');

const nav=new Function(excerpt('/* PAW_ROOM_CONTINUATION_BEGIN */','/* PAW_ROOM_CONTINUATION_END */')+'\nreturn {pawRoomNavigationMode,pawRoomArtworkInset}')();
for(const [args,want] of [
 [['destiny',null,true,false,false,true],'paper'],
 [['destiny',null,false,true,false,true],'question'],
 [['tarot','love',false,false,false,true],'activity'],
 [['temple',null,false,false,false,true],'exit'],
 [[null,null,false,false,false,true],''],
 [['tarot',null,false,false,true,true],''],
 [['tarot',null,false,false,false,false],'']
])assert.equal(nav.pawRoomNavigationMode(...args),want);
for(const [view,plate,width,expected] of [
 [{s:2,ox:100},{x:10,w:200},800,{left:120,width:400}],
 [{s:2,ox:-120},{x:10,w:300},800,{left:0,width:500}],
 [{s:2,ox:600},{x:10,w:200},800,{left:620,width:180}],
 [null,null,390,{left:0,width:390}]
])assert.deepEqual(nav.pawRoomArtworkInset(view,plate,width),expected);
console.log('Room navigation and artwork bounds checks passed.');

const geometry=new Function(excerpt('/* PAW_TAROT_TABLE_SELECTION_BEGIN */','/* PAW_TAROT_TABLE_SELECTION_END */')+'\n'+excerpt('/* PAW_TAROT_TABLE_REVEAL_BEGIN */','/* PAW_TAROT_TABLE_REVEAL_END */')+'\nreturn {pawTarotTableSlots,pawTarotRevealSlots}')();
for(const [w,h] of [[390,844],[480,850],[720,1280],[928,1648]]) {
 const p={x:-20,y:10,w,h},slots=geometry.pawTarotTableSlots(p);
 assert.equal(slots.length,12);
 assert(slots.every(q=>q.y-q.h/2>=p.y+.445*h&&q.y+q.h/2<=p.y+.505*h));
 for(const n of [1,3,5]){const r=geometry.pawTarotRevealSlots(p,n);assert.equal(r.length,n);assert(r.every(q=>q.y-q.h/2>=p.y+.445*h&&q.y+q.h/2<=p.y+.505*h))}
}
const hintCopy=new Function(excerpt('/* PAW_TAROT_CONTEXT_HINT_BEGIN */','/* PAW_TAROT_CONTEXT_HINT_END */')+'\nreturn pawTarotContextHint')();
assert.deepEqual(hintCopy({readStage:'choose',readSpreadSize:5},'love'),['Choose 5 cards.','选 5 张牌。']);
assert.deepEqual(hintCopy({readStage:'choose',readSpreadSize:3},'love'),['Choose 3 cards.','选 3 张牌。']);
assert.deepEqual(hintCopy({readStage:'choose'},'tarot'),['Choose 1 card.','选 1 张牌。']);
console.log('Painted tabletop geometry and spread-specific hints passed.');
