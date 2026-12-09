/*
 * LA VUELTA DE PIPO — edición autónoma 2026.
 * Motor Canvas2D sin dependencias, timestep fijo, sprites PNG transparentes.
 * Código fuente abierto para edición. No es una distribución Phaser 3.
 */
'use strict';
(() => {
const W=960,H=540,FIX=1/60,GRAVITY=1350,PLAYER_SPEED=180,JUMP_SPEED=480;
const $=s=>document.querySelector(s);
const canvas=$('#game'),ctx=canvas.getContext('2d',{alpha:false});ctx.imageSmoothingEnabled=false;
// R4.1 is the default Pipo art. Explicit V8/R1.2 comparison modes still work.
const r4Query=typeof location!=='undefined'?new URLSearchParams(location.search):null;
const r4PreviewEnabled=!!r4Query&&(!r4Query.get('art')||r4Query.get('art')==='r4')&&r4Query.get('complete')!=='r12';
const R4_PAGES=[{"file":"assets/r4/pipo-locomotion.png","width":160,"height":120,"cell":40,"columns":4,"anchorX":20,"anchorY":39,"count":12},{"file":"assets/r4/pipo-extra.png","width":256,"height":160,"cell":32,"columns":8,"anchorX":16,"anchorY":31,"count":34}];
const R4_PIPO={"idle":{"page":0,"frames":[0,1,3,1],"fps":5,"loop":true,"water":false,"duration":0.8},"breathe":{"page":0,"frames":[0,1,3,1],"fps":5,"loop":true,"water":false,"duration":0.8},"blink":{"page":0,"frames":[0,2,3],"fps":9,"loop":false,"water":false,"duration":0.3333333333333333},"walk":{"page":0,"frames":[4,5,6,7],"fps":8,"loop":true,"water":false,"duration":0.5},"run":{"page":0,"frames":[8,9,10,11],"fps":12,"loop":true,"water":false,"duration":0.3333333333333333},"run_rice":{"page":0,"frames":[8,9,10,11],"fps":12,"loop":true,"water":false,"duration":0.3333333333333333},"accelerate":{"page":0,"frames":[4,5,8,9],"fps":10,"loop":false,"water":false,"duration":0.4},"brake":{"page":0,"frames":[11,8,4,0],"fps":10,"loop":false,"water":false,"duration":0.4},"turn":{"page":0,"frames":[0,1,3],"fps":8,"loop":false,"water":false,"duration":0.375},"jump_start":{"page":1,"frames":[0,1],"fps":10,"loop":false,"water":false,"duration":0.2},"jump_loop":{"page":1,"frames":[2],"fps":8,"loop":false,"water":false,"duration":0.125},"jump_apex":{"page":1,"frames":[2],"fps":8,"loop":false,"water":false,"duration":0.125},"double_jump":{"page":1,"frames":[1,2,3],"fps":10,"loop":false,"water":false,"duration":0.3},"fall":{"page":1,"frames":[3,4],"fps":9,"loop":false,"water":false,"duration":0.2222222222222222},"land":{"page":1,"frames":[4,6,8],"fps":12,"loop":false,"water":false,"duration":0.25},"crouch":{"page":1,"frames":[6,7],"fps":8,"loop":false,"water":false,"duration":0.25},"crouch_idle":{"page":1,"frames":[7],"fps":8,"loop":false,"water":false,"duration":0.125},"stand_up":{"page":1,"frames":[7,6,8],"fps":12,"loop":false,"water":false,"duration":0.25},"slide":{"page":1,"frames":[6,7,6],"fps":10,"loop":true,"water":false,"duration":0.3},"climb":{"page":1,"frames":[1,2,3,2],"fps":8,"loop":true,"water":false,"duration":0.5},"attack_chancla":{"page":1,"frames":[9,10,11,12,13],"fps":8,"loop":false,"water":false,"duration":0.64},"attack_air":{"page":1,"frames":[9,10,11,12,13],"fps":8,"loop":false,"water":false,"duration":0.64},"throw_chancla":{"page":1,"frames":[14,15,16,17],"fps":8,"loop":false,"water":false,"duration":0.64},"hurt":{"page":1,"frames":[18,19,20],"fps":10,"loop":false,"water":false,"duration":0.3},"knockback":{"page":1,"frames":[18,19,20],"fps":10,"loop":false,"water":false,"duration":0.3},"death":{"page":1,"frames":[21,22,23,24],"fps":5,"loop":false,"water":false,"duration":0.8},"interact":{"page":1,"frames":[9,10,9],"fps":8,"loop":false,"water":false,"duration":0.375},"point":{"page":1,"frames":[9,10,9],"fps":8,"loop":false,"water":false,"duration":0.375},"talk":{"page":0,"frames":[1,3,1,0],"fps":7,"loop":true,"water":false,"duration":0.5714285714285714},"celebrate":{"page":1,"frames":[0,1,2,4],"fps":8,"loop":true,"water":false,"duration":0.5},"scared":{"page":1,"frames":[18,19,20],"fps":9,"loop":true,"water":false,"duration":0.3333333333333333},"frozen":{"page":0,"frames":[0],"fps":5,"loop":false,"water":false,"duration":0.2},"recover":{"page":1,"frames":[12,13],"fps":9,"loop":false,"water":false,"duration":0.2222222222222222},"stomp":{"page":1,"frames":[3,4],"fps":10,"loop":false,"water":false,"duration":0.2},"powerup":{"page":1,"frames":[21,0,1,4],"fps":8,"loop":false,"water":false,"duration":0.5},"swim_enter":{"page":1,"frames":[25,26],"fps":9,"loop":false,"water":true,"duration":0.2222222222222222},"swim_idle":{"page":1,"frames":[25,28],"fps":5,"loop":true,"water":true,"duration":0.4},"swim_forward":{"page":1,"frames":[25,26,27,28],"fps":8,"loop":true,"water":true,"duration":0.5},"swim_move":{"page":1,"frames":[25,26,27,28],"fps":8,"loop":true,"water":true,"duration":0.5},"swim_surface":{"page":1,"frames":[25,26,27,28],"fps":8,"loop":true,"water":true,"duration":0.5},"swim_fast":{"page":1,"frames":[29,30,31,32,33],"fps":12,"loop":true,"water":true,"duration":0.4166666666666667},"swim_up":{"page":1,"frames":[25,26,27],"fps":8,"loop":true,"water":true,"duration":0.375},"swim_down":{"page":1,"frames":[28,27,26],"fps":8,"loop":true,"water":true,"duration":0.375},"swim_turn":{"page":1,"frames":[28,25],"fps":10,"loop":false,"water":true,"duration":0.2},"swim_exit":{"page":1,"frames":[1,2],"fps":9,"loop":false,"water":false,"duration":0.2222222222222222},"swim_jump":{"page":1,"frames":[2,3],"fps":10,"loop":false,"water":false,"duration":0.2},"swim_attack":{"page":1,"frames":[9,10,11,12,13],"fps":8,"loop":false,"water":false,"duration":0.64},"swim_hurt":{"page":1,"frames":[18,19,20],"fps":10,"loop":false,"water":false,"duration":0.3},"swim_death":{"page":1,"frames":[21,22,23,24],"fps":5,"loop":false,"water":false,"duration":0.8}};
let r4Images=null,r4PreviewHits=0,r4PreviewState='not-rendered',r4MissingStates=new Set(),r4LoadError=null;
const r4Load=r4PreviewEnabled?Promise.all(R4_PAGES.map(p=>new Promise((resolve,reject)=>{
 const im=new Image();im.onload=()=>im.naturalWidth===p.width&&im.naturalHeight===p.height?resolve(im):reject(Error('R4 dimensiones: '+p.file));im.onerror=()=>reject(Error('R4 recurso: '+p.file));im.src=p.file;
}))).then(images=>{r4Images=images;return true}).catch(e=>{r4LoadError=String(e.message||e);return false}):Promise.resolve(false);
function r4Frame(state,clock){
 const clip=R4_PIPO[state];if(!clip)return null;
 const t=Math.max(0,clock),n=clip.frames.length;
 let step;
 // The third pose begins at the actual melee/throw release threshold (.22s).
 if(state==='attack_chancla'||state==='throw_chancla'||state==='attack_air'||state==='swim_attack'){
  const edges=n===4?[0,.11,.22,.40]:[0,.11,.22,.36,.50];step=edges.reduce((v,x,i)=>t>=x?i:v,0);
 }else{const raw=Math.floor(t*clip.fps);step=clip.loop?raw%n:Math.min(raw,n-1);}
 return {clip,index:clip.frames[step]};
}
function paintR4Pipo(context,state,center,bottom,flip,alpha,clock,size=54){
 if(!r4PreviewEnabled||!r4Images)return false;
 const sample=r4Frame(state,clock);if(!sample){r4MissingStates.add(state);return false;}
 const {clip,index}=sample,p=R4_PAGES[clip.page],k=size/p.cell;
 context.save();context.imageSmoothingEnabled=false;context.globalAlpha=alpha;
 context.translate(Math.round(center),Math.round(clip.water?bottom-24:bottom));if(flip)context.scale(-1,1);
 context.drawImage(r4Images[clip.page],index%p.columns*p.cell,Math.floor(index/p.columns)*p.cell,p.cell,p.cell,-p.anchorX*k,-(clip.water?p.cell/2:p.anchorY)*k,size,size);
 context.restore();return true;
}
function drawR4Pipo(entity,state,center,bottom,flip,alpha){
 let elapsed=animationTime(entity,'pipo',state);
 if(['attack_chancla','throw_chancla','swim_attack'].includes(state)&&entity.attackFlash>0)elapsed=Math.max(0,.64-entity.attackFlash);
 if(!paintR4Pipo(ctx,state,center,bottom,flip,alpha,elapsed))return false;
 r4PreviewHits++;r4PreviewState=state;return true;
}
// R4.2 roster: candidate PNGs from the same artwork as Pipo. No physics mutation.
let r4Roster=null,r4RosterImages=null,r4RosterError=null;
const r4ActorHits=Object.create(null),r4ActorFallbacks=new Set();
const r4RosterLoad=r4PreviewEnabled?fetch('assets/r4/roster.json').then(r=>{if(!r.ok)throw Error('R4 roster');return r.json()}).then(async m=>{
 const images=await Promise.all(m.pages.map(p=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>im.naturalWidth===p.width&&im.naturalHeight===p.height?resolve(im):reject(Error('R4 dimensiones '+p.file));im.onerror=()=>reject(Error('R4 recurso '+p.file));im.src=p.file})));
 if(Object.keys(m.actors).length!==24)throw Error('R4 roster incomplete');
 r4Roster=m;r4RosterImages=images;return true;
}).catch(e=>{r4RosterError=String(e.message||e);return false}):Promise.resolve(false);
function r4ActorFrame(name,state,clock,phase=1,progress=null){
 const actor=r4Roster?.actors[name];if(!actor)return null;
 const isRadio=name==='radioloco';
 const radioAlias={phase_transition:'idle',laugh:'idle',talk:'idle',move:'walk',vulnerable:'recover',recovery:'recover',shutdown:'death',teleport_out:'warn_teleport_in',turn:'walk',phase:'idle',warn:'warn_charge',attack:'charge',sound:'sound_wave',bananas:'projectile_attack',gravity:'gravity_attack',vanish:'teleport_in',autorun:'charge'};
 const key=isRadio&&actor.phasePages?.length&&!/^p[123]_/.test(state)&&!/^phase_[123]$/.test(state)?'p'+Math.max(1,Math.min(3,Math.floor(phase)||1))+'_'+(radioAlias[state]||state):state;
 const clip=actor.animations[key]||actor.animations.idle;
 if(!actor.animations[key])r4ActorFallbacks.add(name+'/'+state);
 const n=clip.frames.length,t=Math.max(0,Number.isFinite(clock)?clock:0),f=progress!==null?Math.min(n-1,Math.max(0,Math.floor(progress*n+1e-8))):clip.loop?Math.floor(t*clip.fps)%n:Math.min(n-1,Math.floor(t*clip.fps));
 return {actor,index:clip.frames[f],clip};
}
function paintR4Actor(context,name,state,center,bottom,flip,alpha,clock,phase=1,progress=null,size=null){
 if(!r4PreviewEnabled||!r4RosterImages)return false;
 const sample=r4ActorFrame(name,state,clock,phase,progress);if(!sample)return false;
 const {actor,index,clip}=sample,page=clip.page??actor.page,p=r4Roster.pages[page],s=size==null?actor.size:(actor.displaySpan?actor.size*size/actor.displaySpan:size),k=s/p.cell,h=p.cellHeight??p.cell;
 context.save();context.imageSmoothingEnabled=false;context.globalAlpha=alpha;context.translate(Math.round(center),Math.round(bottom));if(flip)context.scale(-1,1);
 context.drawImage(r4RosterImages[page],index%p.columns*p.cell,Math.floor(index/p.columns)*h,p.cell,h,-s/2,-(p.anchorY??(p.cell-2))*k,s,h*k);
 context.restore();return true;
}
// All attack selection and damage windows share normalized simulation progress.
function enemyCombatProgress(e){return clamp((e.combatElapsed||0)/Math.max(.001,(e.combatElapsed||0)+(e.combatTimer||0)),0,1);}
function r45CombatFrame(progress){return Math.min(11,Math.max(0,Math.floor(progress*12+1e-8)));}
function r45Visual(e,name,state){
 if(e.alive===false)return {state:'death',progress:clamp(1-(e.deadClock||0)/(e.deathDuration||defeatDuration(e)),0,1)};
 if(e.invuln>0&&name!=='gallinagigante')return {state:'hurt',progress:null};
 if(name==='cocodrilo'){
  if(e.warn>0)return {state:'warn_water_bite',progress:1-e.warn/.42};
  if(e.attackTime>0)return {state:'water_bite',progress:1-e.attackTime/.64};
  if(e.recoverTime>0)return {state:'recover',progress:clamp(1-e.recoverTime/.32,0,1)};
  return {state:state==='water_idle'?'idle':'walk',progress:null};
 }
 if(name==='gallinagigante'){
  const kind=e.attack===1?'eggs':e.attack===2?'jump':'flap';
  if(e.warning>0)return {state:'warn_'+kind,progress:1-e.warning/.7};
  if(e.leap>0)return {state:kind,progress:1-e.leap/.6};
  if(e.actionFx>0&&kind==='eggs')return {state:kind,progress:1-e.actionFx/.9};
  if(e.actionFx>0)return {state:'recover',progress:clamp(1-e.actionFx/.3,0,1)};
  return {state:state==='hurt'?'hurt':state==='phase'?'warn_flap':'idle',progress:null};
 }
 if(e.combatMode==='warn'||e.combatMode==='rollwarn')return {state:'warn_'+e.combatAttack,progress:enemyCombatProgress(e)};
 if(e.combatMode==='attack'||e.combatMode==='roll')return {state:e.combatAttack,progress:enemyCombatProgress(e)};
 if(e.combatMode==='recover')return {state:'recover',progress:enemyCombatProgress(e)};
 return {state:Math.abs(e.vx||0)>1?'walk':'idle',progress:null};
}
function drawR4Actor(entity,name,state,center,bottom,flip,alpha){
 if(!r4Roster?.actors[name])return false;
 let elapsed=entity.alive===false?deathPlayback(entity,name,state):animationTime(entity,name,state);
 if(name==='caiman'&&entity.alive){if(entity.landMode==='warn')elapsed=Math.max(0,.5-entity.landTimer);else if(entity.landMode==='attack')elapsed=Math.max(0,.6-entity.landTimer+1e-8);else if(entity.landMode==='recover'&&state!=='hurt')elapsed=Math.max(0,.67-entity.landTimer);}
 let progress=entity.alive!==false&&['attack','roll'].includes(entity.combatMode)?enemyCombatProgress(entity):null;
 const modern=r4Roster.actors[name].combatKinds;
 if(modern){const pose=r45Visual(entity,name,state);state=pose.state;progress=pose.progress;}
 if(!paintR4Actor(ctx,name,state,center,bottom,flip,alpha,elapsed,entity.phase||1,progress))return false;
 r4ActorHits[name]=(r4ActorHits[name]||0)+1;return true;
}
const ui={overlay:$('#overlay'),panel:$('#panel-content'),hud:$('#hud'),hearts:$('#hearts'),coins:$('#coins'),name:$('#world-name'),power:$('#power'),boss:$('#boss-bar'),bossFill:$('#boss-fill'),bossLabel:$('#boss-label'),dialogue:$('#dialogue'),speaker:$('#speaker'),text:$('#dialogue-text'),portrait:$('#portrait'),tip:$('#tip'),touch:$('#touch')};
const WORLD_INFO=[
 {name:'EL PUEBLO ALBOROTADO',short:'EL PUEBLO',tag:'El barrio se volvió loco',width:4350,height:540,bg:'#8bd6de',floor:460,music:0},
 {name:'EL COLMADO IMPOSIBLE',short:'EL COLMADO',tag:'Las latas están volando',width:4140,height:540,bg:'#91bec5',floor:460,music:1},
 {name:'EL MONTE',short:'EL MONTE',tag:'Los monos andan sueltos',width:4510,height:540,bg:'#a9d9b0',floor:462,music:2},
 {name:'EL RÍO',short:'EL RÍO',tag:'El pescador sabe demasiado',width:4550,height:690,bg:'#93dae2',floor:464,music:3},
 {name:'LA MONTAÑA',short:'LA MONTAÑA',tag:'El secreto de la radio',width:5100,height:1630,bg:'#9bc5df',floor:1500,music:4}
];
const VISUAL_METRICS=window.PIPO_VISUAL_METRICS||{};
const SIZES={pipo:[48,48],gallina:[32,32],perro:[40,40],cangrejo:[24,24],motorista:[64,40],mono:[32,32],iguana:[32,24],serpiente:[32,24],abeja:[24,24],planta:[24,24],cocodrilo:[48,32],caiman:[62,32],roca:[32,32],monogigante:[64,64],abejagigante:[48,48],lata:[24,24],botella:[24,32],gato:[32,32],gallinagigante:[96,96],radioloco:[100,96],mama:[40,48],dueno:[40,48],pescador:[40,48],vendedor:[32,40],vecino:[32,40],coin:[16,16],specialcoin:[20,20],cafe:[24,24],platano:[24,24],chancla:[24,24],key:[24,24],cd:[24,24],empanada:[24,24],checkpoint:[32,48],egg:[22,26],banana_projectile:[24,24],soundwave:[24,24]};
const SCENE={LOADING:'loading',MENU:'menu',PLAY:'play',DIALOG:'dialogue',PAUSE:'pause',GAMEOVER:'gameover',CLEARED:'cleared',ENDING:'ending',SELECT:'select'};
let endingStarted=0;let scene=SCENE.LOADING,worldIndex=0,level=null,player=null,cam={x:0,y:0},screenShake=0,frameClock=0,particles=[],projectiles=[],sprites={},hdSprites={},hdSource=null,tileSprites={},sceneBackgrounds={},manifest={},save=null,dialog=null,dialogueNPC=null,tipTimer=0,touchMode=matchMedia('(pointer:coarse)').matches;
const SAVE_KEY='la-vuelta-de-pipo-v1';
const terrainV7={},terrainCache=new WeakMap();let terrainTiles=0,terrainDraws=0,terrainCacheBytes=0;
const PROFILES=['auto','performance','balanced','high'],PROFILE_NAMES={auto:'AUTOMÁTICO',performance:'RENDIMIENTO',balanced:'EQUILIBRADO',high:'ALTA CALIDAD'};
let adaptiveProfile='balanced',fpsLabel=null,renderAlpha=1,previousPositions=new WeakMap(),previousCamera=null,previousLevel=null,rendering=false;
const perfStats={samples:[],renderMs:[],updates:0,dropped:0,fps:0,p95:0,renderP95:0,quality:'balanced',lastReview:0,stable:0,slow:0};
function quality(){return save?.renderProfile==='auto'?adaptiveProfile:save?.renderProfile||'balanced'}
function changedText(el,value){if(el&&el.textContent!==value)el.textContent=value}
function setRenderProfile(profile){if(!PROFILES.includes(profile))return;save.renderProfile=profile;adaptiveProfile='balanced';perfStats.stable=perfStats.slow=0;writeSave();}
function updateFpsOverlay(){if(!save?.showFps){if(fpsLabel)fpsLabel.style.display='none';return;}
 if(!fpsLabel){fpsLabel=document.createElement('output');fpsLabel.setAttribute?.('aria-hidden','true');fpsLabel.style.cssText='position:fixed;top:4px;right:4px;background:#102532dd;color:#eaffdf;padding:4px 7px;font:11px monospace;z-index:30;pointer-events:none';document.body.append(fpsLabel);}
 fpsLabel.style.display='block';changedText(fpsLabel,perfStats.fps.toFixed(0)+' FPS · '+perfStats.p95.toFixed(1)+' ms · '+PROFILE_NAMES[quality()]);
}
function recordPerf(now,interval,cost,steps){
 perfStats.updates+=steps;if(interval>0&&interval<250){perfStats.samples.push(interval);perfStats.renderMs.push(cost);}
 if(perfStats.samples.length>180){perfStats.samples.shift();perfStats.renderMs.shift();}
 if(now-perfStats.lastReview<2000||perfStats.samples.length<20)return;
 const sorted=[...perfStats.samples].sort((a,b)=>a-b),rs=[...perfStats.renderMs].sort((a,b)=>a-b);
 perfStats.fps=1000/(perfStats.samples.reduce((a,b)=>a+b,0)/perfStats.samples.length);
 perfStats.p95=sorted[Math.floor((sorted.length-1)*.95)];perfStats.renderP95=rs[Math.floor((rs.length-1)*.95)];
 if(save?.renderProfile==='auto'&&scene===SCENE.PLAY){
  const slow=perfStats.renderP95>12||perfStats.p95>24;
  perfStats.slow=slow?perfStats.slow+1:0;perfStats.stable=!slow&&perfStats.renderP95<5?perfStats.stable+1:0;
  if(perfStats.slow>=3){adaptiveProfile='performance';perfStats.slow=0;perfStats.stable=0;}
  else if(perfStats.stable>=6){adaptiveProfile=adaptiveProfile==='performance'?'balanced':'high';perfStats.stable=0;}
 }
 perfStats.quality=quality();perfStats.lastReview=now;updateFpsOverlay();
}
// Pure scheduler: no simulation speed change with monitor refresh. Retain
// fractional time when the catch-up budget is exhausted, discard only full excess steps.
function advanceFixed(remainder,elapsed,step,maxSteps=8){
 let total=Math.max(0,remainder)+Math.max(0,Math.min(elapsed,.25)),available=Math.floor((total+1e-9)/step);
 const count=Math.min(maxSteps,available),dropped=available-count;
 return {count,dropped,remainder:Math.max(0,total-available*step)};
}
function captureRenderPositions(){
 previousLevel=level;previousCamera={x:cam.x,y:cam.y};
 if(!level)return;
 for(const e of [player,...level.enemies,...level.npcs,...level.platforms,...projectiles,level.boss]){
  if(e)previousPositions.set(e,{x:e.x,y:e.y});
 }
}
function visualPosition(e){
 const p=rendering&&previousLevel===level?previousPositions.get(e):null;
 if(!p||Math.abs(e.x-p.x)>85||Math.abs(e.y-p.y)>85)return e;
 return {x:lerp(p.x,e.x,renderAlpha),y:lerp(p.y,e.y,renderAlpha)};
}
function visibleRect(x,y,w,h,pad=64){return x+w>=cam.x-pad&&x<=cam.x+W+pad&&y+h>=cam.y-pad&&y<=cam.y+H+pad;}

const BIOMES=['pueblo','colmado','monte','rio','montana'];
const COMMON_SPRITES=['coin','specialcoin','cafe','platano','chancla','key','cd','empanada','checkpoint','heart','dust','spark','feather','splash','leaf_fx','confetti','explosion','water_animation'];
const WORLD_SPRITES=[
 ['pipo','gallina','perro','cangrejo','motorista','mama','vendedor','vecino'],
 ['pipo','lata','botella','gallina','dueno','gato','gallinagigante','egg'],
 ['pipo','mono','iguana','serpiente','abeja','planta','vecino'],
 ['pipo','cocodrilo','caiman','abeja','pescador'],
 ['pipo','roca','monogigante','abejagigante','radioloco','gallina','mama','banana_projectile','soundwave']
];
const PIPO_MOVE_V6={"file":"assets/hd/v6/pipo-locomotion.webp","frameWidth":176,"frameHeight":144,"columns":8,"rows":3,"anchorX":80,"anchorY":132,"frameCount":24,"animations":{"walk":{"row":0,"frames":8,"fps":12,"loop":true},"run":{"row":1,"frames":8,"fps":16,"loop":true},"brake":{"row":2,"frames":8,"fps":16,"loop":false}},"source":"Generated V6 movement bodies composited with original V3 head and cap; nearest-neighbor normalization"};
let pipoMoveImage=null,pipoMoveLoad=null;
function loadPipoMoveV6(){if(pipoMoveImage)return Promise.resolve(pipoMoveImage);if(!pipoMoveLoad)pipoMoveLoad=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{if(im.naturalWidth!==1408||im.naturalHeight!==432){reject(Error('Pipo V6 atlas dimensions'));return;}pipoMoveImage=im;resolve(im)};im.onerror=()=>reject(Error('Pipo V6 atlas missing'));im.src=PIPO_MOVE_V6.file;}).catch(e=>{pipoMoveLoad=null;throw e});return pipoMoveLoad;}
const CAIMAN_ART={"file":"assets/hd/v6/caiman.svg","frameWidth":96,"frameHeight":56,"columns":12,"rows":12,"frameCount":142,"anchorX":48,"anchorY":50,"scale":0.8,"animations":{"idle":{"frames":8,"fps":8,"loop":true,"start":0},"breathe":{"frames":8,"fps":8,"loop":true,"start":8},"walk":{"frames":12,"fps":12,"loop":true,"start":16},"run":{"frames":12,"fps":16,"loop":true,"start":28},"turn":{"frames":8,"fps":12,"loop":false,"start":40},"detect":{"frames":6,"fps":12,"loop":false,"start":48},"crouch":{"frames":8,"fps":12,"loop":false,"start":54},"warn":{"frames":8,"fps":16,"loop":false,"start":62},"charge":{"frames":12,"fps":20,"loop":false,"start":70},"bite":{"frames":12,"fps":20,"loop":false,"start":82},"tail_attack":{"frames":12,"fps":20,"loop":false,"start":94},"recover":{"frames":8,"fps":12,"loop":false,"start":106},"hurt":{"frames":8,"fps":16,"loop":false,"start":114},"knockback":{"frames":8,"fps":16,"loop":false,"start":122},"death":{"frames":12,"fps":12,"loop":false,"start":130}},"habitat":"land","source":"original procedural pixel geometry; animated limbs, tail and jaw"};
VISUAL_METRICS.caiman={scale:1,targetVisibleHeight:36};
// Generated at build time; direct source-file play retains the original sheets.
const MOTION_V6=window.PIPO_MOTION_V6||{},motionImages=new Map(),motionLoads=new Map();
const MOUNTAIN_V8=window.PIPO_MOUNTAIN_V8||{},mountainImages=new Map(),mountainLoads=new Map(),mountainRenderHits={};
function loadMountainV8(name){
 const m=MOUNTAIN_V8[name];if(!m)return Promise.resolve(null);
 if(!mountainLoads.has(name))mountainLoads.set(name,Promise.all(m.pages.map(p=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>im.naturalWidth===p.width&&im.naturalHeight===p.height?resolve(im):reject(Error('V8 dimensiones '+name));im.onerror=()=>reject(Error('V8 recurso '+name));im.src=p.file;}))).then(images=>{mountainImages.set(name,images);return images;}).catch(err=>{mountainLoads.delete(name);throw err;}));
 return mountainLoads.get(name);
}
function drawMountainV8(context,name,state,cx,cy,flip,alpha,clock,phase=1){
 if(previewOriginalMotion||previewV7Motion)return false;
 const m=MOUNTAIN_V8[name],imgs=mountainImages.get(name);if(!m||!imgs)return false;
 const clip=m.animations[state]||m.animations[resolveAnimation(name,state)];if(!clip)return false;
 const step=Math.floor(Math.max(0,clock)*clip.fps),i=clip.loop?step%clip.count:Math.min(clip.count-1,step),f=clip.indices?.[i]??clip.start+i,k=m.scale;
 mountainRenderHits[name]=(mountainRenderHits[name]||0)+1;
 context.save();context.globalAlpha=alpha;context.translate(Math.round(cx),Math.round(cy));if(flip)context.scale(-1,1);
 context.drawImage(imgs[Math.min(imgs.length-1,Math.max(0,phase-1))],f%m.columns*m.width,Math.floor(f/m.columns)*m.height,m.width,m.height,-m.anchorX*k,-(clip.water?(m.waterAnchorY||m.anchorY):m.anchorY)*k,m.width*k,m.height*k);context.restore();return true;
}
let previewOriginalMotion=false,previewV7Motion=false,previewMountainPhase=1;
function loadMotionV6(name){
 const m=MOTION_V6[name];if(!m)return Promise.resolve(null);
 if(motionLoads.has(name))return motionLoads.get(name);
 const task=Promise.all(m.pages.map(p=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{if(im.naturalWidth!==p.width||im.naturalHeight!==p.height){reject(Error('Atlas V6 inválido: '+name));return;}resolve(im)};im.onerror=()=>reject(Error('Atlas V6 no disponible: '+name));im.src=p.file;}))).then(imgs=>{motionImages.set(name,imgs);return imgs}).catch(e=>{motionLoads.delete(name);throw e;});
 motionLoads.set(name,task);return task;
}
function drawMotionV6(context,name,state,cx,cy,flip,alpha,clock,ratio=1){
 const m=MOTION_V6[name],imgs=motionImages.get(name),a=m?.animations[state];if(previewOriginalMotion||!a||!imgs)return false;
 let t=Math.max(0,Number.isFinite(clock)?clock:0);
 t=a.loop?t%a.duration:Math.min(t,a.duration);
 let l=0,r=a.times.length-1;
 while(l<r){const mid=Math.ceil((l+r)/2);if(a.times[mid]<=t+1e-6)l=mid;else r=mid-1;}
 const id=a.frames[l],p=Math.floor(id/m.perPage),f=id-m.pages[p].start,k=.5*ratio;
 context.save();context.globalAlpha=alpha;context.translate(Math.round(cx),Math.round(cy));if(flip)context.scale(-1,1);
 context.drawImage(imgs[p],f%m.columns*m.width,Math.floor(f/m.columns)*m.height,m.width,m.height,-m.anchorX*k,-m.anchorY*k,m.width*k,m.height*k);context.restore();return true;
}
const spriteLoads=new Map(),tileLoads=new Map(),backgroundLoads=new Map();
let hdFullLoad=null;
function initialSave(){return {unlocked:1,lastWorld:0,coins:0,completed:[],secrets:{},checkpoints:{},volume:true,reduceShake:false,tutorial:true,graphicsMode:'hd',renderProfile:'auto',showFps:false,accessibility:{highContrast:false,largeText:false,reducedMotion:false,assistJump:false,leftHanded:false,subtitles:true}};}
function loadSave(){
 try{
  const data=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');
  const old=data&&typeof data==='object'&&!Array.isArray(data)?data:{};
  const defaults=initialSave();
  const finite=v=>Number.isFinite(v)?v:0;
  save={...defaults,
   coins:clamp(Math.floor(finite(old.coins)),0,9999999),
   unlocked:clamp(Math.floor(finite(old.unlocked)||1),1,5),
   lastWorld:clamp(Math.floor(Number.isFinite(old.lastWorld)?old.lastWorld:(Number.isFinite(old.unlocked)?old.unlocked-1:0)),0,4),
   completed:Array.isArray(old.completed)?[...new Set(old.completed.filter(i=>Number.isInteger(i)&&i>=0&&i<5))]:[],
   secrets:old.secrets&&typeof old.secrets==='object'&&!Array.isArray(old.secrets)?old.secrets:{},
   checkpoints:old.checkpoints&&typeof old.checkpoints==='object'&&!Array.isArray(old.checkpoints)?old.checkpoints:{},
   volume:typeof old.volume==='boolean'?old.volume:true,
   graphicsMode:old.graphicsMode==='classic'?'classic':'hd',
   renderProfile:PROFILES.includes(old.renderProfile)?old.renderProfile:'auto',showFps:old.showFps===true,
   reduceShake:typeof old.reduceShake==='boolean'?old.reduceShake:false,
   tutorial:typeof old.tutorial==='boolean'?old.tutorial:true,
   introDone:old.introDone===true,
   accessibility:Object.fromEntries(Object.entries(defaults.accessibility).map(([k,v])=>[k,typeof old.accessibility?.[k]==='boolean'?old.accessibility[k]:v])),
  };
  for(const key of Object.keys(save.checkpoints))if(!Number.isFinite(save.checkpoints[key])||save.checkpoints[key]<0)delete save.checkpoints[key];
  for(const key of Object.keys(save.secrets))if(!Array.isArray(save.secrets[key]))delete save.secrets[key];
 }catch{save=initialSave()}
}
function writeSave(){
  let ok=true;try{localStorage.setItem(SAVE_KEY,JSON.stringify(save))}catch{ok=false}
  const warning=$('#save-warning');if(warning)warning.hidden=ok;
  return ok;
 }
