'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const c=fs.readFileSync(path.join(__dirname,'../src/startup.js'),'utf8');
new Function(c);
function excerpt(a,b){const i=c.indexOf(a),j=c.indexOf(b,i);assert(i>=0&&j>i);return c.slice(i,j)}
const tarot=new Function(`let room='tarot',activity=null,state={},scene='fortune',action=()=>{},choice,topic=null;const pawHostVisit={},readingTopics=[['Love'],['Career'],['Money'],['General']],tr=(a,b)=>a,closeTalk=()=>{},start=id=>{activity=id;state={}},readingTopic=i=>{topic=i},say=(n,l,o)=>choice=o;${excerpt('function pawTarotStartTopic(size){','/* The existing café')}
action('tarot');const spread=choice;return spread.map(([label,fn],i)=>{activity=null;state={};topic=null;fn();if(i>0){if(activity!==null||choice.length!==4)throw Error('topic dialogue must precede activity');choice[1][1]()}return [label,activity,state.readSpreadSize,topic]});`)();
assert.equal(tarot.length,3);
assert.deepEqual(tarot.map(v=>v.slice(1)),[['tarot',undefined,null],['love',3,1],['love',5,1]]);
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
