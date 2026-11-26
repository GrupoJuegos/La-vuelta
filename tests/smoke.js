'use strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import assert from 'node:assert';
import {fileURLToPath} from 'node:url';
const base=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');const nodes=new Map();
const node=id=>{if(!nodes.has(id))nodes.set(id,{id,innerHTML:'',textContent:'',style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},append(){},getContext(){return ctx;}});return nodes.get(id)};
const ctx=new Proxy({},{get(_,p){if(p==='canvas')return node('#game');if(p==='measureText')return()=>({width:20});return ()=>{}},set(){return true}});
const document={body:node('body'),querySelector:node,querySelectorAll:()=>[],createElement:tag=>node("created:"+tag)};
class ImageMock{set src(v){this._src=v;queueMicrotask(()=>this.onload?.())}get src(){return this._src}}
const storage={};const window={addEventListener(){},requestAnimationFrame(){},AudioContext:null,webkitAudioContext:null};
const sandbox={document,window,Image:ImageMock,matchMedia:()=>({matches:false}),localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>{storage[k]=v}},requestAnimationFrame(){},setTimeout,Math,console,Promise,fetch(){throw Error('Unexpected fetch')},performance:{now:()=>0}};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(path.join(base,'src/manifest.js'),'utf8'),sandbox);vm.runInContext(fs.readFileSync(path.join(base,'src/game.js'),'utf8'),sandbox);
setTimeout(()=>{
 const g=window.__PIPO_DEBUG;
 try{
 assert.equal(g.scene,'menu');console.log('PASS: menu, art manifest and startup');
 const initiallyLoaded=g.loadedSprites;
 assert.deepEqual([...g.loadedBiomes],['pueblo'],'only the menu biome loads before play');
 assert(!initiallyLoaded.includes('radioloco')&&!initiallyLoaded.includes('gallinagigante'),'boss sheets stay deferred');
 assert(initiallyLoaded.length<=2,'native sprite sheets stay deferred until a world starts');
 console.log('PASS: progressive menu assets and deferred boss sheets');
 // Accessibility settings are persisted, can be toggled, and preserve saved progress.
 assert.equal(g.save.accessibility.assistJump,false);
 assert.equal(g.save.accessibility.highContrast,false);
 g.toggleAccessibility('assistJump');
 assert.equal(g.save.accessibility.assistJump,true);
 assert.equal(JSON.parse(storage['la-vuelta-de-pipo-v1']).accessibility.assistJump,true);
 g.toggleAccessibility('highContrast');
 assert.equal(g.save.accessibility.highContrast,true);
 console.log('PASS: accessibility options persist and load safely');
 g.startLevel(0);assert.equal(g.world,0);assert(g.level.enemies.length>=10);
 console.log('PASS: level 1 starts, '+g.level.pickups.length+' pickups');
 for(let i=0;i<200;i++)g.tick(1/60);
 for(let k=0;k<5;k++){
  g.startLevel(k);assert.equal(g.world,k);assert(g.player.hp>0);
  assert(g.level.platforms.length>0);assert(g.level.pickups.length>10);
  for(let i=0;i<180;i++)g.tick(1/60);
  console.log('PASS: world',k+1,'platforms',g.level.platforms.length,'enemies',g.level.enemies.length,'hp',g.player.hp);
 }
 // Checkpoints must activate by proximity, persist, and provide a safe respawn.
 g.startLevel(0);
 const cp=g.level.checkpoints[0];assert(cp,'checkpoint exists');
 g.player.x=cp.spawnX;g.player.y=cp.spawnY;g.player.vx=0;g.player.vy=0;
 for(let i=0;i<8;i++)g.tick(1/60);
 assert.equal(g.save.checkpoints[0],cp.requestedX,'checkpoint stored');
 assert.equal(g.save.lastWorld,0,'continue world stored');
 g.startLevel(0);
 assert.equal(g.player.x,cp.spawnX,'saved checkpoint used to respawn');
 assert.equal(g.level.checkpoints[0].hit,true,'saved checkpoint visual marked active');
 console.log('PASS: proximity checkpoints, persistence, and respawn');
 // All ten checkpoints need safe, stationary terrain, even at water crossings.
 for(let world=0;world<5;world++){
  g.startLevel(world);
  const checkpoints=g.level.checkpoints;
  assert.equal(checkpoints.length,2,'two checkpoints in world '+world);
  for(const checkpoint of checkpoints){
   const p=checkpoint.support;
   assert(p&&['ground','wood','ledge'].includes(p.kind),'checkpoint must have a fixed platform');
   assert(!p.broken&&!['moving','fragile'].includes(p.kind),'checkpoint must be stable');
   assert(checkpoint.spawnX+11>=p.x&&checkpoint.spawnX+37<=p.x+p.w,'player body stands within platform');
   assert.equal(checkpoint.spawnY+48,p.y,'checkpoint foot aligned to support');
   const box={x:checkpoint.spawnX+11,y:checkpoint.spawnY+9,w:26,h:38};
   for(const water of g.level.water){
    assert(!(box.x<water.x+water.w&&box.x+box.w>water.x&&box.y<water.y+water.h&&box.y+box.h>water.y),'spawn must not enter water');
   }
   g.player.x=checkpoint.spawnX;g.player.y=checkpoint.spawnY;g.player.vx=0;g.player.vy=0;g.player.invuln=2;
   for(let i=0;i<9;i++)g.tick(1/60);
   assert(g.player.grounded&&g.player.on===p,'player must land on safe checkpoint platform');
   assert.equal(g.save.checkpoints[world],checkpoint.requestedX,'checkpoint must save authored ID');
  }
  const final=checkpoints[checkpoints.length-1];
  g.startLevel(world);
  assert.equal(g.player.x,final.spawnX,'reload spawns on latest checkpoint safely');
 }
 // Old river saves at x=1420 used to place Pipo directly into the water.
 g.save.checkpoints[3]=1420;
 g.startLevel(3);
 const riverSpawn=g.level.checkpoints[0];
 assert.equal(g.player.x,riverSpawn.spawnX,'old river checkpoint migrated to safe platform');
 assert(riverSpawn.support.kind==='wood'||riverSpawn.support.kind==='ledge','river checkpoint not on water');
 g.player.y=g.level.info.height+85;
 g.tick(1/60);
 assert.equal(g.player.x,riverSpawn.spawnX,'fall returns to the safe river checkpoint');
 assert.equal(g.player.y,riverSpawn.spawnY,'fall uses safe feet height');
 console.log('PASS: safe static checkpoints for every world, old river save migration, water fall respawn');
 // Regression: mountain rocks must remain suspended until triggered.
 g.startLevel(4);const rock=g.level.enemies.find(e=>e.type==='roca');assert(rock,'mountain rock exists');
 const rockInitialY=rock.y;for(let i=0;i<45;i++)g.tick(1/60);
 assert.equal(rock.y,rockInitialY,'untriggered rock must not fall under gravity');
 // Regression: expired death animations must never restart.
 g.startLevel(0);const defeated=g.level.enemies[0];g.damageEnemy(defeated,10);
 for(let i=0;i<160;i++)g.tick(1/60);
 assert.equal(defeated.deadClock,0,'enemy death animation must expire once');
 // Regression: fragile platform must not materialize inside the character.
 g.startLevel(1);const fragile=g.level.platforms.find(p=>p.kind==='fragile');assert(fragile);
 fragile.broken=true;fragile.respawnTimer=1/120;
 g.player.x=fragile.x;g.player.y=fragile.y-25;g.player.vx=0;g.player.vy=0;
 g.tick(1/60);assert(fragile.broken,'fragile platform stays broken while occupied');
 console.log('PASS: rock activation, death animation and fragile-platform respawn');
 // NPCs face the player and react without leaving their dialogue anchor.
 g.startLevel(1);const npc=g.level.npcs.find(n=>n.type==='dueno');assert(npc);
 g.player.x=npc.x-72;g.player.y=npc.y;g.tick(1/60);
 assert.equal(npc.facing,-1,'NPC should look left at nearby Pipo');
 assert(npc.alert,'shopkeeper should react to approaching Pipo');
 g.player.x=npc.x+72;g.tick(1/60);
 assert.equal(npc.facing,1,'NPC should turn to face Pipo on the right');
 // Bosses wait for the player to enter their arena and aim attacks correctly.
 const hen=g.level.boss;const frozenCooldown=hen.cooldown;
 g.player.x=100;for(let i=0;i<100;i++)g.tick(1/60);
 assert.equal(hen.cooldown,frozenCooldown,'boss should not attack from outside arena');
 g.player.x=hen.x+hen.w+125;g.player.y=390;g.tick(1/60);
 assert.equal(hen.dir,1,'hen should face Pipo on the right');
 hen.cooldown=.01;hen.attack=0;
 let egg=null;
 for(let i=0;i<70;i++){g.tick(1/60);egg=g.projectiles.find(p=>p.type==='egg');if(egg)break;}
 assert(egg&&egg.vx>0,'hen should throw eggs toward player');
 g.startLevel(4);const radio=g.level.boss;
 g.player.x=radio.x-120;g.player.y=radio.y;g.tick(1/60);
 assert.equal(radio.dir,-1,'final boss should face Pipo on the left');
 console.log('PASS: responsive NPCs, boss activation and directional attacks');
 g.startLevel(4);assert(g.level.boss.alive);g.damageBoss(g.level.boss);g.level.boss.invuln=0;g.damageBoss(g.level.boss);g.level.boss.invuln=0;g.damageBoss(g.level.boss);assert(!g.level.boss.alive);console.log('PASS: boss phase progression and defeat');
 g.completeLevel();assert.equal(g.save.unlocked,5);console.log('PASS: progress saved');
 }catch(e){console.error('FAIL',e);process.exitCode=1}
},50);


