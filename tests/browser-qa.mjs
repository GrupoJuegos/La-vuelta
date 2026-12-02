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
 await page.screenshot({path:path.join(qa,'01-menu.png')});
 await page.locator('[data-do=play]').first().click();
 await page.waitForFunction(()=>['play','dialogue'].includes(window.__PIPO_DEBUG.scene));
 await dismissDialogue(page);assert.equal(await page.evaluate(()=>window.__PIPO_DEBUG.scene),'play');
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
 assert.equal(art.actors,24);assert.equal(art.results.hd.states,190);
 assert(art.combat.every(a=>a.loaded),'all combat atlases decode in browser');
 assert(art.bad.length===0,art.bad.join('\n'));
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
 // No coordinate, HP, boss or save mutations: input-driven exploratory campaign.
 const campaign=await browser.newPage({viewport:{width:1280,height:800}});observe(campaign);
 await menu(campaign);await campaign.locator('[data-do=play]').first().click();await campaign.waitForFunction(()=>['play','dialogue'].includes(window.__PIPO_DEBUG.scene));await dismissDialogue(campaign);
 for(let world=0;world<5;world++){
  let record=await campaign.evaluate(()=>{
   const g=window.__PIPO_DEBUG;let maxX=0,attempts=0,lastJump=-100,jumpUntil=0,held=new Set(),prev=0,stall=0;
   const key=(code,on)=>{if(on===held.has(code))return;if(on)held.add(code);else held.delete(code);window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}))};
   const taps=code=>{key(code,true);key(code,false)};
   for(let i=0;i<14000;i++){
    if(g.scene==='dialogue'){taps('KeyE');g.tick(1/60);continue}
    if(g.scene==='gameover'){
     for(const c of [...held])key(c,false);attempts++;
     if(attempts>=5)break;
     document.querySelector('[data-do=retry]')?.click();
     if(g.scene==='loading')break;continue;
    }
    if(g.scene!=='play')break;
    const p=g.player,l=g.level,b=l.boss;
    maxX=Math.max(maxX,p.x);
    const bossNear=b?.alive&&Math.abs(p.x-b.x)<300;
    let dir=1,wantJump=false;
    if(bossNear){
     const target=b.x-63;
     dir=p.x<target-5?1:p.x>target+5?-1:0;
     // Remain just outside the boss body; attack toward its center.
     if(Math.abs(p.x-target)<16&&p.dir!==1)dir=1;
     const projectile=g.projectiles.some(o=>o.own==='enemy'&&Math.abs(o.x-p.x)<65&&Math.abs(o.y-p.y)<55);
     wantJump=projectile&&b.invuln>.1;
     if(p.attackCd<=0&&p.dir===1&&p.x+89>b.x&&p.x+37<b.x+b.w&&p.y+48>b.y)taps('KeyZ');
    }else{
     const obstacle=l.platforms.some(q=>!q.broken&&!q.oneway&&q.x>p.x+26&&q.x<p.x+117&&q.y<p.y+37&&q.y>p.y-115);
     const ledge=p.on&&p.on.x+p.on.w-p.x<105&&p.on.x+p.on.w<l.info.width-20;
     const enemy=l.enemies.some(e=>e.alive&&e.x-p.x>22&&e.x-p.x<105&&Math.abs(e.y-p.y)<65);
     if(p.attackCd<=0)taps('KeyZ');
     if(i%30===0){stall=Math.abs(p.x-prev)<2?stall+1:0;prev=p.x}
     wantJump=obstacle||ledge||enemy||stall>1||i-lastJump>62;
    }
    key('ArrowRight',dir===1);key('ArrowLeft',dir===-1);
    if(wantJump&&p.grounded&&i-lastJump>16){key('Space',false);key('Space',true);lastJump=i;jumpUntil=i+33}
    if(i>=jumpUntil)key('Space',false);
    g.tick(1/60);
   }
   for(const c of [...held])key(c,false);
   return {world:g.world,scene:g.scene,maxX:Math.round(maxX),attempts,checkpoint:g.save.checkpoints[g.world]??null,bossHp:g.level?.boss?.hp??null,completed:[...g.save.completed]};
  });
  report.campaign.push(record);await campaign.screenshot({path:path.join(qa,'campaign-'+(world+1)+'.png')});
  if(record.scene==='cleared'){await campaign.locator('[data-do=next]').click();await campaign.waitForFunction(()=>['play','dialogue'].includes(window.__PIPO_DEBUG.scene));await dismissDialogue(campaign)}
  else if(record.scene==='ending'){break}
  else break;
 }
 await campaign.close();
 assert.equal(report.errors.length,0,report.errors.join('\n'));
 assert.equal(report.network.length,0,report.network.join('\n'));
 console.log('PASS: browser visual QA',JSON.stringify({actors:report.visual.actors,states:art.results.hd.states,samples:art.results.hd.samples+art.results.classic.samples,mobile:report.controls.length,worlds:report.worlds.length,campaign:report.campaign}));
}finally{
 fs.writeFileSync(path.join(qa,'report.json'),JSON.stringify(report,null,2));
 await browser.close();await new Promise(resolve=>server.close(resolve));
}
