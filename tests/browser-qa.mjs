import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {chromium} from 'playwright';
const root=path.resolve('dist'),qa=path.resolve('qa-artifacts');
fs.mkdirSync(qa,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=createServer((req,res)=>{
 const raw=new URL(req.url,'http://localhost').pathname,file=path.resolve(root,'.'+(raw==='/'?'/index.html':raw));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(fs.readFileSync(file));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const report={build:{},worlds:[],visual:{},controls:[],errors:[],network:[],campaign:[]};
function observe(page){
 page.on('pageerror',e=>report.errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)report.network.push(r.status()+' '+r.url())});
}
async function menu(page){
 await page.goto(url,{waitUntil:'load'});
 await page.waitForFunction(()=>window.__PIPO_DEBUG?.scene==='menu',{timeout:30000});
}
async function dismissDialogue(page){
 for(let n=0;n<25&&await page.evaluate(()=>window.__PIPO_DEBUG.scene==='dialogue');n++){
  await page.keyboard.press('KeyE');await page.waitForTimeout(35);
 }
}
try{
 const build=JSON.parse(fs.readFileSync(path.join(root,'assets/hd/native-art-report.json'),'utf8'));
 report.build={actors:Object.keys(build.actors).length,frames:Object.values(build.actors).reduce((s,a)=>s+a.frameCount,0)};
 assert.equal(report.build.actors,24);assert.equal(report.build.frames,934);
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 observe(page);await menu(page);
 assert.equal(await page.evaluate(()=>window.__PIPO_DEBUG.r4Preview.enabled),true,'R4 default without query');
 assert.equal(await page.evaluate(()=>window.__PIPO_DEBUG.r4Roster.loaded),true,'R4 roster loaded by default');
 const rosterQA=await page.evaluate(()=>{const g=window.__PIPO_DEBUG,c=document.createElement('canvas');c.width=280;c.height=240;const cx=c.getContext('2d'),bad=[];let samples=0;for(const [name,a] of Object.entries(g.r4Roster.actors))for(const state of Object.keys(a.animations))for(const flip of [false,true]){const ok=g.renderR4ActorSample(c,name,state,.3,flip,2),d=cx.getImageData(0,0,c.width,c.height).data;let n=0;for(let j=3;j<d.length;j+=4)if(d[j])n++;samples++;if(!ok||n<10)bad.push(name+'/'+state);}return {actors:Object.keys(g.r4Roster.actors).length,samples,bad};});assert.equal(rosterQA.actors,24);assert.deepEqual(rosterQA.bad,[]);assert.equal(await page.evaluate(()=>window.__PIPO_DEBUG.r4Roster.smoothCells),138,'every enemy source cell preprocessed');assert.equal(await page.evaluate(()=>window.__PIPO_DEBUG.r4Roster.smoothActors.length),18);assert.equal(await page.evaluate(()=>window.__PIPO_DEBUG.hitboxesVisible),false);report.r4Roster=rosterQA;
 const r4=await browser.newPage({viewport:{width:1280,height:800}});observe(r4);
 await r4.goto(url,{waitUntil:'load'});
 await r4.waitForFunction(()=>window.__PIPO_DEBUG?.scene==='menu'&&window.__PIPO_DEBUG.r4Preview.loaded,{timeout:30000});
 await r4.locator('[data-do=play]').first().click();
 await r4.waitForFunction(()=>['play','dialogue'].includes(window.__PIPO_DEBUG.scene));await dismissDialogue(r4);
 await r4.waitForFunction(()=>window.__PIPO_DEBUG.r4Preview.renderHits>0);
 const r4Coverage=await r4.evaluate(()=>{
 const g=window.__PIPO_DEBUG,c=document.createElement('canvas');c.width=144;c.height=128;const ctx=c.getContext('2d'),bad=[];
 for(const state of g.r4Preview.states){for(const clock of [0,.12,.24,.45,.8])for(const flip of [false,true]){
  const ok=g.renderR4Sample(c,state,clock,flip),data=ctx.getImageData(0,0,c.width,c.height).data;let count=0,edge=0;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>0){count++;if(x===0||y===0||x===c.width-1||y===c.height-1)edge++;}
  if(!ok||count<30||edge)bad.push(state+'/'+clock+'/'+flip);
 }}return {states:g.r4Preview.states.length,bad,missing:g.r4Preview.missing};
});
assert.equal(r4Coverage.states,49);assert.deepEqual(r4Coverage.bad,[]);assert.deepEqual(r4Coverage.missing,[]);
await r4.keyboard.down('ArrowRight');await r4.waitForTimeout(250);await r4.keyboard.up('ArrowRight');
await r4.keyboard.press('Space');await r4.waitForFunction(()=>['jump_start','jump_loop','fall'].includes(window.__PIPO_DEBUG.r4Preview.state));
await r4.screenshot({path:path.join(qa,'r41-pipo-jump.png')});
await r4.keyboard.press('KeyZ');await r4.waitForFunction(()=>window.__PIPO_DEBUG.r4Preview.state==='attack_chancla');
await r4.screenshot({path:path.join(qa,'r41-pipo-attack.png')});await r4.close();
const legacy=await browser.newPage();await legacy.goto(url+'/?art=v8',{waitUntil:'load'});await legacy.waitForFunction(()=>window.__PIPO_DEBUG?.scene==='menu');assert.equal(await legacy.evaluate(()=>window.__PIPO_DEBUG.r4Preview.enabled),false);await legacy.close();
 const debugUrl=await browser.newPage();await debugUrl.goto(url+'/?hitboxes=1',{waitUntil:'load'});await debugUrl.waitForFunction(()=>window.__PIPO_DEBUG?.scene==='menu');assert.equal(await debugUrl.evaluate(()=>window.__PIPO_DEBUG.hitboxesVisible),false,'URL cannot show hitboxes');await debugUrl.close();
 await page.screenshot({path:path.join(qa,'01-menu.png')});
 await page.locator('[data-do=play]').first().click();
 await page.waitForFunction(()=>['play','dialogue'].includes(window.__PIPO_DEBUG.scene));
 await dismissDialogue(page);assert.equal(await page.evaluate(()=>window.__PIPO_DEBUG.scene),'play');
 await page.waitForFunction(()=>Object.keys(window.__PIPO_DEBUG.r4Roster.hits).length>0);await page.screenshot({path:path.join(qa,'r42-roster-gameplay.png')});
 const start=await page.evaluate(()=>window.__PIPO_DEBUG.player.x);
 await page.keyboard.down('ArrowRight');await page.waitForTimeout(400);await page.keyboard.up('ArrowRight');
 assert((await page.evaluate(()=>window.__PIPO_DEBUG.player.x))>start+15,'real keyboard moves Pipo');
 await page.keyboard.down('Space');await page.waitForTimeout(120);
 assert(await page.evaluate(()=>window.__PIPO_DEBUG.player.vy<0),'real keyboard jumps');
 await page.keyboard.up('Space');await page.keyboard.press('KeyZ');
 await page.waitForTimeout(60);
 assert(await page.evaluate(()=>window.__PIPO_DEBUG.player.attackFlash>0),'real attack button');
 // Isolated world initialization, separate from a legitimate campaign.
 for(let i=0;i<5;i++){
  const data=await page.evaluate(async i=>{
   const g=window.__PIPO_DEBUG;await g.launchLevel(i);
   const l=g.level,checkpoints=l.checkpoints.map(c=>({x:c.spawnX,y:c.spawnY,kind:c.supportKind,water:l.water.some(w=>c.spawnX+37>w.x&&c.spawnX+11<w.x+w.w&&c.spawnY+47>w.y&&c.spawnY+9<w.y+w.h),supported:c.support&&!c.support.broken}));
   return {world:i,scene:g.scene,checkpoints,actorCount:g.loadedSprites.length,combatArt:g.combatArt};
  },i);
  assert.equal(data.scene,'play');
  assert(data.checkpoints.every(c=>c.supported&&!c.water),'safe checkpoints in world '+i);
  report.worlds.push(data);
  await page.screenshot({path:path.join(qa,'world-'+(i+1)+'.png')});
 }
 // Measure the production renderer, not a fabricated FPS target.
 report.performance=[];
 for(let i=0;i<5;i++){
  const info=await page.evaluate(async i=>{
   const g=window.__PIPO_DEBUG;await g.launchLevel(i);g.setRenderProfile('balanced');
   const before=g.terrainStats,bench=g.benchmarkTerrain(90);
   return {world:i,bench,before,after:g.terrainStats,map:g.mapInspection(i)};
  },i);
  await page.waitForTimeout(2200);
  info.telemetry=await page.evaluate(()=>window.__PIPO_DEBUG.performance);
  assert(!info.map.checks.length,JSON.stringify(info.map.checks));assert(info.after.bytes>0,'terrain cache populated');
  assert(Number.isFinite(info.telemetry.fps)&&info.telemetry.fps>0,'measured refresh cadence');
  report.performance.push({world:i,bench:info.bench,telemetry:info.telemetry,cache:info.after});
 }
 console.log('V7 measured terrain/render telemetry '+JSON.stringify(report.performance));
 // Isolated aquatic integration: enter, dive, swim and leave using keyboard input.
 await page.evaluate(async()=>{const g=window.__PIPO_DEBUG;await g.launchLevel(3);g.player.x=1120;g.player.y=438;g.player.vx=0;g.player.vy=0;});
 await page.waitForFunction(()=>window.__PIPO_DEBUG.player.swimming);
 const swimming=await page.evaluate(()=>({x:window.__PIPO_DEBUG.player.x,y:window.__PIPO_DEBUG.player.y,hp:window.__PIPO_DEBUG.player.hp}));
 await page.keyboard.down('ArrowRight');await page.keyboard.down('ArrowDown');await page.waitForTimeout(700);
 await page.keyboard.up('ArrowDown');await page.keyboard.up('ArrowRight');
 const underwater=await page.evaluate(()=>{const g=window.__PIPO_DEBUG,w=g.level.water[0];return {x:g.player.x,y:g.player.y,hp:g.player.hp,swimming:g.player.swimming,water:w,crocodiles:g.level.enemies.filter(e=>e.aquatic).map(e=>({x:e.x,y:e.y,w:e.w,h:e.h}))}});
 assert(underwater.swimming&&underwater.x>swimming.x+20&&underwater.y>swimming.y+20,'keyboard dives and moves in the real browser');
 assert.equal(underwater.hp,swimming.hp,'water does not automatically damage the player');
 assert.equal(underwater.crocodiles.length,4);
 assert(underwater.crocodiles.every(e=>e.x>=underwater.water.x&&e.x+e.w<=underwater.water.x+underwater.water.w&&e.y>=underwater.water.y&&e.y+e.h<=underwater.water.y+underwater.water.h),'crocodiles physically inside river');
 await page.screenshot({path:path.join(qa,'river-swimming.png')});
 await page.keyboard.down('Space');
 await page.waitForFunction(()=>!window.__PIPO_DEBUG.player.swimming,{timeout:6000});
 await page.keyboard.up('Space');
 const aquaticArt=await page.evaluate(()=>{
  const g=window.__PIPO_DEBUG,art=g.riverArt,c=document.createElement('canvas');c.width=220;c.height=180;
  const ctx=c.getContext('2d',{willReadFrequently:true}),bad=[];let samples=0;
  const old=g.save.graphicsMode;
  for(const mode of ['hd','classic']){g.save.graphicsMode=mode;for(const [actor,states] of Object.entries(art.actors))for(const state of states)for(const t of [0,.12,.26,.48,.8]){
   samples++;if(!g.renderActorSample(c,actor,state,t,t>.2)){bad.push(actor+'/'+state+' unavailable');continue}
   const a=ctx.getImageData(0,0,c.width,c.height).data;let pixels=0,edge=0;
   for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(a[(y*c.width+x)*4+3]>40){pixels++;if(x===0||x===c.width-1||y===0||y===c.height-1)edge++;}
   if(pixels<8||edge)bad.push(actor+'/'+state+' '+t+' pixels='+pixels+' edge='+edge);
  }}
  g.save.graphicsMode=old;return {art,samples,bad};
 });
 assert(aquaticArt.art.loaded,'aquatic atlas decoded by Chromium');
 assert.equal(aquaticArt.art.frameCount,184);
 assert.equal(aquaticArt.samples,260);
 assert(!aquaticArt.bad.length,aquaticArt.bad.join('\n'));
 report.river={swimming,underwater,surfaceExit:true,aquaticArt};
 console.log('PASS: real aquatic atlas rendering and swim input',JSON.stringify({samples:aquaticArt.samples,frames:aquaticArt.art.frameCount,water:underwater.water}));
 // Restore the complete set of world assets before rendering the actor gallery.
 await page.evaluate(async()=>{await window.__PIPO_DEBUG.launchLevel(4)});
 // The actual game renderer draws samples, including all authored art and clean fallbacks.
 const art=await page.evaluate(()=>{
  const g=window.__PIPO_DEBUG,canvas=document.createElement('canvas');canvas.width=420;canvas.height=300;
  const cx=canvas.getContext('2d',{willReadFrequently:true}),bad=[],out={};
  const previous=g.save.graphicsMode;
  for(const mode of ['hd','classic']){
   g.save.graphicsMode=mode;let states=0,samples=0;const invalid=[];
   for(const [name,metric] of Object.entries(g.artCoverage)){
    for(const state of metric.states){
     states++;
     for(const [t,flip] of [[0,false],[.16,true],[.39,false],[.8,true],[1.35,false]]){
      samples++;
      if(!g.renderActorSample(canvas,name,state,t,flip)){invalid.push(name+'/'+state+' missing');continue}
      const p=cx.getImageData(0,0,canvas.width,canvas.height).data;
      let count=0,edge=0;
      for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++)if(p[(y*canvas.width+x)*4+3]>40){count++;if(x===0||y===0||x===canvas.width-1||y===canvas.height-1)edge++}
      if(count<8||edge>0)invalid.push(name+'/'+state+' '+t+' pixels='+count+' edge='+edge);
     }
    }
   }
   out[mode]={states,samples,invalid};bad.push(...invalid);
  }
  g.save.graphicsMode=previous;
  return {actors:g.authoredActors.length,combat:g.combatArt,pipo:g.pipoArt,results:out,bad};
 });
 report.visual=art;
 assert.equal(art.actors,25);assert.equal(art.results.hd.states,205);
 assert(art.combat.every(a=>a.loaded),'all combat atlases decode in browser');
 assert(art.bad.length===0,art.bad.join('\n'));
 const movement=await page.evaluate(()=>{const g=window.__PIPO_DEBUG,c=document.createElement('canvas');c.width=320;c.height=240;const ctx=c.getContext('2d',{willReadFrequently:true});let samples=0;const invalid=[];for(const state of g.pipoMoveArt.states)for(let f=0;f<8;f++){const ok=g.renderActorSample(c,'pipo',state,f*g.animationClipDuration('pipo',state)/8);const a=ctx.getImageData(0,0,c.width,c.height).data;let p=0;for(let i=3;i<a.length;i+=4)if(a[i]>40)p++;samples++;if(!ok||p<8)invalid.push(state+':'+f);}return {art:g.pipoMoveArt,samples,invalid}});
 assert(movement.art.loaded&&movement.samples===24&&!movement.invalid.length,'new Pipo locomotion atlas renders every frame');
 report.pipoMovement=movement;
 // Check every generated timeline entry using the real renderer. This is
 // raster integrity and coverage, not a subjective art-quality certification.
 const motion=await page.evaluate(async()=>{
  const g=window.__PIPO_DEBUG;await g.loadAnimationLab();
  const c=document.createElement('canvas');c.width=420;c.height=300;
  const ctx=c.getContext('2d',{willReadFrequently:true});const invalid=[];let samples=0,states=0;
  const inventory=g.motionV6;
  for(const [name,entry] of Object.entries(inventory)){
   if(!entry.loaded)invalid.push(name+' atlas not loaded');
   for(const state of entry.states){
    const clip=g.motionClip(name,state);states++;
    if(!clip||clip.times.length!==clip.frames.length||clip.duration<=0||clip.times.some((t,i)=>!Number.isFinite(t)||t<0||t>=clip.duration||(i>0&&t<=clip.times[i-1]))) {invalid.push(name+'/'+state+' bad timeline');continue;}
    for(const t of clip.times){
     const ok=g.renderActorSample(c,name,state,t+1e-7,samples%2===1),data=ctx.getImageData(0,0,c.width,c.height).data;let count=0,edge=0;
     for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>40){count++;if(x===0||y===0||x===c.width-1||y===c.height-1)edge++}
     samples++;if(!ok||count<8||edge)invalid.push(name+'/'+state+' '+t+' alpha='+count+' edge='+edge);
    }
   }
  }
  return {actors:Object.keys(inventory).length,states,samples,invalid};
 });
 const motionBuild=JSON.parse(fs.readFileSync(path.join(root,'assets/hd/v6/motion/report.json'),'utf8'));
 assert.equal(motion.actors,25);assert.equal(motion.states,motionBuild.total.states);assert.equal(motion.samples,motionBuild.total.cells);
 assert(motionBuild.total.unique>500,'motion atlas must contain distinct frames');
 assert(!motion.invalid.length,motion.invalid.join('\n'));
 report.motion={...motion,build:motionBuild.total};
 const allV8=await page.evaluate(async()=>{
  const g=window.__PIPO_DEBUG;await g.loadAnimationLab();
  const c=document.createElement('canvas');c.width=420;c.height=300;
  const cx=c.getContext('2d',{willReadFrequently:true}),invalid=[];let samples=0,clips=0;
  for(const [actor,entry] of Object.entries(g.mountainV8)){
   if(!entry.loaded)invalid.push(actor+' unloaded');
   for(const state of entry.states){const clip=g.mountainClip(actor,state);clips++;
    for(let phase=1;phase<=entry.phases;phase++)for(const t of clip.times){
     const before=g.mountainRenderHits[actor]||0,ok=g.renderActorSample(c,actor,state,t+1e-6,samples%2===1,false,phase);
     const after=g.mountainRenderHits[actor]||0,data=cx.getImageData(0,0,c.width,c.height).data;let n=0,edge=0;
     for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>40){n++;if(x===0||y===0||x===c.width-1||y===c.height-1)edge++}
     if(!ok||after!==before+1||n<8||edge)invalid.push(actor+'/'+state+'/'+phase+'/'+t+' pixels '+n+' edge '+edge+' V8 hit '+(after-before));
     samples++;
    }
   }
  }
  return {actors:Object.keys(g.mountainV8).length,clips,samples,invalid};
 });
 const v8m=JSON.parse(fs.readFileSync(path.join(root,'assets/hd/v8/mountain-art-report.json'),'utf8')).actors,v8a=JSON.parse(fs.readFileSync(path.join(root,'assets/hd/v8/actor-rig-report.json'),'utf8')).actors;
 const v8report={...v8m,...v8a},count=Object.values(v8report).reduce((n,a)=>n+a.cells,0),distinct=Object.values(v8report).reduce((n,a)=>n+a.unique,0);
 assert.equal(allV8.actors,25);assert.equal(allV8.samples,count);assert(!allV8.invalid.length,allV8.invalid.slice(0,40).join('\n'));
 report.v8={...allV8,distinct};console.log('PASS: every V8 cell and phase rendered through actual V8 atlas '+JSON.stringify({...allV8,distinct}));
 // Capture actual V8 samples in a contact sheet, not concept art.
 const contact=await page.evaluate(()=>{
  const g=window.__PIPO_DEBUG,c=document.createElement('canvas'),sample=document.createElement('canvas');c.width=960;c.height=720;sample.width=180;sample.height=128;const ctx=c.getContext('2d');
  ctx.fillStyle='#182c37';ctx.fillRect(0,0,c.width,c.height);ctx.imageSmoothingEnabled=false;ctx.font='12px monospace';
  Object.keys(g.mountainV8).forEach((name,i)=>{const x=i%5*192,y=Math.floor(i/5)*144;g.renderActorSample(sample,name,'idle',.2,false,false,1);ctx.drawImage(sample,x+6,y);ctx.fillStyle='#dcecd8';ctx.fillText(name,x+10,y+132);});
  return c.toDataURL('image/png').split(',')[1];
 });
 fs.writeFileSync(path.join(qa,'v8-character-contact.png'),Buffer.from(contact,'base64'));

 console.log('PASS: every V6 motion timeline cell rendered',JSON.stringify({actors:motion.actors,states:motion.states,samples:motion.samples,build:motionBuild.total}));

 // Verify that the actual mobile UI fits and supports independent simultaneous touches.
 const sizes=[[320,568],[360,640],[375,812],[390,844],[430,932],[568,320],[667,375],[812,375],[844,390],[932,430]];
 for(const [width,height] of sizes){
  const mobile=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  observe(mobile);await menu(mobile);
  await mobile.locator('[data-do=play]').first().click();
  await mobile.waitForFunction(()=>['play','dialogue'].includes(window.__PIPO_DEBUG.scene));
  await dismissDialogue(mobile);
  const result=await mobile.evaluate(()=>{
   const g=window.__PIPO_DEBUG,buttons=[...document.querySelectorAll('#touch button')],out=[];
   for(const el of buttons){const r=el.getBoundingClientRect();if(r.width<=0||r.height<=0||r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)out.push(el.dataset.act)}
   const right=document.querySelector('[data-act=right]'),jump=document.querySelector('.face-a'),attack=document.querySelector('.face-b');
   function event(el,type,id){el.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',bubbles:true,cancelable:true,buttons:type==='pointerdown'?1:0}))}
   event(right,'pointerdown',9);event(jump,'pointerdown',10);event(attack,'pointerdown',11);
   const simultaneous=g.controls.right&&g.controls.jump&&g.controls.attack;
   event(jump,'pointerup',10);const independent=g.controls.right&&!g.controls.jump&&g.controls.attack;
   event(right,'pointerup',9);event(attack,'pointerup',11);
   return {buttons:buttons.length,out,simultaneous,independent,clean:Object.values(g.controls).every(v=>!v)};
  });
  report.controls.push({width,height,...result});assert(!result.out.length&&result.simultaneous&&result.independent&&result.clean,'mobile '+width+'x'+height+' '+JSON.stringify(result));
  if(width===390||width===667)await mobile.screenshot({path:path.join(qa,'mobile-'+width+'.png')});
  await mobile.close();
 }
 await page.close();
 const maps=await browser.newPage({viewport:{width:1280,height:800}});observe(maps);await maps.goto(url+'/assets/hd/v7/map-lab.html');await maps.waitForFunction(()=>!document.getElementById('controls').disabled);
 for(let i=0;i<5;i++){await maps.selectOption('#world',String(i));assert((await maps.locator('#issues').innerText()).startsWith('Sin avisos'));if(i===3||i===4)await maps.screenshot({path:path.join(qa,'map-v7-'+i+'.png')});}
 await maps.close();
 // The lab loads real assets without launching or altering a saved campaign.
 const lab=await browser.newPage({viewport:{width:1280,height:800}});observe(lab);
 await lab.goto(url+'/assets/hd/v6/animation-lab.html');
 await lab.waitForFunction(()=>!document.getElementById('controls').disabled,{timeout:30000});
 await lab.selectOption('#actor','caiman');await lab.selectOption('#clip','bite');
 await lab.locator('#play').click();await lab.locator('#next').click();
 const labInfo=await lab.evaluate(()=>({actors:document.getElementById('actor').options.length,states:document.getElementById('clip').options.length,status:document.getElementById('status').textContent}));
 assert.equal(labInfo.actors,25);assert.equal(labInfo.states,15);
 await lab.selectOption('#actor','radioloco');await lab.selectOption('#clip','overcharge');await lab.selectOption('#phase','3');await lab.selectOption('#source','v7');await lab.selectOption('#source','v8');await lab.locator('#guide').check();await lab.screenshot({path:path.join(qa,'v8-radio-phase3.png')});
 report.lab=labInfo;await lab.screenshot({path:path.join(qa,'animation-lab.png')});await lab.close();
 // No coordinate, HP, boss or save mutations: input-driven exploratory campaign.
 const campaign=await browser.newPage({viewport:{width:1280,height:800}});observe(campaign);
 await menu(campaign);await campaign.locator('[data-do=play]').first().click();await campaign.waitForFunction(()=>['play','dialogue'].includes(window.__PIPO_DEBUG.scene));await dismissDialogue(campaign);
 for(let world=0;world<5;world++){
  const attempts=[];let record=null;
  // Retry through the real menu and await asynchronous resource loading.
  for(let attempt=0;attempt<9;attempt++){
   record=await campaign.evaluate(()=>{
    const g=window.__PIPO_DEBUG;let maxX=0,lastJump=-100,jumpUntil=0,held=new Set(),prev=0,stall=0,minHp=6;
    const key=(code,on)=>{if(on===held.has(code))return;if(on)held.add(code);else held.delete(code);window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}))};
    const tap=code=>{key(code,true);key(code,false)};
    for(let i=0;i<16000;i++){
     if(g.scene==='dialogue'){tap('KeyE');g.tick(1/60);continue}
     if(g.scene!=='play')break;
     const p=g.player,l=g.level,b=l.boss;minHp=Math.min(minHp,p.hp);
     maxX=Math.max(maxX,p.x);
     const obstacle=l.platforms.some(q=>!q.broken&&!q.oneway&&q.x>p.x+24&&q.x<p.x+114&&q.y<p.y+37&&q.y>p.y-135);
     const ledge=p.on&&p.on.x+p.on.w-p.x<90&&p.on.x+p.on.w<l.info.width-20;
     const nearbyEnemy=l.enemies.some(e=>e.alive&&e.x-p.x>18&&e.x-p.x<110&&Math.abs(e.y-p.y)<75);
     const projectile=g.projectiles.some(o=>o.own==='enemy'&&Math.abs(o.x-p.x)<80&&Math.abs(o.y-p.y)<60);
     if(i%30===0){stall=Math.abs(p.x-prev)<2?stall+1:0;prev=p.x}
     const bossNear=b?.alive&&Math.abs(p.x-b.x)<300;
     let dir=1,wantJump=obstacle||ledge||nearbyEnemy||projectile;
     if(b?.alive&&b.type==='radioloco'&&b.mode!=='inactive'){
      // Input-only boss strategy: move to the safe side, react to visible tells,
      // dodge projectiles and attack only during the recovery window.
      const side=p.x+24<b.x+b.w/2?-1:1;
      const target=side<0?b.x-65:b.x+b.w+5;
      dir=Math.abs(p.x-target)<5?0:Math.sign(target-p.x);
      const face=-side;
      const danger=g.projectiles.some(o=>o.radioTag&&Math.abs(o.x+o.w/2-(p.x+24))<100&&Math.abs(o.y-(p.y+24))<80);
      if(b.mode==='telegraph'&&b.attackName==='rain'){
       const nearest=b.rainX.find(x=>Math.abs(x-p.x-24)<38);if(nearest!==undefined)dir=p.x+24<nearest?-1:1;
      }else if(b.mode==='telegraph'&&b.attackName==='charge'&&b.dir===side){dir=side;wantJump=true;}
      else if(b.mode==='telegraph'&&b.timer<.24&&['sound','shock','beam','gravity','platform','overcharge'].includes(b.attackName))wantJump=true;
      if(danger)wantJump=true;
      if(b.vulnerable){
       if(Math.abs(p.x-target)<22&&p.dir!==face)dir=face;
       if(p.attackCd<=0&&p.dir===face&&Math.abs(p.x-target)<32&&p.y+48>b.y&&p.y+9<b.y+b.h)tap('KeyZ');
      }
      if(p.attackCd<=0&&nearbyEnemy)tap('KeyZ');
      if(p.x<l.arena.left+10&&dir<0)dir=1;
      if(p.x>l.arena.right-25&&dir>0)dir=-1;
     }else if(bossNear){
      const target=b.x-63;
      dir=p.x<target-5?1:p.x>target+5?-1:0;
      if(Math.abs(p.x-target)<16&&p.dir!==1)dir=1;
      // Don't disable step-climbing while approaching the high mountain arena.
      if(p.x<target-20&&stall>1)wantJump=true;
      if(p.attackCd<=0&&p.dir===1&&p.x+89>b.x&&p.x+37<b.x+b.w&&p.y+48>b.y&&p.y+9<b.y+b.h)tap('KeyZ');
     }else{
      if(p.attackCd<=0)tap('KeyZ');
      wantJump=wantJump||stall>1||i-lastJump>62;
     }
     key('ArrowRight',dir===1);key('ArrowLeft',dir===-1);
     if(p.swimming){key('Space',true);lastJump=i;jumpUntil=i+34}
     if(wantJump&&p.grounded&&i-lastJump>16){key('Space',false);key('Space',true);lastJump=i;jumpUntil=i+34}
     if(i>=jumpUntil)key('Space',false);
     g.tick(1/60);
    }
    for(const c of [...held])key(c,false);
    return {world:g.world,scene:g.scene,maxX:Math.round(maxX),minHp,checkpoint:g.save.checkpoints[g.world]??null,bossHp:g.level?.boss?.hp??null,bossPhase:g.level?.boss?.phase??null,bossAttacks:g.level?.boss?.history??[],completed:[...g.save.completed],position:g.player?{x:Math.round(g.player.x),y:Math.round(g.player.y),hp:g.player.hp}:null};
   });
   attempts.push(record);
   if(record.scene==='gameover'&&attempt<8){
    await campaign.locator('[data-do=retry]').click();await campaign.waitForFunction(()=>['play','dialogue'].includes(window.__PIPO_DEBUG.scene));await dismissDialogue(campaign);continue;
   }
   break;
  }
  report.campaign.push({...record,attempts:attempts.length-1,history:attempts});
  await campaign.screenshot({path:path.join(qa,'campaign-'+(world+1)+'.png')});
  if(record.scene==='cleared'){await campaign.locator('[data-do=next]').click();await campaign.waitForFunction(()=>['play','dialogue'].includes(window.__PIPO_DEBUG.scene));await dismissDialogue(campaign)}
  else if(record.scene==='ending'){break}
  else break;
 }
 await campaign.close();
 assert.equal(report.errors.length,0,report.errors.join('\n'));
 assert.equal(report.network.length,0,report.network.join('\n'));
 console.log('PASS: browser visual QA',JSON.stringify({actors:report.visual.actors,states:art.results.hd.states,samples:art.results.hd.samples+art.results.classic.samples,mobile:report.controls.length,worlds:report.worlds.length,campaign:report.campaign.map(({history,...r})=>r)}));
 assert.equal(report.campaign.length,5,'campaign reached all five worlds');
 assert.equal(report.campaign.at(-1).scene,'ending','campaign reached the actual ending using input only');
 assert.deepEqual(report.campaign.at(-1).completed,[0,1,2,3,4]);
}finally{
 fs.writeFileSync(path.join(qa,'report.json'),JSON.stringify(report,null,2));
 await browser.close();await new Promise(resolve=>server.close(resolve));
}
