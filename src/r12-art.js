/* R1.2 visual-only preview. Original V8 remains the default and fallback. */
(() => {
 const params=new URLSearchParams(location.search);
 const enabled=params.get('art')==='r12',completeEnabled=enabled&&params.get('complete')==='r12',combatEnabled=enabled&&(completeEnabled||params.get('combat')==='r12');
 const enemiesEnabled=combatEnabled&&(completeEnabled||params.get('enemies')==='r12');
 const specialsEnabled=enemiesEnabled&&(completeEnabled||params.get('specials')==='r12');
 const base='assets/r12/', biomes=['pueblo','colmado','monte','rio','montana'];
 const timings=new WeakMap(),scales=new Map(),hits={};
 let images=new Map(),clipReady=new WeakMap(),preparedWorld=null,loading=false;
 let manifest=null, manifestTask=null, errors=[], generation=0;
 const safeStates=new Set(['idle','blink','walk','run','run_rice','start_run','brake','turn','jump_start','jump_loop','fall','land','crouch','slide','climb','interact','talk','listen','look','breathe','call_out','arms_crossed','scold','surprised','frozen','restock','panic','cast','line_tension','reel','shrug','laugh','scared','flee','celebrate','hurt','death','knockback']);
 const pipoCombatStates=new Set(['attack_chancla','throw_chancla']);
 const isCombat=(id,state)=>combatEnabled&&id==='pipo'&&pipoCombatStates.has(state);
 const isSafe=(id,state)=>safeStates.has(state)||state==='play'||isCombat(id,state);
 // R1.2 clip aliases are explicit; unverified attacks stay on their existing renderer.
 const enemyClips={
  gallina:{attack:'peck'},perro:{attack:'bite'},cangrejo:{attack:'claw'},
  motorista:{attack:'charge'},iguana:{tail:'tail'},serpiente:{attack:'strike'},
  abeja:{dive:'dive'},lata:{attack:'attack'},botella:{attack:'charge'},
  monogigante:{attack:'attack',ground_slam:'ground_slam'},abejagigante:{dive:'dive'}
 };
 const specialClips={mono:{steal:'steal'},planta:{stretch:'snap'},monogigante:{throw:'throw'}};
 function enemyAliases(id){
  const normal=Object.hasOwn(enemyClips,id)?enemyClips[id]:null;
  const special=specialsEnabled&&Object.hasOwn(specialClips,id)?specialClips[id]:null;
  return special?{...normal,...special}:normal;
 }
 function enemyClip(id,state,mode){
  const aliases=enemyAliases(id);
  if(!enemiesEnabled||!aliases)return null;
  if(mode==='warn'&&state==='warn')return 'warn';
  if(mode==='attack'&&Object.hasOwn(aliases,state))return aliases[state];
  if(mode==='recover'&&['idle','recover','brake'].includes(state))return 'recovery';
  return null;
 }
 function enemyPreload(id,state){const aliases=enemyAliases(id);return enemiesEnabled&&!!aliases&&(['warn','recovery'].includes(state)||Object.values(aliases).includes(state));}
 // Explicit equivalents only; V8 continues to own every gameplay event.
 const finalClips={
  pipo:{swim_forward:'swim',swim_fast:'swim',swim_enter:'water_enter',swim_exit:'water_exit'},
  roca:{warn:'warn',fall:'fall',roll:'roll',recover:'recovery'},
  caiman:{warn:'warn',bite:'bite',tail_attack:'tail',recover:'recovery'},
  cocodrilo:{water_idle:'idle',water_patrol:'swim_slow',water_swim:'swim_fast',water_warn:'warn',water_charge:'bite',water_bite:'bite',water_recover:'recovery',water_hurt:'hurt',water_death:'death'},
  gallinagigante:{warn:'warn',eggs:'eggs',jump:'jump',attack:'attack',land:'land',phase:'phase'},
  radioloco:{idle:'idle',laugh:'laugh',move:'walk',sound_wave:'sound',gravity_attack:'gravity',summon:'summon',charge:'charge',phase_transition:'phase',vulnerable:'recovery',hurt:'hurt',death:'death'}
 };
 function finalAlias(id,state){const aliases=Object.hasOwn(finalClips,id)?finalClips[id]:null;return completeEnabled&&aliases&&Object.hasOwn(aliases,state)?aliases[state]:null;}
 function finalPreload(id,state){return completeEnabled&&Object.hasOwn(finalClips,id)&&Object.values(finalClips[id]).includes(state);}
 function completeSample(id,state,clock,progress=null){
  const name=finalAlias(id,state),clip=name&&manifest?.entities[id]?.animations[name];
  if(!clip||!clip.frames.length||!Number.isFinite(clock)||(progress!==null&&!Number.isFinite(progress)))return null;
  const t=clipTiming(clip);if(!Number.isFinite(t.total)||t.total<=0)return null;
  let ms=Math.max(0,clock)*1000;
  const p=progress===null?null:Math.max(0,Math.min(1,progress));
  if(p!==null&&!clip.loop)ms=p*t.total;
  let window=null;
  if(id==='caiman'&&['bite','tail_attack'].includes(state))window=[.24/.60,.47/.60];
  if(id==='cocodrilo'&&['water_charge','water_bite'].includes(state))window=[.17/.64,.46/.64];
  const release=(id==='gallinagigante'&&['eggs','attack'].includes(state))||(id==='radioloco'&&['sound_wave','gravity_attack','summon','charge'].includes(state));
  if(window||release){
   if(p===null||clip.loop)return null;
   const event=type=>{const xs=(clip.events||[]).filter(e=>e.type===type);return xs.length===1&&Number.isInteger(xs[0].frame)?xs[0].frame:-1;};
   const on=event(window?'hitbox_on':'active_start'),off=event(window?'hitbox_off':'active_end');
   if(on<=0||off<=on||off>=clip.frames.length)return null;
   const start=t.ends[on-1],end=t.ends[off-1];
   if(!(start>0&&end>start&&t.total>end))return null;
   if(release)ms=start+(t.total-start)*p;
   else {const [lo,hi]=window;
    if(p<lo)ms=Math.min(start-1e-7,start*p/lo);
    else if(p<hi||(id==='cocodrilo'&&p<=hi))ms=Math.min(end-1e-7,start+(end-start)*(p-lo)/(hi-lo));
    else ms=end+(t.total-end)*(p-hi)/(1-hi);
   }
  }
  return {clip:name,frame:frameIndex(clip,ms),atlasMs:ms};
 }
 function completeActor(context,id,state,x,y,flip,alpha,clock,progress,metric,meta,scale){
  if(!metric||!meta)return false;
  const sampled=completeSample(id,state,clock,progress);if(!sampled)return false;
  return draw(context,id,sampled.clip,x,y,flip,alpha,0,metric.targetVisibleHeight,meta.frameWidth*metric.scale*1.4,scale/metric.scale,sampled.frame);
 }
 const bgLayers=['fondo','medio','cercano'];
 const fx={dust:'vfx:dust_run',spark:'vfx:sparks',leaf_fx:'vfx:leaf_drift',explosion:'vfx:explosion'};
 function loadManifest(){if(!manifestTask)manifestTask=fetch(base+'manifest.json').then(r=>{if(!r.ok)throw Error('R1.2 manifest '+r.status);return r.json()}).then(p=>manifest=p).catch(e=>{manifestTask=null;throw e});return manifestTask;}
 async function load(file,w,h){const im=new Image();im.src=base+file;await im.decode();if(w&& (im.naturalWidth!==w||im.naturalHeight!==h))throw Error('R1.2 dimensions '+file);return im;}
 async function prepare(names,index){
  if(!enabled)return;
  if(!Number.isInteger(index)||index<0||index>=biomes.length)return;
  const token=++generation,previous=images,localErrors=[];
  // Publish only one coherent world snapshot. During loading, V8 is the fallback.
  images=new Map();clipReady=new WeakMap();preparedWorld=null;loading=true;errors=[];
  try{
   const p=await loadManifest(), wanted=new Map();
   for(const id of [...names,...Object.values(fx)]){const e=p.entities[id];if(!e||(id==='radioloco'&&!completeEnabled))continue;for(const [state,a] of Object.entries(e.animations))if(isSafe(id,state)||enemyPreload(id,state)||finalPreload(id,state))for(const f of a.frames){const pg=p.pages[f.page];wanted.set(f.page,pg);}}
   for(const layer of bgLayers)wanted.set('bg:'+layer,{url:'arte/'+biomes[index]+'/'+layer+'.png',width:480,height:270});
   const next=new Map();const jobs=[...wanted];let cursor=0;
   await Promise.all(Array.from({length:Math.min(4,jobs.length)},async()=>{while(cursor<jobs.length){const [id,pg]=jobs[cursor++];try{const im=id.startsWith('bg:')?null:previous.get(id);next.set(id,im||await load(pg.url,pg.width,pg.height));}catch(e){localErrors.push(String(e.message||e));}}}));
   if(token!==generation)return;
   images=next;clipReady=new WeakMap();preparedWorld=index;
  }catch(e){localErrors.push(String(e.message||e));}
  finally{if(token===generation){errors=localErrors;loading=false;}}
 }
 // Cache eligibility per snapshot: missing pages cannot cause mixed V8/R1.2 animation.
 function hasClipPages(clip){
  if(!clipReady.has(clip))clipReady.set(clip,clip.frames.length>0&&clip.frames.every(f=>images.has(f.page)));
  return clipReady.get(clip);
 }
 function clipTiming(clip){let t=timings.get(clip);if(!t){let total=0;const ends=clip.frames.map(f=>total+=f.durationMs??1000/clip.fps);t={total,ends};timings.set(clip,t);}return t;}
 function frameIndex(clip,ms){const t=clipTiming(clip);ms=Math.max(0,ms);if(clip.loop)ms%=t.total;else ms=Math.min(ms,t.total-0.0001);const i=t.ends.findIndex(v=>ms<v);return i<0?clip.frames.length-1:i;}
 // Only the visual clock is remapped. V8 still owns damage and projectile release.
 const combatPlans=new WeakMap();
 function combatPlan(clip,state){
  if(combatPlans.has(clip))return combatPlans.get(clip);
  const t=clipTiming(clip),eventFrame=type=>{
   const events=(clip.events||[]).filter(e=>e.type===type);
   const frame=events.length===1?events[0].frame:-1;
   return Number.isInteger(frame)&&frame>0&&frame<clip.frames.length?frame:-1;
  };
  const hit=eventFrame(state==='attack_chancla'?'hitbox_on':'release_projectile');
  const end=state==='attack_chancla'?eventFrame('hitbox_off'):-1;
  let plan=null;
  if(!clip.loop&&Number.isFinite(t.total)&&t.total>0&&hit>0&&(state!=='attack_chancla'||end>hit)){
   plan=[{s:0,ms:0},{s:.22,ms:t.ends[hit-1]}];
   if(end>hit)plan.push({s:.26,ms:t.ends[end-1]});
   plan.push({s:.64,ms:t.total});
  }
  combatPlans.set(clip,plan);return plan;
 }
 function combatSample(state,clock){
  if(!combatEnabled||!pipoCombatStates.has(state)||!Number.isFinite(clock))return null;
  const clip=manifest?.entities.pipo?.animations[state];if(!clip)return null;
  const plan=combatPlan(clip,state);if(!plan)return null;
  const s=Math.max(0,Math.min(.64,clock));
  let ms=plan[plan.length-1].ms;
  for(let i=1;i<plan.length;i++)if(s<=plan[i].s){const a=plan[i-1],b=plan[i];ms=s===b.s?b.ms:a.ms+(b.ms-a.ms)*(s-a.s)/(b.s-a.s);break;}
  return {frame:frameIndex(clip,ms),atlasMs:ms};
 }
 // V8 contact is enabled from 30% through 78% of the active phase.
 // Atlas events only select a visual frame; they never deal damage.
 function enemySample(id,state,mode,progress){
  const name=enemyClip(id,state,mode);
  if(!name||!Number.isFinite(progress))return null;
  const clip=manifest?.entities[id]?.animations[name];
  if(!clip||clip.loop||!clip.frames.length)return null;
  const t=clipTiming(clip);
  if(!Number.isFinite(t.total)||t.total<=0)return null;
  const p=Math.max(0,Math.min(1,progress));
  let ms=p*t.total;
  if(mode==='attack'){
   const get=type=>{const events=(clip.events||[]).filter(e=>e.type===type);return events.length===1&&Number.isInteger(events[0].frame)?events[0].frame:-1;};
   // Theft can occur on contact from .30; giant monkey launches on entry to attack.
   // These cues are visual only; do not dispatch any atlas events.
   const cue=id==='mono'&&name==='steal'?'steal_coin':id==='monogigante'&&name==='throw'?'projectile_release':null;
   if(cue){
    const frame=get(cue);if(frame<=0||frame>=clip.frames.length)return null;
    const at=t.ends[frame-1];if(!(at>0&&at<t.total))return null;
    const start=cue==='steal_coin'?.30:0;
    ms=p<start?Math.min(at-1e-7,at*p/start):at+(t.total-at)*(p-start)/(1-start);
    return {clip:name,frame:frameIndex(clip,ms),atlasMs:ms};
   }
   const on=get('hitbox_on'),off=get('hitbox_off');
   if(on<=0||off<=on||off>=clip.frames.length)return null;
   const a=t.ends[on-1],b=t.ends[off-1];
   if(!(a>0&&b>a&&t.total>b))return null;
   if(p<.30)ms=Math.min(a-1e-7,a*p/.30);
   else if(p<=.78)ms=Math.min(b-1e-7,a+(b-a)*(p-.30)/.48);
   else ms=b+(t.total-b)*(p-.78)/.22;
  }
  return {clip:name,frame:frameIndex(clip,ms),atlasMs:ms};
 }
 function enemyActor(context,id,state,mode,progress,x,y,flip,alpha,metric,meta,scale){
  if(!metric||!meta)return false;
  const sampled=enemySample(id,state,mode,progress);if(!sampled)return false;
  return draw(context,id,sampled.clip,x,y,flip,alpha,0,metric.targetVisibleHeight,meta.frameWidth*metric.scale*1.4,scale/metric.scale,sampled.frame);
 }
 function draw(context,id,state,x,y,flip,alpha,clock,targetHeight,targetWidth,ratio=1,sampledFrame=null){
  if(!enabled||!manifest||(id==='radioloco'&&(!completeEnabled||sampledFrame===null))||!Number.isFinite(clock))return false;
  const e=manifest.entities[id],a=e?.animations[state];
  if(!a||(sampledFrame===null&&!isSafe(id,state))||!hasClipPages(a))return false;
  const combat=isCombat(id,state)?combatSample(state,clock):null;
  if(isCombat(id,state)&&!combat)return false;
  const f=a.frames[sampledFrame??(combat?combat.frame:frameIndex(a,Math.max(0,clock)*1000))],im=f&&images.get(f.page);if(!im)return false;
  const idle=e.animations.idle||a;
  let size=scales.get(id);if(!size){const fs=idle.frames;const hs=fs.map(v=>v.h).sort((a,b)=>a-b),ws=fs.map(v=>v.w).sort((a,b)=>a-b);size={h:hs[Math.floor(hs.length/2)],w:ws[Math.floor(ws.length/2)]};scales.set(id,size);}
  const k=Math.min(targetHeight/size.h,targetWidth/size.w)*ratio;
  if(!Number.isFinite(k)||k<=0)return false;
  context.save();context.globalAlpha=alpha;context.imageSmoothingEnabled=false;context.translate(Math.round(x),Math.round(y));if(flip)context.scale(-1,1);
  context.drawImage(im,f.x,f.y,f.w,f.h,Math.round((f.ox-e.pivot.x)*k),Math.round((f.oy-e.pivot.y)*k),f.w*k,f.h*k);context.restore();
  hits[id]=(hits[id]||0)+1;return true;
 }
 function actor(context,id,state,x,y,flip,alpha,clock,metric,meta,scale){
  const e=manifest?.entities[id];if(!e||!meta)return false;
  if(e.group==='objetos'){
   const centered=e.pivot.y===32;
   return draw(context,id,state,x,centered?y-meta.frameHeight*scale*.5:y,flip,alpha,clock,meta.frameHeight*scale,meta.frameWidth*scale);
  }
  if(!metric)return false;
  return draw(context,id,state,x,y,flip,alpha,clock,metric.targetVisibleHeight,meta.frameWidth*metric.scale*1.4,scale/metric.scale);
 }
 function background(ctx,w,h,cameraX){
  if(!enabled||!bgLayers.every(layer=>images.has('bg:'+layer)))return false;
  ctx.save();ctx.imageSmoothingEnabled=false;
  for(const [layer,rate] of [['fondo',.025],['medio',.065],['cercano',.11]]){const im=images.get('bg:'+layer);if(!im)continue;const drift=((cameraX*rate)%w+w)%w;ctx.drawImage(im,-Math.round(drift),0,w,h);if(drift)ctx.drawImage(im,w-Math.round(drift),0,w,h);}
  ctx.restore();return true;
 }
 function particle(ctx,p,alpha){const id=fx[p.kind];if(!id)return false;return draw(ctx,id,'play',p.x,p.y,false,alpha,Math.max(0,1-p.life/p.maxLife)*.5,Math.max(8,p.size*3),Math.max(8,p.size*3));}
 window.PIPO_R12=Object.freeze({enabled,combatEnabled,enemiesEnabled,specialsEnabled,completeEnabled,completeSample,completeActor,combatSample,enemySample,enemyActor,prepare,actor,background,particle,stats:()=>({enabled,combatEnabled,enemiesEnabled,specialsEnabled,completeEnabled,ready:!!manifest,preparedWorld,loading,pages:[...images.keys()],hits:{...hits},errors:[...errors]})});
})();