const ACCESS_LABELS={highContrast:'ALTO CONTRASTE',largeText:'TEXTOS GRANDES',reducedMotion:'REDUCIR MOVIMIENTO',assistJump:'SALTO ASISTIDO',leftHanded:'CONTROLES ZURDOS',subtitles:'SUBTÍTULOS'};
let previousAnnouncement='';
function announce(message){const target=$('#game-announcement');if(target&&previousAnnouncement!==message){target.textContent=message;previousAnnouncement=message}}
function applyAccessibility(){
 const a=save.accessibility;
 for(const [name,active] of [['high-contrast',a.highContrast],['large-text',a.largeText],['reduce-motion',a.reducedMotion],['left-handed',a.leftHanded],['no-subtitles',!a.subtitles]])document.body.classList.toggle(name,active);
}
function toggleAccessibility(key){
 if(!Object.hasOwn(ACCESS_LABELS,key))return;
 save.accessibility[key]=!save.accessibility[key];writeSave();applyAccessibility();
 announce(ACCESS_LABELS[key]+(save.accessibility[key]?' activado':' desactivado'));
 showOptions();
}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const overlap=(a,b)=>a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
const dist=(x,y,x2,y2)=>Math.hypot(x-x2,y-y2);
// Combat silhouettes are stable gameplay profiles, not per-frame alpha bounds.
 // Width, height and bottom inset in logical world pixels. Excludes tails, wings,
 // weapons and transparent padding; physics/terrain dimensions stay unchanged.
 const HURT_PROFILES=Object.freeze({
  gallina:[26,30,1],perro:[37,38,1],cangrejo:[22,17,1],motorista:[58,42,1],
  mono:[27,34,1],iguana:[29,19,1],serpiente:[28,17,1],abeja:[18,17,4],
  planta:[18,23,1],cocodrilo:[42,21,5],caiman:[53,23,1],roca:[29,29,1],
  monogigante:[55,70,1],abejagigante:[34,39,5],lata:[21,22,1],botella:[17,27,1],
  gato:[25,25,1],gallinagigante:[76,98,2],radioloco:[84,99,2]
 });
 function centeredBody(e,w,h,inset=0){return {x:e.x+(e.w-w)/2,y:e.y+e.h-inset-h,w,h};}
 function enemyBody(e){const p=HURT_PROFILES[e.type];return p?centeredBody(e,...p):centeredBody(e,Math.max(1,e.w-6),Math.max(1,e.h-5),1);}
 function playerHurtBox(p,pose){
  if(pose==='swim')return centeredBody(p,42,24,12);
  if(pose==='low')return centeredBody(p,34,26,1);
  return centeredBody(p,32,49,1);
 }
 function playerCombatPose(p){if(p.swimming)return 'swim';if(p.hp>0&&p.hitTime<=0&&p.attackFlash<=0&&p.grounded&&p.landTime<=0&&(p.slideTime>0||held.duck))return 'low';return 'stand';}
 function playerDamageBox(p){return playerHurtBox(p,playerCombatPose(p));}
 function playerAttackBox(p){const dir=p.attackFlash>0?(p.attackDir||p.dir):p.dir;const w=59;return {x:dir===1?p.x+30:p.x+18-w,y:p.y+9,w,h:39};}
 function stompCrosses(p,e,oldBottom){const b=enemyBody(e),foot=p.y+47;return !p.swimming&&p.vy>130&&oldBottom<=b.y+5&&foot>=b.y&&p.x+37>b.x&&p.x+11<b.x+b.w;}
 function enemyFacing(e){return e.aquatic||e.terrestrial?e.dir:((e.combatMode==='attack'||e.combatMode==='warn'||e.combatMode==='roll'||e.combatMode==='rollwarn')?(e.attackDir||e.dir):(e.dir||1));}
 let debugGeometry=typeof location!=='undefined'&&new URLSearchParams(location.search).get('hitboxes')==='1';
const rnd=(n)=>{n=(n*1664525+1013904223)>>>0;return n/4294967296};
// Input sources stay independent: releasing a keyboard key must never cancel
// a finger still holding the same action, nor vice versa.
const pressed=new Set(),held={left:false,right:false,jump:false,attack:false,interact:false,duck:false,slide:false};
const keyboardHeld=new Set(),touchPointers=new Map();
function pulse(act){pressed.add(act)}
function consume(act){if(pressed.has(act)){pressed.delete(act);return true}return false}
function clearPulses(){pressed.clear()}
function syncHeldAction(act){
 if(!(act in held))return;
 held[act]=[...keyboardHeld].some(code=>keyAct[code]===act)
   ||[...touchPointers.values()].some(pointer=>pointer.act===act);
}
function clearInputs(){
 keyboardHeld.clear();touchPointers.clear();
 for(const act of Object.keys(held))held[act]=false;
 document.querySelectorAll('#touch .pressed').forEach(el=>el.classList.remove('pressed'));
 clearPulses();
}
const keyAct={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',Space:'jump',KeyW:'jump',KeyZ:'attack',KeyJ:'attack',KeyE:'interact',ArrowDown:'duck',KeyS:'duck',ShiftLeft:'slide',ShiftRight:'slide',KeyP:'pause',Escape:'pause',KeyM:'mute',Enter:'interact'};
window.addEventListener('keydown',e=>{
 const act=keyAct[e.code];if(!act)return;
 if(e.target?.closest?.('button,input,textarea,select,[role="button"]')&&(e.code==='Space'||e.code==='Enter'))return;
 e.preventDefault();audio.unlock();
 if(act==='mute'){if(!e.repeat)setMute(!save.volume);return}
 if(act==='pause'){if(!e.repeat)togglePause();return}
 if(e.repeat||keyboardHeld.has(e.code))return;
 const wasHeld=held[act];
 keyboardHeld.add(e.code);syncHeldAction(act);
 if(!wasHeld)pulse(act);
});
window.addEventListener('keyup',e=>{
 const act=keyAct[e.code];if(!act)return;
 keyboardHeld.delete(e.code);syncHeldAction(act);e.preventDefault();
});
window.addEventListener('blur',()=>{
 clearInputs();
 if(scene===SCENE.PLAY)togglePause(true);
});
document.querySelectorAll('[data-act]').forEach(el=>{
 const act=el.dataset.act;
 const syncVisual=()=>el.classList.toggle('pressed',[...touchPointers.values()].some(p=>p.el===el));
 const down=e=>{
  e.preventDefault();audio.unlock();
  if(touchPointers.has(e.pointerId))return;
  if(act==='pause'){togglePause();return}
  const wasHeld=held[act];
  try{el.setPointerCapture?.(e.pointerId)}catch{}
  touchPointers.set(e.pointerId,{act,el});
  syncVisual();syncHeldAction(act);
  if(!wasHeld)pulse(act);
 };
 const up=e=>{
  e.preventDefault();
  const pointer=touchPointers.get(e.pointerId);
  if(pointer?.el!==el)return;
  touchPointers.delete(e.pointerId);
  syncVisual();syncHeldAction(act);
 };
 el.addEventListener('pointerdown',down);
 el.addEventListener('pointerup',up);
 el.addEventListener('pointercancel',up);
 el.addEventListener('lostpointercapture',up);
});
ui.dialogue.addEventListener('pointerdown',e=>{e.preventDefault();if(scene===SCENE.DIALOG)advanceDialogue()});
$('#pause').addEventListener('click',()=>togglePause());$('#mute').addEventListener('click',()=>setMute(!save.volume));
ui.panel.addEventListener('click',e=>{const b=e.target.closest('button[data-do]');if(!b)return;audio.unlock();const a=b.dataset.do;if(a==='play')void launchLevel(0);if(a==='continue')void launchLevel(clamp(save.lastWorld??Math.max(0,save.unlocked-1),0,save.unlocked-1));if(a==='select')showWorldSelect();if(a==='menu')showMenu();if(a==='resume')togglePause();if(a==='restart')void launchLevel(worldIndex);if(a==='retry')void launchLevel(worldIndex);if(a==='next')void launchLevel(clamp(worldIndex+1,0,4),true);if(a==='credits')showCredits();if(a==='options')showOptions();
 if(a==='access'){toggleAccessibility(b.dataset.access);return}
 if(a==='back-options'){if(scene===SCENE.PAUSE)showPausePanel();else showMenu();return}
 if(a==='render-profile'){setRenderProfile(PROFILES[(PROFILES.indexOf(save.renderProfile)+1)%PROFILES.length]);showOptions();return}
 if(a==='fps'){save.showFps=!save.showFps;writeSave();updateFpsOverlay();showOptions();return}
 if(a==='graphics'){save.graphicsMode=save.graphicsMode==='hd'?'classic':'hd';writeSave();// Graphics preference changes only the resolution, never the actor design.
 void reloadActorResolution();showOptions()};if(a==='mute')setMute(!save.volume),showOptions();if(a==='shake'){save.reduceShake=!save.reduceShake;writeSave();showOptions()};if(a==='world'){const target=Number(b.dataset.world);if(Number.isInteger(target)&&target>=0&&target<save.unlocked)void launchLevel(target);}});

class Sound {
 constructor(){this.ctx=null;this.muted=false;this.step=0;this.bpm=0;}
 unlock(){if(!save?.volume)return;try{if(!this.ctx)this.ctx=new (window.AudioContext||window.webkitAudioContext)();if(this.ctx.state==='suspended')this.ctx.resume();}catch{}}
 note(freq,duration=.07,vol=.04,shape='square'){if(!this.ctx||!save.volume)return;const t=this.ctx.currentTime,o=this.ctx.createOscillator(),gain=this.ctx.createGain();o.type=shape;o.frequency.setValueAtTime(freq,t);gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.001,vol),t+.012);gain.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(gain);gain.connect(this.ctx.destination);o.start(t);o.stop(t+duration+.025)}
 fx(name){let f={jump:[380,530],land:[140,110],hit:[110,65],coin:[620,920],damage:[180,100],power:[520,780],attack:[360,220],checkpoint:[420,650],victory:[430,560],bounce:[240,360],talk:[250,350],dead:[260,160],warning:[185,160],splash:[185,105],stroke:[132,172],bite:[96,74]}[name]||[220,300];this.note(f[0],.07,.037);setTimeout(()=>this.note(f[1],.06,.027),55)}
 music(dt){if(scene!==SCENE.PLAY||!this.ctx||!save.volume)return;this.bpm+=dt;const speed=(worldIndex===4 && level?.boss?.alive) ? .75 : .21;if(this.bpm<speed)return;this.bpm-=speed;let tunes=[[329,392,440,523,440,392,329,294],[293,349,440,349,392,349,294,261],[329,392,493,440,392,329,293,261],[261,329,392,440,392,329,293,261],[220,261,329,392,329,261,233,196]];let a=tunes[worldIndex][this.step%8],mult=worldIndex===4&&level.boss?.alive?1.25:1;this.note(a*mult,.105,.011,worldIndex===1?'triangle':'square');if(this.step%4===0)this.note(110,.075,.014,'sine');this.step++;}
}
const audio=new Sound();
function setMute(on){save.volume=on;writeSave();$('#mute').textContent=on?'♫':'🔇';if(on)audio.unlock();}
function panel(html){clearInputs();ui.panel.innerHTML=html;ui.panel.scrollTop=0;ui.overlay.classList.remove('hidden');document.body.classList.add('panel-open');ui.hud.classList.add('hidden');ui.boss.classList.add('hidden');ui.dialogue.classList.add('hidden');ui.panel.querySelector?.('button:not(:disabled)')?.focus?.({preventScroll:true})}
function hidePanel(){ui.overlay.classList.add('hidden');document.body.classList.remove('panel-open');ui.hud.classList.remove('hidden');canvas.focus?.({preventScroll:true})}
function btn(text,act,cl='',extra=''){return `<button class="big-btn ${cl}" data-do="${act}" ${extra}>${text}</button>`}
function showMenu(){
 clearInputs();scene=SCENE.MENU;player=null;level=null;dialog=null;dialogueNPC=null;ui.tip.classList.add('hidden');
 const progress=save.completed.length;
 const resume=clamp(save.lastWorld??Math.max(0,save.unlocked-1),0,save.unlocked-1);
 const cp=save.checkpoints[resume];
 const resumeText=cp!=null?'CHECKPOINT GUARDADO':'INICIO DEL MUNDO';
 panel(`<div class="menu-hero menu-home">
  <div class="menu-masthead">
   <div class="menu-portrait" aria-hidden="true"><span></span></div>
   <div class="menu-heading"><div class="eyebrow">UNA AVENTURA BIEN DOMINICANA</div>
    <h1 class="main-title">LA VUELTA<br>DE PIPO</h1>
    <div class="subtitle">EL DÍA QUE EL PUEBLO SE VOLVIÓ LOCO</div>
   </div>
  </div>
  <p>Una radio misteriosa puso el pueblo patas arriba. ¡Salva a tus vecinos antes de que mamá pregunte por el arroz!</p>
  <div class="menu-progress" aria-label="Progreso de la aventura">
   <span>★ ${progress}/5 MUNDOS SUPERADOS</span><span>🟡 ${save.coins} MONEDAS</span>
  </div>
  <div class="adventure-meter" role="progressbar" aria-label="Mundos completados" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${progress}">${WORLD_INFO.map((w,i)=>`<i class="${save.completed.includes(i)?'completed':''}" title="${w.short}"></i>`).join('')}</div>
  ${save.unlocked>1||cp!=null?`<div class="menu-resume"><strong>CONTINUAR · ${WORLD_INFO[resume].short}</strong><small>${resumeText}</small></div>`:''}
  <div class="menu-primary">${btn('▶ '+(save.unlocked>1||cp!=null?'CONTINUAR PARTIDA':'EMPEZAR A JUGAR'),save.unlocked>1||cp!=null?'continue':'play','menu-play')}</div>
  <div class="menu-actions">
   ${save.unlocked>1||cp!=null?btn('↻ JUGAR MUNDO 1','play','secondary'):''}
   ${btn('▤ ELEGIR MUNDO','select','secondary')}${btn('⚙ ACCESIBILIDAD','options','secondary')}${btn('★ CRÉDITOS','credits','secondary')}
  </div>
  <small class="menu-footer">5 MUNDOS · 2 JEFES · GUARDADO AUTOMÁTICO</small>
 </div>`);
}
function showWorldSelect(){
 scene=SCENE.SELECT;
 const levels=WORLD_INFO.map((w,i)=>`<button class="level" data-do="world" data-world="${i}" ${i>=save.unlocked?'disabled':''}>
  <div class="world-thumbnail"><img src="assets/backgrounds/${BIOMES[i]}.png" alt="" loading="lazy"><b>${String(i+1).padStart(2,'0')}</b></div><strong>${w.short}</strong>
  <small>${i>=save.unlocked?'🔒 BLOQUEADO':save.completed.includes(i)?'✓ COMPLETADO':save.checkpoints[i]!=null?'★ CHECKPOINT':'▶ JUGAR'}</small></button>`).join('');
 panel(`<div class="eyebrow">TU AVENTURA</div><h2 class="main-title" style="font-size:clamp(32px,5vw,65px)">ELEGIR MUNDO</h2>
 <div class="levels">${levels}</div><p>Los checkpoints activados se guardan automáticamente. Puedes regresar a un mundo desbloqueado.</p>
 <div class="panel-buttons">${btn('← VOLVER','menu','secondary')}</div>`);
}
function showOptions(){
 const options=Object.entries(ACCESS_LABELS).map(([k,label])=>`<button class="big-btn secondary access-toggle" data-do="access" data-access="${k}" aria-pressed="${save.accessibility[k]}">${label}: ${save.accessibility[k]?'SÍ':'NO'}</button>`).join('');
 panel(`<div class="eyebrow">AJUSTES Y ACCESIBILIDAD</div>
  <h2 class="main-title" style="font-size:clamp(28px,5vw,58px)">OPCIONES</h2>
  <p><b>Teclado:</b> flechas o A/D mover, Espacio saltar, Z/J atacar, E hablar y P pausar.</p>
  <p><b>Móvil:</b> cruceta y botones A (saltar), B (atacar), E (hablar), START (pausar).</p>
  <div class="access-options" role="group" aria-label="Opciones de accesibilidad">${options}</div>
  <div class="panel-buttons">${btn('GRÁFICOS: '+(save.graphicsMode==='hd'?'HD · ARTE RENOVADO':'CLÁSICO · MISMO ARTE'),'graphics','secondary')}${btn('RENDIMIENTO: '+PROFILE_NAMES[save.renderProfile],'render-profile','secondary')}${btn('CONTADOR FPS: '+(save.showFps?'SÍ':'NO'),'fps','secondary')}${btn('SONIDO: '+(save.volume?'SÍ':'NO'),'mute')}${btn('TEMBLOR: '+(save.reduceShake?'BAJO':'NORMAL'),'shake','secondary')}${btn('← VOLVER','back-options','secondary')}</div>`);
}
function showCredits(){scene=SCENE.MENU;panel(`<div class="eyebrow">CRÉDITOS</div><h2 class="main-title" style="font-size:clamp(32px,5vw,65px)">LA VUELTA DE PIPO</h2><p>Basado en el documento de diseño original «La Vuelta de Pipo: El día que el pueblo se volvió loco».</p><p>Programación, arte y animaciones originales de esta aventura. Sonidos sintetizados en tiempo real, sin archivos de audio externos.</p><div class="panel-buttons">${btn('← VOLVER','menu')}</div>`)}
function showPausePanel(){panel(`<div class="eyebrow">LA RADIO SE QUEDÓ QUIETA</div><h2 class="main-title" style="font-size:clamp(35px,7vw,75px)">PAUSA</h2><div class="panel-buttons">${btn('▶ REANUDAR','resume')}${btn('⚙ ACCESIBILIDAD','options','secondary')}${btn('↻ REINICIAR','restart','secondary')}${btn('⌂ MENÚ','menu','secondary')}</div>`)}
function togglePause(force=false){if(scene===SCENE.PLAY){clearInputs();scene=SCENE.PAUSE;showPausePanel()}else if(scene===SCENE.PAUSE){scene=SCENE.PLAY;hidePanel();clearPulses()}}
function showTip(text,sec=3){ui.tip.textContent=text;ui.tip.classList.remove('hidden');tipTimer=sec;announce(text);}


// Higher-detail artist-generated sprites are packed into the repository as a
// zlib-compressed, indexed-palette atlas. Fallback to the full original sprite
// sheets when native browser decompression is unsupported.
const HD_ACTORS=['pipo','mama','dueno','pescador','vendedor','vecino','gato','gallina','perro','mono','abeja','planta','roca','gallinagigante','radioloco','monogigante','abejagigante'];
const HD_W=40,HD_H=48,HD_SOURCE_W=72,HD_SOURCE_H=84;
const HD_ROW=Object.fromEntries(HD_ACTORS.map((name,i)=>[name,i]));
// Art review: dog cells in the generated WebP include parts of another
// character. Use the complete, hand-authored PNG instead of corrupt HD art.
const HD_UNSAFE_ACTORS=new Set(['perro']);
// Generated art is a reference atlas, not a complete action spritesheet.
// Keep only reviewed idle/blink poses; full native action strips are authoritative.
function hdFrameIndex(name,state,clock){
 if(HD_UNSAFE_ACTORS.has(name)||HD_ROW[name]===undefined)return -1;
 if(name==='pipo'&&(state==='idle'||state==='blink'))return state==='blink'?1:0;
 return state==='idle'?0:-1;
}
const hdBounds={};
function alphaBounds(pixels,w,h){
 let left=w,right=-1,top=h,bottom=-1,count=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]>=60){
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);count++;
 }
 return right<left?null:{x:left,y:top,w:right-left+1,h:bottom-top+1,count};
}
// Preserve proportions: use ONE reference scale per actor, not per pose.
// Strip non-reviewed cells from the playable atlas, rather than cloning them.
function repairHDAtlas(source){
 const fw=HD_SOURCE_W,fh=HD_SOURCE_H;
 const atlas=document.createElement('canvas');atlas.width=fw*10;atlas.height=fh*HD_ACTORS.length;
 const context=atlas.getContext('2d',{willReadFrequently:true});if(!context)return null;
 const cell=document.createElement('canvas');cell.width=fw;cell.height=fh;
 const scan=cell.getContext('2d',{willReadFrequently:true});if(!scan)return null;
 context.imageSmoothingEnabled=false;
 for(let row=0;row<HD_ACTORS.length;row++){
  const name=HD_ACTORS[row];if(HD_UNSAFE_ACTORS.has(name))continue;
  const frames=[];
  for(let frame=0;frame<(name==='pipo'?2:1);frame++){
   scan.clearRect(0,0,fw,fh);
   scan.drawImage(source,frame*fw,row*fh,fw,fh,0,0,fw,fh);
   const bounds=alphaBounds(scan.getImageData(0,0,fw,fh).data,fw,fh);
   if(!bounds||bounds.count<100||bounds.x===0||bounds.y===0||bounds.x+bounds.w===fw||bounds.y+bounds.h===fh)continue;
   frames.push({frame,...bounds});
  }
  const idle=frames.find(b=>b.frame===0);if(!idle)continue;
  const ratio=Math.min(64/Math.max(...frames.map(f=>f.w)),76/Math.max(...frames.map(f=>f.h)));
  hdBounds[name]={idleHeight:Math.max(1,Math.round(idle.h*ratio)),frames:new Set()};
  for(const f of frames){
   const w=Math.max(1,Math.round(f.w*ratio)),h=Math.max(1,Math.round(f.h*ratio));
   const x=Math.round((fw-w)/2),y=fh-4-h;
   context.drawImage(source,f.frame*fw+f.x,row*fh+f.y,f.w,f.h,f.frame*fw+x,row*fh+y,w,h);
   hdBounds[name].frames.add(f.frame);
  }
 }
 return atlas;
}
async function loadCompactHDArt(){
 if(hdSource||Object.keys(hdSprites).length)return;
 const compressed=window.PIPO_HD_SPRITES_DATA;
 if(!compressed||typeof DecompressionStream!=='function'||typeof atob!=='function')return;
 try{
  const packed=Uint8Array.from(atob(compressed),c=>c.charCodeAt(0));
  const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate'));
  const raw=new Uint8Array(await new Response(stream).arrayBuffer());
  const scratch={};let at=0;
  for(const [index,name] of HD_ACTORS.entries()){
   const count=name==='pipo'?10:3;
   const palette=raw.subarray(at,at+45);at+=45;
   const sheet=document.createElement('canvas');sheet.width=count*HD_W;sheet.height=HD_H;
   const context=sheet.getContext('2d',{willReadFrequently:false});
   if(!context||typeof context.createImageData!=='function')throw new Error('Canvas ImageData unavailable');
   const image=context.createImageData(count*HD_W,HD_H);
   for(let frame=0;frame<count;frame++){
    for(let i=0;i<HD_W*HD_H;i++){
     const packedPixel=raw[at+Math.floor(i/2)];
     const idx=i%2?packedPixel&15:packedPixel>>4;
     const offset=(Math.floor(i/HD_W)*count*HD_W+frame*HD_W+i%HD_W)*4;
     if(idx){
      image.data[offset]=palette[(idx-1)*3];
      image.data[offset+1]=palette[(idx-1)*3+1];
      image.data[offset+2]=palette[(idx-1)*3+2];
      image.data[offset+3]=255;
     }
    }
    at+=HD_W*HD_H/2;
   }
   context.putImageData(image,0,0);scratch[name]=sheet;
  }
  if(at!==raw.length)throw new Error('Incomplete generated sprite atlas');
  hdSprites=scratch;
 }catch(error){console.warn('Sprites HD compactos no disponibles, usando arte original',error);hdSprites={}}
}
async function loadHDArt(){
 if(hdSource)return;
 if(hdFullLoad)return hdFullLoad;
 hdFullLoad=(async()=>{
  try{
   const source=await new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>resolve(image);
    image.onerror=()=>reject(new Error('WebP unavailable'));
    image.src='assets/hd/characters.webp';
   });
   if(source.naturalWidth!==HD_SOURCE_W*10||source.naturalHeight!==HD_SOURCE_H*HD_ACTORS.length)
    throw new Error('Unexpected HD atlas dimensions');
   const repaired=repairHDAtlas(source);
   if(!repaired)throw new Error('No se pudo reparar el atlas HD');
   hdSource=repaired;
  }catch(error){console.warn('Atlas HD completo no disponible; se mantiene el atlas compacto',error)}
 })();
 return hdFullLoad;
}

