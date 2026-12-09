function makePipo(){
 const palette=["#000000","#262236","#59364a","#914833","#c36d45","#f2ae69","#ffd397","#fff1c6","#4e2b32","#75443a","#b55c3e","#852f3e","#c44849","#f17a61","#fff0d1","#d8c2a9","#a5a5a1","#263b61","#3c5686","#597eac","#7ca6c9","#b8d3cf","#5b3836","#e05b48","#fbb37b","#fcf6df","#4a7b86","#8fd8d7","#dcf7e7","#b98150","#69472f"];
 const configs={idle:[12,9,1],breathe:[8,8,1],blink:[6,12,0],walk:[16,16,1],run:[16,22,1],accelerate:[8,16,0],brake:[8,16,0],turn:[8,16,0],jump_start:[6,18,0],jump_loop:[8,12,1],jump_apex:[6,12,0],fall:[8,12,1],land:[8,18,0],double_jump:[12,18,0],crouch:[8,12,0],crouch_idle:[8,8,1],stand_up:[8,12,0],slide:[12,18,0],climb:[12,15,1],attack_chancla:[16,25,0],throw_chancla:[16,25,0],attack_air:[12,20,0],stomp:[10,18,0],recover:[8,15,0],hurt:[8,18,0],knockback:[8,16,0],death:[24,16,0],talk:[12,12,1],interact:[8,12,0],point:[8,12,0],celebrate:[16,16,1],scared:[12,14,1],frozen:[8,8,1],run_rice:[16,22,1],swim_enter:[12,18,0],swim_idle:[12,12,1],swim_forward:[16,16,1],swim_fast:[16,22,1],swim_up:[12,16,1],swim_down:[12,16,1],swim_surface:[12,12,1],swim_turn:[8,16,0],swim_exit:[12,18,0],swim_jump:[12,18,0],swim_attack:[16,25,0],swim_hurt:[8,16,0],swim_death:[20,16,0],powerup:[12,16,0]};
 const N=72, cell=144, cols=20;let frames=[], animations={},overflow=0;
 const round=Math.round, sin=Math.sin, pi=Math.PI;
 function draw(state,t){
  const a=new Uint8Array(N*N);const px=(x,y,c)=>{x=round(x)+8;y=round(y)+12;if(x>=0&&x<N&&y>=0&&y<N)a[y*N+x]=c;else overflow++};
  const rect=(x,y,w,h,c)=>{x=round(x);y=round(y);w=round(w);h=round(h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(x+i,y+j,c)};
  function poly(points,c){points=points.map(([x,y])=>[round(x),round(y)]);let xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);for(let y=Math.min(...ys);y<=Math.max(...ys);y++)for(let x=Math.min(...xs);x<=Math.max(...xs);x++){let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){let [xi,yi]=points[i],[xj,yj]=points[j];if((yi>y+.5)!=(yj>y+.5)&&(x+.5<(xj-xi)*(y+.5-yi)/(yj-yi)+xi))inside=!inside}if(inside)px(x,y,c)}}
  function limb(x,y,x2,y2,w,c,hi){let dx=x2-x,dy=y2-y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;const shape=(ww)=>[[x+nx*ww,y+ny*ww],[x2+nx*ww,y2+ny*ww],[x2-nx*ww,y2-ny*ww],[x-nx*ww,y-ny*ww]];poly(shape(w/2+1),1);poly(shape(w/2),c);poly([[x+nx*w/2,y+ny*w/2],[x2+nx*w/2,y2+ny*w/2],[x2+nx*(w/2-1),y2+ny*(w/2-1)],[x+nx*(w/2-1),y+ny*(w/2-1)]],hi)}
  function head(x,y,expression,angle=0){const p=(v,c)=>poly(v.map(([i,j])=>[x+i,y+j]),c),r=(i,j,w,h,c)=>rect(x+i,y+j,w,h,c);
   p([[-8,-8],[-5,-12],[5,-12],[10,-8],[11,-2],[9,5],[5,8],[-4,8],[-8,5],[-10,-1]],1);
   p([[-7,-5],[-3,-9],[6,-9],[9,-5],[10,0],[8,5],[4,7],[-4,7],[-7,4]],4);
   p([[-5,-6],[5,-8],[8,-5],[9,1],[6,5],[-1,6],[-3,4],[-5,1]],5);
   r(-4,-5,8,2,6);r(5,1,4,2,6);r(-5,4,2,2,3);
   p([[-9,-6],[-8,-10],[-5,-12],[-4,-14],[-1,-12],[3,-14],[5,-12],[8,-12],[10,-8],[9,-4],[6,-6],[3,-4],[-1,-6],[-3,-3],[-6,-3],[-6,2],[-9,0]],8);
   p([[-7,-9],[-4,-11],[-1,-10],[2,-12],[5,-10],[7,-10],[8,-7],[4,-8],[1,-7],[-3,-8]],9);
   r(-4,-10,3,1,10);r(2,-11,2,1,10);r(-7,-1,3,4,3);r(-6,0,2,2,5);
   if(expression==="closed"||expression==="dead"){r(2,-1,5,1,1);if(expression==="dead")r(4,-2,1,3,1)}
   else {r(2,-3,6,5,1);r(3,-2,4,3,25);r(6,-2,2,3,17);r(6,-2,1,1,25);r(2,-4,5,1,8)}
   if(expression==="talk"||expression==="scared"){r(4,3,4,3,2);r(5,3,2,1,25)}else if(expression==="angry"){r(2,-4,4,1,1);r(4,4,4,1,2)}else {r(4,4,3,1,2);r(7,3,1,1,2)}
   r(8,0,2,2,6);
  }
  function shoe(x,y){poly([[x-3,y-4],[x+1,y-4],[x+3,y-2],[x+5,y-2],[x+5,y+1],[x-4,y+1],[x-4,y-2]],1);rect(x-3,y-3,5,3,12);rect(x+1,y-2,3,2,13);rect(x-3,y,7,1,15);rect(x-2,y-2,3,1,25)}
  function hand(x,y){rect(x-2,y-2,5,5,1);rect(x-1,y-1,3,3,5);px(x,y-1,6)}
  function slipper(x,y,tilt=0){poly([[x-3,y-2],[x+4,y-2+tilt],[x+7,y+tilt],[x+6,y+3+tilt],[x-3,y+2]],1);poly([[x-2,y-1],[x+4,y-1+tilt],[x+6,y+1+tilt],[x+5,y+2+tilt],[x-2,y+1]],29);rect(x,y-1,2,3,30);px(x+4,y,24)}
  const q=t*2*pi,step=sin(q),opp=sin(q+pi),pulse=sin(pi*t),moving=/^(walk|run|run_rice|accelerate|brake)$/.test(state),fast=/run|accelerate/.test(state),swim=state.startsWith("swim_")&&!/enter|exit|jump/.test(state),dead=state.includes("death"),low=/crouch|slide|stand_up/.test(state),jump=/jump|fall|stomp/.test(state),attack=/attack|throw/.test(state);
  let x=22,y=25,bob=moving?Math.abs(step)*-2:sin(q)*1.1,lean=fast?2:0,expr=state==="blink"&&t>.15&&t<.8?"closed":dead?"dead":state==="talk"&&sin(q*2)>0?"talk":state==="scared"?"scared":attack?"angry":state==="hurt"?"closed":"normal";
  if(swim){
   let cx=23,cy=24+(state==="swim_up"?-3:state==="swim_down"?3:sin(q)*2),kick=dead?0:sin(q)*4;
   if(state==="swim_turn")cx+=sin(pi*t)*2;if(state==="swim_hurt")cx-=4*pulse;if(state==="swim_death")cy+=t*5;
   limb(cx-5,cy+2,cx-13,cy+5+kick,4,17,19);limb(cx-6,cy+4,cx-16,cy+6-kick,4,18,19);shoe(cx-15,cy+6+kick);shoe(cx-17,cy+7-kick);
   poly([[cx-9,cy-5],[cx+5,cy-7],[cx+10,cy-1],[cx+4,cy+7],[cx-9,cy+6]],1);poly([[cx-7,cy-4],[cx+4,cy-5],[cx+8,cy-1],[cx+3,cy+5],[cx-7,cy+5]],14);rect(cx-5,cy+3,9,2,15);rect(cx-8,cy-7,8,5,12);rect(cx-7,cy-6,4,1,13);rect(cx+1,cy-4,2,9,12);
   let hx=cx+8,hy=cy-5;head(hx,hy,expr);
   const reach=state==="swim_attack"?8*pulse:0,arm=dead?0:step*5*(state==="swim_idle"?.45:1);
   limb(cx+4,cy+3,cx+10+reach,cy+6+arm,4,4,6);hand(cx+10+reach,cy+6+arm);
   if(state==="swim_attack")slipper(cx+13+reach,cy+6+arm);
   return a;
  }
  if(low)y+=state==="stand_up"?8*(1-t):state==="crouch"?8*Math.min(1,t*2):7;
  if(state==="land")y+=5*pulse;if(state==="jump_apex")lean=2*pulse;if(state==="jump_start")y+=4*(1-t);if(jump&&state!=="jump_start")y-=3+2*pulse;
  if(state==="hurt"||state==="knockback"){x-=3*pulse;lean=-3}
  if(state==="turn")lean=-2+4*t;if(state==="brake")lean=-2;
  if(state==="swim_enter")y+=3*pulse;if(state==="swim_exit")y-=3*pulse;
  y+=bob;
  if(dead&&t>.38){
   const k=Math.min(1,(t-.38)/.42),cx=22+3*k,cy=31+5*k;
   limb(cx-5,cy,cx-12,cy+5,5,17,19);limb(cx-6,cy+2,cx-15,cy+3,5,18,19);shoe(cx-14,cy+6);shoe(cx-17,cy+4);
   poly([[cx-7,cy-6],[cx+5,cy-5],[cx+8,cy+1],[cx+3,cy+6],[cx-8,cy+4]],1);poly([[cx-6,cy-4],[cx+4,cy-4],[cx+6,cy+1],[cx+2,cy+4],[cx-7,cy+3]],14);rect(cx-7,cy-7,8,4,12);rect(cx-6,cy-6,5,1,13);limb(cx+2,cy+1,cx+8,cy+6,4,4,6);hand(cx+8,cy+6);head(cx+9,cy-6,expr);return a;
  }
  if(dead){y+=t*11;lean=-5*t}
  const hip=y+9,foot=43,amp=fast?7:5,s1=moving?step*amp:0,s2=moving?opp*amp:0;
  let f1=foot-(moving?Math.max(0,step)*5:0),f2=foot-(moving?Math.max(0,opp)*5:0);
  if(jump&&state!=="jump_start"){f1=foot-5-3*pulse;f2=foot-2-4*pulse}
  if(state==="climb"){f1=foot-3-5*Math.max(0,step);f2=foot-3-5*Math.max(0,opp)}
  if(state==="slide"){f1=43;f2=43}
  const knee1=x-3+s1*.55+(low?3:0),knee2=x+3+s2*.55+(low?4:0);
  limb(x-3,hip,knee1,Math.min(f1-3,hip+5),5,17,18);limb(knee1,Math.min(f1-3,hip+5),x-3+s1-(low?2:0),f1-2,4,17,19);shoe(x-3+s1-(low?2:0),f1);
  limb(x+3,hip,knee2,Math.min(f2-3,hip+5),5,18,19);limb(knee2,Math.min(f2-3,hip+5),x+3+s2+(low?2:0),f2-2,4,18,20);shoe(x+3+s2+(low?2:0),f2);
  const tx=x+lean;
  poly([[tx-8,y-5],[tx-11,y-1],[tx-11,y+8],[tx-7,y+12],[tx-3,y+11],[tx-3,y-5]],1);poly([[tx-8,y-4],[tx-10,y],[tx-10,y+7],[tx-7,y+10],[tx-4,y+9],[tx-4,y-4]],11);rect(tx-9,y,3,7,12);rect(tx-8,y+1,1,5,13);
  let rearX=tx-8-(moving?s1*.7:0),rearY=y+7+(moving?Math.abs(s1)*.35:0);if(state==="climb"){rearX=tx-7;rearY=y-5-step*5}if(state==="celebrate"||state==="powerup"){rearX=tx-9;rearY=y-8-pulse*3}
  limb(tx-5,y,rearX,rearY,4,3,5);hand(rearX,rearY);
  poly([[tx-6,y-6],[tx+5,y-6],[tx+8,y-2],[tx+7,y+9],[tx+5,y+11],[tx-6,y+11],[tx-8,y+7],[tx-8,y-2]],1);poly([[tx-5,y-5],[tx+4,y-5],[tx+6,y-2],[tx+5,y+9],[tx-5,y+9],[tx-7,y+6],[tx-7,y-1]],14);
  rect(tx-5,y+6,10,3,15);rect(tx-3,y-4,2,12,12);rect(tx+3,y-4,2,9,11);rect(tx-1,y+1,4,3,18);px(tx+1,y+1,20);rect(tx-4,y+9,9,2,17);
  rect(tx-2,y-9,5,4,3);rect(tx-1,y-8,3,3,5);
  let ax=tx+6+(moving?s1*.75:0),ay=y+7+(moving?Math.abs(s1)*.35:0);
  if(attack){const strike=Math.max(0,sin(pi*Math.min(1,t*1.3)));ax=tx+7+12*strike;ay=y-1-5*strike;if(t<.2){ax=tx+3;ay=y-7}}
  if(state==="interact"||state==="point"||state==="talk"){ax=tx+10+2*pulse;ay=y+1-3*step}
  if(state==="celebrate"||state==="powerup"||state==="scared"){ax=tx+9;ay=y-10-4*pulse}
  if(state==="climb"){ax=tx+7;ay=y-6+step*5}
  if(state==="frozen"){ax=tx+7;ay=y+7} if(state==="recover"){ax=tx+7+7*(1-t);ay=y+7-8*(1-t)}
  if(state==="stomp"){ax=tx+8;ay=y+3}
  limb(tx+5,y,ax,ay,4,4,6);hand(ax,ay);
  if(attack&&!(state==="throw_chancla"&&t>.35))slipper(ax+2,ay-2,t<.2?-2:1);
  head(tx+2,y-12,expr);
  return a;
 }
 for(const [state,[count,fps,loop]] of Object.entries(configs)){const start=frames.length;for(let i=0;i<count;i++)frames.push(draw(state,loop?i/count:i/(count-1)));animations[state]={start,count,fps,loop:!!loop,duration:count/fps};}
 const rows=Math.ceil(frames.length/cols),w=cols*cell,h=rows*cell,raw=new Uint8Array(w*h);
 let edge=0,empty=0,unique=new Set(),bounds=[];
 for(let n=0;n<frames.length;n++){const f=frames[n];let x0=N,y0=N,x1=-1,y1=-1;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=f[y*N+x];if(!c)continue;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);if(x===0||x===N-1||y===0||y===N-1)edge++;const ox=n%cols*cell+x*2,oy=Math.floor(n/cols)*cell+y*2;raw[oy*w+ox]=raw[oy*w+ox+1]=raw[(oy+1)*w+ox]=raw[(oy+1)*w+ox+1]=c}if(x1<0)empty++;bounds.push([x0*2,y0*2,(x1-x0+1)*2,(y1-y0+1)*2]);unique.add(Array.from(f).join(","))}
 return {palette,configs,frames,raw,w,h,cell,cols,animations,bounds,edge,empty,overflow,unique:unique.size};
}
function encodePNG(raw,w,h,palette){
 const bytes=[],u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255],crc=a=>{let c=-1;for(let x of a){c^=x;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^-1)>>>0;};
 function chunk(name,data){let a=Array.from(name,x=>x.charCodeAt(0)).concat(Array.from(data));bytes.push(...u32(data.length));for(let b of a)bytes.push(b);bytes.push(...u32(crc(a)))}
 bytes.push(137,80,78,71,13,10,26,10);chunk("IHDR",[...u32(w),...u32(h),8,3,0,0,0]);chunk("PLTE",palette.flatMap(c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]));chunk("tRNS",[0,...palette.slice(1).map(()=>255)]);
 const scan=new Uint8Array((w+1)*h);for(let y=0;y<h;y++)scan.set(raw.subarray(y*w,(y+1)*w),y*(w+1)+1);
 const z=[0x78,0x01];let bit=0,nb=0;function bits(v,n){bit|=v<<nb;nb+=n;while(nb>=8){z.push(bit&255);bit>>>=8;nb-=8}}
 const rev=(v,n)=>{let r=0;for(let i=0;i<n;i++)r=(r<<1)|((v>>i)&1);return r};
 function lit(v){if(v<144)bits(rev(v+48,8),8);else if(v<256)bits(rev(v-144+400,9),9);else if(v<280)bits(rev(v-256,7),7);else bits(rev(v-280+192,8),8)}
 const lb=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],le=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],db=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],de=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
 bits(1,1);bits(1,2);const last=new Int32Array(32768).fill(-1);
 const hash=i=>((scan[i]*251+scan[i+1])*251+scan[i+2])&32767;
 let i=0;while(i<scan.length){let best=0,dist=0;if(i+2<scan.length){let key=hash(i),prev=last[key];for(const j of [prev,i-1,i-w-1,i-2*(w+1)]){if(j<0||i-j>32768)continue;let n=0;while(n<258&&i+n<scan.length&&scan[j+n]===scan[i+n])n++;if(n>best){best=n;dist=i-j}}}
 if(best>=3){let k=lb.length-1;while(lb[k]>best)k--;lit(257+k);bits(best-lb[k],le[k]);let d=db.length-1;while(db[d]>dist)d--;bits(rev(d,5),5);bits(dist-db[d],de[d]);for(let k=0;k<best;k++)if(i+k+2<scan.length)last[hash(i+k)]=i+k;i+=best;}else{lit(scan[i]);if(i+2<scan.length)last[hash(i)]=i;i++}}
 lit(256);if(nb)z.push(bit&255);let s1=1,s2=0;for(let v of scan){s1=(s1+v)%65521;s2=(s2+s1)%65521}z.push(...u32(((s2<<16)|s1)>>>0));chunk("IDAT",z);chunk("IEND",[]);return new Uint8Array(bytes);
}
export {makePipo,encodePNG};
