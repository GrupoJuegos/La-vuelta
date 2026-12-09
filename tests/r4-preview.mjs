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