function loadImageAsset(name,url,dest,fallback=null){return new Promise((resolve,reject)=>{
 const img=new Image();
 img.onload=()=>{dest[name]=img;resolve(img)};
 img.onerror=()=>{if(fallback&&fallback!==img.src){const next=fallback;fallback=null;img.src=next}else reject(new Error('Imagen no disponible: '+name))};
 img.src=url;
})}
// Separate aquatic atlas: 48 generated Pipo poses, articulated crocodiles, and seven water-effect families.
const RIVER_ART={"version":4,"file":"assets/hd/river/river-art-v4.webp","cell":112,"columns":12,"actors":{"pipo":{"scale":0.66,"anchor":[56,56],"animations":{"swim_enter":{"frames":[32,33,34,35],"fps":12,"loop":false},"swim_idle":{"frames":[8,9,10,11,10,9],"fps":7,"loop":true},"swim_forward":{"frames":[0,1,2,3,4,5,6,7],"fps":12,"loop":true},"swim_fast":{"frames":[0,1,2,3,4,5,6,7],"fps":17,"loop":true},"swim_up":{"frames":[12,13,14,15,36,37],"fps":10,"loop":true},"swim_down":{"frames":[16,17,18,19,20,21,22,23],"fps":12,"loop":true},"swim_surface":{"frames":[24,25,26,27,28,29,30,31],"fps":11,"loop":true},"swim_turn":{"frames":[0,8,11,1],"fps":14,"loop":false},"swim_exit":{"frames":[36,37,38,39],"fps":12,"loop":false},"swim_jump":{"frames":[36,37,38,39],"fps":13,"loop":false},"swim_attack":{"frames":[40,41,42,43],"fps":9,"loop":false},"swim_hurt":{"frames":[44,45],"fps":6,"loop":false},"swim_death":{"frames":[44,45,46,47],"fps":6,"loop":false}}},"cocodrilo":{"scale":0.77,"anchor":[56,56],"animations":{"water_idle":{"frames":[48,49,50,51,52,53],"fps":7,"loop":true},"water_patrol":{"frames":[54,55,56,57,58,59,60,61],"fps":11,"loop":true},"water_swim":{"frames":[62,63,64,65,66,67,68,69],"fps":14,"loop":true},"water_turn":{"frames":[70,71,72,73],"fps":10,"loop":false},"water_submerge":{"frames":[74,75,76,77,78,79],"fps":10,"loop":false},"water_emerge":{"frames":[80,81,82,83,84,85],"fps":10,"loop":false},"water_detect":{"frames":[86,87,88,89],"fps":8,"loop":false},"water_warn":{"frames":[90,91,92,93,94,95],"fps":14,"loop":false},"water_charge":{"frames":[96,97,98,99,100,101,102,103],"fps":15,"loop":false},"water_bite":{"frames":[104,105,106,107,108,109,110,111],"fps":15,"loop":false},"water_recover":{"frames":[112,113,114,115,116],"fps":9,"loop":false},"water_hurt":{"frames":[117,118,119,120,121],"fps":11,"loop":false},"water_death":{"frames":[122,123,124,125,126,127,128,129],"fps":8,"loop":false}}}},"effects":{"surface":{"frames":[130,131,132,133,134,135,136,137,138,139,140,141],"fps":10,"loop":true},"splash":{"frames":[142,143,144,145,146,147,148,149],"fps":14,"loop":false},"wake":{"frames":[150,151,152,153,154,155,156,157],"fps":12,"loop":false},"bubble":{"frames":[158,159,160,161,162,163],"fps":8,"loop":true},"current":{"frames":[164,165,166,167,168,169,170,171],"fps":8,"loop":true},"plant":{"frames":[172,173,174,175,176,177],"fps":5,"loop":true},"fish":{"frames":[178,179,180,181,182,183],"fps":8,"loop":true}},"frameCount":184,"rows":16,"sha256":"0d0d67238dc03314cf538e8e2739be63bd5966b84945e71a5b71e88484e467d8"};
let riverImage=null,riverLoad=null;
function loadRiverArt(){
 if(riverImage)return Promise.resolve(riverImage);
 if(!riverLoad)riverLoad=new Promise((resolve,reject)=>{
  const im=new Image();
  im.onload=()=>{if(im.naturalWidth!==RIVER_ART.cell*RIVER_ART.columns||im.naturalHeight!==RIVER_ART.cell*RIVER_ART.rows){riverLoad=null;reject(Error('Dimensiones incorrectas del atlas del Río'));return}riverImage=im;resolve(im)};
  im.onerror=()=>{riverLoad=null;reject(Error('No se pudo cargar el atlas acuático'))};
  im.src=RIVER_ART.file;
 });
 return riverLoad;
}
function riverFrame(name,state,time){
 const a=RIVER_ART.actors[name]?.animations[state]||(!name?RIVER_ART.effects[state]:null);
 if(!a)return null;
 const t=Math.max(0,Number.isFinite(time)?time:0);
 if(name==='pipo'&&state==='swim_attack'){
  let i=0;for(const q of [.10,.22,.35])if(t+1e-6>=q)i++;return a.frames[Math.min(a.frames.length-1,i)];
 }
 const step=Math.floor(t*a.fps);
 return a.frames[a.loop?step%a.frames.length:Math.min(a.frames.length-1,step)];
}
function drawRiverCell(context,f,cx,cy,scale=1,flip=false,alpha=1){
 if(!riverImage||!Number.isInteger(f)||f<0||f>=RIVER_ART.frameCount)return false;
 const c=RIVER_ART.cell;context.save();context.globalAlpha=alpha;context.translate(Math.round(cx),Math.round(cy));if(flip)context.scale(-1,1);
 context.drawImage(riverImage,(f%RIVER_ART.columns)*c,Math.floor(f/RIVER_ART.columns)*c,c,c,Math.round(-c*scale/2),Math.round(-c*scale/2),c*scale,c*scale);context.restore();return true;
}
function drawRiverActor(context,name,state,cx,cy,flip,alpha,clock){
 if(drawMountainV8(context,name,state,cx,cy,flip,alpha,clock))return true;
 if(drawMotionV6(context,name,state,cx,cy,flip,alpha,clock))return true;
 const actor=RIVER_ART.actors[name];if(!actor?.animations[state])return false;
 return drawRiverCell(context,riverFrame(name,state,clock),cx,cy,actor.scale,flip,alpha);
}
function drawRiverEffect(state,cx,cy,time,scale=1,flip=false,alpha=1){
 return drawRiverCell(ctx,riverFrame(null,state,time),cx,cy,scale,flip,alpha);
}
const PIPO_AUTHORED={"file":"assets/hd/pipo-authored-v3.webp","frameWidth":176,"frameHeight":144,"anchorX":80,"anchorY":132,"scale":0.6561653395869282,"animations":{"idle":{"row":0,"frames":7},"blink":{"row":1,"frames":3},"walk":{"row":2,"frames":7},"run":{"row":3,"frames":6},"jump_start":{"row":4,"frames":3},"jump_loop":{"row":5,"frames":3},"fall":{"row":6,"frames":3},"land":{"row":7,"frames":3},"attack_chancla":{"row":8,"frames":5},"throw_chancla":{"row":9,"frames":5},"hurt":{"row":10,"frames":3},"knockback":{"row":11,"frames":3},"death":{"row":12,"frames":5},"interact":{"row":13,"frames":2},"talk":{"row":14,"frames":5},"crouch":{"row":15,"frames":3},"slide":{"row":16,"frames":4},"celebrate":{"row":17,"frames":4},"scared":{"row":18,"frames":4},"frozen":{"row":19,"frames":4},"run_rice":{"row":20,"frames":6},"climb":{"row":21,"frames":6}},"source":"pipo_s_dominican_adventure_sprite_sheet.png"};
const NPC_AUTHORED={"file":"assets/hd/npc-authored-v3.webp","frameWidth":160,"frameHeight":116,"anchorX":80,"anchorY":110,"columns":8,"frameCount":82,"actors":{"mama":{"idleHeight":97,"animations":{"idle":[0,4,0],"breathe":[0,1,2,0],"talk":[5,6,5,7],"point":[5,6],"call_out":[7,8,7],"arms_crossed":[3,9,10],"scold":[11,12,10,11],"surprised":[13,14,13],"frozen":[0]},"source":"dominican_npc_pixel_art_sprite_sheet.png"},"dueno":{"idleHeight":93,"animations":{"idle":[15,16,21],"restock":[21,25,24,25],"run":[17,18,17,18],"slip":[18,19,20],"talk":[22,23,24,22],"interact":[23,24],"panic":[26,27,26],"recover":[20,28,15]},"source":"dominican_npc_pixel_art_sprite_sheet.png"},"pescador":{"idleHeight":96,"animations":{"idle":[29,30,34],"cast":[31,32,33],"line_tension":[32,33,32],"reel":[33,32,37],"talk":[35,36,35],"interact":[34,35,36],"shrug":[38,39,38],"laugh":[40,41,40]},"source":"dominican_npc_pixel_art_sprite_sheet.png"},"vendedor":{"idleHeight":97,"animations":{"idle":[42,43,47],"walk":[44,45,46,45],"talk":[47,48,49,48],"scared":[50,51,50],"run":[52,53,54,53],"flee":[53,54,55,56]},"source":"dominican_npc_pixel_art_sprite_sheet.png"},"vecino":{"idleHeight":97,"animations":{"idle":[57,58,62],"walk":[59,60,61,60],"talk":[62,63,62],"scared":[64,65,66],"run":[67,68,69,68],"celebrate":[70,71,72,71]},"source":"dominican_npc_pixel_art_sprite_sheet.png"},"gato":{"idleHeight":58,"animations":{"idle":[73,74,73],"awaken":[74,75,76],"look":[76,77,76],"attack":[77,78,79,77],"hurt":[80,76],"death":[80,81]},"source":"dominican_npc_pixel_art_sprite_sheet.png"}},"pivots":[80.4,80.3,80,80,80,80.3,79.6,80.3,80.3,79.7,80,80.3,79.5,79.9,79.9,79.6,79.6,80,80,79.9,80,79.9,80.3,80.1,79.9,79.8,80.4,80.4,80.4,79.7,79.7,62,67.2,70.2,80.1,80.2,79.6,80.3,80.5,79.7,79.8,80.2,79.8,79.6,79.6,79.8,79.8,80.3,80.1,80.1,79.6,80.1,79.6,80.3,79.6,79.6,80.3,79.6,79.6,80.2,80.2,80.1,79.5,80.1,80,80.1,80.4,79.8,80.2,80.5,80.1,79.6,79.5,80.5,80,80.5,80,80,80.5,80.5,80,80]};
let npcAuthored=null,npcAuthoredLoad=null;
function loadNPCAuthored(){
 if(npcAuthored)return Promise.resolve(npcAuthored);
 if(npcAuthoredLoad)return npcAuthoredLoad;
 npcAuthoredLoad=(async()=>{
  const m=NPC_AUTHORED;
  if(!Object.entries(m.actors).every(([name,actor])=>Object.keys(manifest[name]?.animations||{}).every(state=>actor.animations[state]?.length>0)))return null;
  try{
   const im=await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('Atlas NPC no disponible'));image.src=m.file;});
   if(im.naturalWidth!==m.frameWidth*m.columns||im.naturalHeight!==m.frameHeight*Math.ceil(m.frameCount/m.columns))return null;
   return npcAuthored=im;
  }catch(error){console.warn('NPC: se conservan hojas completas originales',error);return null}
 })();
 return npcAuthoredLoad;
}
function npcFrame(name,state,clock){
 const actor=NPC_AUTHORED.actors[name],resolved=resolveAnimation(name,state),frames=actor?.animations[resolved];
 if(!frames?.length)return null;
 const a=manifest[name].animations[resolved],step=Math.floor(Math.max(0,clock)*a.fps);
 return frames[a.loop===false?Math.min(step,frames.length-1):step%frames.length];
}
function drawNPCAuthored(context,name,state,center,bottom,flip,scale,alpha,clock,portrait=false){
 if((save.graphicsMode!=='hd'&&window.PIPO_REBUILT_NATIVE)||!npcAuthored||!NPC_AUTHORED.actors[name])return false;
 const m=NPC_AUTHORED,f=npcFrame(name,state,clock);
 if(!Number.isInteger(f)||f<0||f>=m.frameCount)return false;
 const actor=m.actors[name],metric=VISUAL_METRICS[name],k=portrait?Math.min(58/m.frameHeight,62/m.frameWidth):metric.targetVisibleHeight/actor.idleHeight*scale/metric.scale;
 context.save();context.globalAlpha=alpha;context.translate(Math.round(center),Math.round(bottom));if(flip)context.scale(-1,1);
 context.drawImage(npcAuthored,f%m.columns*m.frameWidth,Math.floor(f/m.columns)*m.frameHeight,m.frameWidth,m.frameHeight,-m.pivots[f]*k,-m.anchorY*k,m.frameWidth*k,m.frameHeight*k);
 context.restore();return true;
}
// Actor-local reference atlases: use the same artwork throughout every state.
const ENEMY_AUTHORED={"file":"assets/hd/enemies-authored-v3.webp","frameWidth":160,"frameHeight":128,"columns":8,"anchorX":80,"anchorY":120,"frameCount":71,"actors":{"gallina":{"idleHeight":71,"animations":{"idle":[0,1,2],"walk":[3,4,5],"run":[6,7],"warn":[8],"attack":[9,10],"flee":[6,7],"hurt":[11],"death":[12]}},"perro":{"idleHeight":66,"animations":{"idle":[13,14,15],"run":[16,17,18],"accelerate":[19,20],"jump":[21],"attack":[22],"crash":[23],"hurt":[24],"death":[25]}},"mono":{"idleHeight":75,"animations":{"idle":[26,27,28],"walk":[29,30,31],"run":[32,33],"jump":[34],"steal":[35],"flee":[36],"hurt":[37],"drop":[38],"death":[39]}},"abeja":{"idleHeight":52,"animations":{"idle":[40,41,42],"run":[43,44,45],"dive":[46,47],"attack":[48],"hurt":[49],"death":[50]}},"planta":{"idleHeight":71,"animations":{"idle":[51,52,53],"stretch":[54],"run":[55,56,57],"attack":[58,59],"hurt":[60],"death":[61]}},"roca":{"idleHeight":71,"animations":{"idle":[62,63],"warn":[64],"run":[65,66],"attack":[67,68],"death":[70],"hurt":[69]}}}};
const BOSS_AUTHORED={"file":"assets/hd/bosses-authored-v3.webp","frameWidth":224,"frameHeight":160,"anchorX":112,"anchorY":152,"columns":8,"frameCount":175,"actors":{"gallinagigante":{"idleHeight":97,"animations":{"idle":[0,1,2],"run":[3,4,5,6,7,8],"warn":[9,10,11,12],"attack":[13,14,15,16,17],"jump":[18,19,20,21,22,23,24],"land":[25,26,27,28],"eggs":[29,30,31],"hurt":[32,33,34,35],"phase":[36,37,38,39,40,41,42],"death":[43,44,45,46,47,48,49,50]},"source":"caribbean_pixel_boss_animation_sheet.png"},"radioloco":{"idleHeight":96,"animations":{"idle":[51,52,53],"laugh":[54,55,56],"talk":[57,58,59,60,61],"bananas":[62,63,64],"summon":[65,66,67,68],"gravity":[69,70,71,72],"vanish":[73,74,75,76],"sound":[77,78,79,80],"autorun":[81,82,83],"warn":[84,85,86],"attack":[87,88,89,90],"hurt":[91,92,93],"phase":[94,95,96,97],"death":[98,99,100]},"source":"caribbean_pixel_boss_animation_sheet.png"},"monogigante":{"idleHeight":96,"animations":{"idle":[101,102,103],"run":[104,105,106,107,108],"ground_slam":[109,110,111,112,113],"jump":[114,115,116,117,118],"attack":[119,120,121,122,123],"hurt":[124,125,126,127],"death":[128,129,130,131,132,133]},"source":"caribbean_pixel_boss_animation_sheet.png"},"abejagigante":{"idleHeight":89,"animations":{"idle":[134,135,136,137,138,139],"run":[140,141,142,143,144],"warn":[145,146,147,148],"attack":[149,150,151,152,153,154,155,156,157],"hurt":[158,159,160,161,162,163,164],"death":[165,166,167,168,169,170,171,172,173,174]},"source":"caribbean_pixel_boss_animation_sheet.png"}}};
const EXTRA_COMBAT_AUTHORED={"file":"assets/hd/extra-enemies-authored-v3.webp","frameWidth":224,"frameHeight":160,"columns":10,"anchorX":112,"anchorY":152,"frameCount":70,"actors":{"cangrejo":{"idleHeight":83,"idleWidth":138,"animations":{"idle":[0,7,0],"run":[1,2,3],"attack":[4,5,6,7],"hurt":[8,7],"death":[8,9],"hide":[4,7]},"source":"a_clean_transparent_background_sprite_sheet_illust.png"},"motorista":{"idleHeight":126,"idleWidth":126,"animations":{"idle":[10,17,10],"run":[11,12,13],"attack":[14,15,16,17],"hurt":[18,17],"death":[18,19],"accelerate":[14,11,12,13],"brake":[16,17,10],"crash":[18,19]},"source":"a_clean_transparent_background_sprite_sheet_illust.png"},"iguana":{"idleHeight":89,"idleWidth":152,"animations":{"idle":[20,27,20],"run":[21,22,23],"attack":[24,25,26,27],"hurt":[28,27],"death":[28,29],"tail":[24,22,23,27]},"source":"a_clean_transparent_background_sprite_sheet_illust.png"},"serpiente":{"idleHeight":99,"idleWidth":121,"animations":{"idle":[30,37,30],"run":[31,32,33],"attack":[34,35,36,37],"hurt":[38,37],"death":[38,39],"warn":[30,34,34]},"source":"a_clean_transparent_background_sprite_sheet_illust.png"},"cocodrilo":{"idleHeight":71,"idleWidth":152,"animations":{"idle":[40,47,40],"run":[41,42,43],"attack":[44,45,46,47],"hurt":[48,47],"death":[48,49],"breathe":[40,47,40],"awaken":[40,44,45]},"source":"a_clean_transparent_background_sprite_sheet_illust.png"},"lata":{"idleHeight":112,"idleWidth":103,"animations":{"idle":[50,57,50],"run":[51,52,53],"attack":[54,55,56,57],"hurt":[58,57],"death":[58,59],"fall":[53,58,57]},"source":"a_clean_transparent_background_sprite_sheet_illust.png"},"botella":{"idleHeight":138,"idleWidth":92,"animations":{"idle":[60,67,60],"run":[61,62,63],"attack":[64,65,66,67],"hurt":[68,67],"death":[68,69],"jump":[62,63,66,67]},"source":"a_clean_transparent_background_sprite_sheet_illust.png"}}};
const combatDefinitions=[ENEMY_AUTHORED,BOSS_AUTHORED,EXTRA_COMBAT_AUTHORED];
const combatImages=new Map(),combatLoads=new Map();
function combatDefinition(name){return combatDefinitions.find(m=>Object.hasOwn(m.actors,name))}
function validateCombatAtlas(m){
 if(!m||!m.actors||!(m.anchorX>0)||!(m.anchorY>0)||m.anchorX>m.frameWidth||m.anchorY>m.frameHeight)return false;
 if(!Number.isInteger(m.frameCount)||m.frameCount<=0||!Number.isInteger(m.columns)||m.columns<=0||m.frameWidth<=0||m.frameHeight<=0)return false;
 return Object.entries(m.actors).every(([name,actor])=>{
  const native=manifest[name]?.animations;if(!native||!(actor.idleHeight>0))return false;
  return Object.keys(native).every(state=>Array.isArray(actor.animations[state])&&actor.animations[state].length>0&&actor.animations[state].every(i=>Number.isInteger(i)&&i>=0&&i<m.frameCount));
 });
}
function loadCombatAuthored(m){
 if(combatImages.has(m.file))return Promise.resolve(combatImages.get(m.file));
 if(combatLoads.has(m.file))return combatLoads.get(m.file);
 const task=(async()=>{
  if(!validateCombatAtlas(m))return null;
  try{
   const image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Atlas de combate no disponible'));im.src=m.file;});
   if(image.naturalWidth!==m.columns*m.frameWidth||image.naturalHeight!==Math.ceil(m.frameCount/m.columns)*m.frameHeight)return null;
   combatImages.set(m.file,image);return image;
  }catch(error){console.warn('Combate: se conservan hojas originales completas',error);return null}
 })();
 combatLoads.set(m.file,task);return task;
}
function combatFrame(name,state,clock){
 const m=combatDefinition(name),resolved=resolveAnimation(name,state),a=manifest[name]?.animations[resolved],frames=m?.actors[name]?.animations[resolved];
 if(!a||!frames?.length)return null;
 const elapsed=Math.max(0,clock),duration=a.frames/a.fps;
 const step=a.loop===false?Math.min(frames.length-1,Math.floor(elapsed/duration*frames.length)):Math.floor(elapsed*Math.max(4,a.fps*frames.length/a.frames))%frames.length;
 return frames[step];
}
function drawCombatAuthored(context,name,state,center,bottom,flip,scale,alpha,clock){
 if(save.graphicsMode!=='hd'&&window.PIPO_REBUILT_NATIVE)return false;
 const m=combatDefinition(name),im=m&&combatImages.get(m.file);
 if(!im)return false;
 const f=combatFrame(name,state,clock),actor=m.actors[name],metric=VISUAL_METRICS[name];
 if(!Number.isInteger(f)||!metric)return false;
 const k=metric.targetVisibleHeight/actor.idleHeight*scale/metric.scale,pivot=m.pivots?.[f]??m.anchorX;
 context.save();context.globalAlpha=alpha;context.translate(Math.round(center),Math.round(bottom));
 // All new source and regenerated fallback sheets face right.
 if(flip)context.scale(-1,1);
 context.drawImage(im,f%m.columns*m.frameWidth,Math.floor(f/m.columns)*m.frameHeight,m.frameWidth,m.frameHeight,-pivot*k,-m.anchorY*k,m.frameWidth*k,m.frameHeight*k);
 context.restore();return true;
}
let pipoAuthored=null,pipoAuthoredLoad=null;
function loadPipoAuthored(){
 if(pipoAuthored)return Promise.resolve(pipoAuthored);
 if(pipoAuthoredLoad)return pipoAuthoredLoad;
 pipoAuthoredLoad=(async()=>{
  const required=Object.keys(manifest.pipo.animations);
  if(!required.every(state=>PIPO_AUTHORED.animations[state]?.frames>0))return null;
  try{
   const image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('Atlas de Pipo no disponible'));im.src=PIPO_AUTHORED.file;});
   if(image.naturalWidth!==PIPO_AUTHORED.frameWidth*7||image.naturalHeight!==PIPO_AUTHORED.frameHeight*22)return null;
   pipoAuthored=image;return image;
  }catch(e){console.warn('Pipo: se conserva la hoja de animaciones original.',e);return null}
 })();
 return pipoAuthoredLoad;
}
function loadSpriteAsset(name){
 if(sprites[name])return Promise.resolve(sprites[name]);
 if(!manifest[name])return Promise.reject(new Error('Sprite desconocido: '+name));
 if(!spriteLoads.has(name)){
  const original=name==='caiman'?CAIMAN_ART.file:window.PIPO_EMBEDDED_SPRITES?.[name]||'assets/sprites/'+name+'.png';
  const hi=save.graphicsMode==='hd'&&window.PIPO_ANIMATION_2X?.includes(name)?'assets/animation2x/'+name+'.png':null;
  const task=loadImageAsset(name,hi||original,sprites,hi?original:null).catch(error=>{spriteLoads.delete(name);throw error});
  spriteLoads.set(name,task);
 }
 return spriteLoads.get(name);
}
async function reloadActorResolution(){
 // Swap complete sheets atomically; leave the current drawable image in
 // place while decoding the new one, even if a request fails.
 const desired=save.graphicsMode;
 if(desired==='hd')await Promise.all([loadPipoAuthored(),loadNPCAuthored(),...combatDefinitions.map(loadCombatAuthored)]);
 const names=Object.keys(sprites).filter(n=>window.PIPO_ANIMATION_2X?.includes(n));
 await Promise.all(names.map(async name=>{
  const original=window.PIPO_EMBEDDED_SPRITES?.[name]||'assets/sprites/'+name+'.png';
  const dest={};
  try{
   await loadImageAsset(name,desired==='hd'?'assets/animation2x/'+name+'.png':original,dest,desired==='hd'?original:null);
   if(save.graphicsMode===desired){sprites[name]=dest[name];spriteLoads.delete(name);}
  }catch(error){console.warn('No se pudo cambiar resolución de '+name,error);}
 }));
}
function loadTerrainV7(){return terrainV7.materials?Promise.resolve(terrainV7.materials):loadImageAsset('materials','assets/hd/v7/platform-materials.svg',terrainV7);}
function loadTileAsset(index){
 const name=BIOMES[index];if(tileSprites[name])return Promise.resolve(tileSprites[name]);
 if(!tileLoads.has(name)){
  const task=loadImageAsset(name,window.PIPO_EMBEDDED_TILESETS?.[name]||'assets/hd/tiles_'+name+'.svg',tileSprites,'assets/tilesets/'+name+'.png').catch(error=>{tileLoads.delete(name);throw error});
  tileLoads.set(name,task);
 }
 return tileLoads.get(name);
}
function loadBackgroundAsset(index){
 const name=BIOMES[index];if(sceneBackgrounds[name])return Promise.resolve(sceneBackgrounds[name]);
 if(!backgroundLoads.has(name)){
  const task=loadImageAsset(name,window.PIPO_EMBEDDED_BACKGROUNDS?.[name]||'assets/backgrounds/'+name+'.png',sceneBackgrounds).catch(error=>{backgroundLoads.delete(name);throw error});
  backgroundLoads.set(name,task);
 }
 return backgroundLoads.get(name);
}
async function requireActorArt(task,name){
 const image=await task;
 if(!image&&!window.PIPO_REBUILT_NATIVE)throw Error('No se pudo validar el recurso '+name);
 return image;
}
const RADIO_ART={"file":"assets/hd/final-boss/radioloco-v5.webp","cell":160,"columns":8,"frameCount":35,"anchorX":80,"anchorY":150,"scale":0.91,"animations":{"idle":{"frames":[0,1,2,3],"fps":7,"loop":true},"laugh":{"frames":[12,13,14,13],"fps":10,"loop":true},"talk":{"frames":[0,12,0,13],"fps":7,"loop":true},"move":{"frames":[4,5,6,7],"fps":10,"loop":true},"turn":{"frames":[3,4,0],"fps":10,"loop":false},"charge":{"frames":[8,9,10,11,12,13,14,15],"fps":10,"loop":false},"sound_wave":{"frames":[12,13,14,15,13,12],"fps":10,"loop":false},"shockwave":{"frames":[17,18,17,16],"fps":10,"loop":false},"projectile_attack":{"frames":[8,12,14,15,13],"fps":10,"loop":false},"summon":{"frames":[19,20,19,20],"fps":10,"loop":false},"gravity_attack":{"frames":[21,22,23,24],"fps":10,"loop":false},"platform_attack":{"frames":[21,23,24,22],"fps":10,"loop":false},"teleport_in":{"frames":[24,23,22,21],"fps":10,"loop":false},"teleport_out":{"frames":[21,22,23,24],"fps":10,"loop":false},"overcharge":{"frames":[12,21,13,22,14,23,15,24],"fps":10,"loop":false},"phase_transition":{"frames":[21,22,23,24,23,21],"fps":10,"loop":false},"vulnerable":{"frames":[25,26,25,26],"fps":7,"loop":true},"recovery":{"frames":[26,25,27,0],"fps":7,"loop":false},"hurt":{"frames":[27,28,29,28],"fps":10,"loop":false},"death":{"frames":[27,28,29,30,31,32,33,34],"fps":7,"loop":false},"shutdown":{"frames":[32,33,34],"fps":7,"loop":false}}};
let radioImage=null,radioLoad=null;
function loadRadioArt(){
 if(radioImage)return Promise.resolve(radioImage);if(radioLoad)return radioLoad;
 radioLoad=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{if(im.naturalWidth!==RADIO_ART.cell*RADIO_ART.columns||im.naturalHeight!==RADIO_ART.cell*Math.ceil(RADIO_ART.frameCount/RADIO_ART.columns)){reject(Error('Dimensiones incorrectas del atlas Radioloco'));return;}radioImage=im;resolve(im);};im.onerror=()=>reject(Error('No se pudo cargar Radioloco V5'));im.src=RADIO_ART.file;}).catch(e=>{radioLoad=null;throw e});return radioLoad;
}
const RADIO_LEGACY={bananas:'projectile_attack',gravity:'gravity_attack',vanish:'teleport_out',sound:'sound_wave',autorun:'overcharge',warn:'charge',attack:'sound_wave',phase:'phase_transition'};
function radioFrame(state,t){const a=RADIO_ART.animations[RADIO_LEGACY[state]||state]||RADIO_ART.animations.idle,n=Math.floor(Math.max(0,t)*a.fps);return a.frames[a.loop?n%a.frames.length:Math.min(n,a.frames.length-1)];}
function drawRadioActor(context,state,center,bottom,flip,alpha,clock,phase=previewMountainPhase){
 if(drawMountainV8(context,'radioloco',RADIO_LEGACY[state]||state,center,bottom,flip,alpha,clock,phase))return true;
 if(drawMotionV6(context,'radioloco',RADIO_LEGACY[state]||state,center,bottom,flip,alpha,clock))return true;
 if(!radioImage)return false;const m=RADIO_ART,f=radioFrame(state,clock),k=m.scale;
 context.save();context.globalAlpha=alpha;context.translate(Math.round(center),Math.round(bottom));if(flip)context.scale(-1,1);
 context.drawImage(radioImage,f%m.columns*m.cell,Math.floor(f/m.columns)*m.cell,m.cell,m.cell,-m.anchorX*k,-m.anchorY*k,m.cell*k,m.cell*k);context.restore();return true;
}
function worldAssetTasks(index){
 const names=[...new Set([...COMMON_SPRITES,...WORLD_SPRITES[index]])];
 const tasks=[...names.map(loadSpriteAsset),...names.filter(n=>MOTION_V6[n]).map(loadMotionV6),...names.filter(n=>MOUNTAIN_V8[n]).map(loadMountainV8),loadTileAsset(index),loadBackgroundAsset(index)];
 if(names.some(name=>NPC_AUTHORED.actors[name]))tasks.push(requireActorArt(loadNPCAuthored(),'NPC'));
 for(const m of combatDefinitions)if(names.some(name=>Object.hasOwn(m.actors,name)))tasks.push(requireActorArt(loadCombatAuthored(m),m.file));
 if(window.PIPO_R12?.enabled)tasks.push(window.PIPO_R12.prepare(names,index));
  if(index===3)tasks.push(loadRiverArt());
 if(index===4)tasks.push(loadRadioArt());
 // Concept art is never mixed with an actor's complete animation sheet.
 return tasks;
}
async function launchLevel(index,carryPower=false){
 if(scene===SCENE.LOADING)return;
 if(!Number.isInteger(index)||index<0||index>=WORLD_INFO.length)return;
 const target=index,retainedPower=carryPower&&scene===SCENE.CLEARED&&target===worldIndex+1?player?.powerType:'';scene=SCENE.LOADING;
 panel(`<div class="eyebrow">PREPARANDO ${WORLD_INFO[target].short}</div><div class="main-title" style="font-size:52px">CARGANDO</div><p id="load-progress">0%</p>`);
 const tasks=worldAssetTasks(target),total=tasks.length;let done=0;
 try{
  await Promise.all(tasks.map(async task=>{await task;done++;const el=$('#load-progress');if(el)el.textContent=Math.round(done/total*100)+'%'}));
  startLevel(target,retainedPower);
 }catch(error){
  console.error(error);scene=SCENE.MENU;
  panel(`<div class="eyebrow">NO SE PUDO CARGAR EL MUNDO</div><h2 class="main-title" style="font-size:45px">INTÉNTALO DE NUEVO</h2><p>${String(error.message||error).replace(/[<>]/g,'')}</p><div class="panel-buttons">${btn('↻ REINTENTAR','world','',`data-world="${target}"`)}${btn('⌂ MENÚ','menu','secondary')}</div>`);
 }
}

// Only the menu backdrop and compact HD atlas block first paint. Native sheets,
// bosses and the full-color atlas load after the player chooses a world.
async function loadArt(){ui.panel.innerHTML='<div class="eyebrow">LA RADIO ESTÁ SINTONIZANDO...</div><div class="main-title" style="font-size:52px">CARGANDO</div><p id="load-progress">0%</p>';
 const mf=window.PIPO_MANIFEST || await fetch('assets/sprites/manifest.json').then(r=>{if(!r.ok)throw new Error('No se encontró el manifiesto');return r.json()});manifest={...mf,caiman:{frameWidth:62,frameHeight:32,animations:CAIMAN_ART.animations}};
 if(window.PIPO_R12?.enabled)await window.PIPO_R12.prepare(['pipo','gallina'],0);
 await Promise.all([r4Load,r4RosterLoad,loadTerrainV7(),loadTileAsset(0),loadBackgroundAsset(0),...['pipo','gallina'].map(loadSpriteAsset),requireActorArt(loadPipoAuthored(),'Pipo'),loadPipoMoveV6(),loadMountainV8('pipo'),loadMountainV8('gallina'),loadMotionV6('pipo'),loadMotionV6('gallina'),requireActorArt(loadCombatAuthored(ENEMY_AUTHORED),'enemigos')]);
}
const ANIM_ALIASES={swim_idle:['jump_loop'],swim_move:['jump_loop'],swim_up:['jump_start'],swim_down:['fall'],warn:['warn','hide','accelerate','awaken','attack'],look:['look','awaken','idle'],run:['run','walk','attack'],attack:['attack','ground_slam','dive','stretch'],talk:['talk','look','idle']};
function resolveAnimation(name,state){
 if(name==='pipo'&&state==='swim_move')state='swim_forward';
 if(name==='pipo'&&PIPO_MOVE_V6.animations[state])return state;
 if(RIVER_ART.actors[name]?.animations[state])return state;
 if(name==='radioloco'&&RADIO_ART.animations[state])return state;
 if(MOUNTAIN_V8[name]?.animations[state])return state;
 const a=manifest[name]?.animations||{};
 if(a[state])return state;
 return (ANIM_ALIASES[state]||[]).find(k=>a[k])||'idle';
}
function authoredFrameIndex(state,clock){
 const a=PIPO_AUTHORED.animations[state];
 if(!a)return 0;
 const native=manifest.pipo.animations[state],t=Math.max(0,clock);
 if(state==='attack_chancla'||state==='throw_chancla'){
  const starts=[0,.07,.14,.22,.42];
  let i=0;while(i+1<starts.length&&t+1e-6>=starts[i+1])i++;return i;
 }
 const fps=state==='run'||state==='walk'||state==='run_rice'?12:8;
 const step=Math.floor(t*fps);
 return native.loop?step%a.frames:Math.min(a.frames-1,step);
}
function drawPipoAuthored(context,state,center,bottom,flip,scale,alpha,clock){
 if((save.graphicsMode!=='hd'&&window.PIPO_REBUILT_NATIVE)||!pipoAuthored)return false;
 const resolved=resolveAnimation('pipo',state),m=PIPO_AUTHORED,a=m.animations[resolved];
 if(!a)return false;
 const f=authoredFrameIndex(resolved,clock),k=m.scale*scale/(VISUAL_METRICS.pipo?.scale||1);
 const dx=flip?(m.anchorX-m.frameWidth)*k:-m.anchorX*k,dy=-m.anchorY*k;
 context.save();context.globalAlpha=alpha;context.translate(Math.round(center),Math.round(bottom));
 if(flip){
  context.scale(-1,1);
  context.drawImage(pipoAuthored,f*m.frameWidth,a.row*m.frameHeight,m.frameWidth,m.frameHeight,-m.anchorX*k,dy,m.frameWidth*k,m.frameHeight*k);
 }else context.drawImage(pipoAuthored,f*m.frameWidth,a.row*m.frameHeight,m.frameWidth,m.frameHeight,dx,dy,m.frameWidth*k,m.frameHeight*k);
 context.restore();return true;
}
function nativeRatio(name){return sprites[name]?.src?.includes('/animation2x/')?2:1}
function drawActorSheet(context,name,state,x,y,flip=false,scale=1,alpha=1,clock=frameClock){
 const img=sprites[name],m=manifest[name];if(!m)return false;
 const center=x+m.frameWidth*scale*.5,bottom=y+m.frameHeight*scale;
 const resolved=resolveAnimation(name,state);
 if(!RIVER_ART.actors[name]?.animations[state]&&window.PIPO_R12?.actor(context,name,state,center,bottom,flip,alpha,clock,VISUAL_METRICS[name],m,scale))return true;
 if(name!=='radioloco'&&!RIVER_ART.actors[name]?.animations[state]&&drawMountainV8(context,name,state,center,bottom,flip,alpha,clock))return true;
 if(name!=='radioloco'&&!RIVER_ART.actors[name]?.animations[state]&&drawMotionV6(context,name,resolved,center,bottom,flip,alpha,clock,scale/(VISUAL_METRICS[name]?.scale||1)))return true;
 if(name==='caiman'){if(!img)return false;const a=CAIMAN_ART.animations[state]||CAIMAN_ART.animations.idle,step=Math.floor(Math.max(0,clock)*a.fps),f=a.start+(a.loop?step%a.frames:Math.min(step,a.frames-1)),k=CAIMAN_ART.scale;context.save();context.globalAlpha=alpha;context.translate(Math.round(center),Math.round(bottom));if(flip)context.scale(-1,1);context.drawImage(img,f%CAIMAN_ART.columns*96,Math.floor(f/CAIMAN_ART.columns)*56,96,56,-48*k,-50*k,96*k,56*k);context.restore();return true;}
 if(name==='radioloco'&&drawRadioActor(context,state,center,bottom,flip,alpha,clock))return true;
 if(RIVER_ART.actors[name]?.animations[state])return drawRiverActor(context,name,state,center,bottom-m.frameHeight*scale*.5,flip,alpha,clock);
 if(name==='pipo'&&pipoMoveImage&&PIPO_MOVE_V6.animations[state]){const a=PIPO_MOVE_V6.animations[state],step=Math.floor(Math.max(0,clock)*a.fps),f=a.loop?step%a.frames:Math.min(step,a.frames-1),k=PIPO_AUTHORED.scale*scale/VISUAL_METRICS.pipo.scale;context.save();context.globalAlpha=alpha;context.translate(Math.round(center),Math.round(bottom));if(flip)context.scale(-1,1);context.drawImage(pipoMoveImage,f*176,a.row*144,176,144,-80*k,-132*k,176*k,144*k);context.restore();return true;}
 if(name==='pipo'&&drawPipoAuthored(context,state,center,bottom,flip,scale,alpha,clock))return true;
 if(drawNPCAuthored(context,name,state,center,bottom,flip,scale,alpha,clock))return true;
 if(drawCombatAuthored(context,name,state,center,bottom,flip,scale,alpha,clock))return true;
 if(!img)return false;
 const data=m.animations[resolveAnimation(name,state)]||Object.values(m.animations)[0],step=Math.floor(Math.max(0,clock)*data.fps);
 let f=data.loop===false?Math.min(data.frames-1,step):step%data.frames;
 const ww=m.frameWidth,hh=m.frameHeight,k=nativeRatio(name);if(!Number.isFinite(f))f=0;
 const baseline=VISUAL_METRICS[name]?.idleVisibleBounds?.[3]??hh;
 context.save();context.globalAlpha=alpha;context.translate(Math.round(center),Math.round(bottom));
 if(flip)context.scale(-1,1);
 context.drawImage(img,f*ww*k,data.row*hh*k,ww*k,hh*k,-ww*scale*.5,-baseline*scale,ww*scale,hh*scale);
 context.restore();return true;
}
function sprite(name,state,x,y,flip=false,scale=1,alpha=1,clock=frameClock){return drawActorSheet(ctx,name,state,x,y,flip,scale,alpha,clock)}
function drawEnemyR12(context,name,state,x,y,flip,scale,alpha,mode,progress){
 const m=manifest[name];if(!m)return false;
 return !!window.PIPO_R12?.enemyActor(context,name,state,mode,progress,x+m.frameWidth*scale*.5,y+m.frameHeight*scale,flip,alpha,VISUAL_METRICS[name],m,scale);
}
// Visual-only state adapter; V8 owns all gameplay events.
function drawCompleteR12(context,name,state,center,bottom,flip,scale,alpha,clock,progress=null){
 if(!window.PIPO_R12?.completeEnabled)return false;
 return window.PIPO_R12.completeActor(context,name,state,center,bottom,flip,alpha,clock,progress,VISUAL_METRICS[name],manifest[name],scale);
}
function completeVisual(entity,name,state,clock){
 let progress=null;
 if(name==='roca'&&entity.alive&&!(entity.invuln>0)){
  if(entity.combatMode==='attack')state='fall';
  else if(entity.combatMode==='roll')state='roll';
  else if(entity.combatMode==='recover'){state='recover';progress=(entity.combatElapsed||0)/.8;}
  else if(['warn','rollwarn'].includes(entity.combatMode))progress=(entity.combatElapsed||0)/(entity.combatMode==='warn'?.45:.50);
 }
 if(name==='caiman'){
  if(entity.landMode==='attack')progress=(.60-entity.landTimer)/.60;
  else if(entity.landMode==='warn')progress=(.50-entity.landTimer)/.50;
  else if(entity.landMode==='recover')progress=(.67-entity.landTimer)/.67;
 }
 if(name==='cocodrilo'){
  if(entity.attackTime>0&&['water_charge','water_bite','water_recover'].includes(state)){state='water_bite';progress=(.64-entity.attackTime)/.64;}
  else if(state==='water_warn')progress=(.42-entity.warn)/.42;
  else if(state==='water_recover')progress=(.32-(entity.recoverTime||0))/.32;
 }
 if(name==='gallinagigante'){
  if(state==='warn')progress=(.70-entity.warning)/.70;
  else if(state==='eggs')progress=(.90-entity.actionFx)/.90;
  else if(['jump','attack'].includes(state))progress=(.60-entity.leap)/.60;
  else if(state==='land')progress=(.30-entity.actionFx)/.30;
  else if(state==='phase')progress=(1.55-entity.phaseFx)/1.55;
 }
 if(name==='radioloco'&&entity.mode==='execute')progress=entity.elapsed/Math.max(.001,entity.elapsed+entity.timer);
 if(name==='radioloco'&&entity.mode==='telegraph')return null;
 return {state,clock,progress};
}
function renderActorSample(canvas,name,state,clock,flip=false,original=false,phase=1,enemyPhase=null){
 const oldPreview=previewOriginalMotion,oldV7=previewV7Motion,oldPhase=previewMountainPhase;previewOriginalMotion=original===true;previewV7Motion=original==='v7';previewMountainPhase=clamp(phase,1,3);
 try{
 const m=manifest[name],metric=VISUAL_METRICS[name];if(!m||!metric)return false;
 const context=canvas.getContext('2d');context.imageSmoothingEnabled=false;context.clearRect(0,0,canvas.width,canvas.height);
 const water=!!RIVER_ART.actors[name]?.animations[state],bottom=water?canvas.height/2+(SIZES[name]?.[1]||m.frameHeight)/2:canvas.height-20;
 if(!original&&drawCompleteR12(context,name,state,canvas.width/2,bottom,flip,metric.scale,1,clock,enemyPhase?.progress??null))return true;
 if(water)return drawRiverActor(context,name,state,canvas.width/2,canvas.height/2,flip,1,clock);
 const x=canvas.width/2-m.frameWidth*metric.scale/2,y=canvas.height-20-m.frameHeight*metric.scale;
 if(enemyPhase&&drawEnemyR12(context,name,state,x,y,flip,metric.scale,1,enemyPhase.mode,enemyPhase.progress))return true;
 return drawActorSheet(context,name,state,x,y,flip,metric.scale,1,clock);
 }finally{previewOriginalMotion=oldPreview;previewV7Motion=oldV7;previewMountainPhase=oldPhase;}
}
function animationPreviewGeometry(name,state,t,flip=false){
 const size=SIZES[name];if(!size)return null;
 const [w,h]=size,water=!!RIVER_ART.actors[name]?.animations[state],x=-w/2,y=water?-h/2:-h,dir=flip?-1:1;
 const entity={type:name,x,y,w,h,dir,attackDir:dir,alive:true};
 const body=name==='pipo'?playerHurtBox(entity,water?'swim':['slide','crouch'].includes(state)?'low':'stand'):enemyBody(entity);
 const duration=animationClipDuration(name,state)||1,t0=Math.max(0,t);
 const attacks=[];
 if(ENEMY_COMBAT[name]||name==='roca'){const c=ENEMY_COMBAT[name],kind=state==='ground_slam'?'slam':state==='tail'?'tail':state==='dive'?'dive':name==='roca'?'drop':name==='monogigante'?'punch':c?.kind;if(['attack','ground_slam','tail','dive','stretch'].includes(state)){const e={...entity,type:name,combatMode:'attack',combatAttack:kind,attackDir:dir,combatElapsed:t0/Math.max(.001,duration)*(c?.active||2),combatTimer:(c?.active||2)*(1-t0/Math.max(.001,duration)),vy:1};attacks.push({...enemyStrikeBox(e),active:enemyStrikeActive(e),label:kind});}}
 if(name==='pipo'&&['attack_chancla','swim_attack'].includes(state)){
  const e={...entity,attackFlash:.64-t0};attacks.push({...playerAttackBox(e),active:t0>=.22&&t0<.26,label:'chancla'});
 }
 if(name==='caiman'&&['bite','tail_attack'].includes(state)){
  const e={...entity,landAttack:state,landMode:'attack',landTimer:.60-t0,biteDone:false};attacks.push({...caimanHitBox(e),active:caimanHitActive(e),label:state==='bite'?'mordida':'cola'});
 }
 if(name==='cocodrilo'&&['water_charge','water_bite'].includes(state)){
  // water_bite playback uses a faster local clip clock, as in drawActor.
  const elapsed=state==='water_bite'?.17+t0/1.7:t0,e={...entity,attackTime:.64-elapsed,warn:0};
  attacks.push({...aquaticBiteBox(e),active:aquaticBiteActive(e),label:'mordida'});
 }
 return {water,body,attacks,duration};
}
function animationClipDuration(name,state){
 if(MOUNTAIN_V8[name]?.animations[state])return MOUNTAIN_V8[name].animations[state].duration;
 if(MOTION_V6[name]?.animations[state])return MOTION_V6[name].animations[state].duration;
 if(name==='pipo'&&PIPO_MOVE_V6.animations[state]){const a=PIPO_MOVE_V6.animations[state];return a.frames/a.fps;}
 const aquatic=RIVER_ART.actors[name]?.animations[state];
 if(aquatic)return aquatic.frames.length/aquatic.fps;
 const radio=name==='radioloco'&&(RADIO_ART.animations[RADIO_LEGACY[state]||state]);
 if(radio)return radio.frames.length/radio.fps;
 const a=manifest[name]?.animations[state];if(!a)return 0;
 if(name==='pipo'&&PIPO_AUTHORED.animations[state]&&save.graphicsMode==='hd'){
  const f=PIPO_AUTHORED.animations[state].frames;return f/(['run','walk','run_rice'].includes(state)?12:8);
 }
 if(NPC_AUTHORED.actors[name]?.animations[state]&&save.graphicsMode==='hd')return NPC_AUTHORED.actors[name].animations[state].length/a.fps;
 if(name==='caiman')return a.frames/a.fps;
 const c=combatDefinition(name)?.actors[name]?.animations[state];
 if(c&&save.graphicsMode==='hd')return c.length/Math.max(4,a.fps*c.length/a.frames);
 return a.frames/a.fps;
}
function animationTime(entity,name,state,clock=frameClock){
 const resolved=resolveAnimation(name,state);
 if(entity._animState!==resolved||!Number.isFinite(entity._animStart)){
  // Preserve the normalized stride phase on walk/run changes rather than
  // restarting at the first footfall. Attacks and one-shots restart normally.
  const moving=new Set(['walk','run','run_rice']);
  const previous=entity._animState;
  let offset=0;
  if(moving.has(previous)&&moving.has(resolved)&&Number.isFinite(entity._animStart)){
   const from=animationClipDuration(name,previous),to=animationClipDuration(name,resolved);
   if(from>0&&to>0)offset=((Math.max(0,clock-entity._animStart)%from)/from)*to;
  }
  entity._animState=resolved;entity._animStart=clock-offset;
 }
 return Math.max(0,clock-entity._animStart);
}
function animated(entity,name,state,x,y,flip=false,scale=1,alpha=1){
 const elapsed=animationTime(entity,name,state);
 // Land attacks retain their original synchronized animation clock.
 const combatClip=MOUNTAIN_V8[name]?.animations[state],combatProgress=(entity.combatElapsed||0)/Math.max(.001,(entity.combatElapsed||0)+(entity.combatTimer||0));
 const time=entity.alive===false&&Number.isFinite(entity.deadClock)?deathPlayback(entity,name,state):['attack','warn','roll','rollwarn'].includes(entity.combatMode)?combatClip?combatProgress*combatClip.duration:entity.combatElapsed||0:name==='pipo'&&state==='brake'?Math.max(0,.50-entity.brakeTime):name==='caiman'&&entity.landMode==='attack'?Math.max(0,.60-entity.landTimer):name==='caiman'&&entity.landMode==='warn'?Math.max(0,.50-entity.landTimer):name==='pipo'&&['attack_chancla','throw_chancla'].includes(state)&&entity.attackFlash>0?Math.max(0,.64-entity.attackFlash):entity.alive===false&&Number.isFinite(entity.deadClock)?Math.max(0,(entity===level?.boss?2.5:.95)-entity.deadClock):elapsed;
 if(entity.alive&&!(entity.invuln>0)&&drawEnemyR12(ctx,name,state,x,y,flip,scale,alpha,entity.combatMode,combatProgress))return;
 sprite(name,state,x,y,flip,scale,alpha,time);
}
// Unified visual scale: 1 world unit = 1 logical canvas pixel. The PNG is
// bottom-centred over the PHYSICS box so an NPC, cyclist or boss doesn't float.
// Each actor's actual nontransparent pixel height was audited from its PNG.
// Scaling graphics never changes its collision box.
function drawActor(entity,name,state,flip=false,alpha=1,offsetX=0){
 const meta=manifest[name];if(!meta)return;
 const scale=VISUAL_METRICS[name]?.scale||1;
 const pos=visualPosition(entity),center=pos.x+entity.w*.5+offsetX;
 const bottom=pos.y+entity.h-(name==='pipo'?1:0);
 const x=Math.round(center-meta.frameWidth*scale*.5);
 const y=Math.round(bottom-meta.frameHeight*scale);
 if(entity.grounded||entity.on||['mama','dueno','pescador','vendedor','vecino','gato'].includes(name)){
  ctx.save();ctx.fillStyle='rgba(9,16,25,.28)';ctx.fillRect(Math.round(center-entity.w*.32),Math.round(bottom-2),Math.round(entity.w*.64),3);ctx.restore();
 }
 if(name==='pipo'&&drawR4Pipo(entity,state,center,bottom,flip,alpha))return;
 if(name!=='pipo'&&drawR4Actor(entity,name,state,center,bottom,flip,alpha))return;
 if(window.PIPO_R12?.completeEnabled){
  const elapsed=entity.alive===false?deathPlayback(entity,name,state):animationTime(entity,name,state),visual=completeVisual(entity,name,state,elapsed);
  if(visual&&drawCompleteR12(ctx,name,visual.state,center,bottom,flip,scale,alpha,visual.clock,visual.progress))return;
 }
 if(RIVER_ART.actors[name]?.animations[state]){
   let elapsed=animationTime(entity,name,state);
  if(state==='swim_attack')elapsed=Math.max(0,.64-entity.attackFlash);
  if(state==='water_warn')elapsed=.42-entity.warn;
  if(state==='water_charge')elapsed=.64-entity.attackTime;
  if(state==='water_bite')elapsed=Math.max(0,.64-entity.attackTime-.17)*1.7;
  if(state==='water_death')elapsed=deathPlayback(entity,name,state);
  drawRiverActor(ctx,name,state,center,pos.y+entity.h*.5,flip,alpha,elapsed);return;
 }
 animated(entity,name,state,x,y,flip,scale,alpha);
}
function scaleInfo(name){return VISUAL_METRICS[name]||null;}

