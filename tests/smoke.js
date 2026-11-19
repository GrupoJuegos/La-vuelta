'use strict';const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const base=path.join(__dirname,'..');const nodes=new Map();
const node=id=>{if(!nodes.has(id))nodes.set(id,{id,innerHTML:'',textContent:'',style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},append(){},getContext(){return ctx;}});return nodes.get(id)};
const ctx=new Proxy({},{get(_,p){if(p==='canvas')return node('#game');if(p==='measureText')return()=>({width:20});return ()=>{}},set(){return true}});
const document={querySelector:node,querySelectorAll:()=>[],createElement:tag=>node("created:"+tag)};
class ImageMock{set src(v){this._src=v;queueMicrotask(()=>this.onload?.())}get src(){return this._src}}
const storage={};const window={addEventListener(){},requestAnimationFrame(){},AudioContext:null,webkitAudioContext:null};
const sandbox={document,window,Image:ImageMock,matchMedia:()=>({matches:false}),localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>{storage[k]=v}},requestAnimationFrame(){},setTimeout,Math,console,Promise,fetch(){throw Error('Unexpected fetch')},performance:{now:()=>0}};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(path.join(base,'src/manifest.js'),'utf8'),sandbox);vm.runInContext(fs.readFileSync(path.join(base,'src/game.js'),'utf8'),sandbox);
setTimeout(()=>{
 const g=window.__PIPO_DEBUG;
 try{
 assert.equal(g.scene,'menu');console.log('PASS: menu, art manifest and startup');
 g.startLevel(0);assert.equal(g.world,0);assert(g.level.enemies.length>=10);
 console.log('PASS: level 1 starts, '+g.level.pickups.length+' pickups');
 for(let i=0;i<200;i++)g.tick(1/60);
 for(let k=0;k<5;k++){
  g.startLevel(k);assert.equal(g.world,k);assert(g.player.hp>0);
  assert(g.level.platforms.length>0);assert(g.level.pickups.length>10);
  for(let i=0;i<180;i++)g.tick(1/60);
  console.log('PASS: world',k+1,'platforms',g.level.platforms.length,'enemies',g.level.enemies.length,'hp',g.player.hp);
 }
 g.startLevel(4);assert(g.level.boss.alive);g.damageBoss(g.level.boss);g.level.boss.invuln=0;g.damageBoss(g.level.boss);g.level.boss.invuln=0;g.damageBoss(g.level.boss);assert(!g.level.boss.alive);console.log('PASS: boss phase progression and defeat');
 g.completeLevel();assert.equal(g.save.unlocked,5);console.log('PASS: progress saved');
 }catch(e){console.error('FAIL',e);process.exitCode=1}
},50);
