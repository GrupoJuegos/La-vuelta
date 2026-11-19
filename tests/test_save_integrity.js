'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const base=path.join(__dirname,'..');const nodes=new Map();
const node=id=>{if(!nodes.has(id))nodes.set(id,{id,innerHTML:'',textContent:'',style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},append(){},getContext(){return ctx;}});return nodes.get(id)};
const ctx=new Proxy({},{get(_,p){if(p==='measureText')return()=>({width:20});return()=>{}},set(){return true}});
const document={querySelector:node,querySelectorAll:()=>[],createElement:t=>node('created:'+t)};
class ImageMock{set src(v){this._src=v;queueMicrotask(()=>this.onload?.())}get src(){return this._src}}
const storage={'la-vuelta-de-pipo-v1':JSON.stringify({coins:'BAD',unlocked:500,completed:[3,-12,3,88],secrets:'INVALID',checkpoints:{0:-1,3:4000},volume:'LOUD',reduceShake:3})};
const window={addEventListener(){},AudioContext:null,webkitAudioContext:null};
const sandbox={document,window,Image:ImageMock,matchMedia:()=>({matches:false}),localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>{storage[k]=v}},requestAnimationFrame(){},setTimeout,Math,console,Promise};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(path.join(base,'src/manifest.js'),'utf8'),sandbox);vm.runInContext(fs.readFileSync(path.join(base,'src/visual_metrics.js'),'utf8'),sandbox);vm.runInContext(fs.readFileSync(path.join(base,'src/game.js'),'utf8'),sandbox);
setTimeout(()=>{try{
 const g=window.__PIPO_DEBUG;
 assert.strictEqual(g.save.coins,0);assert.strictEqual(g.save.unlocked,5);
 assert.deepEqual(Array.from(g.save.completed),[3]);assert.strictEqual(g.save.volume,true);
 assert.strictEqual(g.save.reduceShake,false);assert.strictEqual(typeof g.save.secrets,'object');
 assert.strictEqual(g.save.checkpoints[0],undefined);assert.strictEqual(g.save.checkpoints[3],4000);
 assert.strictEqual(Object.keys(g.metrics).length,24);
 console.log('PASS: corrupt save migrated safely; 24 visual metrics loaded');
 }catch(e){console.error('FAIL',e);process.exitCode=1}},40);