function spawnParticles(x,y,color,n=8,speed=90,kind=''){if(level&&!visibleRect(x,y,1,1,160))return;const profile=quality();n=Math.max(1,Math.round(n*(profile==='performance'?.45:profile==='balanced'?.78:1)));if(save.accessibility.reducedMotion)n=Math.min(n,3);for(let i=0;i<n;i++){let a=(i/n)*Math.PI*2+Math.random()*.6,sp=speed*(.3+Math.random()*.9);let life=.25+Math.random()*.45;particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-50,life,maxLife:life,size:2+Math.random()*4,color,kind:kind||(color.includes('fff')||color.includes('ffed')?'spark':color.includes('bee')||color.includes('bfe')?'splash':'dust')});}const max=profile==='performance'?55:profile==='balanced'?110:160;if(particles.length>max)particles.splice(0,particles.length-max)}
function quake(amount){if(!save.reduceShake&&!save.accessibility.reducedMotion)screenShake=Math.max(screenShake,amount)}

function platform(l,x,y,w,h,kind='ground',attrs={}){let p={x,y,w,h,kind,oneway:kind!=='ground',x0:x,y0:y,dx:0,dy:0,age:0,broken:false,...attrs};l.platforms.push(p);return p;}
function getSurface(l,x){let grounds=l.platforms.filter(p=>!p.broken&&x>=p.x+4&&x<=p.x+p.w-4&&p.kind==='ground');if(!grounds.length)return null;return grounds.sort((a,b)=>a.y-b.y)[0].y}
function enemy(l,type,x,y=null,attrs={}){let s=SIZES[type]||[32,32];if(y===null)y=(getSurface(l,x)||l.info.floor)-s[1];l.enemies.push({type,x,y,w:s[0],h:s[1],startX:x,startY:y,vx:0,vy:0,dir:-1,hp:({gallina:1,perro:2,cangrejo:2,motorista:2,mono:2,iguana:2,serpiente:1,abeja:1,planta:1,cocodrilo:3,caiman:2,roca:2,monogigante:3,abejagigante:3,lata:1,botella:1})[type]||1,alive:true,state:'idle',clock:0,cooldown:0,warn:0,stolen:0,stealCooldown:0,patrol:70,attackTime:0,...attrs});}
function npc(l,type,x,lines,y=null,attrs={}){const h=SIZES[type][1];l.npcs.push({type,x,y:y??((getSurface(l,x)||l.info.floor)-h),w:SIZES[type][0],h,lines,clock:0,walk:0,used:false,...attrs})}
function pickup(l,type,x,y,attrs={}){l.pickups.push({type,x,y,w:SIZES[type][0],h:SIZES[type][1],taken:false,clock:Math.random()*4,...attrs})}
function checkpoint(l,x){l.checkpoints.push({requestedX:x,x,y:0,hit:false,spawnX:null,spawnY:null,support:null});}
// Checkpoints only sit over fixed walkable surfaces, never water or fragile/moving platforms.
function safeCheckpointPosition(l,requestedX){
 const candidates=[];
 for(const p of l.platforms){
  if(!['ground','wood','ledge'].includes(p.kind)||p.broken||p.w<84)continue;
  const min=p.x+12,max=p.x+p.w-48-12;
  if(max<min)continue;
  const x=clamp(requestedX,min,max),y=p.y-48;
  const body={x:x+11,y:y+9,w:26,h:38};
  if(l.water.some(w=>overlap(body,w)))continue;
  if(l.platforms.some(other=>other!==p&&!other.broken&&!['moving','fragile'].includes(other.kind)&&overlap(body,other)))continue;
  const distance=Math.abs(x-requestedX);
  const score=distance+(p.kind==='ground'?0:10)+Math.abs(y-l.info.floor)*.003;
  candidates.push({x,y,p,score});
 }
 candidates.sort((a,b)=>a.score-b.score);
 return candidates[0]||null;
}
function placeCheckpoints(l){
 for(const cp of l.checkpoints){
  const preferred=l.index===4?(cp.requestedX===1500?1350:3652):cp.requestedX;
  const site=safeCheckpointPosition(l,preferred);
  if(!site)throw new Error('No hay terreno seguro para checkpoint '+l.index+': '+cp.requestedX);
  cp.x=site.x;cp.y=site.y;cp.spawnX=site.x;cp.spawnY=site.y;
  cp.support=site.p;cp.supportKind=site.p.kind;
 }
}
function nearestSavedCheckpoint(l,x){
 if(!Number.isFinite(x))return null;
 const c=l.checkpoints.reduce((best,cp)=>Math.abs(cp.requestedX-x)<Math.abs((best?.requestedX??Infinity)-x)?cp:best,null);
 return c&&Math.abs(c.requestedX-x)<=180?c:null;
}
function special(l,type,x,h=75){const y=(getSurface(l,x)||l.info.floor)-h;pickup(l,type,x,y,{secret:true});}
const POWER_TYPES=['cafe','platano','chancla'];
const RANDOM_SPECIALS=new Set([...POWER_TYPES,'key','cd','empanada','specialcoin']);
function randomizeSpecials(l,rng=Math.random){
 const items=l.pickups.filter(c=>RANDOM_SPECIALS.has(c.type)),chosen=[],ordinary=l.pickups.filter(c=>!RANDOM_SPECIALS.has(c.type));
 const powers=[...POWER_TYPES];for(let i=powers.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[powers[i],powers[j]]=[powers[j],powers[i]];}
 let powerIndex=0;
 for(const c of items){
  const original={x:c.x,y:c.y};if(POWER_TYPES.includes(c.type))c.type=powers[powerIndex++%powers.length];
  const w=c.w,h=c.h,center=original.x+w/2,water=l.water.find(z=>overlap({...original,w,h},z));
  const candidates=[];
  const valid=(x,y)=>{
   const box={x,y,w,h};
   if(x<200||x+w>l.info.width-100||y<25||y+h>l.info.height-12)return false;
   if(l.goal&&Math.abs(x+w/2-(l.goal.x+l.goal.w/2))<120)return false;
   if(l.boss&&Math.abs(x+w/2-(l.boss.x+l.boss.w/2))<150)return false;
   if(l.checkpoints.some(cp=>Math.abs(x+w/2-(cp.spawnX+24))<75&&Math.abs(y-cp.spawnY)<110))return false;
   if(l.platforms.some(p=>!p.broken&&overlap(box,p)))return false;
   if(l.enemies.some(e=>overlap({x:x-16,y:y-12,w:w+32,h:h+24},e)))return false;
   if(ordinary.some(q=>overlap({x:x-5,y:y-5,w:w+10,h:h+10},q))||chosen.some(q=>overlap({x:x-5,y:y-5,w:w+10,h:h+10},q)))return false;
   if(water)return x>=water.x+16&&x+w<=water.x+water.w-16&&y>=water.y+12&&y+h<=water.y+water.h-12;
   return !l.water.some(z=>overlap(box,z));
  };
  if(water){
   for(let x=water.x+24;x+w<water.x+water.w-24;x+=32)for(let y=water.y+20;y+h<water.y+water.h-16;y+=28)if(valid(x,y))candidates.push({x,y});
  }else{
   for(const p of l.platforms){
    if(p.broken||!['ground','ledge','wood'].includes(p.kind)||p.submerged||p.radioArena||p.radioOptional)continue;
    for(let x=p.x+20;x+w<=p.x+p.w-20;x+=32)for(const rise of [44,72]){const y=p.y-h-rise;if(valid(x,y))candidates.push({x,y});}
   }
  }
  const local=candidates.filter(q=>Math.abs(q.x+w/2-center)<=360);
  const pool=local.length?local:candidates;
  if(pool.length){const q=pool[Math.floor(rng()*pool.length)];c.x=q.x;c.y=q.y;c.randomized=true;}
  else c.randomized=false;
  chosen.push(c);
 }
 return items;
}
function buildLevel(index,rng=Math.random){const info=WORLD_INFO[index],l={index,info,time:0,platforms:[],enemies:[],pickups:[],npcs:[],checkpoints:[],boss:null,goal:null,water:[],waterFx:[],decor:[],ambient:[],wind:0};
 if(index===0){
  platform(l,0,460,info.width,90);
  for(let x=340;x<3950;x+=570){platform(l,x,342+((Math.floor((x-340)/570)%3)*18),190,18,'ledge');platform(l,x+255,401,96,16,'ledge');}
  checkpoint(l,1440);checkpoint(l,2880);
  ['gallina','perro','cangrejo','gallina','motorista','perro','cangrejo','motorista','gallina','perro','cangrejo'].forEach((t,i)=>enemy(l,t,520+i*335,null,{patrol:105}));
  npc(l,'mama',185,[['Mamá','Pipo, ven a buscar el arroz antes de que se enfríe.'],['Pipo','¡Sí, mami! Ahora mismo vuelvo.']],null,{intro:true});
  npc(l,'vendedor',1050,[['Vendedor','¡Corre, muchacho! ¡Una gallina me está cobrando fiado!']]);
  npc(l,'vecino',2410,[['Vecino','¡Hasta los perros aprendieron a montar bicicleta!']]);
  special(l,'cafe',780,130);special(l,'key',1120,155);special(l,'cd',2280,115);special(l,'empanada',3530,155);
  l.goal={x:4150,y:392,w:90,h:68,label:'AL COLMADO'};
 }else if(index===1){
  platform(l,0,460,info.width,90);
  for(let x=360;x<3640;x+=470){platform(l,x,390,184,18,'ledge');platform(l,x+200,320,120,18,'ledge');platform(l,x+78,246,85,17,'ledge');}
  for(let x=800;x<3450;x+=820){platform(l,x,425,125,22,'moving',{axis:'x',range:65,speed:.85});platform(l,x+210,360,120,19,'fragile');}
  checkpoint(l,1330);checkpoint(l,2590);
  ['lata','botella','gallina','lata','botella','gallina','lata','botella','gallina'].forEach((t,i)=>enemy(l,t,480+i*312,t==='lata'?315:null,{patrol:90}));
  npc(l,'dueno',1020,[['Dueño del colmado','¡Esa gallina me está dejando el negocio en números rojos!'],['Dueño del colmado','La radio está sonando cerca del río.']],null,{chasing:true});
  npc(l,'gato',1710,[['Pipo','¡Hasta el gato está cobrando en la caja!']]);
  special(l,'cafe',760,200);special(l,'chancla',2140,240);special(l,'key',1500,200);special(l,'cd',2910,185);special(l,'empanada',3430,190);
  l.boss={type:'gallinagigante',x:3680,y:364,w:96,h:96,hp:3,maxHp:3,alive:true,phase:1,cooldown:1.2,invuln:0,clock:0,state:'idle',dir:-1,warning:0,attack:0};
  l.goal={x:3985,y:384,w:90,h:70,label:'AL MONTE',bossGate:true};
 }else if(index===2){
  for(let x=0;x<info.width;){const gap=(x>500&&x<4150&&Math.floor(x/530)%2===1)?94:0;const len=Math.min(520-gap,info.width-x);platform(l,x,462,len,80);if(gap){platform(l,x+len+10,423,Math.max(65,gap-10),15,'ledge');}x+=520;}
  for(let x=440;x<4100;x+=430){platform(l,x,365,160,16,'ledge');platform(l,x+220,302,116,16,'ledge');}
  checkpoint(l,1480);checkpoint(l,3000);
  ['mono','iguana','serpiente','abeja','planta','mono','iguana','abeja','serpiente','mono','planta','abeja'].forEach((t,i)=>enemy(l,t,540+i*310,t==='abeja'?310:null));
  npc(l,'vecino',630,[['Vecino','Si un mono te quita una moneda, ¡corre detrás de él!']]);
  special(l,'platano',1120,195);special(l,'chancla',3190,170);special(l,'key',930,185);special(l,'cd',2400,150);special(l,'empanada',3740,170);
  l.goal={x:4325,y:395,w:90,h:67,label:'AL RÍO'};
 }else if(index===3){
  // Continuous solid banks and a submerged riverbed. The water is a volume, not a pit.
  platform(l,0,464,520,226);platform(l,4160,464,390,226);
  platform(l,520,628,3640,62,'ground',{submerged:true});
  const structures=[[600,445,115,'log'],[785,439,95,'rock'],[1000,435,105,'rock'],[1360,420,190,'island'],[1740,445,120,'log'],[2040,423,240,'dock'],[2480,437,120,'rock'],[2850,420,190,'island'],[3260,444,115,'log'],[3610,435,110,'rock'],[3950,445,130,'log']];
  for(const [x,y,w,style] of structures)platform(l,x,y,w,style==='island'?35:style==='rock'?27:20,style==='log'?'moving':style==='rock'?'ledge':'wood',{riverStyle:style,axis:'x',range:style==='log'?11:0,speed:.65});
  const river={x:520,y:464,w:3640,h:164,swimmable:true};l.water.push(river);
  checkpoint(l,1420);checkpoint(l,2910);
  ['cocodrilo','abeja','cocodrilo','abeja','cocodrilo','abeja','cocodrilo','abeja'].forEach((t,i)=>{
   const x=t==='cocodrilo'?[690,1800,2520,3650][i/2]:[1150,1910,2700,4040][(i-1)/2];
   if(t==='cocodrilo')enemy(l,t,x,river.y+9,{patrol:165,aquatic:true,waterZone:river,homeMin:Math.max(river.x+8,x-165),homeMax:Math.min(river.x+river.w-SIZES.cocodrilo[0]-8,x+165)});
   else enemy(l,t,x,320,{patrol:35});
  });
  // Dedicated dry territories: banks and a raised rock, away from checkpoints.
  for(const [x,min,max,sy] of [[350,245,438,464],[2500,2488,2530,437],[4300,4190,4390,464]])enemy(l,'caiman',x,sy-32,{terrestrial:true,homeMin:min,homeMax:max,groundY:sy,landMode:'patrol',landTimer:0,biteDone:false});
  npc(l,'pescador',2115,[['Pescador','La radio está en la montaña.'],['Pipo','¿Y cómo tú sabes?'],['Pescador','Porque yo la escuché.'],['Pipo','¿Y por qué no la apagaste?'],['Pescador','Porque yo estaba pescando.']],375);
  pickup(l,'cafe',910,515);pickup(l,'platano',2980,372);pickup(l,'key',1200,540,{secret:true});pickup(l,'cd',2740,560,{secret:true});pickup(l,'empanada',3790,535,{secret:true});
  // Optional submerged coin trails guide the alternate swimming route.
  for(let x=885;x<4010;x+=265){for(let j=0;j<3;j++)pickup(l,'coin',x+j*27,528+((x/265|0)%2)*37,{aquatic:true});}
  l.goal={x:4380,y:395,w:90,h:67,label:'A LA MONTAÑA'};
 }else {
  for(let i=0;i<7;i++){let x=i*520,y=1500-i*85,w=Math.min(555,info.width-x);platform(l,x,y,w,130,'ground');if(i>0)platform(l,x+26,y-90,130,18,'ledge');if(i%2===0&&i<8)platform(l,x+310,y-135,150,19,'moving',{axis:i%4===0?'y':'x',range:38,speed:.95});if(i%3===0)platform(l,x+410,y-190,92,17,'fragile');}
  const arena={left:3780,right:5010,floor:905,minX:3900,maxX:4800};l.arena=arena;
  platform(l,3500,948,160,100,'ground',{arenaApproach:true});
  platform(l,3640,arena.floor,1460,130,'ground',{radioArena:true});
  platform(l,3970,arena.floor-110,140,18,'ledge',{radioOptional:true});
  platform(l,4630,arena.floor-110,140,18,'ledge',{radioOptional:true});
  checkpoint(l,1500);checkpoint(l,3090);
  ['roca','monogigante','abejagigante','roca','monogigante','abejagigante','roca','abejagigante','monogigante'].forEach((t,i)=>{let x=i===8?3420:570+i*390,y=(getSurface(l,x)||900)-(SIZES[t][1]);if(t==='roca')y-=130;if(t==='abejagigante')y-=85;enemy(l,t,x,y,{patrol:40,...(i===8?{arenaGuard:true}:{})});});
  special(l,'cafe',1080,150);special(l,'chancla',2920,155);special(l,'key',780,145);special(l,'cd',2370,190);special(l,'empanada',3630,230);
  l.wind=.18;
  l.boss={type:'radioloco',x:4350,y:arena.floor-96,w:100,h:96,hp:12,maxHp:12,alive:true,phase:1,invuln:0,clock:0,state:'idle',dir:-1,warning:0,mode:'inactive',timer:0,elapsed:0,attackIndex:0,history:[],activeTime:0,hazards:[],vulnerable:false};
  l.goal={x:4980,y:arena.floor-80,w:75,h:80,label:'APAGAR LA RADIO',bossGate:true};
 }
 // Common coin trails, secret golden coins, and active checkpoint flags.
 const stride=index<2?82:135;
 for(let x=225;x<info.width-185;x+=stride){let support=getSurface(l,x),top=support??(index===3?423:info.floor);if(index===3&&x>520&&x<4160){const p=l.platforms.find(p=>p.riverStyle&&x>=p.x+12&&x<=p.x+p.w-12);top=p?p.y:550;}if(index===4&&support===null)continue;let y=top-50-(Math.round(x/stride)%4===1?25:0);if(y>30)pickup(l,'coin',x,y);}
 [680,info.width*.49,info.width*.78].forEach((x,i)=>{let yy=getSurface(l,x)||info.floor; if(index===3&&x>520&&x<4160)yy=690;pickup(l,'specialcoin',x,yy-145-i%2*27,{secret:true})});
 if(index===4){l.goal.y=l.arena.floor-80;l.boss.y=l.arena.floor-l.boss.h;}
 placeCheckpoints(l);
 randomizeSpecials(l,rng);
 return l;
}

