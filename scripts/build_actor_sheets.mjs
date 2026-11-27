// Deterministic, cell-local Scale2x pipeline. This preserves authored motion;
// it is a resolution conversion, not new hand-drawn HD artwork.
import fs from 'node:fs';
import path from 'node:path';
import { inflateSync, deflateSync } from 'node:zlib';

const signature=Buffer.from([137,80,78,71,13,10,26,10]);
function paeth(a,b,c){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c}
function decodePNG(buffer){
 if(!buffer.subarray(0,8).equals(signature))throw Error('Not PNG');
 const w=buffer.readUInt32BE(16),h=buffer.readUInt32BE(20);
 if(buffer[24]!==8||buffer[25]!==6||buffer[28]!==0)throw Error('Expected noninterlaced RGBA8 PNG');
 const idat=[];for(let at=8;at+12<=buffer.length;){const n=buffer.readUInt32BE(at),tag=buffer.toString('ascii',at+4,at+8);if(at+12+n>buffer.length)throw Error('Truncated PNG');if(tag==='IDAT')idat.push(buffer.subarray(at+8,at+8+n));at+=12+n;if(tag==='IEND')break}
 const raw=inflateSync(Buffer.concat(idat)),stride=w*4;
 if(raw.length!==(stride+1)*h)throw Error('Unexpected scanline size');
 const pixels=Buffer.alloc(w*h*4);
 for(let y=0;y<h;y++){const f=raw[y*(stride+1)];if(f>4)throw Error('Invalid PNG filter');
  for(let x=0;x<stride;x++){const i=y*stride+x,a=x>=4?pixels[i-4]:0,b=y?pixels[i-stride]:0,c=y&&x>=4?pixels[i-stride-4]:0;
   pixels[i]=(raw[y*(stride+1)+1+x]+(f===1?a:f===2?b:f===3?((a+b)>>1):f===4?paeth(a,b,c):0))&255;
  }
 }
 return {w,h,pixels};
}
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=(n&1)?(0xedb88320^(n>>>1)):(n>>>1);return n>>>0});
function chunk(tag,data){const t=Buffer.from(tag),out=Buffer.alloc(data.length+12);out.writeUInt32BE(data.length,0);t.copy(out,4);data.copy(out,8);let crc=0xffffffff;for(const b of out.subarray(4,8+data.length))crc=(crc>>>8)^crcTable[(crc^b)&255];out.writeUInt32BE((crc^0xffffffff)>>>0,8+data.length);return out}
function encodePNG(w,h,pixels){const hdr=Buffer.alloc(13);hdr.writeUInt32BE(w);hdr.writeUInt32BE(h,4);hdr[8]=8;hdr[9]=6;const raw=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++)pixels.copy(raw,y*(w*4+1)+1,y*w*4,(y+1)*w*4);return Buffer.concat([signature,chunk('IHDR',hdr),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))])}
function scaleSheet(image,fw,fh,animations){
 const {w,h,pixels}=image;if(w%fw||h%fh)throw Error('Frame geometry mismatch');
 const out=Buffer.alloc(w*h*16),ow=w*2;
 const read=(x,y)=>{const i=(y*w+x)*4;return pixels[i+3]===0?0:pixels.readUInt32LE(i)};
 const write=(x,y,v)=>out.writeUInt32LE(v>>>0,(y*ow+x)*4);
 let frames=0,visible=0;const blank=[],duplicates=[];
 for(const [state,a] of Object.entries(animations)){
  const hashes=new Set();
  for(let f=0;f<a.frames;f++){
   const ox=f*fw,oy=a.row*fh;let opaque=0,hash=2166136261;
   for(let y=0;y<fh;y++)for(let x=0;x<fw;x++){
    const E=read(ox+x,oy+y),B=read(ox+x,oy+Math.max(0,y-1)),D=read(ox+Math.max(0,x-1),oy+y),F=read(ox+Math.min(fw-1,x+1),oy+y),H=read(ox+x,oy+Math.min(fh-1,y+1));
    // Never take a sample from an adjacent frame. Alpha topology remains
    // unchanged so rounded colors cannot create stray opaque silhouette pixels.
    const safe=v=>((v>>>24)===(E>>>24)?v:E);
    let q=[E,E,E,E];if(B!==H&&D!==F)q=[D===B?safe(D):E,B===F?safe(F):E,D===H?safe(D):E,H===F?safe(F):E];
    const dx=(ox+x)*2,dy=(oy+y)*2;
    write(dx,dy,q[0]);write(dx+1,dy,q[1]);write(dx,dy+1,q[2]);write(dx+1,dy+1,q[3]);
    if(E>>>24)opaque++;hash=Math.imul(hash^E,16777619)>>>0;
   }
   frames++;if(opaque)visible++;else blank.push(state+':'+f);
   if(hashes.has(hash))duplicates.push(state+':'+f);hashes.add(hash);
  }
 }
 return {png:encodePNG(w*2,h*2,out),frames,visible,blank,duplicates,width:w*2,height:h*2};
}
export function buildActorSheets(root,output){
 const manifest=JSON.parse(fs.readFileSync(path.join(root,'assets/sprites/manifest.json'),'utf8'));
 const metrics=fs.readFileSync(path.join(root,'src/visual_metrics.js'),'utf8');
 const visual=JSON.parse(metrics.slice(metrics.indexOf('{'),metrics.lastIndexOf('}')+1));
 const dir=path.join(output,'assets','animation2x');fs.mkdirSync(dir,{recursive:true});
 const report={method:'cell-local Scale2x of original PNG animation frames; not redrawn',actors:{}};
 for(const name of Object.keys(visual)){
  const m=manifest[name];if(!m)throw Error('Missing actor '+name);
  const source=fs.readFileSync(path.join(root,'assets','sprites',name+'.png'));
  const r=scaleSheet(decodePNG(source),m.frameWidth,m.frameHeight,m.animations);
  fs.writeFileSync(path.join(dir,name+'.png'),r.png);
  report.actors[name]={frameWidth:m.frameWidth*2,frameHeight:m.frameHeight*2,logicalFrame:[m.frameWidth,m.frameHeight],targetVisibleHeight:visual[name].targetVisibleHeight,animations:Object.keys(m.animations).length,frames:r.frames,visible:r.visible,blank:r.blank,duplicates:r.duplicates,width:r.width,height:r.height,bytes:r.png.length};
 }
 fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify(report,null,2));
 fs.writeFileSync(path.join(output,'src','animation2x.js'),'window.PIPO_ANIMATION_2X='+JSON.stringify(Object.keys(report.actors))+';\n');
 console.log('Animation sheets 2x:',Object.keys(report.actors).length,'actors;',Object.values(report.actors).reduce((n,x)=>n+x.frames,0),'authored frames; blank frames:',Object.values(report.actors).reduce((n,x)=>n+x.blank.length,0));
 return report;
}
