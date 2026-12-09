// Original articulated pixel geometry for V8 mountain actors.
// Frames are constructed independently from limb poses, not copies or V7 silhouette warps.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { buildActorRigsV8 } from './build_actor_rigs_v8.mjs';
import {createHash} from 'node:crypto';
import {defeatArt} from '../assets/r2/defeat-art.mjs';
const R=(x,y,w,h,c)=>'<rect x="'+Math.round(x)+'" y="'+Math.round(y)+'" width="'+Math.max(1,Math.round(w))+'" height="'+Math.max(1,Math.round(h))+'" fill="'+c+'"/>';
const P=(v,c)=>'<polygon points="'+v.map(([x,y])=>Math.round(x)+','+Math.round(y)).join(' ')+'" fill="'+c+'"/>';
const dark='#202631';
const block=(x,y,w,h,c,light,shade)=>R(x,y,w,h,dark)+R(x+2,y+2,w-4,h-4,c)+R(x+3,y+3,w-6,3,light)+R(x+w-5,y+6,3,h-8,shade)+R(x+3,y+h-5,w-6,3,shade);
function limb(x,y,ex,ey,w,c,hi,lo){
 const dx=ex-x,dy=ey-y,n=Math.hypot(dx,dy)||1,ux=-dy/n*w/2,uy=dx/n*w/2;
 return P([[x+ux,y+uy],[ex+ux,ey+uy],[ex-ux,ey-uy],[x-ux,y-uy]],dark)+P([[x+ux*.7,y+uy*.7],[ex+ux*.7,ey+uy*.7],[ex-ux*.7,ey-uy*.7],[x-ux*.7,y-uy*.7]],c)+P([[x+ux*.7,y+uy*.7],[ex+ux*.7,ey+uy*.7],[ex+ux*.3,ey+uy*.3],[x+ux*.3,y+uy*.3]],hi);
}
const attackState=s=>/attack|slam|punch|throw|dive|charge|beam|wave|summon|overcharge|gravity|platform|teleport|shock|projectile/.test(s);
function rock(s,t,i,n){
 const q=2*Math.PI*t,burst=s==='death'?t*16:0,fall=s==='attack',warn=s==='warn',shake=warn?Math.sin(q*3)*3:0;
 const y=fall?-5*Math.sin(q):Math.sin(q)*1.2,spread=s==='death'?t*12:0;
 let v='<g transform="translate('+Math.round(shake)+' '+Math.round(y)+')">';
 v+=block(43-spread,77+burst,18,18,'#4c5662','#8596a2','#37424d')+block(71+spread,77+burst,18,18,'#59656f','#8999a0','#37424d');
 v+=block(30-spread,53-burst*.4,16,23,'#536572','#8a9b9d','#394957')+block(83+spread,55-burst*.4,16,23,'#52636b','#a3b3b1','#394957');
 v+=P([[40,74],[35,49],[44,36],[58,31],[82,37],[91,51],[87,77],[68,84],[49,80]],dark);
 v+=P([[43,72],[39,50],[47,40],[59,35],[80,41],[87,52],[83,74],[68,80],[51,77]],'#637985');
 v+=P([[47,40],[59,35],[80,41],[74,49],[48,49]],'#a8bbc0')+P([[42,53],[53,55],[55,72],[50,76],[43,71]],'#435966')+P([[73,52],[84,54],[82,72],[69,77]],'#53636c');
 v+=P([[62,36],[56,49],[66,56],[60,68],[65,80],[62,67],[70,55],[61,48]],'#2e424e');
 const eye=warn||fall?'#ffae56':'#7de2c7';
 v+=R(58,53,9,7,dark)+R(75,53,8,7,dark)+R(59,54,7,3,eye)+R(76,54,6,3,eye)+R(65,67,14,3,dark);
 if(s==='death'){v+=block(31-spread,38-burst,9,9,'#778995','#a8bfc5','#43515b')+block(90+spread,43-burst,8,8,'#657983','#a8bfc5','#43515b');}
 return v+'</g>';
}
function ape(s,t){
 const q=t*2*Math.PI,walk=s==='run',warn=s==='warn',slam=s==='ground_slam',punch=s==='attack',throwing=s==='throw',dead=s==='death',hurt=s==='hurt';
 const pulse=Math.sin(Math.PI*t),stride=walk?Math.sin(q)*12:0,bob=walk?Math.abs(Math.sin(q))*4:Math.sin(q)*1.3;
 const crouch=dead?t*24:slam?Math.sin(q)*5:warn?4*pulse:0;
 const y=36+bob+crouch, fur='#69503f',hi='#9c7958',lo='#422f2a',skin='#c19a73';
 let v=limb(53,y+37,47+stride,89,20,lo,fur,lo)+block(37+stride,86,22,9,fur,hi,lo)+limb(76,y+38,79-stride,89,20,fur,hi,lo)+block(70-stride,86,24,9,fur,hi,lo);
 let rearX=40+(walk?-stride*.65:0),rearY=y+42;
 if(slam){rearX=32;rearY=y+32-Math.sin(Math.PI*t)*45;}if(warn)rearY-=10*pulse;
 v+=limb(47,y+10,rearX,rearY,22,lo,fur,lo)+block(rearX-10,rearY-8,20,18,fur,hi,lo);
 v+=P([[45,y],[68,y-8],[87,y+1],[92,y+29],[78,y+45],[47,y+42],[38,y+24]],dark);
 v+=P([[47,y+3],[68,y-5],[83,y+4],[87,y+28],[75,y+40],[49,y+38],[43,y+23]],fur);
 v+=P([[57,y+5],[76,y+5],[83,y+20],[77,y+33],[57,y+32],[52,y+17]],skin)+R(62,y+7,12,3,'#e0bd88')+R(59,y+30,19,3,'#97704d');
 for(let j=0;j<4;j++)v+=R(45+j*3,y+9+j*5,4,2,hi);
 let armX=91+(walk?stride*.75:0),armY=y+39;
 if(punch){armX=93+25*pulse;armY=y+15;}if(slam){armX=97;armY=y+32-42*pulse;}if(throwing){armX=85+18*pulse;armY=y+7-28*pulse;}if(warn){armX=94;armY=y+20-15*pulse;}
 v+=limb(79,y+7,armX,armY,22,fur,hi,lo)+block(armX-10,armY-9,21,18,skin,'#e5bc8c','#825c45')+R(armX+4,armY-5,2,9,'#815843');
 const headY=y-26+(hurt?3*pulse:0);v+=block(55,headY,33,31,fur,hi,lo)+block(65,headY+10,29,18,skin,'#e2bc8c','#805b48')+R(69,headY+7,19,5,dark)+R(71,headY+8,5,3,'#f8df9e')+R(83,headY+8,5,3,'#f8df9e')+R(73,headY+10,2,3,dark)+R(85,headY+10,2,3,dark)+R(81,headY+17,4,3,dark)+R(73,headY+23,17,3,dark);
 if(throwing&&t<.25)v+=P([[armX+2,armY-13],[armX+14,armY-22],[armX+15,armY-15],[armX+7,armY-10]],'#f2cb59');
 return v;
}
function bee(s,t){
 const q=t*2*Math.PI,pulse=Math.sin(Math.PI*t),dive=s==='dive'||s==='attack',warn=s==='warn',dead=s==='death',hurt=s==='hurt';
 const y=47+(dive?8*pulse:Math.sin(q)*3)+(dead?t*14:0),tip=dead?0:Math.sin(q*2)*20;
 let v=P([[55,y],[37,y-27-tip],[21,y-31-tip],[15,y-20-tip],[30,y-7],[53,y+8]],'#31495d')+P([[51,y-2],[34,y-24-tip],[22,y-27-tip],[20,y-20-tip],[35,y-6]],'#c6ebdf')+P([[57,y],[74,y-25+tip],[91,y-30+tip],[97,y-19+tip],[80,y-6],[63,y+7]],'#334c5c')+P([[62,y-2],[77,y-22+tip],[89,y-26+tip],[92,y-19+tip],[77,y-4]],'#e2f6df');
 v+=P([[18,y+15],[34,y+3],[59,y-2],[75,y+6],[80,y+22],[65,y+34],[35,y+31],[18,y+24],[10,y+20]],dark)+P([[21,y+15],[35,y+6],[59,y+2],[72,y+9],[76,y+22],[64,y+30],[35,y+27],[21,y+23]],'#dba936');
 for(let j=0;j<3;j++)v+=P([[32+j*13,y+6],[39+j*13,y+5],[43+j*13,y+28],[35+j*13,y+28]],'#5a4938');
 v+=block(72,y+2,31,30,'#b17c27','#f6ce6b','#6f4f31')+block(91,y+8,12,14,'#493445','#e67457','#292633')+R(98,y+10,3,6,'#ffce75')+R(80,y+10,5,6,'#493445');
 for(let j=0;j<3;j++)v+=limb(54+j*11,y+25,49+j*11+Math.sin(q+j)*5,y+39,4,'#553d34','#c59d55',dark);
 v+=limb(85,y+3,85+(warn?3:0),y-10,4,'#70533b','#d0ac62',dark)+limb(98,y+4,106,y-8,4,'#70533b','#d0ac62',dark);
 if(dive)v+=P([[100,y+24],[117,y+17],[107,y+29]],'#f6dd8d');
 if(hurt)v+=R(78,y+5,6,3,'#f5e5cd');return v;
}
function radio(s,t,phase){
 const q=t*2*Math.PI,pulse=Math.sin(Math.PI*t),move=s==='move',dead=s==='death'||s==='shutdown',hurt=s==='hurt',amp=attackState(s)?1:0;
 const bob=move?Math.abs(Math.sin(q))*3:Math.sin(q)*1.2,collapse=dead?t*12:0,y=28+bob+collapse,phaseColor=['#ffd56d','#c49bff','#ff8667'][phase-1],metal='#465465',light='#9cb4bb',shade='#283745';
 let v=limb(46,y+43,40+(move?Math.sin(q)*11:0),89,12,metal,light,shade)+block(29+(move?Math.sin(q)*11:0),88,24,8,metal,light,shade);
 v+=limb(82,y+43,87-(move?Math.sin(q)*11:0),89,12,metal,light,shade)+block(77-(move?Math.sin(q)*11:0),88,24,8,metal,light,shade);
 let lx=27,ly=y+38,rx=101,ry=y+38;
 if(s==='shockwave'){lx=28;rx=99;ly=y+35-28*pulse;ry=ly;}
 if(s==='interference_beam'||s==='sound_wave'){rx=110;ry=y+15-12*pulse;lx=26;ly=y+31;}
 if(s==='summon'){lx=18;rx=110;ly=ry=y+14-19*pulse;}
 if(s==='platform_attack'){lx=24;rx=105;ly=y+43+7*pulse;ry=ly;}
 if(s==='gravity_attack'){lx=22;rx=106;ly=ry=y+7-15*pulse;}
 if(s==='projectile_attack'){lx=27;rx=101;ly=ry=y+24-24*pulse;}
 if(s==='charge'||s==='overcharge'){rx=107+5*pulse;ry=y+31-16*pulse;lx=20;ly=y+29-16*pulse;}
 if(s==='hurt'||s==='vulnerable'){ly=y+49;ry=y+49;}
 if(move){ly=y+32+Math.sin(q)*9;ry=y+32-Math.sin(q)*9;}
 v+=limb(36,y+25,lx,ly,12,metal,light,shade)+block(lx-6,ly-6,13,12,metal,light,shade);
 v+=limb(91,y+25,rx,ry,12,metal,light,shade)+block(rx-6,ry-6,13,12,metal,light,shade);
 v+=limb(48,y+4,34+Math.sin(q)*4,y-20-amp*4*pulse,5,metal,light,shade)+limb(82,y+3,99+Math.sin(q+1)*5,y-23-amp*5*pulse,5,metal,light,shade);
 v+=R(31+Math.sin(q)*4,y-23-amp*4*pulse,7,5,phaseColor)+R(96+Math.sin(q+1)*5,y-26-amp*5*pulse,7,5,phaseColor);
 v+=block(33,y,63,56,metal,light,shade)+block(38,y+5,53,15,'#25353f','#72929e','#1b252f')+R(43,y+8,43,3,dead?'#44525c':phaseColor);
 for(let j=0;j<5;j++)v+=R(46+j*8,y+12,2,4,'#8ba3a5');
 for(const x of [41,75]){v+=block(x,y+25,17,23,'#2d3744','#6e8390','#171f2c');for(let j=0;j<4;j++)v+=R(x+4,y+29+j*4,9,2,dead?'#394652':phaseColor);}
 v+=block(59,y+25,14,19,'#383c45','#73828a','#222b36')+R(62,y+28,3,5,dead?'#56616a':'#fff2b7')+R(68,y+28,3,5,dead?'#56616a':'#fff2b7')+R(63,y+38,8,s==='laugh'?4+3*pulse:3,'#151c29');
 v+=R(40,y+51,46,2,phaseColor);
 if(phase>=2)v+=block(27,y+17,9,18,'#596d80','#c1aaff','#283745')+block(94,y+17,9,18,'#596d80','#c1aaff','#283745')+P([[89,y+7],[83,y+18],[91,y+23],[84,y+37],[88,y+23],[80,y+19]],'#23313f');
 if(phase===3)v+=P([[34,y+3],[26,y-3],[26,y+15],[34,y+20]],'#a75443')+P([[96,y+3],[104,y-3],[104,y+15],[96,y+20]],'#a75443')+R(28,y+2,4,8,'#f2b174')+R(98,y+2,4,8,'#f2b174')+P([[36,y+16],[46,y+21],[41,y+31],[50,y+37],[41,y+34],[39,y+27]],'#19242e')+R(51,y+49,10,3,'#f88a4b');
 if(dead)v+=R(44,y+9,42,8,'#283744');return v;
}
const configs={
 roca:{draw:rock,scale:.58,states:['idle','warn','run','attack','recover','hurt','death']},
 monogigante:{draw:ape,scale:.86,states:['idle','run','warn','attack','ground_slam','throw','jump','recover','hurt','death']},
 abejagigante:{draw:bee,scale:.72,states:['idle','run','warn','attack','dive','recover','hurt','death']},
 radioloco:{draw:radio,scale:1.12,states:['idle','laugh','talk','move','charge','sound_wave','shockwave','projectile_attack','interference_beam','summon','gravity_attack','platform_attack','teleport_in','teleport_out','overcharge','phase_transition','vulnerable','recovery','hurt','death','shutdown']}
};
export async function buildMountainV8(root,output){
 const dir=path.join(output,'assets/hd/v8');fs.mkdirSync(dir,{recursive:true});
 const manifest={},report={source:'Original authored procedural articulated geometry; not hand-drawn frame-by-frame; no interpolation from V7.',actors:{}};
 for(const [name,c] of Object.entries(configs)){
  const w=144,h=144,columns=12,clips={},phases=name==='radioloco'?3:1,pages=[];let total=0,unique=0;
  for(let phase=1;phase<=phases;phase++){
   const cells=[];let idx=0;
   for(const state of c.states){
    const count=state==='death'||state==='shutdown'?20:state==='phase_transition'?16:state==='run'||state==='move'?12:attackState(state)?12:8;
    const fps=state==='death'||state==='shutdown'?20/(name==='radioloco'?1.3:1.35):attackState(state)?20:state==='warn'?16:12,loop=['idle','run','move','laugh','talk'].includes(state);
    if(phase===1)clips[state]={start:idx,count,fps,loop,duration:count/fps};
    for(let i=0;i<count;i++,idx++){
     const t=loop?i/count:i/(count-1);
     cells.push('<g transform="translate('+(idx%columns*w)+' '+(Math.floor(idx/columns)*h+28)+')">'+defeatArt(name,state,t,name==='radioloco'?radio(state,t,phase):c.draw(state,t,i,count))+'</g>');
    }
   }
   // radio uses phase as fourth argument in its drawing routine.
   const rows=Math.ceil(idx/columns),width=w*columns,height=rows*h,svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" shape-rendering="crispEdges">'+cells.join('')+'</svg>';
   const {data,info}=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
   const hashes=new Set();
   for(let f=0;f<idx;f++){let n=0,edge=0;const cell=Buffer.alloc(w*h*4),x=f%columns*w,y=Math.floor(f/columns)*h;
    for(let yy=0;yy<h;yy++){const off=((y+yy)*width+x)*4;data.copy(cell,yy*w*4,off,off+w*4);for(let xx=0;xx<w;xx++)if(data[off+xx*4+3]>32){n++;if(xx===0||yy===0||xx===w-1||yy===h-1)edge++;}}
    if(n<100||edge)throw Error('V8 empty/clipped '+name+' phase '+phase+' frame '+f+' '+n+'/'+edge);
    hashes.add(createHash('sha256').update(cell).digest('hex'));
   }
   const file=name+'-phase'+phase+'.webp';
   await sharp(data,{raw:{width,height,channels:4}}).webp({lossless:true,effort:3}).toFile(path.join(dir,file));pages.push({file:'assets/hd/v8/'+file,width,height});
   total+=idx;unique+=hashes.size;
  }
  manifest[name]={width:w,height:h,columns,anchorX:64,anchorY:124,scale:c.scale,pages,animations:clips};
  report.actors[name]={phases,clips:c.states.length,cells:total,unique};
 }
 fs.writeFileSync(path.join(dir,'mountain-art-report.json'),JSON.stringify(report,null,2));
 Object.assign(manifest,await buildActorRigsV8(root,output));
 fs.writeFileSync(path.join(output,'src/mountain-v8.js'),'window.PIPO_MOUNTAIN_V8='+JSON.stringify(manifest)+';\n');
 console.log('V8 mountain art '+JSON.stringify(report.actors));
}