// Water detection uses the logical body, independent of sprite resolution.
function swimmingWater(actor){
 const body=actor.box();
 return level?.water.find(w=>w.swimmable&&overlap(body,w)&&body.y+body.h>w.y+(actor.swimming?1:5))||null;
}
class Pipo {
 constructor(x,y){this.x=x;this.y=y;this.w=48;this.h=48;this.vx=0;this.vy=0;this.dir=1;this.grounded=false;this.on=null;this.coyote=0;this.buffer=0;this.extraJump=false;this.hp=6;this.invuln=0;this.attackCd=0;this.attackFlash=0;this.attackHitDone=true;this.landTime=0;this.powerType='';this.wet=0;this.swimming=false;this.swimExit=0;this.swimTime=0;this.swimTurn=0;this.swimWater=null;this.wakeTimer=0;this.walkClock=0;this.brakeTime=0;this.autoRun=0;this.standing=false;this.hitTime=0;this.interactAnimUntil=0;this.slideTime=0;}
 box(){return {x:this.x+11,y:this.y+9,w:26,h:38}}
 center(){return {x:this.x+24,y:this.y+26}}
 setPower(type){if(!POWER_TYPES.includes(type))return;if(this.powerType!==type)this.clearPower(false);this.powerType=type;audio.fx('power');showTip(({cafe:'☕ CAFÉ TURBO · ¡A CORRER!',platano:'🍌 PLÁTANO SALTARÍN · DOBLE SALTO',chancla:'🩴 CHANCLA SUPREMA · BUMERÁN'})[type],3);spawnParticles(this.x+22,this.y+25,'#ffda6c',18,130)}
 clearPower(notify=true){if(!this.powerType)return;this.powerType='';for(const p of projectiles)if(p.own==='player'&&p.type==='chancla')p.dead=true;if(notify)showTip('¡PERDISTE EL POWER-UP!',1.5);}
 hurt(dmg=1,sourceX=null){if(this.invuln>0||scene!==SCENE.PLAY||!Number.isFinite(dmg)||dmg<=0||this.hp<=0)return;this.hp=Math.max(0,this.hp-dmg);this.clearPower();this.invuln=1;this.hitTime=.3;this.attackFlash=0;this.attackHitDone=true;this.vy=-225;this.vx=(sourceX===null? -this.dir:Math.sign(this.x-sourceX)||1)*195;spawnParticles(this.x+24,this.y+22,'#ffeded',14,110);audio.fx('damage');quake(8);if(this.hp<=0){gameOver();}}
 attack(){
  if(this.attackCd>0||this.hitTime>0||this.hp<=0)return;
  this.attackCd=.64;this.attackFlash=.64;this.attackHitDone=false;this.attackDir=this.dir;this.attackMode=this.powerType==='chancla'?'throw_chancla':'attack_chancla';
 }
 performAttack(){
  if(this.attackHitDone)return;
  this.attackHitDone=true;audio.fx('attack');
  const dir=this.attackDir||this.dir;const px=this.x+24+dir*24,py=this.y+22;
  spawnParticles(px,py,'#ffe3ac',5,75);
  if(this.attackMode==='throw_chancla'){
   projectiles.push({type:'chancla',own:'player',x:px-11.5,y:py,vx:dir*390,vy:-100,life:1.5,returns:false,bounce:0,hit:new Set(),w:23,h:23,clock:0});return;
  }
  const hit=playerAttackBox(this);
  for(const e of level.enemies)if(e.alive&&overlap(hit,enemyBody(e)))damageEnemy(e,1);
  if(level.boss?.alive&&overlap(hit,enemyBody(level.boss)))damageBoss(level.boss);
 }
 setSwimming(w){
  const active=!!w;if(active===this.swimming)return;
  const previous=this.swimWater;this.swimming=active;this.swimWater=w;this.swimTime=0;this.swimTurn=0;this._animState=null;this.buffer=0;this.coyote=0;this.slideTime=0;
  if(active){this.grounded=false;this.on=null;this.vy=clamp(this.vy,-145,135);this.vx=clamp(this.vx,-140,140);this.extraJump=false;this.landTime=0;addRiverFx('splash',this.x+24,w.y,this.dir);audio.fx('splash');}
  else if(previous&&this.y<previous.y){addRiverFx('splash',this.x+24,previous.y,this.dir);audio.fx('splash');}
 }
 update(dt){if(this.invuln>0)this.invuln=Math.max(0,this.invuln-dt);this.attackCd=Math.max(0,this.attackCd-dt);this.attackFlash=Math.max(0,this.attackFlash-dt);this.hitTime=Math.max(0,this.hitTime-dt);this.landTime=Math.max(0,this.landTime-dt);this.slideTime=Math.max(0,this.slideTime-dt);this.brakeTime=Math.max(0,this.brakeTime-dt);
  if(consume('attack'))this.attack();if(!this.attackHitDone&&this.attackFlash<=.42)this.performAttack();
  this.swimExit=Math.max(0,this.swimExit-dt);this.swimTurn=Math.max(0,this.swimTurn-dt);
  let water=this.swimExit>0?null:swimmingWater(this);
  this.setSwimming(water);
  const jumpPressed=consume('jump');
  if(!water&&jumpPressed)this.buffer=save.accessibility.assistJump?.20:.12;this.buffer=Math.max(0,this.buffer-dt);
  if(this.grounded){this.coyote=save.accessibility.assistJump?.20:.1;this.extraJump=false;}else this.coyote=Math.max(0,this.coyote-dt);
  const double=(this.powerType==='platano'&&!this.extraJump);
  if(!water&&this.buffer>0&&(this.coyote>0||double)){
   if(this.coyote<=0){this.extraJump=true;spawnParticles(this.x+24,this.y+46,'#fcda77',10)}
   this.vy=-JUMP_SPEED;this.grounded=false;this.on=null;this.coyote=0;this.buffer=0;audio.fx('jump');spawnParticles(this.x+24,this.y+45,'#e8d6a6',6,65);
  }
  let direction=(held.right?1:0)-(held.left?1:0);this.autoRun=level.boss?.alive&&level.boss.type==='radioloco'&&level.boss.phase===3&&level.boss.autoTimer>0?1:0;
  if(this.autoRun&&direction===0)direction=1;
  if(!water&&this.grounded&&!direction&&this.lastMoveDirection&&Math.abs(this.vx)>85)this.brakeTime=.38;
  if(direction||water||!this.grounded||this.hitTime>0||this.attackFlash>0)this.brakeTime=0;
  this.lastMoveDirection=direction;
  if(consume('slide')&&!water&&this.grounded&&direction)this.slideTime=.34;
  if(water){
   this.swimTime+=dt;this.grounded=false;this.on=null;this.buffer=0;this.coyote=0;
   const up=held.jump||jumpPressed,down=held.duck;
   // Near the surface, holding up produces a real leap out of the river.
   if(up&&!down&&this.y+9<=water.y+5&&this.hitTime<=0){
    this.setSwimming(null);water=null;this.swimExit=.26;this.vy=-JUMP_SPEED*.94;this.extraJump=false;
    audio.fx('jump');
   }else if(this.hitTime<=0){
    if(direction&&direction!==this.dir){this.swimTurn=.24;this.dir=direction;}
    const targetX=direction*(this.powerType==='cafe'?165:128);
    this.vx=lerp(this.vx,targetX,Math.min(1,dt*6));
    const targetY=up&&!down?-145:down&&!up?124:clamp((water.y-24-this.y)*3,-65,65);
    this.vy=lerp(this.vy,targetY,Math.min(1,dt*6));
   }else{this.vx*=Math.max(0,1-dt*3);this.vy*=Math.max(0,1-dt*3);}
  }
  if(!water&&this.hitTime<=0){if(direction!==0)this.dir=direction;const speed=PLAYER_SPEED*(this.powerType==='cafe'?1.5:1);const wanted=this.slideTime>0?this.dir*310:direction*speed*(held.duck?.3:1);this.vx=lerp(this.vx,wanted,Math.min(1,dt*(this.grounded?17:9)));}else if(!water)this.vx*=Math.max(0,1-dt*2);
  if(Math.abs(this.vx)<2)this.vx=0;
  if(this.on&&!this.on.broken){this.x+=this.on.dx;this.y+=this.on.dy;}
  this.x+=this.vx*dt;this.x=clamp(this.x,0,level.info.width-48);
  let box=this.box();for(let p of level.platforms){if(p.broken||p.oneway)continue;if(!overlap(box,p))continue;
   if(this.vx>0){this.x=p.x-37;this.vx=0}else if(this.vx<0){this.x=p.x+p.w-11;this.vx=0}box=this.box();}
  const oldBottom=this.y+47,oldTop=this.y+9;
  const lowGravity=(level.boss?.alive && level.boss.gravityTimer>0) ? .53 : 1;
  if(!water)this.vy=Math.min(900,this.vy+GRAVITY*lowGravity*(held.jump&&this.vy<0?.57:1)*dt);
  this.y+=this.vy*dt;box=this.box();let landed=null;
  // Resolve landing in top-to-bottom order; one-way ledges never block ascending.
  if(this.vy>=0){let yHit=Infinity;for(let p of level.platforms){if(p.broken||box.x+box.w<=p.x+2||box.x>=p.x+p.w-2)continue;if(oldBottom<=p.y+9 && box.y+box.h>=p.y && p.y<yHit){landed=p;yHit=p.y;}}
   if(landed){const wasGround=this.grounded;this.y=landed.y-47;this.vy=0;this.grounded=true;this.on=landed;if(!wasGround&&!water){this.landTime=.16;this._animState=null;spawnParticles(this.x+24,this.y+47,worldIndex===3?'#bfeefa':'#d8b780',8,80);audio.fx('land')};if(landed.kind==='fragile'&&landed.crack==null)landed.crack=.5;}
   else{this.grounded=false;this.on=null}
  }else{for(let p of level.platforms){if(p.broken||p.oneway||box.x+box.w<=p.x+2||box.x>=p.x+p.w-2)continue;if(oldTop>=p.y+p.h-3&&box.y<=p.y+p.h){this.y=p.y+p.h-9;this.vy=0;break}}this.grounded=false;this.on=null}
  if(!water&&this.grounded&&Math.abs(this.vx)>10&&Math.random()<.16)spawnParticles(this.x+24,this.y+47,'#d5c29c',1,45);
  this.walkClock+=Math.abs(this.vx)*dt/32;
  if(this.y>level.info.height+75||level.water.some(a=>!a.swimmable&&overlap(this.box(),a))){this.fall();return}
  this.setSwimming(this.swimExit>0?null:swimmingWater(this));
  if(this.swimming){this.grounded=false;this.on=null;}
  if(this.hitTime<=0)for(const e of level.enemies){if(!e.alive||e.aquatic||e.terrestrial||(e.type==='roca'&&e.warn>0))continue;
   if(stompCrosses(this,e,oldBottom)){damageEnemy(e,1);this.vy=-260;this.grounded=false;this.on=null;audio.fx('bounce');break;}
   if(overlap(playerDamageBox(this),enemyBody(e))&&!(e.warn>0)&&!ENEMY_COMBAT[e.type]&&e.type!=='roca')this.hurt(1,e.x);
  }
  // Boss damage is resolved in its own attack window, never as passive contact.
 }
 fall(){this.hp=Math.max(0,this.hp-1);this.clearPower();audio.fx('damage');quake(8);if(this.hp<=0){gameOver();return;}const cp=lastCheckpoint();this.x=cp.x;this.y=cp.y;this.vx=0;this.vy=0;this.grounded=false;this.on=null;this.invuln=1.8;this.buffer=0;this.coyote=0;this.hitTime=0;this.slideTime=0;this.attackFlash=0;this.attackHitDone=true;this.swimming=false;this.swimExit=0;this.swimTime=0;this.swimWater=null;this.swimTurn=0;this.wakeTimer=0;level.waterFx=[];
 cam.x=clamp(this.x-W*.39,0,Math.max(0,level.info.width-W));
 cam.y=clamp(this.y-H*.64,0,Math.max(0,level.info.height-H));
 showTip('¡CUIDADO! VUELVE AL CHECKPOINT',1.5)}
}
function lastCheckpoint(){
 const cp=level.checkpoints.filter(c=>c.hit&&c.support&&!c.support.broken).at(-1);
 if(cp)return {x:cp.spawnX,y:cp.spawnY};
 const start=safeCheckpointPosition(level,100);
 return start?{x:start.x,y:start.y}:{x:100,y:level.info.floor-48};
}
function defeatDuration(e){return e.type==='radioloco'?2.6:e.type==='gallinagigante'?2.5:1.55;}
function deathPlayback(e,name,state){const duration=animationClipDuration(name,state)||1.0;return Math.min(duration,Math.max(0,(1-(e.deadClock||0)/(e.deathDuration||defeatDuration(e)))*duration));}
function enemyRenderState(e){if(!e.alive)return e.aquatic?'water_death':'death';if(e.invuln>0)return e.aquatic?'water_hurt':'hurt';if(e.warn>0)return e.aquatic?'water_warn':e.terrestrial&&r4PreviewEnabled&&r4RosterImages?(e.landAttack==='tail_attack'?'tail_warn':'bite_warn'):'warn';if(e.type==='monogigante'&&e.combatMode==='attack'&&e.combatAttack==='throw')return 'throw';if(e.combatMode==='recover'&&MOUNTAIN_V8[e.type]?.animations.recover)return 'recover';if(e.aquatic)return e.state.startsWith('water_')?e.state:'water_idle';return e.type==='abeja'&&e.state==='attack'?'dive':e.type==='planta'&&e.state==='attack'?'stretch':e.state;}
function damageEnemy(e,d=1){if(!e.alive||e.invuln>0)return;e.hp-=d;e.invuln=.17;e.state='hurt';e.clock=0;if(ENEMY_COMBAT[e.type]||e.type==='roca'){if(e.type==='roca'&&e.combatMode==='patrol'){}else enemyMode(e,'recover',.6);e.strikeDone=true;e.vx=0;}if(e.aquatic){e.warn=0;e.attackTime=0;e.biteDone=true;e.recoverTime=.4;}if(e.terrestrial){e.warn=0;e.attackTime=0;e.biteDone=true;e.landMode='recover';e.landTimer=.55;e.vx=0;}spawnParticles(e.x+e.w/2,e.y+e.h/2,e.type==='gallina'?'#f7e8c9':'#ffd271',11,115);audio.fx('hit');quake(3);if(e.hp<=0){e.alive=false;e.hp=0;e.state=e.aquatic?'water_death':'death';e.deathDuration=defeatDuration(e);e.deadClock=e.deathDuration;e.combatMode='death';e.combatTimer=0;e.combatElapsed=0;e.warn=0;e.attackTime=0;e.strikeDone=true;e.biteDone=true;e.vx=0;e.vy=0;if(e.terrestrial){e.landMode='death';e.landTimer=0;}e._animState=null;if(e.stolen){for(let i=0;i<e.stolen;i++)pickup(level,'coin',e.x+i*13,e.y-16,{autoReturn:true});e.stolen=0;}spawnParticles(e.x+e.w/2,e.y+e.h/2,e.type==='gallina'?'#ffedc7':'#d09a69',16,115,e.type==='gallina'?'feather':'dust')}}
function damageBoss(b){if(!b||!b.alive||b.invuln>0)return;if(b.type==='radioloco'){damageRadio(b);return;}b.hp--;b.invuln=1.25;b.state='hurt';b.phase=4-b.hp;b.cooldown=2;b.phaseFx=1.55;b.warning=0;b.actionFx=0;b.leap=0;quake(13);audio.fx('hit');spawnParticles(b.x+b.w/2,b.y+b.h/2,'#ffda73',27,200);
 if(b.hp<=0){b.hp=0;b.alive=false;b.state='death';b.deathDuration=defeatDuration(b);b.deadClock=b.deathDuration;b.warning=0;b.leap=0;b.actionFx=0;b.phaseFx=0;ui.boss.classList.add('hidden');quake(22);showTip('¡PUM! · ¡JEFE DERROTADO!',3);audio.fx('victory');for(let k=0;k<50;k++)spawnParticles(b.x+Math.random()*b.w,b.y+Math.random()*b.h,['#ffd368','#e5f7be','#ff6e77'][k%3],2,190);for(let i=0;i<15;i++)pickup(level,'coin',b.x+Math.random()*80,b.y+Math.random()*55,{bossDrop:true});}
 else showTip('¡GOLPE '+(3-b.hp)+' DE 3!',1.35);
}
// The bite is a separate front-facing region, never the entire body or tail.
function aquaticBiteBox(e){return r45Box(e,'water_bite',r45CombatFrame(1-e.attackTime/.64),e.dir)||{x:e.dir>0?e.x+36:e.x-12,y:e.y+3,w:24,h:26}}
function aquaticBiteActive(e){const frame=r45CombatFrame(1-e.attackTime/.64);return e.alive&&e.warn<=0&&e.attackTime>0&&frame>=3&&frame<=8;}
function updateAquaticEnemy(e,dt){
 const w=e.waterZone;if(!w)return;
 const dx=player.x+24-(e.x+e.w/2),dy=player.y+27-(e.y+e.h/2);
 const near=player.swimming&&Math.abs(dx)<190&&Math.abs(dy)<100;
 if(e.invuln>0){e.attackTime=0;e.warn=0;e.biteDone=true;e.recoverTime=.35;e.vx*=Math.max(0,1-dt*8);}
 e.recoverTime=Math.max(0,(e.recoverTime||0)-dt);
 if(near&&e.cooldown<=0&&e.warn<=0&&e.attackTime<=0&&e.recoverTime<=0&&Math.abs(dx)<125&&turnEnemy(e,Math.abs(dx)<=8?e.dir:Math.sign(dx))){e.warn=.42;e.cooldown=2.1;e.biteDone=false;audio.fx('warning');
 }
 if(e.warn>0){
  e.warn=Math.max(0,e.warn-dt);e.vx=lerp(e.vx,0,Math.min(1,dt*10));e.state='water_warn';
  if(e.warn===0){e.attackTime=.64;e.recoverTime=.96;e.state='water_charge';}
 }else if(e.attackTime>0){
  const elapsed=.64-e.attackTime;
  e.state=elapsed<.17?'water_charge':elapsed<=.46?'water_bite':'water_recover';
  e.vx=e.dir*(elapsed<.46?152:42);
 }else if(e.recoverTime>0){
  e.vx=lerp(e.vx,0,Math.min(1,dt*9));e.state='water_recover';
 }else{
  const desired=near&&Math.abs(dx)>ENEMY_TRACK_DEADZONE?Math.sign(dx):e.dir;
  const blocked=near&&(Math.abs(dx)<=ENEMY_TRACK_DEADZONE||(e.x<=e.homeMin+2&&dx<0)||(e.x>=e.homeMax-2&&dx>0));
  if(!near){if(e.x<=e.homeMin+2)turnEnemy(e,1);else if(e.x>=e.homeMax-2)turnEnemy(e,-1);}else if(!blocked)turnEnemy(e,desired);
  e.vx=lerp(e.vx,blocked||(near&&desired!==e.dir)?0:e.dir*(near?72:42),Math.min(1,dt*5));e.state=blocked?'water_idle':near?'water_swim':'water_patrol';
 }
 const nx=e.x+e.vx*dt;e.x=clamp(nx,e.homeMin,e.homeMax);
 if(e.x!==nx){if(!near&&e.attackTime<=0&&e.warn<=0)turnEnemy(e,e.x===e.homeMin?1:-1);e.vx=0;}
 const depth=near?clamp(player.y+24-e.h*.65,w.y+4,w.y+w.h-e.h-5):w.y+8+Math.sin(e.clock*2.2)*3;
 e.y=clamp(lerp(e.y,depth,Math.min(1,dt*(near?5:1.6))),w.y+4,w.y+w.h-e.h-4);e.vy=0;
 if(aquaticBiteActive(e)&&!e.biteDone&&player.swimming&&overlap(playerDamageBox(player),aquaticBiteBox(e))){
  e.biteDone=true;audio.fx('bite');player.hurt(1,e.x+e.w/2);
 }
}
const CAIMAN_ATTACK_BOXES={"bite":[{"x":20,"y":-20,"w":13,"h":12},{"x":21,"y":-21,"w":13,"h":15},{"x":22,"y":-22,"w":13,"h":18},{"x":24,"y":-23,"w":13,"h":22},{"x":26,"y":-24,"w":13,"h":24},{"x":27,"y":-23,"w":13,"h":21},{"x":27,"y":-22,"w":13,"h":17},{"x":26,"y":-20,"w":13,"h":13},{"x":24,"y":-20,"w":13,"h":12},{"x":22,"y":-20,"w":13,"h":12},{"x":21,"y":-20,"w":13,"h":12},{"x":20,"y":-20,"w":13,"h":12}],"tail_attack":[{"x":-33,"y":-17,"w":13,"h":9},{"x":-36,"y":-14,"w":16,"h":10},{"x":-38,"y":-14,"w":18,"h":13},{"x":-41,"y":-14,"w":21,"h":14},{"x":-44,"y":-14,"w":24,"h":12},{"x":-45,"y":-14,"w":25,"h":8},{"x":-44,"y":-20,"w":24,"h":12},{"x":-41,"y":-24,"w":21,"h":16},{"x":-38,"y":-26,"w":18,"h":18},{"x":-36,"y":-25,"w":16,"h":17},{"x":-34,"y":-22,"w":14,"h":14},{"x":-33,"y":-17,"w":13,"h":9}]};
function caimanAttackFrame(e){return clamp(Math.floor((.60-e.landTimer+1e-8)*20),0,11);}
function caimanHitBox(e){
 const box=(CAIMAN_ATTACK_BOXES[e.landAttack]||CAIMAN_ATTACK_BOXES.bite)[caimanAttackFrame(e)],dir=e.landAttackDir||e.dir||1;
 return {x:e.x+e.w/2+(dir>0?box.x:-box.x-box.w),y:e.y+e.h+box.y,w:box.w,h:box.h};
}
function caimanHitActive(e){const f=caimanAttackFrame(e);return e.alive&&e.landMode==='attack'&&f>=4&&f<=7&&!e.biteDone;}
function updateCaiman(e,dt){
 const dx=player.x+24-(e.x+e.w/2),dy=Math.abs(player.y+28-(e.y+e.h/2));
 const near=!player.swimming&&dy<58&&Math.abs(dx)<145;
 e.landTimer=Math.max(0,e.landTimer-dt);
 if(e.invuln>0){e.landMode='recover';e.landTimer=.67;e.warn=0;e.vx=0;e.state='hurt';return;}
 if(e.landMode==='patrol'){
  const side=Math.abs(dx)<=10?e.dir:Math.sign(dx),behind=side!==e.dir;
  const tail=near&&behind&&Math.abs(dx)<=48;
  const bite=near&&Math.abs(dx)<=105&&(!behind||(e.turnDelay||0)<=0);
  if(e.cooldown<=0&&(tail||bite)){
   if(!tail)turnEnemy(e,side);
   e.landAttack=tail?'tail_attack':'bite';e.landAttackDir=e.dir;e.landMode='warn';e.landTimer=.50;e.warn=.50;e.biteDone=false;e.vx=0;e._animState=null;audio.fx('warning');
  }else if(near){
   const blocked=(side<0&&e.x<=e.homeMin+.75)||(side>0&&e.x>=e.homeMax-.75);
   e.vx=(!blocked&&Math.abs(dx)>30&&turnEnemy(e,side))?e.dir*68:0;e.state=e.vx?'run':'idle';
  }else{
   if(e.x<=e.homeMin+.5&&e.dir<0)turnEnemy(e,1);else if(e.x>=e.homeMax-.5&&e.dir>0)turnEnemy(e,-1);
   e.vx=e.dir*38;e.state='walk';
  }
 }
 if(e.landMode==='warn'){
  e.warn=e.landTimer;e.vx=0;e.dir=e.landAttackDir;e.state='warn';
  if(e.landTimer<=0){e.landMode='attack';e.landTimer=.60;e.warn=0;e.state=e.landAttack;e._animState=null;}
 }else if(e.landMode==='attack'){
  e.dir=e.landAttackDir;e.state=e.landAttack;
  const f=caimanAttackFrame(e);e.vx=e.landAttack==='bite'&&f>=2&&f<=7?e.dir*120:0;
  if(e.landTimer<=0){e.landMode='recover';e.landTimer=.67;e.cooldown=.65;e.vx=0;e.state='recover';e._animState=null;}
 }else if(e.landMode==='recover'){
  e.vx=0;e.state='recover';if(e.landTimer<=0)e.landMode='patrol';
 }
 e.x=clamp(e.x+e.vx*dt,e.homeMin,e.homeMax);e.y=e.groundY-e.h;e.vy=0;
 if(caimanHitActive(e)&&!player.swimming&&overlap(caimanHitBox(e),playerDamageBox(player))){e.biteDone=true;player.hurt(1,e.x+e.w/2);}
}
// V8: species-specific telegraphs, contact regions and recovery. Physical
// simulation is independent of animation clocks and cannot damage during warnings.
const ENEMY_COMBAT={
 gallina:{speed:44,chase:96,reach:66,warn:.32,active:.32,recover:.54,kind:'peck'},
 perro:{speed:65,chase:112,reach:120,warn:.48,active:.58,recover:.65,kind:'bite'},
 cangrejo:{speed:33,chase:45,reach:65,warn:.43,active:.36,recover:.62,kind:'claw'},
 motorista:{speed:75,chase:75,reach:200,warn:.50,active:.65,recover:.7,kind:'charge'},
 mono:{speed:42,chase:80,reach:48,warn:.38,active:.28,recover:.70,kind:'steal'},
 iguana:{speed:35,chase:60,reach:78,warn:.45,active:.4,recover:.65,kind:'tail'},
 serpiente:{speed:48,chase:75,reach:95,warn:.37,active:.35,recover:.64,kind:'bite'},
 abeja:{speed:35,chase:60,reach:115,warn:.48,active:.55,recover:.75,kind:'dive',fly:true},
 planta:{speed:0,chase:0,reach:65,warn:.50,active:.42,recover:.75,kind:'stretch'},
 lata:{speed:46,chase:65,reach:100,warn:.40,active:.50,recover:.63,kind:'charge',fly:true},
 botella:{speed:55,chase:85,reach:95,warn:.42,active:.45,recover:.64,kind:'charge'},
 monogigante:{speed:29,chase:56,reach:205,warn:.50,active:.58,recover:1.0,kind:'throw'},
 abejagigante:{speed:38,chase:60,reach:180,warn:.65,active:.72,recover:1.15,kind:'dive',fly:true}
};
// Stable facing independent of the render cadence.
const ENEMY_TURN_DELAY=.32,ENEMY_TRACK_DEADZONE=18;
function turnEnemy(e,dir,force=false){
 dir=dir<0?-1:1;if(e.dir===dir)return true;
 if(!force&&(e.turnDelay||0)>0)return false;
 e.dir=dir;e.turnDelay=ENEMY_TURN_DELAY;return true;
}
function enemyPatrolIntent(e,c,near,dx,min,max){
 const deadzone=e.type==='abejagigante'?26:ENEMY_TRACK_DEADZONE;
 if(near){
  const desired=Math.sign(dx)||e.dir;
  if(Math.abs(dx)<=deadzone||(desired<0&&e.x<=min+.75)||(desired>0&&e.x>=max-.75)||(e.edgeBlockedDir===desired&&(e.edgeDelay||0)>0))return 0;
  if(!turnEnemy(e,desired))return 0;
  return e.dir*c.chase;
 }
 if((e.x<=min+.75&&e.dir<0)||(e.x>=max-.75&&e.dir>0)){if(!turnEnemy(e,-e.dir))return 0;}
 if(e.edgeBlockedDir===e.dir&&(e.edgeDelay||0)>0)return 0;
 return e.dir*c.speed;
}
function enemyMode(e,mode,duration){e.combatMode=mode;e.combatTimer=duration;e.combatElapsed=0;e.warn=['warn','rollwarn'].includes(mode)?duration:0;e.attackTime=['attack','roll'].includes(mode)?duration:0;e._animState=null;}
const R45_ATTACK_BOXES={"gallina":{"peck":[{"x":12,"y":-21,"w":8,"h":7},{"x":14,"y":-20,"w":9,"h":8},{"x":16,"y":-18,"w":11,"h":8},{"x":18,"y":-17,"w":11,"h":8},{"x":19,"y":-16,"w":12,"h":8},{"x":19,"y":-15,"w":13,"h":7},{"x":19,"y":-15,"w":13,"h":7},{"x":19,"y":-16,"w":12,"h":8},{"x":18,"y":-17,"w":11,"h":8},{"x":16,"y":-18,"w":11,"h":8},{"x":14,"y":-20,"w":9,"h":8},{"x":12,"y":-21,"w":8,"h":7}]},"perro":{"bite":[{"x":13,"y":-25,"w":15,"h":11},{"x":15,"y":-25,"w":15,"h":13},{"x":18,"y":-25,"w":14,"h":15},{"x":19,"y":-25,"w":15,"h":16},{"x":21,"y":-25,"w":14,"h":17},{"x":21,"y":-25,"w":15,"h":18},{"x":21,"y":-25,"w":15,"h":18},{"x":21,"y":-25,"w":14,"h":17},{"x":19,"y":-25,"w":15,"h":16},{"x":18,"y":-25,"w":14,"h":15},{"x":15,"y":-25,"w":15,"h":13},{"x":13,"y":-25,"w":15,"h":11}]},"cangrejo":{"claw":[{"x":8,"y":-16,"w":6,"h":10},{"x":9,"y":-16,"w":7,"h":10},{"x":10,"y":-16,"w":8,"h":10},{"x":11,"y":-16,"w":9,"h":10},{"x":12,"y":-16,"w":9,"h":10},{"x":12,"y":-16,"w":10,"h":10},{"x":12,"y":-16,"w":10,"h":10},{"x":12,"y":-16,"w":9,"h":10},{"x":11,"y":-16,"w":9,"h":10},{"x":10,"y":-16,"w":8,"h":10},{"x":9,"y":-16,"w":7,"h":10},{"x":8,"y":-16,"w":6,"h":10}]},"motorista":{"charge":[{"x":18,"y":-22,"w":17,"h":20},{"x":18,"y":-22,"w":17,"h":20},{"x":18,"y":-22,"w":17,"h":20},{"x":18,"y":-22,"w":17,"h":20},{"x":18,"y":-22,"w":17,"h":20},{"x":18,"y":-22,"w":17,"h":20},{"x":18,"y":-22,"w":17,"h":20},{"x":18,"y":-22,"w":17,"h":20},{"x":18,"y":-22,"w":17,"h":20},{"x":18,"y":-22,"w":17,"h":20},{"x":18,"y":-22,"w":17,"h":20},{"x":18,"y":-22,"w":17,"h":20}]},"mono":{"steal":[{"x":6,"y":-14,"w":7,"h":8},{"x":8,"y":-14,"w":7,"h":8},{"x":10,"y":-14,"w":7,"h":8},{"x":12,"y":-14,"w":7,"h":8},{"x":13,"y":-14,"w":7,"h":8},{"x":13,"y":-14,"w":7,"h":8},{"x":13,"y":-14,"w":7,"h":8},{"x":13,"y":-14,"w":7,"h":8},{"x":12,"y":-14,"w":7,"h":8},{"x":10,"y":-14,"w":7,"h":8},{"x":8,"y":-14,"w":7,"h":8},{"x":6,"y":-14,"w":7,"h":8}]},"iguana":{"tail":[{"x":-17,"y":-9,"w":9,"h":6},{"x":-20,"y":-6,"w":12,"h":6},{"x":-22,"y":-3,"w":14,"h":6},{"x":-24,"y":-3,"w":16,"h":6},{"x":-26,"y":-4,"w":18,"h":6},{"x":-26,"y":-8,"w":18,"h":6},{"x":-26,"y":-11,"w":18,"h":6},{"x":-26,"y":-15,"w":18,"h":6},{"x":-24,"y":-16,"w":16,"h":6},{"x":-22,"y":-16,"w":14,"h":6},{"x":-20,"y":-13,"w":12,"h":6},{"x":-17,"y":-9,"w":9,"h":6}]},"serpiente":{"bite":[{"x":10,"y":-14,"w":10,"h":9},{"x":12,"y":-13,"w":11,"h":9},{"x":14,"y":-12,"w":11,"h":9},{"x":16,"y":-11,"w":11,"h":9},{"x":18,"y":-10,"w":10,"h":9},{"x":18,"y":-10,"w":11,"h":9},{"x":18,"y":-10,"w":11,"h":9},{"x":18,"y":-10,"w":10,"h":9},{"x":16,"y":-11,"w":11,"h":9},{"x":14,"y":-12,"w":11,"h":9},{"x":12,"y":-13,"w":11,"h":9},{"x":10,"y":-14,"w":10,"h":9}]},"abeja":{"dive":[{"x":3,"y":-17,"w":9,"h":13},{"x":3,"y":-16,"w":10,"h":12},{"x":4,"y":-16,"w":10,"h":13},{"x":5,"y":-15,"w":9,"h":12},{"x":5,"y":-15,"w":10,"h":12},{"x":5,"y":-15,"w":10,"h":12},{"x":5,"y":-15,"w":10,"h":12},{"x":5,"y":-15,"w":10,"h":12},{"x":5,"y":-15,"w":9,"h":12},{"x":4,"y":-16,"w":10,"h":13},{"x":3,"y":-16,"w":10,"h":12},{"x":3,"y":-17,"w":9,"h":13}]},"planta":{"stretch":[{"x":2,"y":-17,"w":11,"h":10},{"x":5,"y":-17,"w":11,"h":11},{"x":8,"y":-17,"w":11,"h":12},{"x":11,"y":-17,"w":10,"h":14},{"x":12,"y":-17,"w":11,"h":15},{"x":13,"y":-17,"w":11,"h":15},{"x":13,"y":-17,"w":11,"h":15},{"x":12,"y":-17,"w":11,"h":15},{"x":11,"y":-17,"w":10,"h":14},{"x":8,"y":-17,"w":11,"h":12},{"x":5,"y":-17,"w":11,"h":11},{"x":2,"y":-17,"w":11,"h":10}]},"lata":{"charge":[{"x":4,"y":-18,"w":9,"h":15},{"x":4,"y":-18,"w":10,"h":15},{"x":5,"y":-18,"w":10,"h":15},{"x":6,"y":-18,"w":10,"h":15},{"x":6,"y":-18,"w":11,"h":15},{"x":6,"y":-18,"w":11,"h":15},{"x":6,"y":-18,"w":11,"h":15},{"x":6,"y":-18,"w":11,"h":15},{"x":6,"y":-18,"w":10,"h":15},{"x":5,"y":-18,"w":10,"h":15},{"x":4,"y":-18,"w":10,"h":15},{"x":4,"y":-18,"w":9,"h":15}]},"botella":{"charge":[{"x":4,"y":-24,"w":9,"h":19},{"x":4,"y":-25,"w":10,"h":19},{"x":5,"y":-25,"w":10,"h":19},{"x":6,"y":-26,"w":10,"h":19},{"x":6,"y":-26,"w":11,"h":19},{"x":6,"y":-27,"w":11,"h":19},{"x":6,"y":-27,"w":11,"h":19},{"x":6,"y":-26,"w":11,"h":19},{"x":6,"y":-26,"w":10,"h":19},{"x":5,"y":-25,"w":10,"h":19},{"x":4,"y":-25,"w":10,"h":19},{"x":4,"y":-24,"w":9,"h":19}]},"cocodrilo":{"water_bite":[{"x":14,"y":-15,"w":16,"h":10},{"x":17,"y":-15,"w":16,"h":12},{"x":20,"y":-15,"w":16,"h":14},{"x":22,"y":-15,"w":17,"h":16},{"x":24,"y":-15,"w":16,"h":17},{"x":25,"y":-15,"w":16,"h":17},{"x":25,"y":-15,"w":16,"h":17},{"x":24,"y":-15,"w":16,"h":17},{"x":22,"y":-15,"w":17,"h":16},{"x":20,"y":-15,"w":16,"h":14},{"x":17,"y":-15,"w":16,"h":12},{"x":14,"y":-15,"w":16,"h":10}]},"roca":{"drop":[{"x":-12,"y":-8,"w":25,"h":10},{"x":-12,"y":-8,"w":25,"h":10},{"x":-12,"y":-8,"w":25,"h":10},{"x":-12,"y":-8,"w":25,"h":10},{"x":-12,"y":-8,"w":25,"h":10},{"x":-12,"y":-8,"w":25,"h":10},{"x":-12,"y":-8,"w":25,"h":10},{"x":-12,"y":-8,"w":25,"h":10},{"x":-12,"y":-8,"w":25,"h":10},{"x":-12,"y":-8,"w":25,"h":10},{"x":-12,"y":-8,"w":25,"h":10},{"x":-12,"y":-8,"w":25,"h":10}],"roll":[{"x":-12,"y":-29,"w":25,"h":29},{"x":-12,"y":-29,"w":25,"h":29},{"x":-12,"y":-29,"w":25,"h":29},{"x":-12,"y":-29,"w":25,"h":29},{"x":-12,"y":-29,"w":25,"h":29},{"x":-12,"y":-29,"w":25,"h":29},{"x":-12,"y":-29,"w":25,"h":29},{"x":-12,"y":-29,"w":25,"h":29},{"x":-12,"y":-29,"w":25,"h":29},{"x":-12,"y":-29,"w":25,"h":29},{"x":-12,"y":-29,"w":25,"h":29},{"x":-12,"y":-29,"w":25,"h":29}]},"monogigante":{"punch":[{"x":8,"y":-31,"w":19,"h":20},{"x":15,"y":-31,"w":19,"h":20},{"x":21,"y":-31,"w":19,"h":20},{"x":26,"y":-31,"w":19,"h":20},{"x":30,"y":-31,"w":19,"h":20},{"x":32,"y":-31,"w":19,"h":20},{"x":32,"y":-31,"w":19,"h":20},{"x":30,"y":-31,"w":19,"h":20},{"x":26,"y":-31,"w":19,"h":20},{"x":21,"y":-31,"w":19,"h":20},{"x":15,"y":-31,"w":19,"h":20},{"x":8,"y":-31,"w":19,"h":20}],"slam":[{"x":-38,"y":-12,"w":77,"h":14},{"x":-38,"y":-12,"w":77,"h":14},{"x":-38,"y":-12,"w":77,"h":14},{"x":-38,"y":-12,"w":77,"h":14},{"x":-38,"y":-12,"w":77,"h":14},{"x":-38,"y":-12,"w":77,"h":14},{"x":-38,"y":-12,"w":77,"h":14},{"x":-38,"y":-12,"w":77,"h":14},{"x":-38,"y":-12,"w":77,"h":14},{"x":-38,"y":-12,"w":77,"h":14},{"x":-38,"y":-12,"w":77,"h":14},{"x":-38,"y":-12,"w":77,"h":14}],"throw":[{"x":8,"y":-31,"w":19,"h":20},{"x":15,"y":-39,"w":19,"h":19},{"x":21,"y":-47,"w":19,"h":19},{"x":26,"y":-54,"w":19,"h":20},{"x":30,"y":-59,"w":19,"h":20},{"x":32,"y":-61,"w":19,"h":20},{"x":32,"y":-61,"w":19,"h":20},{"x":30,"y":-59,"w":19,"h":20},{"x":26,"y":-54,"w":19,"h":20},{"x":21,"y":-47,"w":19,"h":19},{"x":15,"y":-39,"w":19,"h":19},{"x":8,"y":-31,"w":19,"h":20}]},"abejagigante":{"dive":[{"x":5,"y":-34,"w":19,"h":24},{"x":7,"y":-33,"w":18,"h":24},{"x":8,"y":-32,"w":18,"h":24},{"x":9,"y":-31,"w":18,"h":24},{"x":10,"y":-30,"w":18,"h":24},{"x":10,"y":-30,"w":19,"h":24},{"x":10,"y":-30,"w":19,"h":24},{"x":10,"y":-30,"w":18,"h":24},{"x":9,"y":-31,"w":18,"h":24},{"x":8,"y":-32,"w":18,"h":24},{"x":7,"y":-33,"w":18,"h":24},{"x":5,"y":-34,"w":19,"h":24}]},"gallinagigante":{"jump":[{"x":35,"y":-64,"w":22,"h":21},{"x":37,"y":-64,"w":22,"h":21},{"x":40,"y":-64,"w":22,"h":21},{"x":42,"y":-64,"w":22,"h":21},{"x":44,"y":-64,"w":22,"h":21},{"x":45,"y":-64,"w":22,"h":21},{"x":45,"y":-64,"w":22,"h":21},{"x":44,"y":-64,"w":22,"h":21},{"x":42,"y":-64,"w":22,"h":21},{"x":40,"y":-64,"w":22,"h":21},{"x":37,"y":-64,"w":22,"h":21},{"x":35,"y":-64,"w":22,"h":21}],"eggs":[{"x":35,"y":-64,"w":22,"h":21},{"x":37,"y":-64,"w":22,"h":21},{"x":40,"y":-64,"w":22,"h":21},{"x":42,"y":-64,"w":22,"h":21},{"x":44,"y":-64,"w":22,"h":21},{"x":45,"y":-64,"w":22,"h":21},{"x":45,"y":-64,"w":22,"h":21},{"x":44,"y":-64,"w":22,"h":21},{"x":42,"y":-64,"w":22,"h":21},{"x":40,"y":-64,"w":22,"h":21},{"x":37,"y":-64,"w":22,"h":21},{"x":35,"y":-64,"w":22,"h":21}],"flap":[{"x":35,"y":-64,"w":22,"h":21},{"x":37,"y":-64,"w":22,"h":21},{"x":40,"y":-64,"w":22,"h":21},{"x":42,"y":-64,"w":22,"h":21},{"x":44,"y":-64,"w":22,"h":21},{"x":45,"y":-64,"w":22,"h":21},{"x":45,"y":-64,"w":22,"h":21},{"x":44,"y":-64,"w":22,"h":21},{"x":42,"y":-64,"w":22,"h":21},{"x":40,"y":-64,"w":22,"h":21},{"x":37,"y":-64,"w":22,"h":21},{"x":35,"y":-64,"w":22,"h":21}]}};
function r45Box(e,kind,frame,dir=e.attackDir||e.dir||1){
 const b=R45_ATTACK_BOXES[e.type]?.[kind]?.[frame];if(!b)return null;
 return {x:e.x+e.w/2+(dir>0?b.x:-b.x-b.w),y:e.y+e.h+b.y,w:b.w,h:b.h};
}
function enemyStrikeBox(e){
 const poseBox=r45Box(e,e.combatAttack,r45CombatFrame(enemyCombatProgress(e)));
 if(poseBox)return poseBox;
 const kind=e.combatAttack,dir=e.attackDir||e.dir||1,front=(reach,h,y)=>({x:dir>0?e.x+e.w-7:e.x-reach+7,y:e.y+y,w:reach,h});
 if(kind==='slam')return {x:e.x-38,y:e.y+e.h-15,w:e.w+76,h:16};
 if(kind==='tail')return {x:dir>0?e.x-22:e.x+e.w-7,y:e.y+e.h*.47,w:29,h:e.h*.45};
 if(kind==='drop')return {x:e.x+3,y:e.y+e.h-13,w:e.w-6,h:17};
 if(kind==='roll')return enemyBody(e);
 if(kind==='dive')return front(e.type==='abejagigante'?30:20,e.h*.65,e.h*.25);
 if(kind==='charge')return front(30,e.h*.8,e.h*.15);
 if(kind==='punch')return front(42,32,18);
 return front(kind==='stretch'?32:kind==='bite'?27:22,e.h*.60,e.h*.27);
}
function enemyStrikeActive(e){
 if(!e.alive||!['attack','roll'].includes(e.combatMode)||e.strikeDone||e.combatAttack==='throw')return false;
 if(e.combatAttack==='drop')return e.vy>0;
 if(e.combatAttack==='roll')return e.combatElapsed>.08;
 const frame=r45CombatFrame(enemyCombatProgress(e));return frame>=4&&frame<=8;
}
function enemyGroundStep(e,dt){
 const oldBottom=e.y+e.h,oldX=e.x;
 const next=clamp(e.x+e.vx*dt,0,level.info.width-e.w);
 // Keep land patrols on a walkable surface; jumping/falling uses gravity.
 if(e.onGround&&e.vx&&!level.platforms.some(p=>!p.broken&&p.kind!=='fragile'&&next+e.w*.5>=p.x+2&&next+e.w*.5<=p.x+p.w-2&&Math.abs(p.y-oldBottom)<=9)){const blocked=Math.sign(e.vx);e.vx=0;if(e.combatMode==='patrol'){e.edgeBlockedDir=blocked;e.edgeDelay=.8;turnEnemy(e,-blocked);}}
 else e.x=next;
 for(const p of level.platforms)if(!p.broken&&!p.oneway&&overlap(e,p)&&oldBottom>p.y+5&&e.y<p.y+p.h){e.x=oldX;const blocked=Math.sign(e.vx);e.vx=0;if(blocked&&e.combatMode==='patrol'){e.edgeBlockedDir=blocked;e.edgeDelay=.8;turnEnemy(e,-blocked);}break;}
 e.vy=Math.min(760,(e.vy||0)+GRAVITY*dt);e.y+=e.vy*dt;
 let hit=null;for(const p of level.platforms){if(p.broken||e.x+e.w<=p.x+2||e.x>=p.x+p.w-2)continue;if(oldBottom<=p.y+9&&e.y+e.h>=p.y&&e.vy>=0&&(!hit||p.y<hit.y))hit=p;}
 e.onGround=!!hit;if(hit){e.y=hit.y-e.h;e.vy=0;}
 if(e.y>level.info.height+150){e.alive=false;e.deadClock=0;}
}
function updateRock(e,dt,dx,dy){
 if(!e.combatMode)e.combatMode='patrol';
 e.combatElapsed=(e.combatElapsed||0)+dt;e.combatTimer=Math.max(0,(e.combatTimer||0)-dt);
 if(e.combatMode==='patrol'){
  e.state='idle';e.vx=0;if(Math.abs(dx)<65&&player.y>e.y+e.h&&dy<245){e.combatAttack='drop';e.strikeDone=false;enemyMode(e,'warn',.45);audio.fx('warning');}
 }else if(e.combatMode==='warn'){
  e.warn=e.combatTimer;e.state='warn';e.x=e.startX+Math.sin(e.clock*60)*2;
  if(e.combatTimer<=0){e.x=e.startX;enemyMode(e,'attack',2.0);}
 }else if(e.combatMode==='attack'){
  e.state='attack';e.vx=0;enemyGroundStep(e,dt);
  if(enemyStrikeActive(e)&&overlap(playerDamageBox(player),enemyStrikeBox(e))){e.strikeDone=true;player.hurt(1,e.x);}
  if(e.onGround||e.combatTimer<=0){spawnParticles(e.x+e.w/2,e.y+e.h,'#aaa29a',12,95);quake(3);enemyMode(e,'recover',.8);}
 }else if(e.combatMode==='recover'){e.state='idle';e.vx=0;if(!e.onGround)enemyGroundStep(e,dt);if(e.combatTimer<=0&&e.onGround)enemyMode(e,'grounded',0);}
 else if(e.combatMode==='grounded'){
  e.state='idle';e.vx=0;
  if(Math.abs(dx)<80&&dy<65&&e.cooldown<=0){e.combatAttack='roll';e.attackDir=Math.sign(dx)||1;e.strikeDone=false;e.cooldown=2.4;enemyMode(e,'rollwarn',.5);audio.fx('warning');}
 }else if(e.combatMode==='rollwarn'){
  e.state='warn';e.warn=e.combatTimer;
  if(e.combatTimer<=0){enemyMode(e,'roll',.45);e.state='run';}
 }else if(e.combatMode==='roll'){
  e.state='run';e.vx=e.attackDir*92;enemyGroundStep(e,dt);
  if(enemyStrikeActive(e)&&overlap(playerDamageBox(player),enemyStrikeBox(e))){e.strikeDone=true;player.hurt(1,e.x);}
  if(e.combatTimer<=0)enemyMode(e,'recover',.8);
 }
}
function updateEnemyV8(e,dt,dx,dy){
 const c=ENEMY_COMBAT[e.type];if(!c)return;
 if(!e.combatMode)e.combatMode='patrol';
 e.combatElapsed=(e.combatElapsed||0)+dt;e.combatTimer=Math.max(0,(e.combatTimer||0)-dt);
 const near=Math.abs(dx)<260&&dy<(c.fly?150:80),inReach=Math.abs(dx)<c.reach&&dy<(c.fly?140:65);
 if(e.invuln>0){e.state='hurt';e.vx=0;if(!c.fly)enemyGroundStep(e,dt);return;}
 if(e.arenaGuard&&player.x>3540){e.vx=0;e.state='idle';enemyMode(e,'patrol',0);return;}
 if(e.combatMode==='patrol'){
  const min=Math.max(0,e.startX-e.patrol),max=Math.min(level.info.width-e.w,e.startX+e.patrol);
  const attackSide=Math.abs(dx)<=8?e.dir:(Math.sign(dx)||e.dir);
  const attackDir=c.kind==='tail'?-attackSide:attackSide;
  const canTurn=attackDir===e.dir||(e.turnDelay||0)<=0;
  if(inReach&&canTurn&&e.cooldown<=0&&!(e.type==='mono'&&save.coins<=0)){
   turnEnemy(e,attackDir);e.attackDir=e.dir;e.combatAttack=c.kind;
   if(e.type==='monogigante')e.combatAttack=Math.abs(dx)>100?'throw':Math.abs(dx)<48?'slam':'punch';
   e.strikeDone=false;e.cooldown=c.warn+c.active+c.recover;e.targetX=player.x+24;e.targetY=player.y+23;e.vx=0;
   enemyMode(e,'warn',c.warn);audio.fx('warning');
  }else{e.vx=enemyPatrolIntent(e,c,near,dx,min,max);e.state=Math.abs(e.vx)>1?'run':'idle';}
 }
 if(e.combatMode==='warn'){
  e.vx=0;e.warn=e.combatTimer;e.state=e.type==='motorista'?'accelerate':'warn';
  if(e.combatTimer<=0){
   enemyMode(e,'attack',c.active);
   if(e.type==='perro'&&e.onGround)e.vy=-270;
   if(e.type==='botella'&&e.onGround)e.vy=-170;
  }
 }else if(e.combatMode==='attack'){
  const k=e.combatAttack;
  if(k==='throw'&&!e.strikeDone&&r45CombatFrame(enemyCombatProgress(e))>=3){const b=r45Box(e,k,r45CombatFrame(enemyCombatProgress(e)));projectiles.push({type:'banana_projectile',x:(b?b.x+b.w/2:e.x+e.w/2)-12,y:(b?b.y:e.y+13)-12,vx:e.attackDir*190,vy:-190,life:3,w:24,h:24,own:'enemy',clock:0});e.strikeDone=true;}
  e.state=k==='slam'?'ground_slam':k==='tail'?'tail':k==='dive'?'dive':k==='stretch'?'stretch':k==='steal'?'steal':'attack';
  e.vx=e.attackDir*(k==='charge'?(e.type==='motorista'?310:135):k==='bite'?100:k==='dive'?(e.type==='abejagigante'?155:110):k==='peck'?55:0);
  if(k==='dive'&&c.fly)e.y+=clamp(e.targetY-e.y-e.h/2,-120,120)*dt*3;
  if(e.combatTimer<=0){enemyMode(e,'recover',c.recover);e.vx=0;}
 }else if(e.combatMode==='recover'){e.state=e.type==='motorista'?'brake':'idle';e.vx=0;if(e.combatTimer<=0)enemyMode(e,'patrol',0);}
 if(c.fly){
  const range=e.patrol*(e.combatMode==='patrol'?1:1.7),min=Math.max(0,e.startX-range),max=Math.min(level.info.width-e.w,e.startX+range);
  const nx=e.x+e.vx*dt;e.x=clamp(nx,Math.min(min,e.x),Math.max(max,e.x));if(e.x!==nx)e.vx=0;
  if(e.combatMode!=='attack')e.y=lerp(e.y,e.startY+Math.sin(e.clock*3.4)*16,Math.min(1,dt*5));
  e.y=clamp(e.y,5,Math.min(level.info.height-e.h,(getSurface(level,e.x+e.w/2)||level.info.height)-e.h-3));
 }else{
  enemyGroundStep(e,dt);
  e.x=clamp(e.x,Math.max(0,e.startX-e.patrol*1.8),Math.min(level.info.width-e.w,e.startX+e.patrol*1.8));
 }
  if(enemyStrikeActive(e)&&overlap(playerDamageBox(player),enemyStrikeBox(e))){
   e.strikeDone=true;
   if(e.combatAttack==='steal'){if(save.coins>0){save.coins--;e.stolen++;writeSave();showTip('¡EL MONO TE ROBÓ UNA MONEDA!',1.25);audio.fx('coin');}}
   else{player.hurt(1,e.x);if(e.combatAttack==='slam')quake(6);}
  }
}
function updateEnemies(dt){for(const e of level.enemies){
 if(!e.alive){e.deadClock=Math.max(0,(e.deadClock??.4)-dt);continue;}
 if(Math.abs(e.x-cam.x-W/2)>920){if(e.combatMode==='warn'||e.combatMode==='attack'){enemyMode(e,'recover',.6);e.strikeDone=true;}continue;}
 e.clock+=dt;e.turnDelay=Math.max(0,(e.turnDelay||0)-dt);e.edgeDelay=Math.max(0,(e.edgeDelay||0)-dt);e.attackTime=Math.max(0,(e.attackTime||0)-dt);e.cooldown=Math.max(0,e.cooldown-dt);e.invuln=Math.max(0,(e.invuln||0)-dt);
 if(e.aquatic){updateAquaticEnemy(e,dt);continue;}
 if(e.terrestrial){updateCaiman(e,dt);continue;}
 const dx=player.x+24-e.x-e.w/2,dy=Math.abs(player.y+28-e.y-e.h/2);
 if(e.type==='roca'){updateRock(e,dt,dx,dy);continue;}
 updateEnemyV8(e,dt,dx,dy);
 }}
