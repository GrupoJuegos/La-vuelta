'use strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import assert from 'node:assert';
import {fileURLToPath} from 'node:url';
const base=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');const nodes=new Map();
const node=id=>{if(!nodes.has(id))nodes.set(id,{id,innerHTML:'',textContent:'',style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},append(){},getContext(){return ctx;}});return nodes.get(id)};
const ctx=new Proxy({},{get(_,p){if(p==='canvas')return node('#game');if(p==='measureText')return()=>({width:20});return ()=>{}},set(){return true}});
const touchButtons=Object.fromEntries(['left','right','jump','attack'].map(act=>[act,{dataset:{act},classList:{add(){},remove(){},toggle(){}},handlers:{},addEventListener(name,fn){(this.handlers[name]??=[]).push(fn)},send(name,pointerId=1){for(const fn of this.handlers[name]||[])fn({pointerId,preventDefault(){}})}}]));
const document={body:node('body'),querySelector:node,querySelectorAll:selector=>selector==='[data-act]'?Object.values(touchButtons):[],createElement:tag=>node("created:"+tag)};
class ImageMock{
 set src(v){this._src=v;
  const m={'pipo-locomotion.webp':[1408,432],'pipo-authored-v3.webp':[1232,3168],'npc-authored-v3.webp':[1280,1276],'enemies-authored-v3.webp':[1280,1152],'bosses-authored-v3.webp':[1792,3520],'extra-enemies-authored-v3.webp':[2240,1120],'river-art-v4.webp':[1344,1792],'radioloco-v5.webp':[1280,800]};
  const dim=m[v.split('/').at(-1)]||[512,512];this.naturalWidth=dim[0];this.naturalHeight=dim[1];queueMicrotask(()=>this.onload?.());
 }
 get src(){return this._src}
}
const storage={},windowHandlers={};let storageBlocked=false;
const window={addEventListener(name,fn){(windowHandlers[name]??=[]).push(fn)},requestAnimationFrame(){},AudioContext:null,webkitAudioContext:null};
function key(name,code){for(const fn of windowHandlers[name]||[])fn({code,repeat:false,target:null,preventDefault(){}})}
const sandbox={document,window,Image:ImageMock,matchMedia:()=>({matches:false}),localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>{if(storageBlocked)throw Error('storage blocked');storage[k]=v}},requestAnimationFrame(){},setTimeout,Math,console,Promise,fetch(){throw Error('Unexpected fetch')},performance:{now:()=>0}};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(path.join(base,'src/manifest.js'),'utf8'),sandbox);vm.runInContext(fs.readFileSync(path.join(base,'src/visual_metrics.js'),'utf8'),sandbox);vm.runInContext(fs.readFileSync(path.join(base,'src/game.js'),'utf8'),sandbox);
setTimeout(()=>{
 const g=window.__PIPO_DEBUG;
 try{
 assert.equal(g.scene,'menu');console.log('PASS: menu, art manifest and startup');
 // R1.2: actual save-write failure, invalid world requests and input release.
 storageBlocked=true;g.toggleAccessibility('largeText');assert.equal(node('#save-warning').hidden,false,'persistent save warning');
 storageBlocked=false;g.toggleAccessibility('largeText');assert.equal(node('#save-warning').hidden,true,'warning clears on successful write');
 void g.launchLevel(-1);void g.launchLevel(NaN);assert.equal(g.scene,'menu','invalid level index ignored');
 key('keydown','ArrowRight');assert(g.controls.right);g.showOptions();assert(!g.controls.right,'panel releases input');g.showMenu();
 g.startLevel(1);g.player.hurt(99);assert.equal(g.player.hp,0,'health clamps to zero');assert.equal(g.scene,'gameover');g.showMenu();
 console.log('PASS: R1.2 save warning, invalid level, panel input and fatal health regressions');
 // Actual production scheduler: equal simulation duration at different display frequencies.
 for(const hz of [30,60,90,120,144]){
  let rest=0,count=0,dropped=0;
  for(let i=0;i<hz*10;i++){const a=g.advanceFixed(rest,1/hz,1/60);rest=a.remainder;count+=a.count;dropped+=a.dropped;}
  assert.equal(count,600,'fixed timestep at '+hz+' Hz');assert.equal(dropped,0);
 }
 const spike=g.advanceFixed(.005,.24,1/60);assert.equal(spike.count,8);assert(spike.dropped>0&&spike.remainder<1/60,'bounded catch-up');
 for(let i=0;i<5;i++){const m=g.mapInspection(i);assert.equal(m.checkpoints.length,2);assert(!m.checks.length,JSON.stringify(m.checks));}
 console.log('PASS: V7 fixed timestep at 30/60/90/120/144 Hz, bounded stalls, five-map geometry audit');

 const initiallyLoaded=g.loadedSprites;
 assert.deepEqual([...g.loadedBiomes],['pueblo'],'only the menu biome loads before play');
 assert(!initiallyLoaded.includes('radioloco')&&!initiallyLoaded.includes('gallinagigante'),'boss sheets stay deferred');
 assert(initiallyLoaded.length<=2,'native sprite sheets stay deferred until a world starts');
 console.log('PASS: progressive menu assets and deferred boss sheets');
 assert(g.hdFallbacks.includes('perro'),'corrupted dog HD atlas must be excluded');
 console.log('PASS: contaminated sprite fallback is enabled');
 assert.equal(Object.keys(g.artCoverage).length,25,'every actor has explicit visual dimensions');
 assert.equal(g.artCoverage.pipo.states.length,22);
 assert(g.pipoMoveArt.loaded);assert.equal(g.pipoMoveArt.frames,24);assert.equal(g.resolveAnimation('pipo','brake'),'brake');assert.equal(g.animationClipDuration('pipo','run'),.5);
 assert.equal(g.resolveAnimation('motorista','warn'),'accelerate','warning maps to authored pose');
 assert.equal(g.resolveAnimation('cangrejo','warn'),'hide','warning maps to authored pose');
 console.log('PASS: all actor dimensions and explicit animation aliases');
 assert.equal(g.animationSource,'complete-sheets');
 const enemyAtlas=JSON.parse(fs.readFileSync(path.join(base,'assets/hd/enemies-authored-v3.json'),'utf8'));
 assert.equal(enemyAtlas.frameCount,71);
 assert.equal(Object.keys(enemyAtlas.actors).length,6);
 for(const [name,actor] of Object.entries(enemyAtlas.actors)){
  for(const state of g.artCoverage[name].states){
   assert(actor.animations[state]?.length>0,name+'/'+state+' authored poses');
   for(const clock of [0,.1,.23,.8,2,10])assert(actor.animations[state].includes(g.combatFrame(name,state,clock)),name+'/'+state+' frame stays in state');
  }
 }
 assert.equal(g.combatFrame('perro','death',100),25);
 assert(g.combatArt.some(a=>a.poses===71&&a.states===43));
 console.log('PASS: six authored enemy sets, valid animation indices and terminal poses');
 const bossAtlas=JSON.parse(fs.readFileSync(path.join(base,'assets/hd/bosses-authored-v3.json'),'utf8'));
 assert.equal(bossAtlas.frameCount,175);
 assert.equal(Object.keys(bossAtlas.actors).length,4);
 for(const [name,actor] of Object.entries(bossAtlas.actors)){
  for(const state of g.artCoverage[name].states){
   assert(actor.animations[state]?.length>=3,name+'/'+state+' must have multiple selected poses');
   for(const clock of [0,.1,.23,.8,2,10])assert(actor.animations[state].includes(g.combatFrame(name,state,clock)),name+'/'+state+' frame stays in state');
  }
 }
 assert.equal(g.combatFrame('gallinagigante','death',100),50);
 assert.equal(g.combatFrame('radioloco','death',100),100);
 assert(g.combatArt.some(a=>a.poses===175&&a.states===37));
 console.log('PASS: four large actor atlases, complete multi-pose state coverage');
 const extraCombat=JSON.parse(fs.readFileSync(path.join(base,'assets/hd/extra-enemies-authored-v3.json'),'utf8'));
 assert.equal(extraCombat.frameCount,70);
 assert.equal(Object.keys(extraCombat.actors).length,7);
 assert.equal(new Set(g.authoredActors).size,25,'all actors use reviewed authored art');
 for(const [name,actor] of Object.entries(extraCombat.actors))for(const state of g.artCoverage[name].states){
  assert(actor.animations[state]?.length>=2);
  for(const clock of [0,.1,.23,.8,2,10])assert(actor.animations[state].includes(g.combatFrame(name,state,clock)));
 }
 console.log('PASS: 25 authored actor identities and extra enemy frame selection');



 const actor={};
 assert.equal(g.animationTime(actor,'motorista','warn',10),0);
 assert.equal(g.animationTime(actor,'motorista','accelerate',10.2).toFixed(2),'0.20','aliases must not restart the same clip');
 assert.equal(g.animationTime(actor,'motorista','run',11),0,'new clip restarts once');
 console.log('PASS: animation source consistency and resolved-state transitions');
 // Each reconstructed NPC clip must refer to existing source poses.
 const npcAtlas=JSON.parse(fs.readFileSync(path.join(base,'assets/hd/npc-authored-v3.json'),'utf8'));
 assert.equal(Object.keys(npcAtlas.actors).length,6);assert.equal(npcAtlas.frameCount,82);assert.equal(npcAtlas.pivots.length,npcAtlas.frameCount);
 for(const [name,actor] of Object.entries(npcAtlas.actors)){
  assert.equal(Object.keys(actor.animations).length,g.artCoverage[name].states.length);
  assert(actor.idleHeight>0);
  for(const state of g.artCoverage[name].states){
   const poses=actor.animations[state];assert(poses?.length,name+'/'+state+' missing');
   assert(poses.every(f=>Number.isInteger(f)&&f>=0&&f<npcAtlas.frameCount));
   assert.equal(g.npcFrame(name,state,0),poses[0]);
   assert(poses.includes(g.npcFrame(name,state,999)),name+'/'+state+' invalid frame');
  }
 }
 assert.notEqual(g.npcFrame('pescador','cast',0),g.npcFrame('pescador','idle',0));
 console.log('PASS: 6 NPCs, 43 animation states, 82 source poses and correct frame bounds');


 // Accessibility settings are persisted, can be toggled, and preserve saved progress.
 assert.equal(g.save.accessibility.assistJump,false);
 assert.equal(g.save.accessibility.highContrast,false);
 g.toggleAccessibility('assistJump');
 assert.equal(g.save.accessibility.assistJump,true);
 assert.equal(JSON.parse(storage['la-vuelta-de-pipo-v1']).accessibility.assistJump,true);
 g.toggleAccessibility('highContrast');
 assert.equal(g.save.accessibility.highContrast,true);
 console.log('PASS: accessibility options persist and load safely');
 // Regression: keyboard and multiple touch pointers cannot cancel each other.
 touchButtons.right.send('pointerdown',7);
 assert.equal(g.controls.right,true,'touch press holds direction');
 key('keydown','ArrowRight');
 touchButtons.right.send('pointerup',7);
 assert.equal(g.controls.right,true,'keyboard must keep direction after touch release');
 touchButtons.right.send('pointerdown',8);
 key('keyup','ArrowRight');
 assert.equal(g.controls.right,true,'touch must keep direction after key release');
 touchButtons.right.send('pointerup',8);
 assert.equal(g.controls.right,false,'direction released when every source releases');
 touchButtons.jump.send('pointerdown',9);
 touchButtons.attack.send('pointerdown',10);
 assert(g.controls.jump&&g.controls.attack,'touch supports jump and attack together');
 touchButtons.jump.send('pointerup',9);
 assert(!g.controls.jump&&g.controls.attack,'release one finger does not cancel other action');
 touchButtons.attack.send('pointerup',10);
 touchButtons.jump.send('pointerdown',11);
 touchButtons.jump.send('pointerdown',12);
 touchButtons.jump.send('pointerup',11);
 assert.equal(g.controls.jump,true,'two fingers holding same action survive one release');
 touchButtons.jump.send('pointerup',12);
 assert.equal(g.controls.jump,false,'last pointer releases action');
 console.log('PASS: keyboard+touch independence, multi-touch and release semantics');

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
 assert(Math.abs(g.camera.x-Math.max(0,riverSpawn.spawnX-960*.39))<2,'camera snaps to safe checkpoint on fall');
 console.log('PASS: safe static checkpoints for every world, old river save migration, water fall respawn');
 // Swimming is a separate physics mode, not a damage/respawn trigger.
 delete g.save.checkpoints[3];g.startLevel(3);
 const water=g.level.water.find(w=>w.swimmable);assert(water,'river water is traversable');
 // The two reptile species have independent habitats and independent attack regions.
 const caimanes=g.level.enemies.filter(e=>e.type==='caiman');
 assert.equal(caimanes.length,3);assert.equal(g.caimanArt.frames,142);assert.equal(g.caimanArt.states.length,15);
 const onDry=e=>!g.level.water.some(w=>e.x<w.x+w.w&&e.x+e.w>w.x&&e.y<w.y+w.h&&e.y+e.h>w.y)&&g.level.platforms.some(p=>!p.broken&&p.y===e.y+e.h&&e.x>=p.x&&e.x+e.w<=p.x+p.w);
 assert(caimanes.every(onDry),'all caimans begin on actual dry surfaces');
 const caiman=caimanes[0];const px=g.player.x,py=g.player.y,inv=g.player.invuln;
 g.player.x=caiman.x-80;g.player.y=caiman.groundY-47;g.player.invuln=5;
 g.tick(1/60);assert(caiman.warn>0,'land attack must warn');assert(!g.caimanHitActive(caiman),'warning is harmless');
 let attacked=false;for(let i=0;i<180;i++){g.tick(1/60);if(g.caimanHitActive(caiman))attacked=true;assert(caimanes.every(onDry),'caimans never leave dry supports');}
 assert(attacked,'caiman executes a timed attack');
 g.player.x=560;g.player.y=490;g.player.vx=0;g.player.vy=0;
 for(let i=0;i<90;i++){g.tick(1/60);assert(caimanes.every(onDry),'caiman cannot chase into water');}
 g.damageEnemy(caiman,3);assert(!caiman.alive&&!g.caimanHitActive(caiman),'dead caiman is harmless');
 g.startLevel(3);
 console.log('PASS: terrestrial caimans, dry habitat, independent attacks and death safety');
 assert.equal(g.level.platforms.filter(p=>p.riverStyle).length,11);assert.equal(g.level.platforms.length,14,'eleven rest structures plus banks and bed');
 assert(g.level.platforms.some(p=>p.riverStyle==='dock'&&g.level.npcs.some(n=>n.type==='pescador'&&n.x>=p.x&&n.x+n.w<=p.x+p.w&&n.y+n.h===p.y)),'fisherman aligned to dock');
 const withinWater=e=>e.x>=water.x&&e.x+e.w<=water.x+water.w&&e.y>=water.y&&e.y+e.h<=water.y+water.h;
 const crocs=g.level.enemies.filter(e=>e.type==='cocodrilo');
 assert.equal(crocs.length,4);assert(crocs.every(e=>e.aquatic&&withinWater(e)),'all four crocodiles start submerged');
 const swimmer=g.player;swimmer.x=1120;swimmer.y=water.y-29;swimmer.invuln=0;
 const hp=swimmer.hp;
 for(let i=0;i<20;i++)g.tick(1/60);
 assert(swimmer.swimming,'water contact starts swimming');
 assert.equal(swimmer.hp,hp,'ordinary water does not hurt');
 assert(g.level.waterFx.some(f=>f.kind==='splash'),'water entry spawns a real splash');
 const beforeX=swimmer.x;
 key('keydown','ArrowRight');for(let i=0;i<30;i++)g.tick(1/60);key('keyup','ArrowRight');
 assert(swimmer.x>beforeX+30,'horizontal swimming responds to controls');
 key('keydown','ArrowDown');const beforeY=swimmer.y;
 for(let i=0;i<180;i++)g.tick(1/60);
 key('keyup','ArrowDown');
 assert(swimmer.y>beforeY+55,'down control dives');
 assert(swimmer.y+47<=water.y+water.h+.01,'submerged bed blocks downward motion');
 assert(swimmer.swimming,'riverbed does not switch to land physics');
 assert(g.level.waterFx.length<=64,'bounded water effects');
 assert(g.level.waterFx.every(f=>f.kind==='splash'||(f.y>=water.y&&f.y<=water.y+water.h)),'submerged effects stay in water');
 assert.equal(swimmer.hp,hp,'diving does not consume health');
 key('keydown','Space');let exited=false,rose=false;
 for(let i=0;i<180;i++){g.tick(1/60);if(swimmer.y<beforeY)rose=true;if(rose&&!swimmer.swimming){exited=true;break}}
 key('keyup','Space');assert(rose&&exited,'swimming up can breach the surface');
 // Test the eastern bank: a real held jump and direction must clear the solid shore.
 swimmer.x=water.x+water.w-55;swimmer.y=water.y-24;swimmer.vx=0;swimmer.vy=0;swimmer.swimExit=0;
 g.tick(1/60);
 key('keydown','ArrowRight');key('keydown','Space');
 for(let i=0;i<130&&g.scene==='play';i++)g.tick(1/60);
 key('keyup','Space');key('keyup','ArrowRight');
 assert(swimmer.x>water.x+water.w,'can swim out onto the eastern bank');
 assert(!swimmer.swimming,'land physics resumes after leaving water');
 // Patrol, warning, lunge and confinement: aquatic AI does not use ground gravity.
 g.startLevel(3);const croc=g.level.enemies.find(e=>e.aquatic);const oldX=croc.x;
 g.player.x=950;g.player.y=350;g.camera.x=200;
 for(let i=0;i<60;i++)g.tick(1/60);
 assert(Math.abs(croc.x-oldX)>5,'crocodile actively patrols');
 assert(withinWater(croc),'patrol remains in water');
 g.player.x=croc.x+60;g.player.y=croc.y-5;g.player.vx=0;g.player.vy=0;g.player.invuln=0;
 const attackHp=g.player.hp;g.tick(1/60);
 assert(croc.warn>0&&croc.attackTime===0,'aquatic attack is telegraphed');assert(!g.aquaticBiteActive(croc),'no active jaw while warning');
 for(let i=0;i<10;i++)g.tick(1/60);
 assert.equal(g.player.hp,attackHp,'no crocodile damage during warning');
 let lunged=false;
 for(let i=0;i<85;i++){g.tick(1/60);if(croc.attackTime>0)lunged=true;assert(withinWater(croc),'attack and recovery stay submerged')}
 assert(lunged,'crocodile performs its lunge');
 const jaw=g.aquaticBiteBox(croc);assert(jaw.w< croc.w,'jaw region is narrower than the body');
 assert(g.player.hp<attackHp,'crocodile bite can damage swimmer');
 assert(g.level.enemies.filter(e=>e.aquatic).every(withinWater),'all crocodiles remain aquatic');
 assert.equal(g.resolveAnimation('pipo','swim_move'),'swim_forward','swimming has a dedicated clip');
 assert.equal(g.riverArt.frameCount,184);assert.equal(g.riverArt.actors.pipo.length,13);assert.equal(g.riverArt.actors.cocodrilo.length,13);assert.equal(g.riverArt.effects.length,7);
 assert(g.riverFrame('pipo','swim_forward',0)!==g.riverFrame('pipo','swim_forward',.25),'real swim cycle advances');
 assert(g.riverFrame('pipo','swim_attack',.21)!==g.riverFrame('pipo','swim_attack',.22),'chancla impact frame at .22s');
 assert(g.riverFrame('cocodrilo','water_death',50)===g.riverFrame('cocodrilo','water_death',100),'terminal aquatic death pose');
 g.player.fall();assert(!g.player.swimming&&g.player.swimExit===0,'respawn clears swimming mode');
 console.log('PASS: traversable river, bidirectional swim controls, solid bed and bank, aquatic patrol/attack and dry respawn');
 // A jump over the river exit must not trap Pipo at the far right.
 g.startLevel(3);
 g.player.x=g.level.info.width-55;g.player.y=417;
 g.player.vx=0;g.player.vy=0;
 for(let i=0;i<5;i++)g.tick(1/60);
 assert.equal(g.scene,'cleared','river exit activates after landing beyond its door');
 assert(g.save.completed.includes(3),'river progress is saved');
 // The boss door cannot be bypassed by jumping over it.
 g.startLevel(1);
 g.player.x=g.level.info.width-55;g.player.y=413;
 g.player.vx=0;g.player.vy=0;
 for(let i=0;i<5;i++)g.tick(1/60);
 assert.equal(g.scene,'play','boss gate remains closed until the hen is defeated');
 console.log('PASS: jumped-over exits work without bypassing live bosses');
 // Regression: mountain rocks must remain suspended until triggered.
 delete g.save.checkpoints[4];g.startLevel(4);const rock=g.level.enemies.find(e=>e.type==='roca');assert(rock,'mountain rock exists');
 const rockInitialY=rock.y;for(let i=0;i<45;i++)g.tick(1/60);
 assert.equal(rock.y,rockInitialY,'untriggered rock must not fall under gravity');
 // Warning duration must not start a fall; gravity is applied only once after it.
 g.player.x=rock.x;g.player.y=rock.y+145;g.player.invuln=5;
 g.tick(1/60);
 assert(rock.warn>0,'nearby Pipo should trigger rock warning');
 const rockWarningY=rock.y;
 for(let i=0;i<10;i++)g.tick(1/60);
 assert.equal(rock.y,rockWarningY,'rock remains suspended while warning is visible');
 for(let i=0;i<50;i++)g.tick(1/60);
 assert(rock.y>rockWarningY,'rock falls after warning completes');
 console.log('PASS: living rock warning precedes fall with one gravity step');

 // Mountain checkpoint migration preserves the authored saved key.
 g.save.checkpoints[4]=1500;g.startLevel(4);
 assert.equal(g.player.x,1350,'old mountain save migrates to wider safe landing');
 assert.equal(g.save.checkpoints[4],1500);
 const cpMountain=g.level.checkpoints[0];assert.equal(cpMountain.supportKind,'ground');
 g.setHitboxes(true);assert.equal(g.collisionGeometry.player.w,26);assert.equal(g.collisionGeometry.player.h,38);
 assert.equal(g.collisionGeometry.attack.w,59);
 const geom=g.collisionGeometry;assert.equal(geom.playerHurt.w,32,'standing combat width');
 for(const name of ['gallina','perro','cangrejo','motorista','mono','iguana','serpiente','abeja','planta','cocodrilo','caiman','roca','monogigante','abejagigante','lata','botella','gato','gallinagigante','radioloco']){
  const a=g.animationPreviewGeometry(name,'idle',0);assert(a.body.w>0&&a.body.h>0,name+' body');
  assert.equal(a.body.x+a.body.w/2,0,name+' centered combat profile');
 }
 const stand=g.animationPreviewGeometry('pipo','idle',0).body,low=g.animationPreviewGeometry('pipo','crouch',0).body,swim=g.animationPreviewGeometry('pipo','swim_forward',0).body;
 assert(low.h<stand.h&&swim.h<stand.h,'pose-specific hurtboxes');
 const ar=g.animationPreviewGeometry('pipo','attack_chancla',.23,false).attacks[0],al=g.animationPreviewGeometry('pipo','attack_chancla',.23,true).attacks[0];
 assert.equal(ar.x+al.x+ar.w,0,'mirrored chancla');assert(ar.active&&al.active);
 assert.equal(g.animationPreviewGeometry('pipo','throw_chancla',.23).attacks.length,0,'throw has no melee box');
 g.setHitboxes(false);
 // A missed jump must cancel the pending melee impact.
 g.player.attackFlash=.5;g.player.attackHitDone=false;g.player.y=g.level.info.height+85;
 g.tick(1/60);assert.equal(g.player.attackHitDone,true,'fall cancels old attack');assert.equal(g.player.attackFlash,0);
 console.log('PASS: mountain checkpoint migration, hitbox geometry and respawn input cleanup');

 // Direction and action must be latched for the entire attack clip.
 delete g.save.checkpoints[0];g.startLevel(0);
 const pipo=g.player;pipo.dir=1;pipo.attack();
 assert.equal(pipo.attackMode,'attack_chancla');
 pipo.dir=-1;
 assert.equal(g.collisionGeometry.attack.x,pipo.x+30,'turning cannot reverse a pending strike');
 pipo.hurt(1);
 assert.equal(pipo.attackHitDone,true,'hurt interrupts pending strike');
 assert.equal(pipo.attackFlash,0);
 pipo.attackCd=0;pipo.attack();
 assert.equal(pipo.attackFlash,0,'hurt state prevents a new strike');
 console.log('PASS: latched attack direction and damage interruption');
 // Motorbike warning must expire into an actual charge.
 delete g.save.checkpoints[0];g.startLevel(0);
 const motor=g.level.enemies.find(e=>e.type==='motorista');assert(motor);
 g.player.x=motor.x+130;g.player.y=motor.y;g.player.invuln=10;g.camera.x=motor.x-450;
 g.tick(1/60);assert(motor.warn>0&&motor.cooldown>0,'charge warning has cooldown');
 for(let i=0;i<33;i++)g.tick(1/60);
 assert(motor.attackTime>0&&motor.warn===0,'motorbike begins its charge after warning');
 // Giant monkey throws only after the warning, rather than immediately.
 delete g.save.checkpoints[4];g.startLevel(4);
 const giant=g.level.enemies.find(e=>e.type==='monogigante');assert(giant);
 g.player.x=giant.x+150;g.player.y=giant.y;g.player.invuln=10;g.camera.x=giant.x-450;
 g.tick(1/60);assert(giant.warn>0);assert(!g.projectiles.some(p=>p.type==='banana_projectile'),'no throw during warning');
 for(let i=0;i<45;i++)g.tick(1/60);
 assert(g.projectiles.some(p=>p.type==='banana_projectile'),'banana released after warning');
 console.log('PASS: enemy warning, actual charge and delayed projectile');
 // V8 individual species transitions, separate isolated diagnostic setups.
 const speciesWorld={gallina:0,perro:0,cangrejo:0,motorista:0,mono:2,iguana:2,serpiente:2,abeja:2,planta:2,lata:1,botella:1,monogigante:4,abejagigante:4};
 const oldCoins=g.save.coins;g.save.coins=Math.max(3,oldCoins);
 for(const [type,world] of Object.entries(speciesWorld)){
  delete g.save.checkpoints[world];g.startLevel(world);
  const e=g.level.enemies.find(v=>v.type===type);assert(e,'missing species '+type);
  g.level.enemies.splice(0,g.level.enemies.length,e);
  const p=g.player;p.x=e.x+e.w/2-24+20;p.y=e.y;p.vx=p.vy=0;p.invuln=0;g.camera.x=Math.max(0,e.x-450);
  const hp=p.hp;g.tick(1/60);
  assert(e.combatMode==='warn'&&e.warn>0,type+' begins warning');
  assert(!g.enemyStrikeActive(e)&&p.hp===hp,type+' warning has no damage');
  p.invuln=20;let active=false,recover=false;
  for(let i=0;i<180;i++){
   p.x=e.x+e.w/2-24+20;p.y=e.y;p.vx=p.vy=0;
   g.tick(1/60);
   if(e.combatMode==='attack'){const copy={...e,strikeDone:false};if(g.enemyStrikeActive(copy)||e.combatAttack==='throw')active=true;}
   if(e.combatMode==='recover'){recover=true;break;}
  }
  assert(active&&recover,type+' executes and recovers');
  p.invuln=0;p.x=e.x+4;p.y=e.y;p.vx=p.vy=0;const before=p.hp;g.tick(1/60);
  assert.equal(p.hp,before,type+' recovery has no passive contact damage');
  g.damageEnemy(e,99);assert(!e.alive&&!g.enemyStrikeActive(e),type+' death cancels attack');
  assert.equal(e.hp,0);assert.equal(e.combatMode,'death');assert.equal(e.warn,0);assert.equal(e.attackTime,0);assert.equal(g.enemyRenderState(e),'death');
  const remaining=e.deadClock;g.damageEnemy(e,99);assert.equal(e.deadClock,remaining,'no restart on repeated lethal hit');
 }
 g.save.coins=oldCoins;
 console.log('PASS: 13 species independently warn, attack, recover and cancel damage on death');
 // R4.3: actual simulation, center crossings and patrol boundaries.
 for(const [type,world] of [['gallina',0],['abejagigante',4],['abeja',2]]){
  delete g.save.checkpoints[world];g.startLevel(world);const e=g.level.enemies.find(v=>v.type===type);g.level.enemies.splice(0,g.level.enemies.length,e);
  e.cooldown=100;e.dir=1;g.player.invuln=100;let turns=0,last=g.enemyFacing(e);
  for(let i=0;i<120;i++){g.player.x=e.x+e.w/2-24+(i%2?3:-3);g.player.y=e.y;g.player.vx=g.player.vy=0;g.camera.x=Math.max(0,e.x-450);g.tick(1/60);const dir=g.enemyFacing(e);if(dir!==last)turns++;last=dir;}
  assert(turns<=1,type+' must not oscillate at center');
  e.x=e.startX+e.patrol;e.dir=1;e.turnDelay=0;turns=0;last=g.enemyFacing(e);
  for(let i=0;i<90;i++){g.player.x=e.x+e.w/2-24+90;g.player.y=e.y;g.player.vx=g.player.vy=0;g.tick(1/60);const dir=g.enemyFacing(e);if(dir!==last)turns++;last=dir;}
  assert(turns<=1,type+' must not bounce at chase territory edge');
 }
 for(const type of ['cafe','platano','chancla']){
  delete g.save.checkpoints[0];g.startLevel(0);g.level.enemies.length=0;const p=g.player;
  p.setPower(type);for(let i=0;i<60*25;i++)g.tick(1/60);assert.equal(p.powerType,type);
  p.invuln=2;const hp=p.hp;p.hurt(1);assert.equal(p.hp,hp);assert.equal(p.powerType,type);
  p.invuln=0;p.hurt(0);assert.equal(p.powerType,type);p.hurt(1);assert.equal(p.hp,hp-1);assert.equal(p.powerType,'');
 }
 g.startLevel(0);g.player.setPower('cafe');g.player.setPower('platano');assert.equal(g.player.powerType,'platano');g.player.fall();assert.equal(g.player.powerType,'');
 g.startLevel(1,'chancla');assert.equal(g.player.powerType,'chancla','successful world transition retains power');
 const seeded=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const types=['cafe','platano','chancla','key','cd','empanada','specialcoin'];
 const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 for(let world=0;world<5;world++){
  const layout=seed=>g.buildLevel(world,seeded(seed)),signature=l=>JSON.stringify(l.pickups.filter(c=>types.includes(c.type)).map(c=>[c.type,c.x,c.y]));
  assert.equal(signature(layout(1)),signature(layout(1)));const variants=new Set();
  for(let seed=1;seed<=12;seed++){const l=layout(seed),items=l.pickups.filter(c=>types.includes(c.type));variants.add(signature(l));
   assert.equal(items.length,world===0?7:8);for(const t of ['key','cd','empanada'])assert.equal(items.filter(c=>c.type===t).length,1);
   assert.equal(items.filter(c=>c.type==='specialcoin').length,3);
   for(const c of items){assert(c.randomized,world+' no safe slot '+c.type);assert(!l.platforms.some(p=>overlaps(c,p)),world+' special inside platform');assert(c.x>=200&&c.y>=25);}
   for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++)assert(!overlaps(items[i],items[j]),'specials overlap');
  }assert(variants.size>1,'world randomization '+world);
 }
 console.log('PASS: stable enemy facing, permanent powers, damage loss and seeded safe special placement in all five worlds');
 // R4.4: attack choice, direction lock and frame-synchronous hit regions.
 for(const kind of ['bite','tail_attack']){
  delete g.save.checkpoints[3];g.startLevel(3);const e=g.level.enemies.find(v=>v.terrestrial);g.level.enemies.splice(0,g.level.enemies.length,e);
  e.dir=1;e.turnDelay=0;e.cooldown=0;const p=g.player;p.x=e.x+e.w/2-24+(kind==='bite'?65:-43);p.y=e.groundY-48;p.invuln=20;g.camera.x=0;
  g.tick(1/60);assert.equal(e.landAttack,kind);assert.equal(e.landMode,'warn');assert(!g.caimanHitActive(e));let active=false,recovered=false;
  for(let i=0;i<150;i++){p.x=e.x+e.w/2-24+(i%2?65:-65);p.y=e.groundY-48;p.vx=p.vy=0;g.tick(1/60);
   if(e.landMode==='warn'||e.landMode==='attack')assert.equal(e.dir,1,'committed direction');
   if(e.landMode==='attack'){const f=g.caimanAttackFrame(e),copy={...e,biteDone:false};assert.equal(g.caimanHitActive(copy),f>=4&&f<=7);if(g.caimanHitActive(copy))active=true;}
   assert(e.x>=e.homeMin&&e.x<=e.homeMax);if(e.landMode==='recover'){recovered=true;break;}
  }assert(active&&recovered,kind+' completes');
  const a={...e,landAttack:kind,landAttackDir:1,landMode:'attack',landTimer:.35,biteDone:false},b={...a,landAttackDir:-1};const r=g.caimanHitBox(a),l=g.caimanHitBox(b);assert.equal(r.x+l.x+r.w,2*e.x+e.w);assert(kind==='bite'?r.x>e.x+e.w/2:r.x+r.w<e.x+e.w/2);
  g.damageEnemy(e,99);assert(!g.caimanHitActive(e));assert.equal(e.landMode,'death');
 }
 console.log('PASS: R4.4 caiman bite and tail, locked direction, active frames, mirrored boxes, dry territory');
 // R4.6 retains attack timing and prior-art mirrored collision geometry.
 for(const [type,kind] of Object.entries({gallina:'peck',perro:'bite',cangrejo:'claw',motorista:'charge',mono:'steal',iguana:'tail',serpiente:'bite',abeja:'dive',planta:'stretch',lata:'charge',botella:'charge',monogigante:'punch',abejagigante:'dive'})){
  const e={type,x:100,y:100,w:40,h:40,dir:1,attackDir:1,combatAttack:kind,combatMode:'attack',alive:true,strikeDone:false};
  for(let i=0;i<12;i++){e.combatElapsed=(i+.25)/12;e.combatTimer=1-e.combatElapsed;assert.equal(g.r45CombatFrame(g.enemyCombatProgress(e)),i);assert.equal(g.enemyStrikeActive(e),i>=4&&i<=8);const r=g.enemyStrikeBox(e),l=g.enemyStrikeBox({...e,attackDir:-1});assert(r.w>0&&r.h>0);assert.equal(r.x+l.x+r.w,240);assert(g.r46Visual(e,type,'attack').state);}
  assert(!g.enemyStrikeActive({...e,alive:false}));assert(!g.enemyStrikeActive({...e,combatMode:'warn'}));assert(!g.enemyStrikeActive({...e,strikeDone:true}));
 }
 console.log('PASS: R4.6 preserved attack windows, mirrored boxes and terminal damage windows');
 // Scale2x must keep every original alpha quadrant and never invent palette colors.
 const pixels=new Uint8ClampedArray([0,0,0,0,90,40,20,255,0,0,0,0,90,40,20,255,220,160,80,255,220,160,80,255,0,0,0,0,220,160,80,255,0,0,0,0]);
 const doubled=g.r46SmoothPixels(pixels,3,3);assert.equal(doubled.length,144);const palette=new Set(Array.from({length:9},(_,i)=>Array.from(pixels.subarray(i*4,i*4+4)).join(',')));let changed=0;
 for(let y=0;y<6;y++)for(let x=0;x<6;x++){const j=(y*6+x)*4,k=(Math.floor(y/2)*3+Math.floor(x/2))*4;assert.equal(doubled[j+3],pixels[k+3]);assert(palette.has(Array.from(doubled.subarray(j,j+4)).join(',')));if(doubled[j]!==pixels[k])changed++;}
 assert(changed>0,'filter rounds internal pixel corners');console.log('PASS: R4.6 pixel filter preserves palette and silhouette alpha');
 // R4.7: selective pixel polish does not extend silhouettes or erase opaque pixels.
 const polished=g.r47PolishPixels(pixels,3,3);assert.equal(polished.length,576);
 for(let y=0;y<12;y++)for(let x=0;x<12;x++){const j=(y*12+x)*4,k=(Math.floor(y/4)*3+Math.floor(x/4))*4;assert.equal(polished[j+3]===0,pixels[k+3]===0);if(pixels[k+3])assert(polished[j+3]>=190);}
 assert.equal(g.hitboxesVisible,false);g.setHitboxes(true);assert.equal(g.hitboxesVisible,true);g.setHitboxes(false);assert.equal(g.hitboxesVisible,false);
 console.log('PASS: R4.7 pixel polish and explicit debug opt-in');
 // Regression: expired death animations must never restart.
 g.startLevel(0);const defeated=g.level.enemies[0];defeated.combatMode='recover';g.damageEnemy(defeated,10);assert.equal(g.enemyRenderState(defeated),'death','recover cannot overwrite death');
 const beginning=g.deathPlayback(defeated,defeated.type,'death');g.tick(1/60);assert(g.deathPlayback(defeated,defeated.type,'death')>beginning,'death clock advances');
 for(let i=0;i<160;i++)g.tick(1/60);
 assert.equal(defeated.deadClock,0,'enemy death animation must expire once');
 // V7: real platform transport in both axes, plus departure on jumping.
 for(const [world,axis] of [[1,'x'],[4,'y']]){
  delete g.save.checkpoints[world];g.startLevel(world);
  const p=g.level.platforms.find(p=>p.kind==='moving'&&p.axis===axis);assert(p,'moving platform exists');
  const a=g.player;a.x=p.x+p.w/2-24;a.y=p.y-47;a.vx=0;a.vy=0;a.grounded=true;a.on=p;a.invuln=5;
  const offset=a.x-p.x,start=p[axis];
  for(let i=0;i<60;i++){g.tick(1/60);assert(a.on===p,'moving platform must retain rider '+axis);assert(Math.abs(a.y+47-p.y)<.1,'rider stays on platform');assert(Math.abs(a.x-p.x-offset)<.1,'rider horizontal anchor');}
  assert(Math.abs(p[axis]-start)>5,'platform actually moved '+axis);
  key('keydown','Space');g.tick(1/60);key('keyup','Space');assert(!a.grounded&&a.on===null&&a.vy<0,'jump detaches from moving platform');
 }
 console.log('PASS: horizontal and vertical moving-platform carry, stable feet and jump detachment');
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
 // Isolated simulation of attack scheduling and phase transitions, not a campaign victory.
 g.startLevel(4);const final=g.level.boss,a=g.level.arena;
 assert.equal(final.hp,12);assert.equal(final.mode,'inactive');
 g.damageBoss(final);assert.equal(final.hp,12,'inactive boss cannot be damaged');
 g.player.x=4100;g.player.y=a.floor-47;g.player.invuln=1000;
 const seen=new Set();
 for(let phase=1;phase<=3;phase++){
  assert.equal(final.phase,phase);
  const target=phase===1?4:5;final.history.length=0;
  for(let i=0;i<3000&&final.history.length<target;i++){g.tick(1/60);assert(final.x>=a.minX&&final.x<=a.maxX);assert(final.hazards.length<=1);}
  assert(final.history.length>=target,'phase '+phase+' executes all its scheduled attacks');
  for(const attack of final.history)seen.add(attack);
  assert(g.level.enemies.filter(e=>e.radioSummon&&e.alive).length<=2);
  for(let i=0;i<4;i++){
   for(let j=0;j<600&&(!final.vulnerable||final.invuln>0);j++)g.tick(1/60);
   assert(final.vulnerable,'recovery is reachable');g.damageBoss(final);
  }
 }
 assert.equal(seen.size,10,'all ten attacks exercised');
 assert(!final.alive&&final.hp===0);
 assert.equal(final.hazards.length,0);assert(!g.projectiles.some(p=>p.radioTag));assert.equal(final.gravityTimer,0);
 assert(!g.level.enemies.some(e=>e.radioSummon&&e.alive));
 assert.equal(g.radioArt.frames,35);assert.equal(g.radioArt.states.length,21);
 console.log('PASS: final boss attack cycles, three phases, vulnerability, death cleanup and atlas metadata');
 g.completeLevel();assert.equal(g.save.unlocked,5);console.log('PASS: progress saved');
 }catch(e){console.error('FAIL',e);process.exitCode=1}
},50);


