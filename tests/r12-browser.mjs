import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {chromium} from 'playwright';

const root=path.resolve('dist'),qa=path.resolve('qa-artifacts/r12');
fs.mkdirSync(qa,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(fs.readFileSync(file));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
let browser;
const report={worlds:[],fallbacks:[],errors:[],network:[],performance:[],inputs:[]};
const worlds=[['gallina','mama','perro'],['dueno','gallinagigante','botella'],['mono','vecino','planta'],['pescador','abeja'],['roca','monogigante','abejagigante']];
const biome=['pueblo','colmado','monte','rio','montana'];
async function menu(page,query=''){
 await page.goto(url+'/'+query,{waitUntil:'load'});
 await page.waitForFunction(()=>window.__PIPO_DEBUG?.scene==='menu',null,{timeout:60000});
}
// A new save legitimately opens Mamá's dialogue in world 0.
async function enterWorld(page,index){
 await page.evaluate(async i=>{await window.__PIPO_DEBUG.launchLevel(i)},index);
 await page.waitForFunction(()=>['play','dialogue'].includes(window.__PIPO_DEBUG.scene),null,{timeout:60000});
 for(let n=0;n<25&&await page.evaluate(()=>window.__PIPO_DEBUG.scene==='dialogue');n++){
  await page.keyboard.press('KeyE');await page.waitForTimeout(35);
 }
 await page.waitForFunction(()=>window.__PIPO_DEBUG.scene==='play',null,{timeout:10000});
 assert.equal(await page.evaluate(()=>window.__PIPO_DEBUG.world),index,'correct world entered');
}
async function measure(page){
 return page.evaluate(async()=>{
  const g=window.__PIPO_DEBUG;g.setRenderProfile('balanced');
  const intervals=await new Promise((resolve,reject)=>{
   let last=null;const samples=[];
   const deadline=setTimeout(()=>reject(new Error('Insufficient animation frames')),15000);
   function frame(now){
    if(last!==null)samples.push(now-last);last=now;
    if(samples.length===120){clearTimeout(deadline);resolve(samples);}else requestAnimationFrame(frame);
   }
   requestAnimationFrame(frame);
  });
  const elapsed=intervals.reduce((a,b)=>a+b,0);
  const sorted=[...intervals].sort((a,b)=>a-b);
  return {frames:intervals.length,elapsedMs:elapsed,fps:1000*intervals.length/elapsed,p95FrameMs:sorted[Math.ceil(sorted.length*.95)-1],engine:g.performance};
 });
}
function assertMeasurement(m){
 assert.equal(m.frames,120);
 for(const value of [m.elapsedMs,m.fps,m.p95FrameMs])assert(Number.isFinite(value)&&value>0,'valid measured frame cadence');
}
function observe(page,network=true){
 page.on('pageerror',e=>report.errors.push(e.message));
 if(network)page.on('response',r=>{if(r.status()>=400)report.network.push(r.status()+' '+r.url())});
}
async function sample(page,actor,state,expectR12,phase=1,clock=.13,enemyPhase=null){
 const result=await page.evaluate(({actor,state,phase,clock,enemyPhase})=>{
  const g=window.__PIPO_DEBUG,r=window.PIPO_R12,c=document.createElement('canvas');
  c.width=420;c.height=300;const ctx=c.getContext('2d',{willReadFrequently:true});
  const before=r.stats().hits[actor]||0,frames=[];
  for(const flip of [false,true]){
   const ok=g.renderActorSample(c,actor,state,clock,flip,false,phase,enemyPhase);
   const pixels=ctx.getImageData(0,0,c.width,c.height).data;
   let n=0,edge=0;
   for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(pixels[(y*c.width+x)*4+3]>40){
    n++;if(!x||!y||x===c.width-1||y===c.height-1)edge++;
   }
   frames.push({ok,n,edge});
  }
  return {actor,state,phase,clock,frames,hits:(r.stats().hits[actor]||0)-before};
 },{actor,state,phase,clock,enemyPhase});
 assert(result.frames.every(f=>f.ok&&f.n>8&&!f.edge),JSON.stringify(result));
 assert.equal(result.hits,expectR12?2:0,actor+'/'+state+' renderer selection');
 return result;
}
try{
 const audit=JSON.parse(fs.readFileSync(path.join(root,'assets/r12/audit.json'),'utf8'));
 assert.equal(audit.pages,37);assert.equal(audit.frames,4669);assert.equal(audit.clips,470);report.build=audit;
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const classic=await browser.newPage({viewport:{width:1280,height:800}});
 observe(classic);const requests=[];
 classic.on('request',r=>{if(r.url().includes('/assets/r12/'))requests.push(r.url())});
 await menu(classic);
 assert.equal(await classic.evaluate(()=>window.PIPO_R12.enabled),false);
 await enterWorld(classic,0);
 report.fallbacks.push(await sample(classic,'pipo','idle',false));
 assert.equal(requests.length,0,'V8 default must not request R1.2');
 const geometry=await classic.evaluate(()=>['idle','run','attack_chancla'].map(s=>window.__PIPO_DEBUG.animationPreviewGeometry('pipo',s,.23)));
 const enemyGeometry=await classic.evaluate(()=>['gallina','perro','cangrejo','motorista','iguana','serpiente','abeja','lata','botella','monogigante','abejagigante'].map(id=>['warn','attack','recover'].map(s=>window.__PIPO_DEBUG.animationPreviewGeometry(id,s,.13))));
 const baseline=[];
 for(let i=0;i<worlds.length;i++){
  if(i!==0)await enterWorld(classic,i);
  const measured=await measure(classic);assertMeasurement(measured);baseline.push(measured);
 }
 await classic.close();
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 observe(page);await menu(page,'?art=r12');
 assert(await page.evaluate(()=>window.PIPO_R12.enabled&&window.PIPO_R12.stats().ready));
 for(let i=0;i<worlds.length;i++){
  await enterWorld(page,i);
  const data=await page.evaluate(i=>{
   const g=window.__PIPO_DEBUG;
   const c=document.createElement('canvas');c.width=960;c.height=540;
   return {scene:g.scene,world:g.world,geometry:g.mapInspection(i),stats:window.PIPO_R12.stats(),background:window.PIPO_R12.background(c.getContext('2d'),960,540,123)};
  },i);
  assert.equal(data.scene,'play');assert.equal(data.world,i);assert(!data.geometry.checks.length,JSON.stringify(data.geometry.checks));
  assert(data.background,'all R1.2 background layers render in '+biome[i]);assert(!data.stats.errors.length,JSON.stringify(data.stats.errors));
  assert(['fondo','medio','cercano'].every(l=>data.stats.pages.includes('bg:'+l)));
  const samples=[];
  for(const state of ['idle','walk','run','brake'])samples.push(await sample(page,'pipo',state,true));
  for(const actor of worlds[i])samples.push(await sample(page,actor,'idle',true));
  const fallback=await sample(page,'pipo','attack_chancla',false);report.fallbacks.push(fallback);
  if(i===3)report.fallbacks.push(await sample(page,'pipo','swim_forward',false));
  if(i===4)for(let phase=1;phase<=3;phase++)report.fallbacks.push(await sample(page,'radioloco','idle',false,phase));
  const g=await page.evaluate(()=>['idle','run','attack_chancla'].map(s=>window.__PIPO_DEBUG.animationPreviewGeometry('pipo',s,.23)));
  assert.deepEqual(g,geometry,'R1.2 does not alter Pipo collision preview geometry');
  await page.screenshot({path:path.join(qa,biome[i]+'.png')});
  const measured=await measure(page);assertMeasurement(measured);
  report.performance.push({world:i,biome:biome[i],v8:baseline[i],r12:measured,fpsRatio:measured.fps/baseline[i].fps});
  report.worlds.push({world:i,biome:biome[i],pages:data.stats.pages,samples});
  if(i===0){
   const start=await page.evaluate(()=>window.__PIPO_DEBUG.player.x);
   await page.keyboard.down('ArrowRight');await page.waitForTimeout(400);await page.keyboard.up('ArrowRight');
   assert((await page.evaluate(()=>window.__PIPO_DEBUG.player.x))>start+15,'R1.2 real keyboard movement');
   await page.keyboard.down('Space');await page.waitForTimeout(120);
   assert(await page.evaluate(()=>window.__PIPO_DEBUG.player.vy<0),'R1.2 real keyboard jump');
   await page.keyboard.up('Space');await page.keyboard.press('KeyZ');await page.waitForTimeout(60);
   assert(await page.evaluate(()=>window.__PIPO_DEBUG.player.attackFlash>0),'R1.2 real attack input');
   report.inputs.push({world:i,movement:true,jump:true,attack:true});
  }
 }
 await page.close();

 // Explicit experimental opt-in: only Pipo's two land attacks are replaced.
 const combat=await browser.newPage({viewport:{width:1280,height:800}});
 observe(combat);await menu(combat,'?art=r12&combat=r12');await enterWorld(combat,0);
 assert(await combat.evaluate(()=>window.PIPO_R12.combatEnabled));
 const cases=[['attack_chancla',0,0],['attack_chancla',.219,3],['attack_chancla',.22,4],['attack_chancla',.259,6],['attack_chancla',.26,7],['attack_chancla',.64,9],['throw_chancla',.219,4],['throw_chancla',.22,5],['throw_chancla',.64,9]];
 report.combat=[];
 for(const [state,clock,frame] of cases){
  const mapped=await combat.evaluate(({state,clock})=>window.PIPO_R12.combatSample(state,clock),{state,clock});
  assert.equal(mapped?.frame,frame,state+' event alignment at '+clock);
  const rendered=await sample(combat,'pipo',state,true,1,clock);
  report.combat.push({state,clock,mapped,rendered});
 }
 const combatGeometry=await combat.evaluate(()=>['idle','run','attack_chancla'].map(s=>window.__PIPO_DEBUG.animationPreviewGeometry('pipo',s,.23)));
 assert.deepEqual(combatGeometry,geometry,'combat art preserves V8 collision geometry');
 report.combat.push(await sample(combat,'gallina','attack',false));
 await enterWorld(combat,3);report.combat.push(await sample(combat,'pipo','swim_forward',false));
 await enterWorld(combat,4);
 for(let phase=1;phase<=3;phase++)report.combat.push(await sample(combat,'radioloco','idle',false,phase));
 await combat.close();

 // The enemy opt-in uses phase progress, not an independent damage clock.
 const enemies=await browser.newPage({viewport:{width:1280,height:800}});
 observe(enemies);await menu(enemies,'?art=r12&combat=r12&enemies=r12');
 assert(await enemies.evaluate(()=>window.PIPO_R12.enemiesEnabled));
 const pack=JSON.parse(fs.readFileSync(path.join(root,'assets/r12/manifest.json'),'utf8'));
 const attacks=[
  ['gallina','attack','peck'],['perro','attack','bite'],['cangrejo','attack','claw'],
  ['motorista','attack','charge'],['iguana','tail','tail'],['serpiente','attack','strike'],
  ['abeja','dive','dive'],['lata','attack','attack'],['botella','attack','charge'],
  ['monogigante','attack','attack'],['monogigante','ground_slam','ground_slam'],['abejagigante','dive','dive']
 ];
 report.enemies=[];
 // Load all tested actors explicitly, independently of world placement.
 await enterWorld(enemies,0);
 await enemies.evaluate(async ids=>window.PIPO_R12.prepare(ids,0),attacks.map(a=>a[0]));
 for(const [actor,state,clip] of attacks){
  const a=pack.entities[actor].animations[clip],on=a.events.find(e=>e.type==='hitbox_on').frame,off=a.events.find(e=>e.type==='hitbox_off').frame;
  for(const [progress,expected] of [[0,0],[.30,on],[.78,off-1],[1,a.frames.length-1]]){
   const value=await enemies.evaluate(({actor,state,progress})=>window.PIPO_R12.enemySample(actor,state,'attack',progress),{actor,state,progress});
   assert.equal(value?.clip,clip);assert.equal(value.frame,expected,actor+' '+state+' '+progress);
  }
  for(const [mode,visual] of [['warn','warn'],['attack',state],['recover','recover']]){
   const progress=.5;
   report.enemies.push(await sample(enemies,actor,visual,true,1,.13,{mode,progress}));
  }
 }
 const unchanged=await enemies.evaluate(()=>['gallina','perro','cangrejo','motorista','iguana','serpiente','abeja','lata','botella','monogigante','abejagigante'].map(id=>['warn','attack','recover'].map(s=>window.__PIPO_DEBUG.animationPreviewGeometry(id,s,.13))));
 assert.deepEqual(unchanged,enemyGeometry,'enemy collision geometry unchanged');
 assert(await enemies.evaluate(()=>['mono','planta','roca','caiman','cocodrilo','radioloco'].every(id=>window.PIPO_R12.enemySample(id,'attack','attack',.5)===null)));
 assert(await enemies.evaluate(()=>window.PIPO_R12.enemySample('monogigante','throw','attack',.5)===null));
 assert(await enemies.evaluate(()=>window.PIPO_R12.enemySample('gallina','hurt','recover',.5)===null));
 await enemies.close();

 // Special attacks use their own event semantics. Existing opt-ins are unchanged.
 const specials=await browser.newPage({viewport:{width:1280,height:800}});
 observe(specials);await menu(specials,'?art=r12&combat=r12&enemies=r12&specials=r12');
 assert(await specials.evaluate(()=>window.PIPO_R12.specialsEnabled));
 await enterWorld(specials,2);
 await specials.evaluate(async()=>window.PIPO_R12.prepare(['mono','planta','monogigante'],2));
 const specialCases=[
  ['mono','steal','steal',[[0,0],[.299,3],[.30,4],[1,7]]],
  ['planta','stretch','snap',[[0,0],[.299,3],[.30,4],[.78,7],[.781,8],[1,11]]],
  ['monogigante','throw','throw',[[0,4],[1,11]]]
 ];
 report.specials=[];
 for(const [actor,state,clip,cases] of specialCases){
  for(const [progress,frame] of cases){
   const mapped=await specials.evaluate(({actor,state,progress})=>window.PIPO_R12.enemySample(actor,state,'attack',progress),{actor,state,progress});
   assert.equal(mapped?.clip,clip);assert.equal(mapped.frame,frame,actor+' '+state+' '+progress);
   report.specials.push(await sample(specials,actor,state,true,1,.13,{mode:'attack',progress}));
  }
  for(const [mode,visual] of [['warn','warn'],['recover','recover']])
   report.specials.push(await sample(specials,actor,visual,true,1,.13,{mode,progress:.5}));
 }
 assert(await specials.evaluate(()=>['roca','caiman','cocodrilo','radioloco','gallinagigante'].every(id=>window.PIPO_R12.enemySample(id,'attack','attack',.5)===null)));
 assert(await specials.evaluate(()=>window.PIPO_R12.enemySample('mono','steal','attack',NaN)===null&&window.PIPO_R12.enemySample('mono','hurt','recover',.5)===null));
 const earlier=await specials.evaluate(()=>window.PIPO_R12.enemySample('monogigante','attack','attack',.30));
 assert.equal(earlier?.frame,4,'giant monkey punch unchanged');
 await specials.close();

 // Consolidated preview: all prior flags, explicit timing, both directions, and fallback.
 const full=await browser.newPage({viewport:{width:1280,height:800}});
 observe(full);await menu(full,'?art=r12&complete=r12');
 assert(await full.evaluate(()=>{const r=window.PIPO_R12;return r.completeEnabled&&r.combatEnabled&&r.enemiesEnabled&&r.specialsEnabled;}));
 report.complete=[];
 const groups=[
  [0,['pipo'],[]],
  [1,['gallinagigante'],[['gallinagigante','eggs','eggs',0,7],['gallinagigante','attack','attack',0,6],['gallinagigante','jump','jump',.5],['gallinagigante','land','land',.5]]],
  [2,['mono','planta'],[]],
  [3,['pipo','caiman','cocodrilo'],[
   ['pipo','swim_forward','swim',null],['pipo','swim_enter','water_enter',null],
   ['caiman','bite','bite',.399,3],['caiman','bite','bite',.40,4],['caiman','tail_attack','tail',.40,4],
   ['caiman','tail_attack','tail',.78,8],['caiman','tail_attack','tail',.79,9],
   ['cocodrilo','water_charge','bite',.17/.64,4],['cocodrilo','water_bite','bite',.46/.64,7],
   ['cocodrilo','water_bite','bite',.73,8],['cocodrilo','water_patrol','swim_slow',null]]],
  [4,['roca','radioloco'],[['roca','fall','fall',null],['roca','roll','roll',null],['roca','recover','recovery',.5],['radioloco','sound_wave','sound',0,7],['radioloco','gravity_attack','gravity',0,8],['radioloco','summon','summon',0,9],['radioloco','charge','charge',0,6],['radioloco','vulnerable','recovery',null]]]
 ];
 for(const [world,ids,cases] of groups){
  await enterWorld(full,world);
  const inspection=await full.evaluate(world=>window.__PIPO_DEBUG.mapInspection(world),world);
  assert(!inspection.checks.length,JSON.stringify(inspection.checks));
  const measured=await measure(full);assertMeasurement(measured);
  report.complete.push({world,performance:measured,fpsRatio:measured.fps/baseline[world].fps});
  await full.screenshot({path:path.join(qa,'complete-'+biome[world]+'.png')});
  const snapshot=await full.evaluate(()=>window.PIPO_R12.stats());
  assert.equal(snapshot.preparedWorld,world,'automatic world preload');
  assert.equal(snapshot.loading,false);assert.deepEqual(snapshot.errors,[]);
  assert(['fondo','medio','cercano'].every(l=>snapshot.pages.includes('bg:'+l)));
  if(!cases.length)continue;
  // Sample the actual world preload; do not replace it with a manual actor list.
  for(const [actor,state,clip,progress,expected] of cases){
   const mapped=await full.evaluate(({actor,state,progress})=>window.PIPO_R12.completeSample(actor,state,.13,progress),{actor,state,progress});
   assert.equal(mapped?.clip,clip,actor+'/'+state);
   if(expected!==undefined)assert.equal(mapped.frame,expected,actor+'/'+state+' @ '+progress);
   report.complete.push({mapped,rendered:await sample(full,actor,state,true,1,.13,progress===null?null:{mode:'attack',progress})});
  }
 }
 assert(await full.evaluate(()=>{const r=window.PIPO_R12;return r.completeSample('radioloco','interference_beam',.2,.5)===null&&r.completeSample('pipo','swim_attack',.2,.5)===null&&r.completeSample('caiman','bite',.2,NaN)===null;}));
 for(let phase=1;phase<=3;phase++)report.complete.push(await sample(full,'radioloco','interference_beam',false,phase));
 await full.close();

 // A missing background layer must never replace the complete V8 backdrop.
 const degraded=await browser.newPage();observe(degraded,false);
 await degraded.route('**/assets/r12/arte/pueblo/medio.png',route=>route.abort());
 await menu(degraded,'?art=r12');
 const partial=await degraded.evaluate(()=>{
  const c=document.createElement('canvas');c.width=96;c.height=54;
  const cx=c.getContext('2d'),r=window.PIPO_R12;
  return {stats:r.stats(),rendered:r.background(cx,96,54,10),modified:cx.getImageData(0,0,96,54).data.some(x=>x!==0)};
 });
 assert(partial.stats.pages.includes('bg:fondo')&&!partial.stats.pages.includes('bg:medio'));
 assert(partial.stats.errors.length>0);assert(!partial.rendered&&!partial.modified,'partial backgrounds must fall back atomically');
 await enterWorld(degraded,1);
 assert(await degraded.evaluate(()=>window.__PIPO_DEBUG.scene==='play'),'next world still playable');
 assert(await degraded.evaluate(()=>{const r=window.PIPO_R12,s=r.stats();const c=document.createElement('canvas');return s.preparedWorld===1&&!s.loading&&!s.errors.length&&r.background(c.getContext('2d'),96,54,0);}), 'next world restores all layers and clears obsolete errors');
 report.fallbacks.push({partialBackground:partial});await degraded.close();

 // A failed optional manifest is not allowed to block V8.
 const missing=await browser.newPage();observe(missing,false);
 await missing.route('**/assets/r12/manifest.json',route=>route.fulfill({status:503,body:'intentional QA failure'}));
 await menu(missing,'?art=r12');
 await enterWorld(missing,0);
 assert(await missing.evaluate(()=>window.__PIPO_DEBUG.scene==='play'&&!window.PIPO_R12.stats().ready&&window.PIPO_R12.stats().errors.length>0));
 report.fallbacks.push(await sample(missing,'pipo','idle',false));
 await missing.close();
 assert(!report.errors.length,report.errors.join('\n'));assert(!report.network.length,report.network.join('\n'));
 console.log('R1.2 measured V8 comparison '+JSON.stringify(report.performance));
 console.log('PASS: R1.2 five-world renderer, real inputs, measured cadence, V8 defaults, combat/water fallback and optional asset failures');
}finally{
 fs.writeFileSync(path.join(qa,'report.json'),JSON.stringify(report,null,2));
 if(browser)await browser.close();
 await new Promise(resolve=>server.close(resolve));
}