function showEnemyWarn(e){e.warn=Math.max(e.warn||0,.28)}
const RADIO_PATTERNS=[['sound','shock','rain','charge'],['beam','summon','platform','gravity','sound'],['teleport','overcharge','beam','shock','rain']];
const RADIO_NAMES={sound:'ONDA SONORA',shock:'ONDA TERRESTRE',rain:'LLUVIA ELÉCTRICA',charge:'EMBESTIDA',beam:'RAYO DE INTERFERENCIA',summon:'INVOCACIÓN',platform:'PLATAFORMAS INESTABLES',gravity:'GRAVEDAD ALTERADA',teleport:'REPOSICIONAMIENTO',overcharge:'SOBRECARGA'};
const RADIO_CLIPS={sound:'sound_wave',shock:'shockwave',rain:'projectile_attack',charge:'charge',beam:'interference_beam',summon:'summon',platform:'platform_attack',gravity:'gravity_attack',teleport:'teleport_in',overcharge:'overcharge'};
function radioMode(b,mode,duration){b.mode=mode;b.timer=duration;b.elapsed=0;b.warning=mode==='telegraph'?duration:0;b.vulnerable=mode==='recover';b._animState=null;}
function clearRadioThreats(b){
 projectiles=projectiles.filter(p=>!p.radioTag);b.hazards=[];b.gravityTimer=0;b.autoTimer=0;
 for(const p of level.platforms.filter(p=>p.radioOptional)){p.hiddenTimer=0;if(!player||!overlap(player.box(),p)){p.broken=false;p.respawnTimer=0}else p.respawnTimer=.15;}
 for(const e of level.enemies.filter(e=>e.radioSummon)){e.alive=false;e.deadClock=.1;}
}
function damageRadio(b){
 if(!b.vulnerable||b.mode!=='recover'||b.invuln>0)return;
 b.hp--;b.invuln=.68;quake(8);audio.fx('hit');spawnParticles(b.x+50,b.y+40,'#ffda73',16,130);
 if(b.hp<=0){b.hp=0;b.alive=false;b.deathDuration=defeatDuration(b);b.deadClock=b.deathDuration;radioMode(b,'defeated',2.6);clearRadioThreats(b);audio.fx('victory');showTip('¡RADIOLOCO APAGADO! · VE A LA SALIDA',3);return;}
 const phase=Math.min(3,1+Math.floor((b.maxHp-b.hp)/4));
 if(phase!==b.phase){b.phase=phase;b.attackIndex=0;clearRadioThreats(b);radioMode(b,'phase',1.25);showTip('¡FASE '+phase+' · '+(phase===2?'INTERFERENCIA TOTAL':'SOBRECARGA FINAL')+'!',2);}
}
function radioProjectile(b,x,y,vx,vy,w,h,kind,life=3){
 projectiles.push({type:'soundwave',radioTag:true,noGravity:true,radioKind:kind,own:'enemy',x,y,vx,vy,w,h,life,clock:0});
}
function radioWave(b,dir,ground=false,speed=250){
 const y=level.arena.floor-(ground?19:43),w=ground?30:25,h=ground?19:28;
 radioProjectile(b,b.x+50+dir*50-w/2,y,dir*speed,0,w,h,ground?'shock':'wave',3.5);
}
function prepareRadioAttack(b){
 const a=level.arena,pattern=RADIO_PATTERNS[b.phase-1];
 b.attackName=pattern[b.attackIndex++%pattern.length];b.dir=player.x+24<b.x+50?-1:1;
 b.targetX=clamp(player.x+24,a.left+40,a.right-40);b.rainX=[-105,0,105].map(dx=>clamp(b.targetX+dx,a.left+20,a.right-20));
 // Keep the counterattack reachable after teleporting. Announce the actual landing.
 const away=b.targetX<a.left+(a.right-a.left)/2?1:-1;
 b.teleportX=clamp(b.targetX+away*220-50,a.minX,a.maxX);
 b.beamBox={x:b.dir>0?b.x+b.w:b.x-480,y:a.floor-45,w:480,h:24};b.chargeHit=false;b.extraWave=false;
 radioMode(b,'telegraph',b.phase===3?.80:.95);audio.fx('warning');showTip('¡'+RADIO_NAMES[b.attackName]+'!',1.1);
}
function fireRadioAttack(b){
 const a=level.arena,name=b.attackName;b.history.push(name);if(b.history.length>120)b.history.shift();
 radioMode(b,'execute',name==='charge'?.56:name==='overcharge'?.70:.52);
 audio.fx('attack');quake(name==='overcharge'?9:3);
 switch(name){
 case 'sound':radioWave(b,b.dir);break;
 case 'shock':radioWave(b,-1,true,220);radioWave(b,1,true,220);break;
 case 'rain':for(const x of b.rainX)radioProjectile(b,x-9,a.floor-260,0,245,18,24,'orb',1.15);break;
 case 'beam':b.hazards.push({...b.beamBox,life:.32,kind:'beam',hit:false});break;
 case 'summon':{const live=level.enemies.filter(e=>e.radioSummon&&e.alive).length;if(live<2){let x=clamp(b.x-b.dir*150,a.left+45,a.right-60);if(Math.abs(x-player.x)<130)x=clamp(b.x+b.dir*160,a.left+45,a.right-60);if(Math.abs(x-player.x)>=100)enemy(level,'gallina',x,a.floor-32,{radioSummon:true,patrol:70,dir:Math.sign(player.x-x)||1});}radioWave(b,b.dir);break;}
 case 'gravity':b.gravityTimer=2.3;radioWave(b,b.dir);break;
 case 'platform':{const p=level.platforms.filter(p=>p.radioOptional&&!p.broken);if(p.length)p[Math.floor(b.attackIndex/2)%p.length].hiddenTimer=2.0;radioWave(b,b.dir,true);break;}
 case 'teleport':if(Math.abs(b.teleportX-player.x)>145){spawnParticles(b.x+50,b.y+40,'#da8aff',20,100);b.x=b.teleportX;spawnParticles(b.x+50,b.y+40,'#a6ccff',20,100);}b.dir=player.x+24<b.x+50?-1:1;radioWave(b,b.dir);break;
 case 'overcharge':radioWave(b,b.dir,false,245);break;
 }
}
function updateRadio(b,dt){
 const a=level.arena;if(!b.alive){b.deadClock=Math.max(0,b.deadClock-dt);b.elapsed+=dt;ui.boss.classList.add('hidden');return;}
 if(b.mode==='inactive'){if(player.x+24<a.left){ui.boss.classList.add('hidden');return;}b.dir=player.x+24<b.x+50?-1:1;radioMode(b,'intro',.95);showTip('¡RADIOLOCO! ESQUIVA Y ATACA CUANDO SE ENFRÍE',3);}
 b.activeTime+=dt;b.clock+=dt;b.elapsed+=dt;b.timer=Math.max(0,b.timer-dt);b.invuln=Math.max(0,b.invuln-dt);b.gravityTimer=Math.max(0,(b.gravityTimer||0)-dt);b.y=a.floor-b.h;
 if(b.mode==='intro'||b.mode==='phase'){if(b.timer<=0)radioMode(b,'move',.65);}
 else if(b.mode==='move'){b.turnDelay=Math.max(0,(b.turnDelay||0)-dt);if(Math.abs(player.x+24-(b.x+50))>18)turnEnemy(b,player.x+24<b.x+50?-1:1);const d=Math.abs(player.x+24-(b.x+50));if(d>165)b.x=clamp(b.x+b.dir*(70+b.phase*10)*dt,a.minX,a.maxX);else if(d<85)b.x=clamp(b.x-b.dir*65*dt,a.minX,a.maxX);if(b.timer<=0)prepareRadioAttack(b);}
 else if(b.mode==='telegraph'){b.warning=b.timer;if(b.timer<=0)fireRadioAttack(b);}
 else if(b.mode==='execute'){
  if(b.attackName==='charge'){b.x=clamp(b.x+b.dir*220*dt,a.minX,a.maxX);const hit={x:b.dir>0?b.x+b.w-9:b.x-24,y:b.y+32,w:33,h:64};if(!b.chargeHit&&overlap(playerDamageBox(player),hit)){b.chargeHit=true;player.hurt(1,b.x+50);}}
  if(b.attackName==='overcharge'&&!b.extraWave&&b.elapsed>=.34){b.extraWave=true;radioWave(b,-1,true,235);radioWave(b,1,true,235);}
  if(b.timer<=0)radioMode(b,'recover',b.attackName==='teleport'?3.1:b.attackName==='overcharge'?2.9:2.45);
 }else if(b.mode==='recover'&&b.timer<=0)radioMode(b,'move',b.phase===3?.38:.6);
 for(const h of b.hazards){h.life-=dt;if(h.life>0&&!h.hit&&overlap(playerDamageBox(player),h)){h.hit=true;player.hurt(1,b.x+50);}}b.hazards=b.hazards.filter(h=>h.life>0);
 ui.boss.classList.remove('hidden');ui.bossLabel.textContent='RADIOLOCO · FASE '+b.phase+'/3'+(b.vulnerable?' · ¡ATACA!':'');ui.bossFill.style.width=(b.hp/b.maxHp*100)+'%';
}
function radioVisualState(b){
 if(!b.alive)return b.elapsed>1.3?'shutdown':'death';
 if(b.mode==='phase')return 'phase_transition';if(b.mode==='intro')return 'laugh';if(b.mode==='move')return 'move';
 if(b.mode==='telegraph')return b.attackName==='teleport'?'teleport_out':'charge';
 if(b.mode==='execute')return RADIO_CLIPS[b.attackName]||'sound_wave';
 if(b.mode==='recover')return b.invuln>.42?'hurt':'vulnerable';return 'idle';
}
function updateBoss(dt){const b=level.boss;if(!b)return;if(b.type==='radioloco'){updateRadio(b,dt);return;}if(!b.alive){b.deadClock=Math.max(0,b.deadClock-dt);return}
 b.clock+=dt;b.actionFx=Math.max(0,(b.actionFx||0)-dt);b.phaseFx=Math.max(0,(b.phaseFx||0)-dt);b.invuln=Math.max(0,b.invuln-dt);b.gravityTimer=Math.max(0,(b.gravityTimer||0)-dt);b.autoTimer=Math.max(0,(b.autoTimer||0)-dt);
 let d=player.x-b.x;
 const bossCenter=b.x+b.w*.5;
 b.turnDelay=Math.max(0,(b.turnDelay||0)-dt);if(!(b.warning>0)&&!(b.leap>0)&&!(b.actionFx>0)&&Math.abs(player.x+24-bossCenter)>18)turnEnemy(b,player.x+24<bossCenter?-1:1);
 const active=Math.abs(d)<740;
 if(!active){ui.boss.classList.add('hidden');return}
 b.cooldown-=dt;
 if(b.type==='gallinagigante'){
  b.y=364+Math.sin(b.clock*3)*4-(b.leap>0?Math.sin((.6-b.leap)/.6*Math.PI)*65:0);
   if(b.leap>0)b.x=clamp(b.x+b.dir*105*dt,3550,3890);
  if(b.cooldown<=0&&b.warning<=0){b.warning=.7;b.cooldown=2.1;b.attack=(b.attack+1)%3;audio.fx('warning')}
  if(b.warning>0){b.warning-=dt;if(b.warning<=0){if(b.attack===1){for(let j=0;j<3;j++)projectiles.push({type:'egg',x:b.x+b.w*.5+b.dir*28,y:b.y+55,vx:b.dir*(145+j*34),vy:-175-j*35,life:3,own:'enemy',w:22,h:26,clock:0})}else{b.leap=.6;b.henHit=false;spawnParticles(b.x+40,b.y+84,'#f5e7c4',15,90)}b.state='attack';b.actionFx=.9;b.visualAction=b.attack===1?'eggs':b.attack===2?'jump':'attack';}}
 }

 if(b.type==='gallinagigante'&&b.warning<=0&&b.leap>0&&!b.henHit){
  const f=r45CombatFrame(1-b.leap/.6),area=r45Box(b,b.attack===2?'jump':'flap',f,b.dir)||{x:b.dir>0?b.x+b.w-12:b.x-20,y:b.y+42,w:32,h:50};
  if(f>=4&&f<=8&&overlap(playerDamageBox(player),area)){b.henHit=true;player.hurt(1,b.x+b.w/2);}
 }
 if(b.leap>0)b.leap=Math.max(0,b.leap-dt);
 if(b.phase===3&&b.autoTimer>0&&Math.abs(d)<230)player.vx=Math.max(90,player.vx);
 ui.boss.classList.toggle('hidden',Math.abs(player.x-b.x)>600);ui.bossLabel.textContent=b.type==='radioloco'?'EL RADIOLOCO':'LA GALLINA GIGANTE';ui.bossFill.style.width=(b.hp/b.maxHp*100)+'%';
}
function updateProjectiles(dt){for(const p of projectiles){if(scene!==SCENE.PLAY)break;if(p.dead)continue;p.clock+=dt;p.life-=dt;if(p.life<=0){p.dead=true;continue}
  if(p.type==='chancla'){
    if(p.clock>.58)p.returns=true;
    if(p.returns){const dx=player.x+25-p.x,dy=player.y+24-p.y;let len=Math.max(1,Math.hypot(dx,dy));p.vx=dx/len*480;p.vy=dy/len*480;if(len<32){p.dead=true;continue}}
    else{p.vy+=360*dt;if(p.y>(getSurface(level,p.x)||level.info.floor)-30&&p.bounce<2){p.vy=-205;p.bounce++;audio.fx('bounce')}}
  }else if(p.type!=='soundwave'&&!p.noGravity)p.vy+=850*dt;
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.radioTag&&(p.x+p.w<level.arena.left-16||p.x>level.arena.right+16||p.y>level.arena.floor+8)){p.dead=true;continue;}
  if(p.type==='chancla'){
   for(let e of level.enemies){if(e.alive&&!p.hit.has(e)&&overlap(p,enemyBody(e))){p.hit.add(e);damageEnemy(e,1)}}
   if(level.boss?.alive&&!p.hit.has(level.boss)&&overlap(p,enemyBody(level.boss))){p.hit.add(level.boss);damageBoss(level.boss);p.returns=true;}
   if(Math.random()<.55)spawnParticles(p.x+10,p.y+8,'#fbd176',1,30);
  }else if(overlap(p,playerDamageBox(player))){player.hurt(1,p.x);p.dead=true;}
  if(p.y>level.info.height+100||p.x<-200||p.x>level.info.width+200)p.dead=true;
 }
 projectiles=projectiles.filter(p=>!p.dead);
}
function updatePickups(){const pb=player.box();for(let c of level.pickups){if(c.taken)continue;if(!overlap({x:c.x-5,y:c.y-5,w:c.w+10,h:c.h+10},pb))continue;c.taken=true;
  if(c.type==='coin'){save.coins++;audio.fx('coin');spawnParticles(c.x+8,c.y+8,'#fff0a5',6,75)}
  else if(c.type==='specialcoin'){save.coins+=5;audio.fx('coin');showTip('¡MONEDA ESPECIAL! +5',1);spawnParticles(c.x,c.y,'#ffe9ab',12,95)}
  else if(['cafe','platano','chancla'].includes(c.type))player.setPower(c.type);
  else{let k=String(worldIndex);save.secrets[k]=save.secrets[k]||[];if(!save.secrets[k].includes(c.type))save.secrets[k].push(c.type);audio.fx('power');showTip('¡OBJETO SECRETO ENCONTRADO! '+({key:'LLAVE',cd:'CD VIEJO',empanada:'EMPANADA'})[c.type],2);}
  writeSave();
 }}
function updateCheckpoints(){
 for(const c of level.checkpoints){
  const near=overlap(player.box(),{x:c.x-96,y:c.y-34,w:260,h:90});
  if(c.hit||!near||!player.grounded||player.on!==c.support||c.support.broken)continue;
  if(level.water.some(w=>overlap(player.box(),w)))continue;
  c.hit=true;
  if(worldIndex===4&&c===level.checkpoints.at(-1)){player.hp=6;player.invuln=Math.max(player.invuln,.8);projectiles=projectiles.filter(p=>p.own==='player');}
  audio.fx('checkpoint');spawnParticles(c.x+15,c.y+24,'#fbe99b',20,90);
  if(save.checkpoints[worldIndex]!=null&&save.checkpoints[worldIndex]>c.requestedX)continue;
  save.checkpoints[worldIndex]=c.requestedX;save.lastWorld=worldIndex;
  const stored=writeSave();showTip((stored?'★ CHECKPOINT SEGURO GUARDADO · ':'★ CHECKPOINT ACTIVO SOLO EN ESTA SESIÓN · ')+level.info.short,2.5);
 }
}
function updateGoal(){
 const door=level.goal;if(!door)return;
 // A jump can carry Pipo over the narrow doorway. Crossing the far edge
 // and landing on the same ground must also count as reaching the exit.
 const feet=player.y+47,doorFoot=door.y+door.h;
 const landedBeyondDoor=player.grounded
  &&player.x>=door.x+door.w-28
  &&Math.abs(feet-doorFoot)<=38;
 if(!overlap(player.box(),door)&&!landedBeyondDoor)return;
 if(door.bossGate&&(level.boss?.alive||(level.boss?.type==='radioloco'&&level.boss.deadClock>0))){
  if(tipTimer<.3)showTip('¡DERROTA AL JEFE ANTES DE SEGUIR!',1);
  return;
 }
 completeLevel();
}
function updateNPCs(dt){
 for(const n of level.npcs){
  n.clock+=dt;
  const delta=player.x+24-(n.x+n.w/2+(n.walk||0));
  const close=Math.abs(delta)<145 && Math.abs(player.y-n.y)<100;
  n.alert=close && !['mama','pescador'].includes(n.type);
  n.facing=Math.abs(delta)>5?(delta>0?1:-1):(n.facing||1);
  // A local NPC patrol is continuous and faces its actual movement. When
  // approached it slows smoothly instead of snapping to another position.
  const pace=n.chasing?2.1:n.type==='vendedor'||n.type==='vecino'?.8:0;
  const amplitude=n.chasing?19:n.type==='vendedor'||n.type==='vecino'?10:0;
  const oldWalk=n.walk||0;
  const desired=amplitude*Math.sin(n.clock*pace+((n.x/70)|0));
  n.walk=lerp(oldWalk,close&&n.alert?desired*.38:desired,Math.min(1,dt*8));
  n.walkVelocity=(n.walk-oldWalk)/Math.max(dt,1e-6);
  if(!close&&Math.abs(n.walkVelocity)>1.5)n.facing=Math.sign(n.walkVelocity);
 }
 if(consume('interact')){
  let closest=null,short=89;
  for(const n of level.npcs){
   const d=dist(player.x+24,player.y+24,n.x+n.w/2+(n.walk||0),n.y+n.h/2);
   if(d<short){closest=n;short=d}
  }
  if(closest){
   dialogueNPC=closest;closest.facing=player.x<closest.x?-1:1;
   player.dir=player.x<closest.x?1:-1;
   player.interactAnimUntil=frameClock+.5;openDialogue(closest.lines);closest.used=true;
  }
 }
}
function updatePlatforms(dt){for(let p of level.platforms){p.dx=0;p.dy=0;p.age+=dt;
 if(p.kind==='moving'){
  const n=Math.sin(p.age*p.speed*2)*p.range;
  const nx=p.axis==='x'?p.x0+n:p.x0,ny=p.axis==='y'?p.y0+n:p.y0;
  p.dx=nx-p.x;p.dy=ny-p.y;p.x=nx;p.y=ny;
 }
 if(p.crack!=null){p.crack-=dt;if(p.crack<=0){p.broken=true;p.crack=null;p.respawnTimer=1.9;}}
 if(p.respawnTimer>0){p.respawnTimer-=dt;if(p.respawnTimer<=0){p.respawnTimer=0;const pb=player?.box();p.broken=!!(pb&&overlap(pb,p));if(p.broken)p.respawnTimer=.12;else p.age=0;}}
 if(p.hiddenTimer>0){p.hiddenTimer-=dt;p.broken=true;if(p.hiddenTimer<=0){p.hiddenTimer=0;if(player&&overlap(player.box(),p))p.respawnTimer=.12;else if(!(p.respawnTimer>0))p.broken=false}}
 }}
function updateParticles(dt){for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=250*dt;p.life-=dt;}particles=particles.filter(p=>p.life>0);screenShake=Math.max(0,screenShake-23*dt);}
function paintPortrait(character,state,cv,clock=0){
 if(!cv)return;
 const pc=cv.getContext('2d');if(!pc)return;pc.imageSmoothingEnabled=false;pc.clearRect(0,0,64,64);
 const meta=manifest[character],im=sprites[character];if(!meta)return;
 if(character==='pipo'&&paintR4Pipo(pc,state,32,62,false,1,clock,60))return;
 if(paintR4Actor(pc,character,state,32,62,false,1,clock,1,null,60))return;
 if(window.PIPO_R12?.actor(pc,character,state,32,62,false,1,clock,VISUAL_METRICS[character],meta,Math.min(VISUAL_METRICS[character]?.scale||1,60/meta.frameHeight)))return;
 if(character==='pipo'&&drawPipoAuthored(pc,state,32,62,false,(VISUAL_METRICS.pipo?.scale||1)*.83,1,clock))return;
 if(drawNPCAuthored(pc,character,state,32,62,false,VISUAL_METRICS[character]?.scale||1,1,clock,true))return;
 {
  if(!im)return;
  const a=meta.animations[resolveAnimation(character,state)]||Object.values(meta.animations)[0];
  const f=a.loop===false?Math.min(a.frames-1,Math.floor(clock*a.fps)):Math.floor(clock*a.fps)%a.frames;
  const k=Math.min(60/meta.frameWidth,60/meta.frameHeight);
  const w=Math.round(meta.frameWidth*k),h=Math.round(meta.frameHeight*k);
  const r=nativeRatio(character);pc.drawImage(im,f*meta.frameWidth*r,a.row*meta.frameHeight*r,meta.frameWidth*r,meta.frameHeight*r,Math.round((64-w)/2),64-h,w,h);
 }
}
function showDialogueLine(){
 if(!dialog)return;
 const line=dialog.lines[dialog.at];
 ui.speaker.textContent=line[0];ui.text.textContent='';
 const accessible=$('#dialogue-accessible');
 if(accessible)accessible.textContent=save.accessibility.subtitles?line[0]+': '+line[1]:'';
 const character=({'Mamá':'mama','Pipo':'pipo','Dueño del colmado':'dueno','Pescador':'pescador','Vecino':'vecino','Vendedor':'vendedor'})[line[0]]||'pipo';
 ui.portrait.textContent='';
 const portrait=document.createElement('canvas');portrait.width=64;portrait.height=64;portrait.className='pixel-portrait';
 ui.portrait.append(portrait);
 dialog.avatarCharacter=character;dialog.avatarState=line[0]==='Mamá'&&line[1]==='PIPO.'?'scold':line[0]==='Pipo'&&line[1]==='...'?'frozen':'talk';
 paintPortrait(character,dialog.avatarState,portrait,0);
 dialog.characters=0;dialog.elapsed=0;audio.fx('talk');
}
function openDialogue(lines,onFinish=null){if(!lines||lines.length===0)return;dialog={lines,at:0,characters:0,elapsed:0,onFinish};scene=SCENE.DIALOG;ui.dialogue.classList.remove('hidden');ui.tip.classList.add('hidden');clearPulses();showDialogueLine()}
function advanceDialogue(){if(!dialog)return;let text=dialog.lines[dialog.at][1];if(dialog.characters<text.length){dialog.characters=text.length;ui.text.textContent=text;return}dialog.at++;if(dialog.at>=dialog.lines.length){const cb=dialog.onFinish;dialog=null;dialogueNPC=null;ui.dialogue.classList.add('hidden');scene=SCENE.PLAY;clearPulses();if(cb)cb();return}showDialogueLine()}
function updateDialogue(dt){
 if(!dialog)return;
 const str=dialog.lines[dialog.at][1];
 dialog.elapsed+=dt;
 if(dialog.elapsed>.018&&dialog.characters<str.length){
  dialog.elapsed=0;dialog.characters++;ui.text.textContent=str.slice(0,dialog.characters);
 }
 paintPortrait(dialog.avatarCharacter,dialog.avatarState,ui.portrait.firstChild,frameClock);
 if(consume('interact')||consume('jump'))advanceDialogue();
}
function completeLevel(){if(scene!==SCENE.PLAY)return;save.completed=Array.from(new Set([...save.completed,worldIndex]));save.lastWorld=Math.min(4,worldIndex+1);save.unlocked=Math.max(save.unlocked,Math.min(5,worldIndex+2));delete save.checkpoints[worldIndex];writeSave();audio.fx('victory');if(worldIndex===4){startEpilogue();return}scene=SCENE.CLEARED;panel(`<div class="eyebrow">¡LO LOGRASTE, PIPO!</div><h2 class="main-title" style="font-size:clamp(30px,6vw,70px)">NIVEL<br>COMPLETADO</h2><p>${WORLD_INFO[worldIndex].name} superado. Pero la radio sigue sonando…</p><p>🟡 Monedas acumuladas: <b>${save.coins}</b> &nbsp; ★ Objetos secretos: <b>${(save.secrets[worldIndex]||[]).length}/3</b></p><div class="panel-buttons">${btn('▶ SIGUIENTE MUNDO','next')}${btn('⌂ MENÚ','menu','secondary')}</div>`)}
function startEpilogue(){scene=SCENE.PLAY;openDialogue([['Mamá','¿Y el arroz?'],['Pipo','...'],['Mamá','PIPO.']],()=>{
  scene=SCENE.ENDING;endingStarted=frameClock;panel(`<div class="eyebrow">FIN · EL PUEBLO VOLVIÓ A LA NORMALIDAD</div><h2 class="main-title" style="font-size:clamp(33px,6vw,76px)">¡PUM!</h2><p>Las gallinas volvieron a ser normales. Los perros dejaron de correr. Los monos dejaron de robar.</p><canvas id="ending-canvas" width=520 height=125 aria-label="Pipo sale corriendo mientras mamá lo regaña"></canvas><p style="font-weight:1000;color:#ffd27b;font-size:clamp(18px,2.8vw,32px)">Pipo salvó al pueblo... pero nunca llegó con el arroz.</p><div class="panel-buttons">${btn('↻ VOLVER A JUGAR','play')}${btn('⌂ MENÚ','menu','secondary')}</div>`)
 });}
