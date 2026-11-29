'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const c=fs.readFileSync(path.join(__dirname,'../src/startup.js'),'utf8');
new Function(c);
function excerpt(a,b){const i=c.indexOf(a),j=c.indexOf(b,i);assert(i>=0&&j>i);return c.slice(i,j)}
const tarot=new Function(`let room='tarot',activity=null,state={},scene='fortune',action=()=>{},choice;const tr=(a,b)=>a,closeTalk=()=>{},start=id=>{activity=id;state={}},say=(n,l,o)=>choice=o;${excerpt('const curatedDiscoveryActionBefore=action;','/* The existing café')}
action('tarot');return choice.map(([label,fn])=>{fn();return [label,activity,state.readSpreadSize]});`)();
assert.equal(tarot.length,3);
assert.deepEqual(tarot.map(v=>v.slice(1)),[['tarot',undefined],['love',3],['love',5]]);
assert(tarot.every(v=>!/leave|explor/i.test(v[0])));
const result=new Function(`let room='destiny',activity=null,transitioning=false,pawHostVisit={id:'destiny',ready:true},yueSubject='self',yueReadingHub,destinyConsultMenu,choice,reads=[],clears=0;const tr=(a,b)=>a,say=(n,l,o)=>{choice=o},closeTalk=()=>{},pawCloseYueDesk=()=>{},$=()=>({style:{}}),pawYueAdoptSeatedVisit=()=>{},pawHostFamilyReady=()=>true,pawWarmReadingHost=()=>{},yueClearProfile=s=>{if(s==='other')clears++},destinyPage=()=>reads.push([yueSubject,'chart']),yueZodiacAlmanac=()=>reads.push([yueSubject,'year']),starSignPage=()=>reads.push([yueSubject,'stars']);${excerpt('function pawYueChooseSubject(){','const pawYueDeskPageBefore=page;')}
yueReadingHub();const initial=choice.map(x=>x[0]);choice[0][1]();const hub=choice.map(x=>x[0]);choice[0][1]();yueReadingHub();choice[1][1]();yueReadingHub();choice[2][1]();yueReadingHub();choice[3][1]();choice[1][1]();choice[1][1]();yueReadingHub();choice[2][1]();yueReadingHub();choice[3][1]();choice[0][1]();choice[0][1]();return {initial,hub,reads,clears};`)();
assert.equal(result.initial.length,2);
assert.equal(result.hub.length,4);
assert.deepEqual(result.reads,[['self','year'],['self','chart'],['self','stars'],['other','chart'],['other','stars'],['self','year']]);
assert.equal(result.clears,1);
assert(c.includes('position:sticky!important;top:0!important;z-index:12!important'));
assert(c.includes('pawExitView #back:not([hidden])::before'));
console.log('Story RPG focused source and stubbed dispatch checks passed (not browser or visual acceptance).');
