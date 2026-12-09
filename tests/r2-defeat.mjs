import assert from 'node:assert/strict';
import {defeatArt,defeatProfiles} from '../assets/r2/defeat-art.mjs';
const body='<rect x="44" y="30" width="40" height="65" fill="#123456"/>';
let checked=0;
for(const name of Object.keys(defeatProfiles)){
 const state=name==='cocodrilo'?'water_death':'death';
 const frames=Array.from({length:20},(_,i)=>defeatArt(name,state,i/19,body,67));
 assert(new Set(frames).size>=18,name+' distinct choreography');
 assert(frames.every(x=>x.includes(body)&&!x.includes('NaN')&&!x.includes('Infinity')),name+' valid source');
 assert.equal(defeatArt(name,'idle',.5,body),body);
 assert(frames[10].includes('scale('));
 checked+=4;
}
assert.equal(Object.keys(defeatProfiles).length,20);
assert.notEqual(defeatArt('lata','death',.6,body),defeatArt('botella','death',.6,body));
console.log('PASS R2 defeat vector source '+checked+' checks; raster and canvas validation belong to build/browser QA');