function gameOver(){if(scene!==SCENE.PLAY)return;scene=SCENE.GAMEOVER;audio.fx('dead');panel(`<div class="eyebrow">¡AY, MI MADRE!</div><h2 class="main-title">GAME<br>OVER</h2><p>¡La radio te agarró fuera de base! Vuelve a intentarlo, el arroz todavía te espera.</p><div class="panel-buttons">${btn('↻ REINTENTAR','retry')}${btn('⌂ MENÚ','menu','secondary')}</div>`)}
function startLevel(index,retainedPower=''){terrainCacheBytes=0;previousCamera=null;previousPositions=new WeakMap();clearInputs();worldIndex=clamp(index,0,4);save.lastWorld=worldIndex;writeSave();level=buildLevel(worldIndex);particles=[];projectiles=[];cam={x:0,y:0};screenShake=0;const yy=getSurface(level,108)||level.info.floor;player=new Pipo(100,yy-48);if(POWER_TYPES.includes(retainedPower))player.powerType=retainedPower;const savedCP=save.checkpoints[worldIndex];if(savedCP!=null){const cp=nearestSavedCheckpoint(level,savedCP);if(cp){cp.hit=true;player.x=cp.spawnX;player.y=cp.spawnY;player.invuln=1.0;for(const c of level.checkpoints){if(c.requestedX<cp.requestedX)c.hit=true}}else{delete save.checkpoints[worldIndex];writeSave()}}cam.x=clamp(player.x-W*.39,0,Math.max(0,level.info.width-W));cam.y=clamp(player.y-H*.64,0,Math.max(0,level.info.height-H));scene=SCENE.PLAY;hidePanel();clearPulses();ui.name.textContent=WORLD_INFO[worldIndex].short;audio.step=0;audio.bpm=0;ui.boss.classList.add('hidden');ui.tip.classList.add('hidden');ui.dialogue.classList.add('hidden');updateHUD();
 if(worldIndex===0){showTip('← → MOVER · ESPACIO SALTAR · Z/J CHANCLA · E HABLAR',5);const mom=level.npcs.find(n=>n.type==='mama');if(mom&&!save.introDone){save.introDone=true;writeSave();openDialogue(mom.lines,()=>showTip('¡CORRE, PIPO! ¡HAY QUE APAGAR ESA RADIO!',3))}}
 else if(worldIndex===3)showTip('RÍO · NADA CON ← → · A/ESPACIO SUBE Y SALTA · ↓ SUMERGE',5);
 else showTip(WORLD_INFO[worldIndex].tag.toUpperCase(),2.5);
}
function updateHUD(){if(!player||!level)return;if(ui.hearts.dataset.hp!==String(player.hp)){const src=window.PIPO_EMBEDDED_SPRITES?.heart || 'assets/sprites/heart.png';ui.hearts.innerHTML=Array.from({length:3},(_,i)=>{let rem=player.hp-i*2;return `<span class="pixel-heart ${rem>=2?'full':rem===1?'half':'empty'}" style="background-image:url('${src}')"></span>`}).join('');ui.hearts.dataset.hp=String(player.hp);}changedText(ui.coins,'🟡 '+String(save.coins).padStart(3,'0'));if(ui.hearts.dataset.announcedHp!==String(player.hp)){ui.hearts.dataset.announcedHp=String(player.hp);announce('Salud: '+player.hp+' de 6')}changedText(ui.name,player.swimming?level.info.short+' · NADANDO':level.info.short);changedText(ui.power,player.powerType?`${({cafe:'CAFÉ TURBO',platano:'PLÁTANO SALTARÍN',chancla:'CHANCLA SUPREMA'})[player.powerType]} · HASTA RECIBIR DAÑO`:'SIN POWER-UP');}
function tick(dt){captureRenderPositions();if(scene!==SCENE.PAUSE)frameClock+=dt;if(scene===SCENE.DIALOG){updateDialogue(dt);updateParticles(dt*.2);clearPulses();return}if(scene!==SCENE.PLAY){clearPulses();return}
 level.time+=dt;tipTimer-=dt;if(tipTimer<=0&&tipTimer+dt>0)ui.tip.classList.add('hidden');
 updatePlatforms(dt);player.update(dt);if(scene!==SCENE.PLAY)return;
 updateEnemies(dt);if(scene!==SCENE.PLAY)return;
 updateBoss(dt);if(scene!==SCENE.PLAY)return;updateProjectiles(dt);if(scene!==SCENE.PLAY)return;
 updatePickups();updateCheckpoints();updateNPCs(dt);if(scene!==SCENE.PLAY)return;
 updateGoal();updateParticles(dt);updateRiverEffects(dt);audio.music(dt);
 const tx=clamp(player.x-W*.39,0,Math.max(0,level.info.width-W));const ty=clamp(player.y-H*.64+(worldIndex===3?45:0),0,Math.max(0,level.info.height-H));cam.x=lerp(cam.x,tx,Math.min(1,dt*6));cam.y=lerp(cam.y,ty,Math.min(1,dt*6));
 updateHUD();clearPulses();}

// Backgrounds and terrain: four spatial planes with tropical Dominican landmarks.
// Procedural environmental pixel art, deliberately drawn in large hard-edged pixel clusters.
function drawCloud(x,y,s=1){ctx.fillStyle='#ecf6e7';ctx.fillRect(x+12*s,y,40*s,11*s);ctx.fillRect(x+5*s,y+7*s,64*s,19*s);ctx.fillRect(x,y+15*s,79*s,13*s);ctx.fillStyle='#b6d5d8';ctx.fillRect(x+5*s,y+26*s,66*s,4*s);ctx.fillStyle='#fffced';ctx.fillRect(x+17*s,y+5*s,34*s,5*s)}
function drawPalm(x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 ctx.fillStyle='#604e43';ctx.beginPath();ctx.moveTo(-5,0);ctx.lineTo(1,-42);ctx.lineTo(8,-83);ctx.lineTo(12,-90);ctx.lineTo(18,-89);ctx.lineTo(11,-43);ctx.lineTo(7,0);ctx.closePath();ctx.fill();
 ctx.fillStyle='#ab8350';for(let j=0;j<5;j++){const yy=-9-j*17;ctx.fillRect(1+j,yy,7,3);ctx.fillRect(3+j,yy+8,7,2)}
 for(let i=0;i<7;i++){let a=(-Math.PI*.93)+i*(Math.PI*.31);let ex=12+Math.cos(a)*73,ey=-89+Math.sin(a)*34;ctx.fillStyle=i%2?'#43805f':'#5fab6d';ctx.beginPath();ctx.moveTo(13,-89);ctx.lineTo(ex,ey);ctx.lineTo(ex-12,ey+8);ctx.lineTo(10,-83);ctx.closePath();ctx.fill();ctx.fillStyle='#97ca79';ctx.fillRect(ex-5,ey+1,9,2)}
 ctx.fillStyle='#aa8d53';ctx.fillRect(13,-88,6,6);ctx.restore()}
function drawHouse(x,y,w=150,h=143,seed=0){const walls=['#e7a973','#a9d6b1','#f6d6ab','#b2d4e9','#f1b2aa'][seed%5];const roof=['#b75b51','#cf7256','#a94447'][seed%3];
 const bx=Math.round(x+4),by=Math.round(y-h),dw=w-6,dh=h-8;
 ctx.fillStyle='#40535b';ctx.fillRect(bx+6,by+8,dw,dh+7);ctx.fillStyle=walls;ctx.fillRect(bx,by,dw,dh);
 ctx.fillStyle='#f9e0ad';ctx.fillRect(bx+7,by+8,dw-14,4);ctx.fillStyle='#aa755c';ctx.fillRect(bx+4,y-11,dw-8,4);
 // Stucco pixels, porch posts, and side-shadow: architecture not a flat placeholder.
 for(let xx=bx+13;xx<bx+dw-7;xx+=23){for(let yy=by+20;yy<y-15;yy+=31){const k=(xx*13+yy*7+seed*31)%5;ctx.fillStyle=k%2?'#ffffff18':'#513c3520';ctx.fillRect(xx+k,yy,7,2);ctx.fillRect(xx+2,yy+6,3,2)}}
 ctx.fillStyle=roof;ctx.beginPath();ctx.moveTo(x-13,by+2);ctx.lineTo(x+w*.5,by-38);ctx.lineTo(x+w+13,by+2);ctx.closePath();ctx.fill();
 ctx.fillStyle='#efaa70';ctx.beginPath();ctx.moveTo(x+w*.5-4,by-32);ctx.lineTo(x+w-5,by);ctx.lineTo(x+w-14,by);ctx.closePath();ctx.fill();
 ctx.fillStyle='#6d404c';ctx.fillRect(x-11,by+1,w+24,8);
 for(let k=0;k<6;k++){let xx=x+9+k*24;ctx.fillStyle=k%2?'#75424b':'#9a4d50';ctx.fillRect(xx,by-6+(Math.abs(k-3)*7),16,2)}
 ctx.fillStyle='#343b50';ctx.fillRect(x+21,by+35,38,47);ctx.fillRect(x+w-55,by+34,34,48);
 ctx.fillStyle='#d1e8d8';ctx.fillRect(x+26,by+39,28,37);ctx.fillRect(x+w-50,by+38,24,37);
 ctx.fillStyle='#618f93';ctx.fillRect(x+40,by+39,3,37);ctx.fillRect(x+26,by+57,28,3);ctx.fillRect(x+w-39,by+38,3,37);
 ctx.fillStyle='#fff3cd';ctx.fillRect(x+27,by+41,11,3);ctx.fillRect(x+w-49,by+40,9,3);
 ctx.fillStyle='#80654f';ctx.fillRect(x+19,by+32,43,4);ctx.fillRect(x+w-57,by+31,38,4);
 // Shutters and woven iron grille
 ctx.fillStyle='#477e89';ctx.fillRect(x+15,by+34,5,47);ctx.fillRect(x+w-19,by+35,5,46);
 ctx.fillStyle='#2b4658';ctx.fillRect(x+w*.5-15,y-69,33,64);ctx.fillStyle='#638c92';ctx.fillRect(x+w*.5-12,y-65,4,57);
 ctx.fillStyle='#dfb777';ctx.fillRect(x+w*.5+9,y-39,4,4);
 ctx.fillStyle='#c8a76e';ctx.fillRect(x+2,y-8,dw,8);
 for(let k=0;k<4;k++){ctx.fillStyle=k%2?'#67925c':'#4d744e';ctx.fillRect(x+9+k*10,y-15-(k%2)*4,6,7)}
 ctx.fillStyle='#ca754d';ctx.fillRect(x+w-18,y-13,11,8);ctx.fillStyle='#6ca369';ctx.fillRect(x+w-19,y-23,12,11);
}
function drawTree(x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 ctx.fillStyle='#594b44';ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(-12,-45);ctx.lineTo(-6,-95);ctx.lineTo(8,-125);ctx.lineTo(17,-118);ctx.lineTo(8,-81);ctx.lineTo(8,0);ctx.closePath();ctx.fill();
 ctx.fillStyle='#b28b59';ctx.fillRect(-3,-75,3,20);ctx.fillRect(4,-39,3,24);ctx.fillRect(-2,-13,5,3);
 for(let i=0;i<7;i++){let cx=((i*31)%74)-37,cy=-113-((i*11)%54),ww=42+(i%2)*12;ctx.fillStyle=['#367354','#47885b','#58a46b','#77b879','#2f6851','#639c65','#8bc482'][i];ctx.fillRect(cx-ww/2,cy-15,ww,32);ctx.fillRect(cx-ww/2+9,cy-25,ww-18,11);ctx.fillStyle='#a1ce8c';ctx.fillRect(cx-ww/2+9,cy-16,10,3);ctx.fillRect(cx+4,cy+6,13,3)}
 ctx.restore()}
function drawMountain(x,y,s=1,color='#7ea7a1'){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+150*s,y-240*s);ctx.lineTo(x+300*s,y);ctx.fill();ctx.fillStyle='#f2f1dd';ctx.beginPath();ctx.moveTo(x+150*s,y-240*s);ctx.lineTo(x+107*s,y-171*s);ctx.lineTo(x+139*s,y-184*s);ctx.lineTo(x+169*s,y-164*s);ctx.lineTo(x+192*s,y-176*s);ctx.fill()}
/* V14 — cinematic pixel-world renderer.
   All tile graphics are native 16x16; non-colliding details are drawn separately.
   World-space prop art is deterministic and camera-culled; physics and enemy hitboxes unchanged. */
