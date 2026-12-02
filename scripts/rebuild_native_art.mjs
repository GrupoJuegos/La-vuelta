// Rebuild every production PNG fallback from the same inspected art as HD.
// Source frame counts and logical collision dimensions are deliberately unchanged.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const groups=['pipo','npc','enemies','bosses','extra-enemies'];
const median=values=>{const a=[...values].sort((a,b)=>a-b),i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i-1]+a[i])/2};
function bounds(data,w,h,threshold=36){
 let x0=w,y0=h,x1=-1,y1=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>=threshold){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
 return x1<0?null:[x0,y0,x1+1,y1+1];
}
function copyRect(src,sw,x,y,w,h){const dest=Buffer.alloc(w*h*4);for(let row=0;row<h;row++)src.copy(dest,row*w*4,((y+row)*sw+x)*4,((y+row)*sw+x+w)*4);return dest}
export async function rebuildNativeArt(root,output){
 const native=JSON.parse(fs.readFileSync(path.join(root,'assets/sprites/manifest.json'),'utf8'));
 const str=fs.readFileSync(path.join(root,'src/visual_metrics.js'),'utf8');
 const oldMetrics=JSON.parse(str.slice(str.indexOf('{'),str.lastIndexOf('}')+1));
 const metrics={},report={method:'same authored art in HD and classic; sampled to native cell counts, not new unique drawings',actors:{}},seen=new Set();
 for(const group of groups){
  const m=JSON.parse(fs.readFileSync(path.join(root,'assets/hd',group+'-authored-v3.json'),'utf8'));
  const image=await sharp(path.join(root,m.file)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const {width:sw,height:sh,channels}=image.info,cols=group==='pipo'?7:m.columns,fw=m.frameWidth,fh=m.frameHeight;
  if(channels!==4||sw!==cols*fw||sh%fh)throw Error('Invalid authored sheet '+group);
  const actorDefs=group==='pipo'?{pipo:{animations:Object.fromEntries(Object.entries(m.animations).map(([state,a])=>[state,Array.from({length:a.frames},(_,f)=>a.row*cols+f)]))}}:m.actors;
  for(const [name,actor] of Object.entries(actorDefs)){
   if(seen.has(name))throw Error('Duplicate actor '+name);seen.add(name);
   const n=native[name],w=n.frameWidth,h=n.frameHeight,rows=Math.max(...Object.values(n.animations).map(a=>a.row))+1;
   const rowData=Object.values(n.animations).find(a=>a.row>0),nc=rowData.start/rowData.row;
   if(!Number.isInteger(nc)||!oldMetrics[name])throw Error('Missing geometry '+name);
   const requested=Object.keys(n.animations).flatMap(state=>{const seq=actor.animations[state];if(!seq?.length)throw Error('Missing state '+name+'/'+state);return seq});
   const frames=new Map();
   for(const id of new Set(requested)){
    if(!Number.isInteger(id)||id<0||Math.floor(id/cols)*fh>=sh)throw Error('Frame outside sheet '+name+'/'+id);
    const data=copyRect(image.data,sw,id%cols*fw,Math.floor(id/cols)*fh,fw,fh),b=bounds(data,fw,fh,64);
    if(!b)throw Error('Empty source pose '+name+'/'+id);
    const ax=m.pivots?.[id]??m.anchorX,ay=m.anchorY;
    frames.set(id,{data:copyRect(data,fw,b[0],b[1],b[2]-b[0],b[3]-b[1]),w:b[2]-b[0],h:b[3]-b[1],x:b[0]-ax,y:b[1]-ay,right:b[2]-ax,bottom:b[3]-ay});
   }
   const all=[...frames.values()],left=Math.max(1,...all.map(p=>-p.x)),right=Math.max(1,...all.map(p=>p.right)),top=Math.max(1,...all.map(p=>-p.y)),bottom=Math.max(0,...all.map(p=>p.bottom));
   let ratio=Math.min((w/2-1)/left,(w/2-1)/right,(h-2)/top),ay=h-1-Math.round(bottom*ratio);
   ratio=Math.min(ratio,(ay-1)/top);
   if(!(ratio>0))throw Error('Invalid actor scale '+name);
   const prepared=new Map();
   for(const [id,p] of frames){
    const rw=Math.max(1,Math.round(p.w*ratio)),rh=Math.max(1,Math.round(p.h*ratio)),dx=Math.max(0,Math.round(w/2+p.x*ratio)),dy=Math.max(0,Math.round(ay+p.y*ratio));
    if(dx+rw>w||dy+rh>h)throw Error('Actor cell would clip '+name+'/'+id);
    const rgba=await sharp(p.data,{raw:{width:p.w,height:p.h,channels:4}}).resize(rw,rh,{fit:'fill',kernel:'lanczos3'}).raw().toBuffer();
    const cell=Buffer.alloc(w*h*4);
    for(let y=0;y<rh;y++)for(let x=0;x<rw;x++){const from=(y*rw+x)*4,to=((dy+y)*w+dx+x)*4;if(rgba[from+3]>=36)rgba.copy(cell,to,from,from+4)}
    const box=bounds(cell,w,h);if(!box)throw Error('Empty converted pose '+name+'/'+id);
    prepared.set(id,{cell,box});
   }
   const result=Buffer.alloc(w*nc*h*rows*4),idleHeights=[];let frameCount=0,firstIdle=null;
   for(const [state,a] of Object.entries(n.animations)){
    const seq=actor.animations[state];
    for(let f=0;f<a.frames;f++){
     const id=seq[Math.round(f*(seq.length-1)/Math.max(1,a.frames-1))],p=prepared.get(id);
     for(let y=0;y<h;y++)p.cell.copy(result,((a.row*h+y)*w*nc+f*w)*4,y*w*4,(y+1)*w*4);
     if(state==='idle'){idleHeights.push(p.box[3]-p.box[1]);firstIdle??=p.box}
     frameCount++;
    }
   }
   const target=oldMetrics[name].targetVisibleHeight,idle=median(idleHeights),scale=target/idle;
   metrics[name]={...oldMetrics[name],idleVisibleBounds:firstIdle,medianIdleHeight:idle,scale:Math.round(scale*1e5)/1e5,effectiveVisibleHeight:target};
   await sharp(result,{raw:{width:w*nc,height:h*rows,channels:4}}).png({compressionLevel:9}).toFile(path.join(output,'assets/sprites',name+'.png'));
   report.actors[name]={source:group,frameCount,uniqueSelectedPoses:frames.size,frameWidth:w,frameHeight:h,scale:metrics[name].scale,targetVisibleHeight:target};
  }
 }
 if(seen.size!==Object.keys(oldMetrics).length)throw Error('Not every actor was rebuilt: '+seen.size);
 fs.writeFileSync(path.join(output,'src/visual_metrics.js'),'window.PIPO_VISUAL_METRICS='+JSON.stringify(metrics,null,2)+';\n');
 fs.writeFileSync(path.join(output,'assets/hd/native-art-report.json'),JSON.stringify(report,null,2));
 console.log('Native sheets rebuilt:',seen.size,'actors;',Object.values(report.actors).reduce((sum,a)=>sum+a.frameCount,0),'frame positions; no empty authored frames');
 return report;
}
