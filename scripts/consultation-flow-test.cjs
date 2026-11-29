'use strict';
const a=require('../src/consultation-flow.js'),assert=require('node:assert/strict');let checks=0;
const ck=(v,m)=>{assert.ok(v,m);checks++};
for(const [d,t,z,expected] of [
 ['1990-06-15','12:30','Asia/Singapore',8],['1980-06-15','12:30','Asia/Singapore',7.5],['1990-06-15','12:30','Asia/Tokyo',9],
 ['1990-07-01','12:30','Asia/Shanghai',9],['1990-01-01','12:30','Asia/Shanghai',8],
 ['2024-11-03','01:30','America/New_York',null],['2024-03-10','02:30','America/New_York',null],
 ['2024-07-01','12:30','America/New_York',-4],['2024-01-01','12:30','America/New_York',-5]])ck(a.offset(d,t,z)===expected,d+' '+z);
for(const topic of a.topics){const done=new Set();ck(a.mark(done,topic.id),'first');ck(!a.mark(done,topic.id),'duplicate');ck(a.remaining(done).length===4,'remaining');ck(!a.remaining(done).some(v=>v.id===topic.id),'remove')}
for(const k of ['destiny','tarot'])for(let i=0;i<100;i++){const line=a.goodbye(k,i/100);ck(line.length===2&&line.every(v=>v.length>0),'localized')}
console.log('PASS '+checks+' consultation checks');