function drawBG(){ctx.fillStyle=['#133c42','#281f33','#0c302a','#164b57','#252f4d'][level?.index||0];ctx.fillRect(0,0,W,H)}
function drawReferenceBackdrop(id){
 if(window.PIPO_R12?.background(ctx,W,H,cam.x))return;
 const image=sceneBackgrounds[['pueblo','colmado','monte','rio','montana'][id]];
 if(!image||!image.complete)return;
 const drift=((cam.x*.065)%W+W)%W;
 ctx.save();ctx.imageSmoothingEnabled=false;
 // Full-size native pixel matte painting with modest horizontal parallax.
 ctx.drawImage(image,-Math.round(drift),0,W,H);if(drift>0)ctx.drawImage(image,W-Math.round(drift),0,W,H);
 // The jungle gets turquoise shafts of light broken into discrete pixel steps.
 if((id===2||id===3)&&quality()!=='performance'){
  const t=save.accessibility.reducedMotion?0:frameClock;
  for(let j=0;j<6;j++){
   const xx=(j*197+82+Math.round(cam.x*.025))%1100-80;
   ctx.fillStyle=id===2?'rgba(146,251,171,.030)':'rgba(177,240,245,.025)';
   ctx.beginPath();ctx.moveTo(xx,65);ctx.lineTo(xx+26,65);ctx.lineTo(xx+130,460);ctx.lineTo(xx+56,460);ctx.closePath();ctx.fill();
   ctx.fillStyle='rgba(252,235,126,.72)';ctx.fillRect(Math.round(xx+20+Math.sin(t*2+j)*7),Math.round(175+(j*55)%240+Math.sin(t+j)*13),3,3);
  }
 }
 ctx.restore();
}
function tinyLeaf(x,y,brightness=0){
 const shades=['#163e39','#28704c','#4b9a57','#88bf69','#d6db80'];
 ctx.fillStyle=shades[Math.max(0,Math.min(4,brightness))];
 ctx.fillRect(x,y,5,3);ctx.fillRect(x+2,y-2,4,2);ctx.fillRect(x+1,y+2,2,2);
}
// Water is drawn in world space, behind platforms and actors, then a
// translucent foreground pass shows submersion without hiding hitboxes.
function addRiverFx(kind,x,y,dir=1){
 const w=level?.water.find(a=>a.swimmable&&x>=a.x&&x<=a.x+a.w);
 if(!w||!RIVER_ART.effects[kind])return false;
 if(kind!=='splash'&&(y<w.y||y>w.y+w.h))return false;
 if(save.accessibility.reducedMotion&&kind!=='splash')return false;
 const duration=kind==='bubble'?.75:RIVER_ART.effects[kind].frames.length/RIVER_ART.effects[kind].fps;
 level.waterFx.push({kind,x,y,dir,age:0,duration,water:w});
 if(level.waterFx.length>64)level.waterFx.splice(0,level.waterFx.length-64);return true;
}
function updateRiverEffects(dt){
 if(level?.index!==3)return;
 for(const f of level.waterFx){f.age+=dt;if(f.kind==='bubble'){f.y-=24*dt;f.x+=Math.sin(f.age*6)*dt*8;}if(f.kind==='wake')f.x-=f.dir*12*dt;}
 level.waterFx=level.waterFx.filter(f=>f.age<f.duration&&(f.kind==='splash'||(f.y>=f.water.y&&f.y<=f.water.y+f.water.h))&&f.x>=f.water.x&&f.x<=f.water.x+f.water.w);
 if(save.accessibility.reducedMotion)return;
 const swimmers=[...(player?.swimming?[player]:[]),...level.enemies.filter(e=>e.aquatic&&e.alive&&Math.abs(e.x-cam.x-W/2)<W*.65)];
 for(const e of swimmers){
  e.wakeTimer=(e.wakeTimer||0)-dt;
  if(e.wakeTimer>0)continue;
  e.wakeTimer=e===player?.20:.3;
  if(Math.abs(e.vx)>18)addRiverFx('wake',e.x+e.w*.5-e.dir*12,e.y+e.h*.5,e.dir);
  if(e.y+e.h*.4>(e.waterZone||e.swimWater)?.y+6)addRiverFx('bubble',e.x+e.w*.5+e.dir*10,e.y+e.h*.4,e.dir);
 }
}
function drawRiverWater(foreground=false){
 if(!level.water.length)return;
 const still=save.accessibility.reducedMotion,time=still?0:frameClock;
 for(const w of level.water){
  if(!w.swimmable)continue;
  const left=Math.max(w.x,cam.x-16),right=Math.min(w.x+w.w,cam.x+W+16);
  if(right<=left||w.y+w.h<cam.y||w.y>cam.y+H)continue;
  ctx.save();ctx.beginPath();ctx.rect(w.x,w.y,w.w,w.h);ctx.clip();
  if(!foreground){
   const gradient=ctx.createLinearGradient(0,w.y,0,w.y+w.h);
   gradient.addColorStop(0,'#4bbdc1');gradient.addColorStop(.42,'#247e91');gradient.addColorStop(1,'#123c57');ctx.fillStyle=gradient;
   ctx.fillRect(left,w.y,right-left,w.h);
   const c=RIVER_ART.cell;
   for(let x=w.x+Math.floor((left-w.x)/c)*c;x<right;x+=c){
    drawRiverEffect('current',x+c/2,w.y+64,time+(x%97)*.012,1,false,.8);
   }
   for(let x=Math.floor(left/76)*76;x<right;x+=76){
    const q=Math.sin(x*.13)*.5+.5,bed=w.y+w.h;
    ctx.fillStyle='#173c50';ctx.fillRect(x+8,bed-10,41,10);
    ctx.fillStyle='#477b80';ctx.fillRect(x+13,bed-13,28,7);
    ctx.fillStyle='#79aaa0';ctx.fillRect(x+15,bed-14,15,2);
    if(q>.34)drawRiverEffect('plant',x+27,bed-22,time+q,.82,false,.86);
    if(q>.75&&quality()!=='performance'){const fx=x+Math.sin(time*.7+x)*23;drawRiverEffect('fish',fx,w.y+55+q*53,time+q,.56,Math.cos(time*.7+x)<0,.76);}
   }
  }else{
   ctx.fillStyle='rgba(22,111,148,.16)';ctx.fillRect(left,w.y,right-left,w.h);
   const c=RIVER_ART.cell,f=riverFrame(null,'surface',time);
   if(riverImage)for(let x=w.x+Math.floor((left-w.x)/c)*c;x<right;x+=c){
    ctx.drawImage(riverImage,(f%RIVER_ART.columns)*c,Math.floor(f/RIVER_ART.columns)*c,c,12,Math.round(x),w.y,c,12);
   }
  }
  ctx.restore();
 }
}
function drawRiverEffects(){
 if(level?.index!==3)return;
 for(const f of level.waterFx){
  if(f.x<cam.x-80||f.x>cam.x+W+80)continue;
  const scale=f.kind==='splash'?.9:f.kind==='wake'?.8:.75;
  ctx.save();
  if(f.kind!=='splash'){ctx.beginPath();ctx.rect(f.water.x,f.water.y,f.water.w,f.water.h);ctx.clip();}
  drawRiverEffect(f.kind,f.x,f.y,f.age,scale,f.dir<0,Math.min(1,(f.duration-f.age)*6));ctx.restore();
 }
}
function drawMountainInstallations(){
 const floor=level.arena.floor;
 // Decorative pylons and power cabinets have no invisible collision surfaces.
 for(const x of [3740,4050,4520,4850]){
  if(!visibleRect(x-30,floor-310,100,310,80))continue;
  ctx.fillStyle='#354352';ctx.fillRect(x-9,floor-260,18,260);ctx.fillStyle='#8196a3';ctx.fillRect(x-6,floor-260,5,260);
  for(let y=floor-255;y<floor-25;y+=32){ctx.fillStyle='#566b7c';ctx.fillRect(x-23,y,46,5);ctx.fillStyle='#a6b8bf';ctx.fillRect(x-23,y,46,2);ctx.fillStyle='#364754';ctx.fillRect(x-20,y+5,4,19);ctx.fillRect(x+16,y+5,4,19);}
  ctx.fillStyle='#a7bbc0';ctx.fillRect(x-36,floor-261,72,5);ctx.fillRect(x-2,floor-292,4,31);ctx.fillStyle='#f48b67';ctx.fillRect(x-5,floor-299,10,7);
  ctx.fillStyle='#3b4b59';ctx.fillRect(x+23,floor-48,36,48);ctx.fillStyle='#738795';ctx.fillRect(x+26,floor-45,30,39);ctx.fillStyle='#2a3542';ctx.fillRect(x+30,floor-41,22,13);ctx.fillStyle='#a2e1bf';ctx.fillRect(x+32,floor-39,4,3);ctx.fillStyle='#d8c67b';ctx.fillRect(x+39,floor-39,9,3);ctx.fillStyle='#344a56';ctx.fillRect(x+31,floor-20,20,9);
 }
 ctx.save();ctx.strokeStyle='#303e4d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(3740,floor-261);for(const [a,b] of [[3740,4050],[4050,4520],[4520,4850]])ctx.quadraticCurveTo((a+b)/2,floor-197,b,floor-261);ctx.stroke();ctx.restore();
 const cp=level.checkpoints.at(-1);if(cp&&visibleRect(cp.x-75,cp.y-65,150,100)){ctx.fillStyle='#273d49';ctx.fillRect(cp.x-60,cp.y-42,136,20);ctx.fillStyle='#e5dd9d';ctx.font='bold 10px monospace';ctx.fillText('ESTACIÓN SEGURA →',cp.x-54,cp.y-29);}
}
function drawWorldDetails(){
 if(!level)return;let biome=level.index,seed=biome*7919;
 if(biome===4)drawMountainInstallations();
 // Grass silhouettes and flowers grow along the REAL platform surface.
 // No fake playable scenery; every visual platform uses the existing collisions.
 const l=Math.max(0,cam.x-32),r=cam.x+W+32,u=cam.y-28,d=cam.y+H+40;
 for(const p of level.platforms){if(p.broken||p.x>r||p.x+p.w<l||p.y<u||p.y>d)continue;
  if(biome===1){ // colmado: coins of scattered merchandise on shelves
   if(p.kind!=='ground')for(let x=Math.max(p.x+12,Math.ceil(l/41)*41);x<p.x+p.w-10&&x<r;x+=41){
      const a=rnd((x|0)+seed);ctx.fillStyle='#332b47';ctx.fillRect(x,p.y-10,9,10);ctx.fillStyle=a>.5?'#e6b46d':'#67b6aa';ctx.fillRect(x+2,p.y-9,6,8);ctx.fillStyle='#f4dc9a';ctx.fillRect(x+4,p.y-8,2,2);
   }
   continue;
  }
  for(let x=Math.max(p.x+7,Math.ceil(l/27)*27);x<p.x+p.w-5&&x<r;x+=27){
   const ix=Math.floor(x),a=rnd(ix*7+seed+22),b=rnd(ix*13+seed+37);
   if(a>.2){
    const sway=Math.round(Math.sin(frameClock*(1.4+a)+x*.051)*1.4);
    ctx.fillStyle=biome===4?'#86b9a0':biome===0?'#63ba5f':'#438e48';
    ctx.fillRect(ix+sway,p.y-8,2,8);ctx.fillRect(ix+3+sway,p.y-5,2,5);ctx.fillRect(ix-3+sway,p.y-4,2,4);
    if(b>.73){ctx.fillStyle=biome===4?'#f7e5c6':b>.86?'#ffb0b5':'#db89be';ctx.fillRect(ix+1+sway,p.y-13,5,5);ctx.fillStyle='#ffe3a4';ctx.fillRect(ix+3+sway,p.y-11,2,2)}
   }
   if(biome===2&&b>.54&&p.kind!=='ground'){
    // little downward root and twisting fern, matching forest ledges
    const h=8+(ix%15);ctx.fillStyle='#2a5544';ctx.fillRect(ix+12,p.y+p.h,2,h);
    tinyLeaf(ix+10,p.y+p.h+h*.5,1);
   }
  }
 }
 // Suspended glow-dust. Individual pixels move vertically, not random jitter.
 if(biome===2||biome===3||biome===4){
  const ybase=biome===4?cam.y:0;
  for(let i=0;i<(quality()==='performance'?12:quality()==='balanced'?30:52);i++){
   const wx=(i*113+seed*17)%level.info.width;if(wx<l-20||wx>r+20)continue;
   const py=(i*57+seed)% (biome===4?level.info.height:440);
   if(py<cam.y+15||py>cam.y+H-10)continue;
   const x=Math.round(wx+Math.sin(frameClock*.9+i)*5),y=Math.round(py+Math.sin(frameClock*1.6+i*.33)*10);
   ctx.globalAlpha=.46+.25*Math.sin(frameClock*3+i);
   ctx.fillStyle=i%4===0?'#fce795':biome===4?'#d9eff2':'#b2f7a1';ctx.fillRect(x,y,2,2);ctx.globalAlpha=1;
  }
 }
}
function drawRiverStructure(p){
 ctx.save();const {x,y,w,h}=p;
 if(p.riverStyle==='rock'||p.riverStyle==='island'){
  ctx.fillStyle='#354f53';ctx.fillRect(x,y+5,w,h-5);ctx.fillStyle='#607b77';ctx.fillRect(x+5,y,w-10,9);
  for(let j=7;j<w-8;j+=19){ctx.fillStyle='#a2b7a2';ctx.fillRect(x+j,y+7+(j*7)%11,12,3);ctx.fillStyle='#526c68';ctx.fillRect(x+j+3,y+h-7,13,5);}
  if(p.riverStyle==='island'){ctx.fillStyle='#916446';ctx.fillRect(x+4,y+8,w-8,h-10);ctx.fillStyle='#79b95c';ctx.fillRect(x,y,w,6);ctx.fillStyle='#abd47a';ctx.fillRect(x+4,y,w-8,2);}
 }else{
  ctx.fillStyle='#3c3029';ctx.fillRect(x,y+3,w,h-3);ctx.fillStyle='#b37b46';ctx.fillRect(x+3,y,w-6,h-5);ctx.fillStyle='#efbd72';ctx.fillRect(x+5,y+1,w-10,3);
  for(let j=10;j<w-8;j+=18){ctx.fillStyle='#6c452e';ctx.fillRect(x+j,y+5,3,h-8);ctx.fillStyle='#df9e59';ctx.fillRect(x+j+5,y+7,8,2);}
  if(p.riverStyle==='log'){ctx.fillStyle='#704a31';ctx.fillRect(x,y+4,8,h-8);ctx.fillStyle='#d49b65';ctx.fillRect(x+2,y+6,4,h-12);}
  if(p.riverStyle==='dock'){ctx.fillStyle='#69442f';for(const px of [x+12,x+w-18])ctx.fillRect(px,y+h-2,9,65);}
 }
 ctx.restore();
}
function drawPlatformLegacy(p,id){
 if(p.broken)return;if(p.x+p.w<cam.x-40||p.x>cam.x+W+40||p.y+p.h<cam.y-90||p.y>cam.y+H+50)return;
 if(p.riverStyle){drawRiverStructure(p);return;}
 const tile=tileSprites[['pueblo','colmado','monte','rio','montana'][id]];
 const narrow=p.kind!=='ground',upper=p.kind==='fragile'?2:p.kind==='moving'?10:narrow?3:0,lower=p.kind==='ground'?1:3;
 // Cave silhouettes immediately beneath ledges, strongly emphasizing platform depth.
 if(narrow){
  ctx.fillStyle=id===1?'#261e31':'#14121e';ctx.fillRect(p.x+3,p.y+9,p.w-6,Math.min(11,Math.max(0,p.h+6)));
  ctx.fillStyle=id===4?'#354257':id===1?'#654b49':'#383344';
  for(let x=p.x+9;x<p.x+p.w-12;x+=20){let h=3+((x|0)%7);ctx.fillRect(x,p.y+p.h+3,6,h)}
 }
 if(tile){
  let xx=Math.floor(Math.max(p.x,cam.x-32)/16)*16;const end=Math.min(p.x+p.w,cam.x+W+32);
  for(;xx<end;xx+=16){if(xx+16<p.x)continue;for(let yy=p.y;yy<p.y+p.h&&yy<cam.y+H+32;yy+=16){if(yy+16<cam.y-32)continue;
    // Use different stone texture columns so surfaces don't become a flat stripe.
    const index=yy===p.y?upper:lower;
    const texX=index;const texY=Math.abs(Math.floor(xx/16)*7+Math.floor(yy/16)*11)%3;
    ctx.drawImage(tile,texX*16,texY*16,16,16,Math.round(xx),Math.round(yy),Math.min(16,p.x+p.w-xx),Math.min(16,p.y+p.h-yy));
  }}
 }else{ctx.fillStyle='#33423a';ctx.fillRect(p.x,p.y,p.w,p.h)}
 // Biome-specific texture relief: sharp pixel highlights, erosion and layered soil.
 const surfaceColors=['#8aca78','#e9a66e','#77b969','#89d8d4','#bed6de'];
 const stoneColors=['#574638','#6b4a49','#345b48','#467f86','#66728a'];
 ctx.fillStyle=surfaceColors[id];ctx.globalAlpha=.72;
 ctx.fillRect(p.x,p.y,Math.max(0,p.w),Math.min(3,p.h));ctx.globalAlpha=1;
 ctx.fillStyle=stoneColors[id];
 const minX=Math.max(p.x,Math.floor((cam.x-24)/32)*32);
 for(let tx=minX;tx<p.x+p.w&&tx<cam.x+W+24;tx+=32){
  const k=Math.abs(Math.floor(tx/32)*19+id*29)%7;
  if(p.h>20){ctx.globalAlpha=.32;ctx.fillRect(tx+6,p.y+18+k,11,2);ctx.fillRect(tx+16,p.y+34+k,7,3);ctx.globalAlpha=1}
  if(id===3&&p.kind==='wood'){ctx.fillStyle='#c6a17b';ctx.fillRect(tx+5,p.y+3,9,2);ctx.fillStyle=stoneColors[id]}
  if(id===4&&p.kind==='ground'){ctx.fillStyle='#cbdbe0';ctx.fillRect(tx+3,p.y+3,8,2);ctx.fillStyle=stoneColors[id]}
 }
 if(p.kind==='wood'){
  ctx.fillStyle='#b48b5e';for(let x=p.x+5;x<p.x+p.w-4;x+=15){ctx.fillRect(x,p.y+6,3,7);ctx.fillStyle='#2a3032';ctx.fillRect(x+5,p.y+9,1,2);ctx.fillStyle='#b48b5e';}
 }
 if(p.kind==='moving'){
  ctx.fillStyle='#ffd988';for(let x=p.x+10;x<p.x+p.w-10;x+=32){ctx.fillRect(x,p.y+4,4,3);ctx.fillStyle='#1d2d3b';ctx.fillRect(x+1,p.y+5,2,2);ctx.fillStyle='#ffd988'}
 }
 if(p.kind==='fragile'&&p.crack!=null){ctx.strokeStyle='#171825';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x+p.w*.5,p.y);ctx.lineTo(p.x+p.w*.55,p.y+9);ctx.lineTo(p.x+p.w*.37,p.y+17);ctx.stroke()}
}
// The tile cache is local to each level/platform. At most 512 world pixels per
// strip; clipping and texture coordinates are in platform-local space, not the camera.
function materialStyle(p,id){if(p.kind==='moving')return 2;if(p.kind==='fragile')return 3;return p.kind==='ground'?0:1;}
function getTerrainStrip(p,id,start){
 let strips=terrainCache.get(p);if(!strips){strips=new Map();terrainCache.set(p,strips);}
 if(strips.has(start))return strips.get(start);
 const w=Math.min(512,p.w-start),h=p.h;if(w<=0||h<=0)return null;
 const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);
 const cv=c.getContext('2d');cv.imageSmoothingEnabled=false;
 const material=terrainV7.materials,style=materialStyle(p,id);
 if(material){
  for(let x=0;x<w;x+=32)for(let y=0;y<h;y+=32){
   const dw=Math.min(32,w-x),dh=Math.min(32,h-y),sx=style*32,sy=id*32;
   cv.drawImage(material,sx,sy,dw,dh,x,y,dw,dh);terrainTiles++;
  }
 }else{cv.fillStyle='#475c54';cv.fillRect(0,0,w,h)}
 // All material pixels are confined to the collision surface. Decorations are
 // recognizably non-solid (separate roots, support posts, grass).
 const top=['#e7ae83','#f1bd83','#a1c875','#a5dfd3','#c6d9e4'][id];
 cv.fillStyle=top;cv.fillRect(0,0,w,2);cv.fillStyle='rgba(20,25,30,.28)';cv.fillRect(0,h-2,w,2);
 if(p.kind==='moving'){for(let x=10;x<w-4;x+=32){cv.fillStyle='#ffe6a1';cv.fillRect(x,4,4,3);}}
 if(p.kind==='fragile'){cv.strokeStyle='#49372b';cv.lineWidth=1;cv.beginPath();cv.moveTo(w*.5,2);cv.lineTo(w*.46,8);cv.lineTo(w*.56,h-2);cv.stroke()}
 if(id===2&&p.kind!=='ground'){cv.fillStyle='#394b37';for(let x=7;x<w-5;x+=31)cv.fillRect(x,h-4,3,4);}
 strips.set(start,c);terrainCacheBytes+=c.width*c.height*4;return c;
}
function drawPlatform(p,id){
 if(p.broken||!visibleRect(p.x,p.y,p.w,p.h,80))return;
 const pos=visualPosition(p);
 // River islands, rocks, docks and logs have custom visible shapes.
 if(p.riverStyle){drawRiverStructure({...p,x:pos.x,y:pos.y});return;}
 if(p.radioOptional){ctx.fillStyle='#253946';ctx.fillRect(pos.x,pos.y,p.w,p.h);ctx.fillStyle='#879fa9';ctx.fillRect(pos.x,pos.y,p.w,3);ctx.fillStyle='#546d7b';ctx.fillRect(pos.x,pos.y+3,p.w,p.h-6);for(let i=8;i<p.w-5;i+=16){ctx.fillStyle='#c6d2c9';ctx.fillRect(pos.x+i,pos.y+5,3,3);ctx.fillStyle='#364754';ctx.fillRect(pos.x+i,pos.y+10,9,3);}return;}
 const start=Math.max(0,Math.floor((cam.x-32-pos.x)/512)*512),end=Math.min(p.w,cam.x+W+32-pos.x);
 for(let x=start;x<end;x+=512){const image=getTerrainStrip(p,id,x);if(image){ctx.drawImage(image,Math.round(pos.x+x),Math.round(pos.y));terrainDraws++;}}
 if(p.kind==='fragile'&&p.crack!=null){ctx.strokeStyle='#271e25';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(pos.x+p.w*.5,pos.y);ctx.lineTo(pos.x+p.w*.55,pos.y+9);ctx.lineTo(pos.x+p.w*.37,pos.y+p.h-1);ctx.stroke();}
}
function mapInspection(index){
 const l=buildLevel(clamp(index,0,4)),rect=p=>({x:p.x,y:p.y,w:p.w,h:p.h,kind:p.kind,oneway:!!p.oneway,riverStyle:p.riverStyle,axis:p.axis,range:p.range||0});
 const checks=[];
 for(const p of l.platforms){if(p.w<=0||p.h<=0||p.x<0||p.x+p.w>l.info.width+1||p.y<0)checks.push({type:'platform_bounds',x:p.x,y:p.y});}
 for(const c of l.checkpoints){if(!c.support||c.support.kind==='moving'||c.support.kind==='fragile'||l.water.some(w=>overlap({x:c.spawnX+11,y:c.spawnY+9,w:26,h:38},w)))checks.push({type:'checkpoint',x:c.x,y:c.y});}
 for(const n of l.npcs){if(!l.platforms.some(p=>Math.abs(n.y+n.h-p.y)<2&&n.x+n.w/2>=p.x&&n.x+n.w/2<=p.x+p.w))checks.push({type:'npc_support',name:n.type,x:n.x,y:n.y});}
 for(const e of l.enemies){
  if(e.aquatic&&!l.water.some(w=>e.x>=w.x&&e.x+e.w<=w.x+w.w&&e.y>=w.y&&e.y+e.h<=w.y+w.h))checks.push({type:'aquatic_habitat',name:e.type,x:e.x,y:e.y});
  if(e.terrestrial&&(!l.platforms.some(p=>e.y+e.h===p.y&&e.homeMin>=p.x&&e.homeMax+e.w<=p.x+p.w)||l.water.some(w=>overlap(e,w))))checks.push({type:'terrestrial_habitat',name:e.type,x:e.x,y:e.y});
 }
 return {name:l.info.name,width:l.info.width,height:l.info.height,platforms:l.platforms.map(rect),water:l.water.map(rect),enemies:l.enemies.map(e=>({...rect(e),type:e.type,aquatic:!!e.aquatic,terrestrial:!!e.terrestrial,homeMin:e.homeMin,homeMax:e.homeMax})),npcs:l.npcs.map(n=>({...rect(n),type:n.type})),pickups:l.pickups.map(p=>({...rect(p),type:p.type})),checkpoints:l.checkpoints.map(c=>({x:c.x,y:c.y,spawnX:c.spawnX,spawnY:c.spawnY})),goal:l.goal,boss:l.boss?{...rect(l.boss),type:l.boss.type}:null,arena:l.arena||null,checks};
}
function drawDecorActors(){for(let n of level.npcs){if(n.x<cam.x-80||n.x>cam.x+W+80)continue;
 let talking=scene===SCENE.DIALOG&&(dialogueNPC===n||({'mama':'Mamá','dueno':'Dueño del colmado','pescador':'Pescador','vendedor':'Vendedor','vecino':'Vecino'})[n.type]===dialog?.lines[dialog?.at]?.[0]);
 let state=talking?(n.type==='gato'?'look':n.type==='dueno'&&dialog?.lines[dialog.at]?.[1]?.includes('río')?'interact':n.type==='pescador'&&dialog?.lines[dialog.at]?.[1]?.includes('montaña')?'shrug':'talk'):
   n.type==='gato'?(n.alert?'look':'idle'):
   n.type==='mama'?(Math.abs(player.x-n.x)<130?'call_out':Math.floor(n.clock/5)%2?'breathe':'idle'):
   n.type==='pescador'?(Math.abs(player.x-n.x)<130?'line_tension':Math.floor(n.clock/3)%2?'cast':'idle'):
   n.type==='dueno'?(n.alert?'panic':'restock'):
   n.alert?(n.type==='vendedor'?'scared':'talk'):
   n.chasing&&Math.abs(n.walkVelocity||0)>1.5?'run':Math.abs(n.walkVelocity||0)>1.5?'walk':'idle';
 drawActor(n,n.type,state,n.facing<0,.98,n.walk||0);
 if(Math.abs(player.x-n.x)<84&&scene===SCENE.PLAY){ctx.fillStyle='#fff1c1';ctx.fillRect(n.x+n.w*.5-14,n.y-29,28,23);ctx.fillStyle='#19374c';ctx.font='bold 16px monospace';ctx.fillText('E',n.x+n.w*.5-5,n.y-12)}}
 for(let e of level.enemies){if(e.x<cam.x-120||e.x>cam.x+W+120)continue;if(!e.alive&&e.deadClock<=0)continue;
 const state=enemyRenderState(e);
 let alpha=e.alive?1:Math.min(1,e.deadClock/.16);drawActor(e,e.type,state,enemyFacing(e)<0,alpha);
 if(e.alive&&e.warn>0){ctx.fillStyle='#fff0b9';ctx.fillRect(e.x+e.w/2-8,e.y-23,17,19);ctx.fillStyle='#cf5551';ctx.font='bold 18px monospace';ctx.fillText('!',e.x+e.w/2-4,e.y-7)}
 if(e.alive&&e.combatAttack&&e.warn>0&&['monogigante','abejagigante','roca'].includes(e.type)){
  const z=e.combatAttack==='drop'?{x:e.x,y:e.y+e.h,w:e.w,h:Math.max(1,(getSurface(level,e.x+e.w/2)||e.y+150)-e.y-e.h)}:enemyStrikeBox(e);
  ctx.fillStyle='rgba(255,191,89,.18)';ctx.fillRect(z.x,z.y,z.w,z.h);ctx.strokeStyle='#f7bd6a';ctx.strokeRect(z.x,z.y,z.w,z.h);
 }
 if(enemyStrikeActive(e)&&['monogigante','abejagigante','roca'].includes(e.type)){const z=enemyStrikeBox(e);ctx.strokeStyle='#f6c781';ctx.strokeRect(z.x,z.y,z.w,z.h);}
 if(e.stolen){sprite('coin','idle',e.x+e.w/2-9,e.y-14,false,1,1,e.clock)}}
 if(level.boss&&(level.boss.alive||level.boss.deadClock>0)){let b=level.boss;let alpha=b.alive?1:Math.min(1,b.deadClock/.4);
 let state=!b.alive?'death':b.invuln>.95?'hurt':b.phaseFx>0?'phase':b.warning>0?'warn':b.actionFx>0?b.visualAction:'idle';
 if(b.alive&&b.type==='gallinagigante'&&b.actionFx>0&&['jump','attack'].includes(state)&&b.leap<=0)state='land';
 if(b.type==='radioloco'&&radioImage){
  const radioState=radioVisualState(b),visual=completeVisual(b,b.type,radioState,b.elapsed||0);
  const r4RadioState=b.mode==='telegraph'?'warn_'+(RADIO_CLIPS[b.attackName]||'charge'):radioState,radioProgress=['telegraph','execute','recover'].includes(b.mode)?clamp(b.elapsed/Math.max(.001,b.elapsed+b.timer),0,1):!b.alive?clamp((b.elapsed||0)/1.3,0,1):null;
  if(paintR4Actor(ctx,b.type,r4RadioState,b.x+b.w*.5,b.y+b.h,b.dir<0,alpha,b.elapsed||0,b.phase,radioProgress)){r4ActorHits[b.type]=(r4ActorHits[b.type]||0)+1;}
  else if(!visual||!drawCompleteR12(ctx,b.type,visual.state,b.x+b.w*.5,b.y+b.h,b.dir<0,VISUAL_METRICS[b.type]?.scale||1,alpha,visual.clock,visual.progress))drawRadioActor(ctx,radioState,b.x+b.w*.5,b.y+b.h,b.dir<0,alpha,b.alive?b.elapsed||0:Math.max(0,(b.elapsed||0)-(radioState==='shutdown'?1.3:0)),b.phase);
  drawRadioWarnings(b);
 }else drawActor(b,b.type,state,b.dir<0,alpha);
 if(b.warning>0&&b.type!=='radioloco'){
   const pulse=.6+.4*Math.sin(frameClock*20);
   ctx.save();ctx.globalAlpha=pulse;ctx.fillStyle='#fff0b0';ctx.font='bold 37px monospace';
   ctx.fillText('!!!',b.x+b.w/2-33,b.y-18);
   ctx.strokeStyle='#ff9b65';ctx.lineWidth=3;
   ctx.strokeRect(Math.round(b.x-5),Math.round(b.y-5),b.w+10,b.h+10);
   const heading=b.dir>0?1:-1;
   ctx.fillStyle='#ffe09e';ctx.fillRect(b.x+b.w*.5+heading*54,b.y+34,heading*28,5);
   ctx.restore();
  }
 if(b.invuln>0&&b.type!=='radioloco'){ctx.fillStyle='rgba(255,255,255,.11)';ctx.fillRect(b.x,b.y,b.w,b.h)}}
}
function drawRadioProjectile(p){
 const t=save.accessibility.reducedMotion?0:Math.floor(p.clock*12)%4,dir=p.vx<0?-1:1;
 ctx.save();ctx.translate(Math.round(p.x),Math.round(p.y));
 if(p.radioKind==='orb'){ctx.fillStyle='#552c8d';ctx.fillRect(2,1,p.w-4,p.h-2);ctx.fillStyle='#e292ff';ctx.fillRect(5,3,p.w-10,p.h-6);ctx.fillStyle='#fff5c6';ctx.fillRect(7,5,4,9);ctx.fillStyle='#ab7fff';ctx.fillRect(0,-7-t*3,p.w,4);}
 else{for(let i=0;i<3;i++){const x=dir>0?4+i*7:p.w-5-i*7;ctx.strokeStyle=i===0?'#fff6bb':i===1?'#ffb55c':'#e867ff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-3*dir,1+t%2);ctx.lineTo(x+2*dir,p.h*.25);ctx.lineTo(x+2*dir,p.h*.75);ctx.lineTo(x-3*dir,p.h-1);ctx.stroke();}}
 ctx.restore();
}
function drawRadioWarnings(b){
 if(!b.alive)return;const a=level.arena;
 if(b.mode==='telegraph'){
  ctx.save();ctx.fillStyle='#ffe5a3';ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillText('! '+RADIO_NAMES[b.attackName],b.x+50,b.y-28);
  ctx.strokeStyle='#ffbf70';ctx.lineWidth=2;ctx.strokeRect(b.x-4,b.y-4,b.w+8,b.h+8);
  const mark=(x,y,w,h)=>{ctx.fillStyle='rgba(255,177,74,.19)';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#ffce84';ctx.strokeRect(x,y,w,h);};
  if(b.attackName==='rain')for(const x of b.rainX)mark(x-12,a.floor-230,24,230);
  if(b.attackName==='beam')mark(b.beamBox.x,b.beamBox.y,b.beamBox.w,b.beamBox.h);
  if(b.attackName==='charge')mark(b.dir>0?b.x+b.w:b.x-135,b.y+32,135,64);
  if(b.attackName==='teleport')mark(b.teleportX,b.y,100,96);
  if(['shock','overcharge'].includes(b.attackName))mark(a.left,a.floor-19,a.right-a.left,19);
  if(b.attackName==='platform')for(const p of level.platforms.filter(p=>p.radioOptional&&!p.broken))mark(p.x,p.y,p.w,p.h);
  ctx.restore();
 }
 if(b.vulnerable){ctx.save();ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillStyle='#b4f6bb';ctx.fillText('¡ATACA!',b.x+50,b.y-20);ctx.restore();}
 for(const h of b.hazards){ctx.fillStyle='#a94bfc';ctx.fillRect(h.x,h.y,h.w,h.h);ctx.fillStyle='#ffe9ff';ctx.fillRect(h.x,h.y+7,h.w,8);}
}
function drawObjects(){for(let c of level.pickups){if(c.taken||c.x<cam.x-35||c.x>cam.x+W+35)continue;let yy=c.y+Math.sin(level.time*4+c.clock)*3;sprite(c.type,'idle',c.x,yy,false,1,1,level.time+c.clock);if(c.type==='specialcoin'||['cafe','platano','chancla'].includes(c.type)){drawMagicArc(c.x+c.w/2,yy+c.h/2,17+Math.sin(frameClock*3+c.clock)*2,frameClock*.09,'#ffdf91',.55)}if(c.secret){ctx.fillStyle='#ffedb2';ctx.fillRect(c.x-3,yy+2,2,2);ctx.fillRect(c.x+c.w+3,yy+10,2,2)}}
 for(const cp of level.checkpoints){
  if(cp.x<cam.x-60||cp.x>cam.x+W+60)continue;
  const glow=cp.hit?'#ffe48b':'#7dd8ef',p=1+Math.sin(frameClock*3)*.12;
  ctx.save();
  ctx.fillStyle=cp.hit?'rgba(255,222,112,.13)':'rgba(115,210,246,.09)';
  ctx.fillRect(cp.x-7,cp.y-13,47,66);
  ctx.strokeStyle=glow;ctx.lineWidth=2;
  ctx.strokeRect(cp.x-5,cp.y-11,43,64);
  sprite('checkpoint','idle',cp.x,cp.y,false,1,cp.hit?1:.86,level.time);
  ctx.fillStyle=glow;ctx.fillRect(cp.x+12,cp.y-8,Math.round(7*p),5);
  ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillStyle='#fff7dd';
  ctx.fillText(cp.hit?'GUARDADO':'CHECKPOINT',cp.x+16,cp.y-17);
  ctx.textAlign='left';ctx.restore();
 }
 const g=level.goal;if(g){
   // Goal door: carved stone portal, animated light and clearly marked exit.
   const glow=level.boss?.alive?'#cd6c7e':'#fce38d',t=1+Math.sin(frameClock*3)*.1;
   ctx.fillStyle='#111c2a';ctx.fillRect(g.x+2,g.y+10,g.w-4,g.h-10);
   ctx.fillStyle='#4d5861';ctx.fillRect(g.x+1,g.y+7,12,g.h-7);ctx.fillRect(g.x+g.w-14,g.y+7,12,g.h-7);ctx.fillRect(g.x-4,g.y, g.w+8,13);
   ctx.fillStyle='#9a9c7d';for(let j=0;j<6;j++){ctx.fillRect(g.x+3,g.y+12+j*10,6,2);ctx.fillRect(g.x+g.w-13,g.y+12+j*10,6,2)}
   ctx.fillStyle='#353a49';ctx.fillRect(g.x+14,g.y+19,g.w-28,g.h-20);
   ctx.fillStyle=glow;ctx.globalAlpha=.6+.25*Math.sin(frameClock*3);ctx.fillRect(g.x+g.w/2-8,g.y+22,16,24);ctx.globalAlpha=1;
   ctx.fillStyle=level.boss?.alive?'#d96684':'#d8c774';ctx.fillRect(g.x+g.w/2-13,g.y+20,26,5);
   ctx.font='bold 14px monospace';ctx.textAlign='center';ctx.fillStyle='#ffefbf';ctx.fillText(g.label,g.x+g.w/2,g.y-10);ctx.textAlign='left';
  }
 for(let p of projectiles){if(p.x<cam.x-40||p.x>cam.x+W+40)continue;if(p.radioTag)drawRadioProjectile(p);else sprite(p.type,'idle',p.x,p.y,false,1,1,p.clock*2)}
}
// Magic arcs are made of discrete pixel lights rather than blurry CSS circles.
function drawMagicArc(cx,cy,r,progress,color='#fce88a',alpha=.95){
 ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=color;
 for(let k=0;k<41;k++){
  let angle=(k/40)*Math.PI*1.64-.98+progress*3.4;
  let x=Math.round(cx+Math.cos(angle)*r),y=Math.round(cy+Math.sin(angle)*r*.75);
  if(k%5===0){ctx.fillRect(x-2,y-2,5,5);ctx.fillStyle='#fff4bd';ctx.fillRect(x,y,2,2);ctx.fillStyle=color}
  else if(k%2===0)ctx.fillRect(x,y,2,2);
 }
 ctx.restore();
}
function aquaticPlayerState(p){
 if(!p.swimming&&p.swimExit<=0)return null;
 if(p.hp<=0)return 'swim_death';
 if(p.hitTime>0)return 'swim_hurt';
 if(p.attackFlash>0)return 'swim_attack';
 if(p.swimExit>0)return p.swimExit>.12?'swim_exit':'swim_jump';
 if(p.swimTime<.25)return 'swim_enter';
 if(p.swimTurn>0)return 'swim_turn';
 if(held.duck)return 'swim_down';
 if(held.jump)return 'swim_up';
 if(Math.abs(p.vx)<12)return 'swim_idle';
 if(p.powerType==='cafe')return 'swim_fast';
 return p.swimWater&&p.y+24<=p.swimWater.y+5?'swim_surface':'swim_forward';
}
function drawPlayer(){if(!player)return;let state='idle';const waterState=aquaticPlayerState(player);if(waterState)state=waterState;else if(player.hp<=0)state='death';else if(player.hitTime>0)state='hurt';else if(player.attackFlash>0)state=player.attackMode||'attack_chancla';else if(!player.grounded)state=player.vy< -300?'jump_start':player.vy<0?'jump_loop':'fall';else if(player.landTime>0)state='land';else if(player.slideTime>0)state='slide';else if(held.duck&&player.grounded)state='crouch';else if(scene===SCENE.DIALOG&&dialog?.lines[dialog.at]?.[0]==='Pipo')state=dialog?.lines[dialog.at]?.[1]==='...'?'frozen':'talk';else if(player.interactAnimUntil>frameClock)state='interact';else if(player.brakeTime>0)state='brake';else if(Math.abs(player.vx)>19)state=player.autoRun?'run_rice':Math.abs(player.vx)<PLAYER_SPEED*.72?'walk':'run';else if(Math.floor(frameClock*1.3)%7===0)state='blink';let alpha=player.invuln>0&&Math.floor(frameClock*16)%2===0?.48:1;drawActor(player,'pipo',state,(player.attackFlash>0?(player.attackDir||player.dir):player.dir)<0,alpha);
 if(player.attackMode==='attack_chancla'&&player.attackFlash>.19){let life=1-player.attackFlash/.64;drawMagicArc(player.x+24+(player.attackDir||player.dir)*16,player.y+22,28+life*23,life,'#ffe38a',.72)}
 if(!!player.powerType&&Math.floor(frameClock*10)%3===0){ctx.fillStyle=player.powerType==='cafe'?'#ffe685':player.powerType==='platano'?'#a4e66f':'#79dafa';const a=Math.sin(frameClock*3);ctx.fillRect(player.x+2+Math.round(a*9),player.y-8,4,4);ctx.fillRect(player.x+39-Math.round(a*9),player.y+17,3,3)}
 if(!!player.powerType){const fx=player.powerType==='cafe'?'spark':player.powerType==='platano'?'leaf_fx':'feather';sprite(fx,'idle',player.x+5,player.y-5,false,1.5,.7,frameClock);}if(!waterState&&player.attackFlash>0&&player.attackMode==='attack_chancla'&&!mountainImages.has('pipo')&&!(save.graphicsMode==='hd'&&pipoAuthored))sprite('chancla','idle',player.x+24+(player.attackDir||player.dir)*20,player.y+7,(player.attackDir||player.dir)<0,1.18,1,frameClock);}
function drawEndingCutscene(){
 const c=$('#ending-canvas');if(!c)return;
 const cv=c.getContext('2d');cv.imageSmoothingEnabled=false;
 cv.clearRect(0,0,520,125);
 cv.fillStyle='#a3d9cb';cv.fillRect(0,0,520,103);
 cv.fillStyle='#769f8b';cv.fillRect(0,88,520,16);
 cv.fillStyle='#72564b';cv.fillRect(0,103,520,22);
 const mom=sprites.mama,mm=manifest.mama,boy=sprites.pipo,pm=manifest.pipo;
 if(!paintR4Actor(cv,'mama','scold',90,103,false,1,frameClock-endingStarted,1,null,74)&&!drawMountainV8(cv,'mama','scold',90,103,false,1,frameClock-endingStarted)&&!drawNPCAuthored(cv,'mama','scold',90,103,false,VISUAL_METRICS.mama.scale*1.25,1,frameClock-endingStarted)&&mom&&mm){let a=mm.animations.scold||mm.animations.idle;let i=Math.floor((frameClock-endingStarted)*a.fps)%a.frames;const r=nativeRatio('mama');cv.drawImage(mom,i*mm.frameWidth*r,a.row*mm.frameHeight*r,mm.frameWidth*r,mm.frameHeight*r,63,28,55,75);}
 const endX=160+(Math.max(0,frameClock-endingStarted)*162)%430;
 if(paintR4Pipo(cv,'run_rice',endX+33,103,false,1,frameClock-endingStarted,66)||drawMountainV8(cv,'pipo','run_rice',endX+33,103,false,1,frameClock-endingStarted)||drawPipoAuthored(cv,'run_rice',endX+33,103,false,1.4,1,frameClock-endingStarted))return;
 if(boy&&pm){let a=pm.animations.run_rice||pm.animations.run;let i=Math.floor((frameClock-endingStarted)*a.fps)%a.frames;let x=160+(Math.max(0,frameClock-endingStarted)*162)%430;const r=nativeRatio('pipo');cv.drawImage(boy,i*pm.frameWidth*r,a.row*pm.frameHeight*r,pm.frameWidth*r,pm.frameHeight*r,x,32,67,71);}
}
function drawDebugGeometry(){
 if(!debugGeometry||!level||!player)return;
 ctx.save();ctx.lineWidth=1.5;
 function outline(box,color,label){ctx.strokeStyle=color;ctx.strokeRect(box.x,box.y,box.w,box.h);if(label){ctx.fillStyle=color;ctx.font='10px monospace';ctx.fillText(label,box.x,box.y-3)}}
 for(const p of level.platforms)if(!p.broken&&p.x+p.w>=cam.x&&p.x<=cam.x+W)outline(p,'#86efac');
 for(const w of level.water)if(w.swimmable)outline(w,'#7dd3fc','agua nadable');
 for(const e of level.enemies)if(e.alive&&e.x+e.w>=cam.x&&e.x<=cam.x+W)outline(enemyBody(e),'#fda4af',e.type);
 for(const e of level.enemies)if(e.aquatic&&aquaticBiteActive(e))outline(aquaticBiteBox(e),'#fb923c','mordida');
 for(const e of level.enemies)if(e.terrestrial&&caimanHitActive(e))outline(caimanHitBox(e),'#fb923c','caimán');
 for(const e of level.enemies)if(enemyStrikeActive(e))outline(enemyStrikeBox(e),'#fb923c',e.combatAttack);
 for(const c of level.checkpoints)outline({x:c.x-96,y:c.y-34,w:224,h:90},'#fde047','checkpoint');
 if(level.boss?.alive){outline(enemyBody(level.boss),'#fda4af',level.boss.type);if(level.boss.type==='radioloco')for(const h of level.boss.hazards)outline(h,'#fb923c',h.kind);}
 outline(player.box(),'#67e8f9','Pipo · física');
 outline(playerDamageBox(player),'#fda4af','Pipo · daño');
 if(player.attackFlash>0&&player.attackMode==='attack_chancla')outline(playerAttackBox(player),player.attackHitDone?'#fb923c':'#fde047',player.attackHitDone?'chancla · ejecutado':'chancla · preparación');
 ctx.restore();
}
function render(){ctx.save();ctx.imageSmoothingEnabled=false;
 if(!level){ctx.fillStyle='#90d3e7';ctx.fillRect(0,0,W,H);drawReferenceBackdrop(0);ctx.fillStyle='#14251f';ctx.fillRect(0,463,W,77);ctx.fillStyle='#5a9b51';ctx.fillRect(0,460,W,5);if(!paintR4Pipo(ctx,'run',444,460,false,1,frameClock,65))sprite('pipo','run',420,382,false,VISUAL_METRICS.pipo.scale*1.2,1,frameClock);if(!paintR4Actor(ctx,'gallina','run',670,460,false,1,frameClock))sprite('gallina','run',650,418,false,VISUAL_METRICS.gallina.scale,1,frameClock);ctx.restore();return}
 drawBG();drawReferenceBackdrop(level.index);ctx.translate(-Math.floor(cam.x),-Math.floor(cam.y));
 if(screenShake>0&&!save.reduceShake&&!save.accessibility.reducedMotion)ctx.translate((Math.random()-.5)*screenShake,(Math.random()-.5)*screenShake);
 drawRiverWater(false);
 for(let p of level.platforms)drawPlatform(p,level.index);
 drawWorldDetails();drawObjects();drawDecorActors();drawPlayer();drawRiverWater(true);drawRiverEffects();drawDebugGeometry();
 for(let p of particles){if(!visibleRect(p.x,p.y,1,1,25))continue;const alpha=Math.min(1,p.life*3);if(window.PIPO_R12?.particle(ctx,p,alpha))continue;sprite(p.kind||'dust','idle',p.x-8,p.y-8,false,.6,alpha,(1-p.life/p.maxLife)*.55)}ctx.globalAlpha=1;
 ctx.restore();if(scene===SCENE.ENDING)drawEndingCutscene();}
let last=null,acc=0;
function loop(now){
 const interval=last===null?0:Math.max(0,now-last);last=now;
 const step=advanceFixed(acc,interval/1000,FIX);acc=step.remainder;perfStats.dropped+=step.dropped;
 for(let i=0;i<step.count;i++)tick(FIX);
 renderAlpha=clamp(acc/FIX,0,1);
 const started=performance.now(),realCam=cam;
 rendering=true;
 if(previousLevel===level&&previousCamera&&Math.abs(cam.x-previousCamera.x)<100&&Math.abs(cam.y-previousCamera.y)<100)cam={x:lerp(previousCamera.x,cam.x,renderAlpha),y:lerp(previousCamera.y,cam.y,renderAlpha)};
 try{render()}finally{cam=realCam;rendering=false;}
 recordPerf(now,interval,performance.now()-started,step.count);
 requestAnimationFrame(loop);
}
window.addEventListener('visibilitychange',()=>{last=null;acc=0;previousCamera=null;clearInputs();});
window.__PIPO_DEBUG={get r4Roster(){return {loaded:!!r4RosterImages,error:r4RosterError,actors:r4Roster?.actors||{},hits:{...r4ActorHits},fallbacks:[...r4ActorFallbacks]}},renderR4ActorSample(c,name,state,clock,flip=false,phase=1){const context=c.getContext('2d');context.clearRect(0,0,c.width,c.height);return paintR4Actor(context,name,state,c.width/2,c.height-20,flip,1,clock,phase);},get r4Preview(){return {enabled:r4PreviewEnabled,loaded:!!r4Images,renderHits:r4PreviewHits,state:r4PreviewState,states:Object.keys(R4_PIPO),missing:[...r4MissingStates],error:r4LoadError}},renderR4Sample(c,state,clock,flip=false){const context=c.getContext('2d');context.clearRect(0,0,c.width,c.height);return paintR4Pipo(context,state,c.width/2,c.height-20,flip,1,clock);},r4Frame,get scene(){return scene},get world(){return worldIndex},get level(){return level},get player(){return player},get save(){return save},get metrics(){return VISUAL_METRICS},get camera(){return cam},get projectiles(){return projectiles},get loadedSprites(){return Object.keys(sprites)},get scaledActors(){return Object.keys(sprites).filter(n=>nativeRatio(n)===2)},get controls(){return {...held}},setHitboxes(enabled){debugGeometry=!!enabled},enemyStrikeBox,enemyStrikeActive,enemyFacing,r45Visual,r45CombatFrame,enemyCombatProgress,r45Box,enemyPatrolIntent,turnEnemy,buildLevel,enemyRenderState,deathPlayback,enemyCombat:ENEMY_COMBAT,mapInspection,benchmarkTerrain(iterations=90){
 if(!level)throw Error('Load a world first');
 iterations=clamp(Math.floor(iterations),20,180);
 // Diagnostic only: compare old and cached drawing at identical camera coordinates.
 const measure=draw=>{
  const t=performance.now();for(let i=0;i<iterations;i++){ctx.save();ctx.translate(-cam.x,-cam.y);for(const p of level.platforms)draw(p,level.index);ctx.restore();}
  return (performance.now()-t)/iterations;
 };
 const stats={};for(const p of level.platforms)drawPlatform(p,level.index);
 stats.legacyMs=measure(drawPlatformLegacy);stats.cachedMs=measure(drawPlatform);stats.iterations=iterations;
 return stats;
},get terrainStats(){return {tiles:terrainTiles,draws:terrainDraws,bytes:terrainCacheBytes}},get performance(){return {fps:perfStats.fps,p95:perfStats.p95,renderP95:perfStats.renderP95,updates:perfStats.updates,dropped:perfStats.dropped,quality:quality(),samples:perfStats.samples.length}},advanceFixed,setRenderProfile,get collisionGeometry(){return {player:player?.box(),playerHurt:player?playerDamageBox(player):null,attack:player?playerAttackBox(player):null,boss:level?.boss?.alive?enemyBody(level.boss):null,enemies:level?.enemies.map(e=>({type:e.type,body:enemyBody(e)}))||[]}},get loadedBiomes(){return Object.keys(sceneBackgrounds)},get hdActors(){return []},get animationSource(){return 'complete-sheets'},renderActorSample,get pipoMoveArt(){return {loaded:!!pipoMoveImage,frames:PIPO_MOVE_V6.frameCount,states:Object.keys(PIPO_MOVE_V6.animations)}},animationClipDuration,animationPreviewGeometry,motionClip(name,state){const a=MOTION_V6[name]?.animations[state];return a?{times:[...a.times],frames:[...a.frames],duration:a.duration,loop:a.loop,water:a.water}:null;},get motionV6(){return Object.fromEntries(Object.entries(MOTION_V6).map(([n,m])=>[n,{loaded:motionImages.has(n),states:Object.keys(m.animations),cells:Object.values(m.animations).reduce((s,a)=>s+a.frames.length,0),pages:m.pages.length}]));},async loadAnimationLab(){for(let i=0;i<5;i++)await Promise.all(worldAssetTasks(i));return true;},mountainClip(name,state){const a=MOUNTAIN_V8[name]?.animations[state];return a?{times:Array.from({length:a.count},(_,i)=>i/a.fps),frames:a.indices?[...a.indices]:Array.from({length:a.count},(_,i)=>a.start+i),duration:a.duration,loop:a.loop,fps:a.fps}:null;},get mountainRenderHits(){return {...mountainRenderHits}},get mountainV8(){return Object.fromEntries(Object.entries(MOUNTAIN_V8).map(([n,m])=>[n,{loaded:mountainImages.has(n),states:Object.keys(m.animations),phases:m.pages.length,cells:Object.values(m.animations).reduce((s,a)=>s+a.count,0)*m.pages.length}]));},get animationCatalog(){return Object.fromEntries(Object.keys(VISUAL_METRICS).filter(n=>manifest[n]).map(n=>[n,[...new Set([...Object.keys(manifest[n].animations),...Object.keys(MOUNTAIN_V8[n]?.animations||{}),...Object.keys(RIVER_ART.actors[n]?.animations||{}),...(n==='pipo'?Object.keys(PIPO_MOVE_V6.animations):[]),...(n==='radioloco'?Object.keys(RADIO_ART.animations):[])])]]));},caimanHitBox,caimanHitActive,caimanAttackFrame,get caimanArt(){return {loaded:!!sprites.caiman,frames:CAIMAN_ART.frameCount,states:Object.keys(CAIMAN_ART.animations)}},radioFrame,get radioArt(){return {loaded:!!radioImage,frames:RADIO_ART.frameCount,states:Object.keys(RADIO_ART.animations)}},riverFrame,aquaticBiteBox,aquaticBiteActive,aquaticPlayerState,addRiverFx,get riverArt(){return {source:RIVER_ART.file,loaded:!!riverImage,frameCount:RIVER_ART.frameCount,actors:Object.fromEntries(Object.entries(RIVER_ART.actors).map(([n,a])=>[n,Object.keys(a.animations)])),effects:Object.keys(RIVER_ART.effects)}},get authoredActors(){return ['pipo','caiman',...Object.keys(NPC_AUTHORED.actors),...combatDefinitions.flatMap(m=>Object.keys(m.actors))]},combatFrame,get combatArt(){return combatDefinitions.map(m=>({source:m.file,loaded:combatImages.has(m.file),actors:Object.keys(m.actors),poses:m.frameCount,states:Object.values(m.actors).reduce((n,a)=>n+Object.keys(a.animations).length,0)}))},get npcArt(){return npcAuthored&&save.graphicsMode==='hd'?{source:NPC_AUTHORED.file,actors:Object.keys(NPC_AUTHORED.actors),poses:NPC_AUTHORED.frameCount,states:Object.values(NPC_AUTHORED.actors).reduce((n,a)=>n+Object.keys(a.animations).length,0)}:null},npcFrame,get pipoArt(){return pipoAuthored&&save.graphicsMode==='hd'?{source:PIPO_AUTHORED.file,animations:Object.keys(PIPO_AUTHORED.animations).length,frames:Object.values(PIPO_AUTHORED.animations).reduce((n,a)=>n+a.frames,0)}:null},authoredFrameIndex,animationTime,get artCoverage(){return Object.fromEntries(Object.keys(SIZES).filter(name=>VISUAL_METRICS[name]).map(name=>[name,{frame:SIZES[name],targetHeight:VISUAL_METRICS[name].targetVisibleHeight,scale:VISUAL_METRICS[name].scale,states:Object.keys(manifest[name]?.animations||{}),hdIdle:false}]))},resolveAnimation,get hdFallbacks(){return [...HD_UNSAFE_ACTORS]},get hdAtlas(){return hdSource},get hdMode(){return hdSource?'fullcolor':Object.keys(hdSprites).length?'compact':'original'},startLevel,launchLevel,completeLevel,tick,damageBoss,damageEnemy,showMenu,toggleAccessibility,showOptions};
loadSave();applyAccessibility();setMute(save.volume);
// JSON manifest is duplicated as an inline JS data file, allowing double-click play via file://.
(async()=>{try{await loadArt();showMenu()}catch(err){console.error(err);panel(`<h1 class="main-title" style="font-size:50px">ERROR DE CARGA</h1><p>${String(err.message||err).replace(/[<>]/g,'')}</p><p>Abre el archivo <b>index.html</b> junto a las carpetas <b>assets</b> y <b>src</b>. Si tu navegador bloquea archivos locales, ejecuta <code>python -m http.server 8000</code>.</p>`)}})();
requestAnimationFrame(loop);
})();

