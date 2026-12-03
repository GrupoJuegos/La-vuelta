// V6 pixel-motion atlas generator. Original art remains the source of truth.
// Intermediate cells are conservative nearest-neighbour silhouette warps, not hand-drawn poses.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
const read=(root,p)=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const bound=(data,w,h)=>{
 let l=w,t=h,r=-1,b=-1,n=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>35){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);n++}
 return n?{l,t,r,b,n}:null;
};
const clamp=(v,l,r)=>Math.max(l,Math.min(r,v));
const hash=b=>createHash('sha256').update(b).digest('hex');
function extract(raw,id,fw,fh,cols,ax,ay,k){
 const x0=id%cols*fw,y0=Math.floor(id/cols)*fh;
 if(x0+fw>raw.info.width||y0+fh>raw.info.height)throw Error('source cell out of bounds '+id);
 const b=Buffer.alloc(fw*fh*4);
 for(let y=0;y<fh;y++)raw.data.copy(b,y*fw*4,((y0+y)*raw.info.width+x0)*4,((y0+y)*raw.info.width+x0+fw)*4);
 const z=bound(b,fw,fh);if(!z)throw Error('empty source '+id);
 return {b,fw,fh,ax,ay,k,z};
}
function normalize(p,w,h,ax,ay){
 // Two physical pixels per world unit, nearest-neighbour only.
 const out=Buffer.alloc(w*h*4),k=p.k*2;
 for(let y=0;y<h;y++){
  const sy=Math.floor((y-ay)/k+p.ay);if(sy<0||sy>=p.fh)continue;
  for(let x=0;x<w;x++){const sx=Math.floor((x-ax)/k+p.ax);if(sx<0||sx>=p.fw)continue;
   const i=(sy*p.fw+sx)*4,j=(y*w+x)*4;if(p.b[i+3]>35)p.b.copy(out,j,i,i+4);
  }
 }
 return out;
}
function rows(data,w,h){
 const result=[];
 for(let y=0;y<h;y++){let l=w,r=-1,n=0;for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>35){l=Math.min(l,x);r=x;n++}result.push(n?{l,r,n}:null)}
 return result;
}
function connected(data,w,h){
 const visited=new Uint8Array(w*h);let total=0,largest=0;
 for(let i=0;i<visited.length;i++){if(visited[i]||data[i*4+3]<=35)continue;const stack=[i];visited[i]=1;let n=0;
  while(stack.length){const j=stack.pop();n++;const x=j%w;for(const k of [x>0?j-1:-1,x<w-1?j+1:-1,j-w,j+w])if(k>=0&&k<visited.length&&!visited[k]&&data[k*4+3]>35){visited[k]=1;stack.push(k)}}
  total+=n;largest=Math.max(largest,n);
 }
 return total?largest/total:0;
}
function valid(out,w,h,a,b){
 const z=bound(out,w,h);if(!z||z.l<2||z.t<2||z.r>=w-2||z.b>=h-2)return false;
 return z.n>=Math.min(a.n,b.n)*.82&&z.n<=Math.max(a.n,b.n)*1.18;
}
// For compatible neighbouring poses, match corresponding silhouette rows. Reject
// low overlap and large changes; no colour blending, random noise or empty frames.
function tween(a,b,w,h,t){
 const A=bound(a,w,h),B=bound(b,w,h);let both=0,either=0;
 for(let i=3;i<a.length;i+=4){const x=a[i]>35,y=b[i]>35;if(x||y)either++;if(x&&y)both++}
 if(!A||!B||both/Math.max(1,either)<.60)return null;
 const ar=rows(a,w,h),br=rows(b,w,h),out=Buffer.alloc(a.length);
 const top=Math.round(A.t+(B.t-A.t)*t),bottom=Math.round(A.b+(B.b-A.b)*t);
 for(let y=top;y<=bottom;y++){
  const q=(y-top)/Math.max(1,bottom-top),ya=Math.round(A.t+q*(A.b-A.t)),yb=Math.round(B.t+q*(B.b-B.t)),ra=ar[ya],rb=br[yb];
  if(!ra||!rb){const src=t<.5?a:b,sy=t<.5?ya:yb;src.copy(out,y*w*4,sy*w*4,(sy+1)*w*4);continue}
  const l=Math.round(ra.l+(rb.l-ra.l)*t),r=Math.round(ra.r+(rb.r-ra.r)*t),source=t<.5?a:b,row=t<.5?ra:rb,sy=t<.5?ya:yb;
  for(let x=l;x<=r;x++){const sx=Math.round(row.l+(x-l)/Math.max(1,r-l)*(row.r-row.l));const i=(sy*w+sx)*4,j=(y*w+x)*4;if(source[i+3]>35)source.copy(out,j,i,i+4)}
 }
 return valid(out,w,h,A,B)&&connected(out,w,h)>=Math.min(connected(a,w,h),connected(b,w,h))-.035?out:null;
}
// Anchored secondary motion for held/identical poses: mild breathing, anticipation,
// recoil or tail/body sway. Feet stay fixed on land; no random colour perturbations.
function secondary(a,w,h,ax,ay,state,phase,loop,water){
 const z=bound(a,w,h),out=Buffer.alloc(a.length);if(!z||/frozen|shutdown/.test(state))return a;
 const pulse=loop?Math.sin(phase*Math.PI*2):Math.sin(phase*Math.PI);
 const idle=/idle|breathe|talk|look|patrol/.test(state);
 const recoil=/hurt|knockback|crash/.test(state);
 const attack=/attack|bite|charge|warn|prepare|peck|slam|dive|stretch|tail|sound|shock|eggs/.test(state);
 const amp=idle?1.4:attack?2.4:recoil?-2.4:1.9;
 const lift=idle?1.5:attack?2:1.6;
 for(let y=0;y<h;y++){
  const q=water?clamp(1-Math.abs(y-ay)/Math.max(1,(z.b-z.t)*.65),0,1):clamp((ay-y)/Math.max(1,ay-z.t),0,1);
  const sy=Math.round(y+pulse*lift*q);if(sy<0||sy>=h)continue;
  const dx=Math.round(pulse*amp*(water?Math.sin((y-z.t)/Math.max(1,z.b-z.t)*Math.PI):q));
  for(let x=0;x<w;x++){const sx=x-dx;if(sx<0||sx>=w)continue;const i=(sy*w+sx)*4;if(a[i+3]>35)a.copy(out,(y*w+x)*4,i,i+4);}
 }
 return valid(out,w,h,z,z)?out:a;
}
export async function buildMotionV6(root,output){
 const original=read(root,'assets/sprites/manifest.json');
 const metricText=fs.readFileSync(path.join(root,'src/visual_metrics.js'),'utf8');
 const metrics=JSON.parse(metricText.slice(metricText.indexOf('{'),metricText.lastIndexOf('}')+1));
 const defs={},images=new Map();
 async function raw(file){if(!images.has(file))images.set(file,await sharp(path.join(root,file)).ensureAlpha().raw().toBuffer({resolveWithObject:true}));return images.get(file)}
 async function add(actor,state,m,ids,fps,loop,k,opts={}){
  const fw=m.frameWidth||m.cell,fh=m.frameHeight||m.cell,cols=m.columns||7,img=await raw(m.file);
  const poses=ids.map(id=>extract(img,id,fw,fh,cols,m.pivots?.[id]??m.anchorX??fw/2,m.anchorY??fh/2,k));
  (defs[actor]??={})[state]={poses,fps,loop,duration:opts.duration??ids.length/fps,times:opts.times||null,water:!!opts.water};
 }
 const pipo=read(root,'assets/hd/pipo-authored-v3.json');
 for(const [state,a] of Object.entries(pipo.animations)){
  const n=original.pipo.animations[state],atk=['attack_chancla','throw_chancla'].includes(state);
  await add('pipo',state,{...pipo,columns:7},Array.from({length:a.frames},(_,i)=>a.row*7+i),['walk','run','run_rice'].includes(state)?12:8,n.loop,pipo.scale,atk?{duration:.64,times:[0,.07,.14,.22,.42]}:{});
 }
 const move=read(root,'assets/hd/v6/pipo-locomotion.json');
 for(const [state,a] of Object.entries(move.animations))await add('pipo',state,move,Array.from({length:a.frames},(_,i)=>a.row*move.columns+i),a.fps,a.loop,pipo.scale);
 for(const group of ['npc','enemies','bosses','extra-enemies']){
  const m=read(root,'assets/hd/'+group+'-authored-v3.json');
  for(const [name,a] of Object.entries(m.actors))for(const [state,ids] of Object.entries(a.animations)){
   const n=original[name].animations[state];if(!n)continue;
   const fps=group==='npc'?n.fps:n.loop?Math.max(4,n.fps*ids.length/n.frames):ids.length/(n.frames/n.fps);
   await add(name,state,m,ids,fps,n.loop,metrics[name].targetVisibleHeight/a.idleHeight);
  }
 }
 const caiman=read(root,'assets/hd/v6/caiman.json');
 for(const [state,a] of Object.entries(caiman.animations))await add('caiman',state,caiman,Array.from({length:a.frames},(_,i)=>a.start+i),a.fps,a.loop,caiman.scale);
 // V7 independently generated caiman key poses, not a warp of the V6 SVG.
 const caimanV7=read(root,'assets/hd/v7/caiman-authored.json');
 for(const [state,a] of Object.entries(caimanV7.animations)){
  const timing=caiman.animations[state];
  await add('caiman',state,caimanV7,a.frames,a.frames.length/(timing.frames/timing.fps),timing.loop,caimanV7.scale,{duration:timing.frames/timing.fps});
 }

 const river=read(root,'assets/hd/river/river-art-v4.json');
 for(const [name,a] of Object.entries(river.actors))for(const [state,c] of Object.entries(a.animations))
  await add(name,state,river,c.frames,c.fps,c.loop,a.scale,{water:true,...(state==='swim_attack'?{times:[0,.10,.22,.35],duration:.64}:{})});
 const radio=read(root,'assets/hd/final-boss/radioloco-v5.json');
 for(const [state,a] of Object.entries(radio.animations))await add('radioloco',state,radio,a.frames,a.fps,a.loop,radio.scale);
 const dir=path.join(output,'assets/hd/v6/motion');fs.mkdirSync(dir,{recursive:true});
 const manifest={},report={method:'V7: generated original caiman poses, original authored key poses for other actors, conservative nearest-neighbor silhouette tweening and anchored secondary motion; 24-30 Hz target. No independent hand-drawn intermediate poses claimed.',actors:{},total:{actors:0,states:0,cells:0,unique:0,keyCells:0,tweens:0,secondary:0,held:0}};
 for(const [actor,clips] of Object.entries(defs)){
  // Land clips anchor at feet; water clips anchor at center. Preserve both positions.
  const all=Object.values(clips).flatMap(c=>c.poses),left=Math.ceil(Math.max(...all.map(p=>(p.ax-p.z.l)*p.k*2),8))+9,right=Math.ceil(Math.max(...all.map(p=>(p.z.r+1-p.ax)*p.k*2),8))+9;
  const top=Math.ceil(Math.max(...all.map(p=>(p.ay-p.z.t)*p.k*2),8))+9,bottom=Math.ceil(Math.max(...all.map(p=>(p.z.b+1-p.ay)*p.k*2),8))+9;
  const w=left+right,h=top+bottom,ax=left,ay=top,frames=[],animations={},unique=new Map();
  const stats={states:0,cells:0,unique:0,keyCells:0,tweens:0,secondary:0,held:0};
  const push=(b,kind)=>{const z=bound(b,w,h);if(!z||z.l<1||z.t<1||z.r>=w-1||z.b>=h-1)throw Error('V6 frame clipped '+actor);const key=hash(b);let index=unique.get(key);if(index===undefined){index=frames.length;unique.set(key,index);frames.push(b)}stats.cells++;stats[kind]++;return index};
  for(const [state,c] of Object.entries(clips)){
   const keys=c.poses.map(p=>normalize(p,w,h,ax,ay)),n=keys.length,times=c.times||keys.map((_,i)=>i*c.duration/n),timeline=[],indices=[];
   for(let i=0;i<n;i++){
    timeline.push(times[i]);indices.push(push(keys[i],'keyCells'));
    const end=i+1<n?times[i+1]:c.duration,span=end-times[i],next=i+1<n?keys[i+1]:c.loop?keys[0]:keys[i];
    // V7 target 24 samples/sec (30 for major boss attacks), bounded for memory. Preserve exact timing.
    const target=['radioloco','gallinagigante'].includes(actor)&&/charge|wave|attack|overcharge|phase|death|shock|summon/.test(state)?30:24;
     const count=Math.max(1,Math.min(7,Math.ceil(span*target)));
    for(let j=1;j<count;j++){
     const t=j/count,absolute=times[i]+span*t;
     let cell=tween(keys[i],next,w,h,t),kind='tweens';
     if(!cell||hash(cell)===hash(keys[i])||hash(cell)===hash(next)){
      cell=secondary(keys[i],w,h,ax,ay,state,absolute/c.duration,!!c.loop,c.water);kind=hash(cell)===hash(keys[i])?'held':'secondary';
     }
     timeline.push(absolute);indices.push(push(cell,kind));
    }
   }
   animations[state]={frames:indices,times:timeline,duration:c.duration,loop:!!c.loop,water:c.water};stats.states++;
  }
  // Keep individual atlas dimensions within WebGL/mobile browser texture limits.
  const max=4096,columns=Math.min(Math.floor(max/w),Math.max(1,Math.ceil(Math.sqrt(frames.length*h/w))));
  const perPage=columns*Math.floor(max/h);if(perPage<1)throw Error('V6 cell too large '+actor);
  const pages=[];
  for(let start=0;start<frames.length;start+=perPage){
   const count=Math.min(perPage,frames.length-start),width=columns*w,height=Math.ceil(count/columns)*h,buffer=Buffer.alloc(width*height*4);
   for(let i=0;i<count;i++){const cell=frames[start+i],x=i%columns*w,y=Math.floor(i/columns)*h;for(let j=0;j<h;j++)cell.copy(buffer,((y+j)*width+x)*4,j*w*4,(j+1)*w*4)}
   const filename=actor+'-'+pages.length+'.webp';await sharp(buffer,{raw:{width,height,channels:4}}).webp({lossless:true,effort:2}).toFile(path.join(dir,filename));
   pages.push({file:'assets/hd/v6/motion/'+filename,start,count,width,height});
  }
  manifest[actor]={width:w,height:h,anchorX:ax,anchorY:ay,columns,perPage,pages,animations};
  stats.unique=frames.length;report.actors[actor]=stats;report.total.actors++;
  for(const k of Object.keys(stats))report.total[k]+=stats[k];
 }
 fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify(report,null,2));
 fs.writeFileSync(path.join(output,'src/motion-v6.js'),'window.PIPO_MOTION_V6='+JSON.stringify(manifest)+';\n');
 console.log('V6 motion atlas: '+JSON.stringify(report.total));
 return report;
}
