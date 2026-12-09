import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
const m=JSON.parse(fs.readFileSync('assets/r4/pipo-locomotion.json','utf8')),b=fs.readFileSync(m.file);
assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),'ce072b0e225e36d798149a1d933927c76235d19f','exact prepared PNG');
const {data,info}=await sharp(b).ensureAlpha().raw().toBuffer({resolveWithObject:true});
assert.equal(info.width,160);assert.equal(info.height,120);assert.equal(info.channels,4);
let n=0;
for(const a of Object.values(m.animations)){
 const distinct=new Set();
 for(let i=0;i<4;i++){
  let visible=0;const hash=createHash('sha256');
  for(let y=0;y<40;y++)for(let x=0;x<40;x++){
   const j=((a.row*40+y)*160+i*40+x)*4,alpha=data[j+3];
   assert(alpha===0||alpha===255);if(alpha){visible++;assert(x>0&&x<39&&y>0&&y<39,'edge clipping');}
   hash.update(data.subarray(j,j+4));
  }
  assert(visible>100);distinct.add(hash.digest('hex'));n++;
 }
 assert.equal(distinct.size,4,'four actual distinct poses per row');
}
assert.equal(n,12);console.log('PASS R4 candidate atlas: 12 real transparent frames, exact file checksum, all three clips.');

const full=JSON.parse(fs.readFileSync('assets/r4/pipo-r41.json','utf8')),extra=fs.readFileSync(full.pages[1].file);
assert.equal(createHash('sha1').update('blob '+extra.length+'\0').update(extra).digest('hex'),'ec9c0edf6c7caf9fb3d4081ec34f917e39bd4433');
const d=await sharp(extra).ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.equal(d.info.width,256);assert.equal(d.info.height,160);const distinct=new Set();
for(let i=0;i<34;i++){const h=createHash('sha256');let pixels=0;for(let y=0;y<32;y++)for(let x=0;x<32;x++){const j=((Math.floor(i/8)*32+y)*256+i%8*32+x)*4,a=d.data[j+3];assert(a===0||a===255);if(a){pixels++;assert(x>0&&x<31&&y>0&&y<31);}h.update(d.data.subarray(j,j+4));}assert(pixels>10);distinct.add(h.digest('hex'));}
assert.equal(distinct.size,34);
const native=JSON.parse(fs.readFileSync('assets/sprites/manifest.json','utf8')),river=JSON.parse(fs.readFileSync('assets/hd/river/river-art-v4.json','utf8'));
for(const state of [...Object.keys(native.pipo.animations),...Object.keys(river.actors.pipo.animations),'brake'])assert(full.animations[state],state+' missing');
for(const [name,a] of Object.entries(full.animations)){assert(a.frames.length>0&&a.fps>0);assert(a.frames.every(i=>Number.isInteger(i)&&i>=0&&i<full.pages[a.page].count),name+' invalid frame');}
console.log('PASS R4.1: 46 real source poses; '+Object.keys(full.animations).length+' mapped states; all native and river Pipo states covered. Shared key poses are not fully authored cycles.');

const roster=JSON.parse(fs.readFileSync('assets/r4/roster.json','utf8'));assert.equal(Object.keys(roster.actors).length,24);let total=0;
for(const p of roster.pages){const png=fs.readFileSync(p.file);assert.equal(createHash('sha1').update('blob '+png.length+'\0').update(png).digest('hex'),p.sha);const d=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.equal(d.info.width,p.width);assert.equal(d.info.height,p.height);
 for(let i=0;i<p.count;i++){let visible=0;for(let y=0;y<(p.cellHeight??p.cell);y++)for(let x=0;x<p.cell;x++){const j=((Math.floor(i/p.columns)*(p.cellHeight??p.cell)+y)*p.width+i%p.columns*p.cell+x)*4,alpha=d.data[j+3];assert(alpha===0||alpha===255);if(alpha){visible++;assert(x>0&&x<p.cell-1&&y>0&&y<(p.cellHeight??p.cell)-1,p.file+' border '+i);}}assert(visible>5,p.file+' empty '+i);total++;}
}
const seen=roster.pages.map(()=>new Set());for(const [name,a] of Object.entries(roster.actors)){assert(a.animations.idle&&a.size>0);const ranges=a.phasePages?.length?a.phasePages:[a];for(const r of ranges)for(let i=r.start;i<r.start+r.count;i++){assert(!seen[r.page].has(i));seen[r.page].add(i);}for(const c of Object.values(a.animations))assert(c.frames.length&&c.frames.every(i=>ranges.some(r=>r.page===(c.page??a.page)&&i>=r.start&&i<r.start+r.count)),name+' invalid frame');}
assert.equal(total,201+1346);assert.equal(seen.reduce((s,x)=>s+x.size,0),129+1346);console.log('PASS R4.5: all mapped atlas cells valid, old key poses retained as archive.');
const {makeCaiman,png:encodeCaiman}=await import('../assets/r4/caiman-source.mjs');const ca=makeCaiman();assert.equal(ca.edge,0);assert.equal(ca.overflow,0);assert.deepEqual(Buffer.from(encodeCaiman(ca.raw,ca.width,ca.height,ca.palette)),fs.readFileSync('assets/r4/caiman-r44.png'));for(const name of ['bite','tail_attack'])assert.equal(new Set(ca.animations[name].frames.map(i=>ca.frames[i].join(','))).size,name==='bite'?12:11);console.log('PASS: new caiman atlas reproducible, two independent 12-frame attacks');

const {makeEnemies}=await import('../assets/r4/enemies-r45-source.mjs');const en=makeEnemies();assert.equal(en.edges,0);assert.equal(en.overflow,0);assert.equal(Object.keys(en.actors).length,17);for(let i=0;i<en.pages.length;i++){const p=en.pages[i];assert(p.width<=4096&&p.height<=4096);assert.deepEqual(Buffer.from(encodeCaiman(p.raw,p.width,p.height,en.palette)),fs.readFileSync('assets/r4/enemies-r45-'+i+'.png'));}for(const [name,actor] of Object.entries(en.actors)){for(const kind of actor.combatKinds){const c=actor.animations[kind]||actor.animations['p1_'+kind],p=en.pages[c.page];assert(new Set(c.frames.map(i=>p.frames[i].join(','))).size>=3,name+'/'+kind+' lacks poses');}}console.log('PASS R4.5: reproducible new atlas sources and distinct attack poses');
