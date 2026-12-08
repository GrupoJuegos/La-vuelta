/* R1.2 visual-only preview. Original V8 remains the default and fallback. */
(() => {
 const params=new URLSearchParams(location.search);
 const enabled=params.get('art')==='r12',combatEnabled=enabled&&params.get('combat')==='r12';
 const base='assets/r12/', biomes=['pueblo','colmado','monte','rio','montana'];
 const images=new Map(),timings=new WeakMap(),scales=new Map(),hits={};
 let manifest=null, manifestTask=null, errors=[], generation=0;
 const safeStates=new Set(['idle','blink','walk','run','run_rice','start_run','brake','turn','jump_start','jump_loop','fall','land','crouch','slide','climb','interact','talk','listen','look','breathe','call_out','arms_crossed','scold','surprised','frozen','restock','panic','cast','line_tension','reel','shrug','laugh','scared','flee','celebrate','hurt','death','knockback']);
 const pipoCombatStates=new Set(['attack_chancla','throw_chancla']);
 const isCombat=(id,state)=>combatEnabled&&id==='pipo'&&pipoCombatStates.has(state);
 const isSafe=(id,state)=>safeStates.has(state)||state==='play'||isCombat(id,state);
 const bgLayers=['fondo','medio','cercano'];
 const fx={dust:'vfx:dust_run',spark:'vfx:sparks',leaf_fx:'vfx:leaf_drift',explosion:'vfx:explosion'};
 function loadManifest(){if(!manifestTask)manifestTask=fetch(base+'manifest.json').then(r=>{if(!r.ok)throw Error('R1.2 manifest '+r.status);return r.json()}).then(p=>manifest=p).catch(e=>{manifestTask=null;throw e});return manifestTask;}
 async function load(file,w,h){const im=new Image();im.src=base+file;await im.decode();if(w&& (im.naturalWidth!==w||im.naturalHeight!==h))throw Error('R1.2 dimensions '+file);return im;}
 async function prepare(names,index){
  if(!enabled)return;
  const token=++generation;
  try{
   const p=await loadManifest(), wanted=new Map();
   for(const id of [...names,...Object.values(fx)]){const e=p.entities[id];if(!e||id==='radioloco')continue;for(const [state,a] of Object.entries(e.animations))if(isSafe(id,state))for(const f of a.frames){const pg=p.pages[f.page];wanted.set(f.page,pg);}}
   for(const layer of bgLayers)wanted.set('bg:'+layer,{url:'arte/'+biomes[index]+'/'+layer+'.png',width:480,height:270});
   const next=new Map();const jobs=[...wanted];let cursor=0;
   await Promise.all(Array.from({length:Math.min(4,jobs.length)},async()=>{while(cursor<jobs.length){const [id,pg]=jobs[cursor++];try{const im=id.startsWith('bg:')?null:images.get(id);next.set(id,im||await load(pg.url,pg.width,pg.height));}catch(e){errors.push(String(e.message||e));}}}));
   if(token!==generation)return;images.clear();for(const [id,im] of next)images.set(id,im);
  }catch(e){errors.push(String(e.message||e));}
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
 function draw(context,id,state,x,y,flip,alpha,clock,targetHeight,targetWidth,ratio=1){
  if(!enabled||!manifest||id==='radioloco'||!Number.isFinite(clock))return false;
  const e=manifest.entities[id],a=e?.animations[state];
  if(!a||!isSafe(id,state))return false;
  const combat=isCombat(id,state)?combatSample(state,clock):null;
  if(isCombat(id,state)&&!combat)return false;
  const f=a.frames[combat?combat.frame:frameIndex(a,Math.max(0,clock)*1000)],im=images.get(f.page);if(!im)return false;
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
 window.PIPO_R12=Object.freeze({enabled,combatEnabled,combatSample,prepare,actor,background,particle,stats:()=>({enabled,combatEnabled,ready:!!manifest,pages:[...images.keys()],hits:{...hits},errors:[...errors]})});
})();
