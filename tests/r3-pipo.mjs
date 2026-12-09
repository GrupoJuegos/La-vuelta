import fs from 'node:fs';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {makePipo,encodePNG} from '../assets/r3/characters/pipo/source.mjs';
const meta=JSON.parse(fs.readFileSync('assets/r3/manifests/pipo.json','utf8'));
const base=JSON.parse(fs.readFileSync('assets/sprites/manifest.json','utf8'));
const river=JSON.parse(fs.readFileSync('assets/hd/river/river-art-v4.json','utf8'));
const source=makePipo(),png=fs.readFileSync(meta.file);
assert.equal(source.frames.length,540);
assert.equal(Object.keys(meta.animations).length,48);
assert.equal(source.empty,0);assert.equal(source.edge,0);assert.equal(source.overflow,0);
assert.equal(source.unique,338);
assert.deepEqual(Buffer.from(encodePNG(source.raw,source.w,source.h,source.palette)),png,'committed PNG reproducible');
for(const state of [...Object.keys(base.pipo.animations),...Object.keys(river.actors.pipo.animations),'brake'])assert(meta.animations[state],state+' missing');
const {data,info}=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true});
assert.equal(info.width,source.w);assert.equal(info.height,source.h);assert.equal(info.channels,4);
assert(info.width<=4096&&info.height<=4096);
let n=0;
for(const [state,a] of Object.entries(meta.animations)){
 assert.equal(a.start,n,state+' contiguous frame range');assert(a.count>1&&a.fps>0);assert.equal(a.duration,a.count/a.fps);
 for(let j=0;j<a.count;j++,n++){
  const x=n%meta.columns*meta.width,y=Math.floor(n/meta.columns)*meta.height;
  let minX=meta.width,minY=meta.height,maxX=-1,maxY=-1;
  for(let yy=0;yy<meta.height;yy++)for(let xx=0;xx<meta.width;xx++){
   const alpha=data[((y+yy)*info.width+x+xx)*4+3];
   assert(alpha===0||alpha===255,'pixel alpha must be binary');
   if(alpha){minX=Math.min(minX,xx);minY=Math.min(minY,yy);maxX=Math.max(maxX,xx);maxY=Math.max(maxY,yy);}
  }
  assert(minX>0&&minY>0&&maxX<meta.width-1&&maxY<meta.height-1&&maxX>=0,state+' clipped/empty frame '+j);
  assert.deepEqual([minX,minY,maxX-minX+1,maxY-minY+1],meta.frameBounds[n]);
 }
}
assert.equal(n,540);
console.log('R3 Pipo: 540 real decoded PNG frames, 48 clips, 338 distinct source poses; source reproducible and all native/river states covered. Visual approval not asserted.');
