function makeCaiman(){
 const W=96,H=48,cols=8,palette=["#000000","#291c1a","#563825","#85512a","#b87737","#d6a14c","#f1cb75","#fff1b5","#593e28","#9c713a","#e7b960","#f8ebd0","#251c18","#c85d43","#e99562","#654b31"];
 const configs={idle:[8,8,true],walk:[8,12,true],bite_warn:[6,12,false],tail_warn:[6,12,false],bite:[12,20,false],tail_attack:[12,20,false],recover:[6,10,false],hurt:[4,16,false],death:[8,8,false]};
 const frames=[],animations={},attackBoxes={bite:[],tail_attack:[]};let edge=0,overflow=0;
 function draw(state,i,n){
  const a=new Uint8Array(W*H),t=i/(n-1),wave=Math.sin(i/n*Math.PI*2),move=state==="walk",bite=state==="bite",tail=state==="tail_attack",warn=state.endsWith("_warn"),dead=state==="death",hurt=state==="hurt";
  const pt=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H){overflow++;return}a[y*W+x]=c};
  const rect=(x,y,w,h,c)=>{for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++)pt(x+xx,y+yy,c)};
  const poly=(ps,c)=>{ps=ps.map(([x,y])=>[Math.round(x),Math.round(y)]);for(let y=Math.min(...ps.map(v=>v[1]));y<=Math.max(...ps.map(v=>v[1]));y++)for(let x=Math.min(...ps.map(v=>v[0]));x<=Math.max(...ps.map(v=>v[0]));x++){let inside=false;for(let k=0,j=ps.length-1;k<ps.length;j=k++){let [u,v]=ps[k],[s,z]=ps[j];if((v>y+.5)!=(z>y+.5)&&x+.5<(s-u)*(y+.5-v)/(z-v)+u)inside=!inside}if(inside)pt(x,y,c)}};
  const oval=(cx,cy,rx,ry,c)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)pt(x,y,c)};
  const jaw=[0,3,6,10,12,9,5,1,0,0,0,0],reach=[0,1,2,4,6,7,7,6,4,2,1,0],swing=[0,3,5,8,11,13,11,8,5,3,1,0];
  let bob=move?Math.round(Math.abs(wave)*2):state==="idle"?Math.round(wave):warn?Math.round(t*3):0;
  if(dead)bob=Math.round(t*7);if(hurt)bob=Math.round(Math.sin(t*Math.PI)*3);
  let headX=64+(bite?reach[i]:warn&&state==="bite_warn"?-Math.round(t*3):0)-(hurt?Math.round(Math.sin(t*Math.PI)*4):0);
  let headY=26+bob-(bite?Math.round(jaw[i]/3):0)+(dead?2:0);
  let tailTip=11-(tail?swing[i]:0)+(tail?4:0);tailTip=Math.max(3,tailTip);
  let tailY=29+bob+(tail?Math.round(Math.sin(i/11*Math.PI*2)*9):state==="tail_warn"?-Math.round(t*11):Math.round(wave*3));
  if(dead)tailY=38-Math.round((1-t)*4);
  // Four individually articulated short legs behind the body.
  for(let k=0;k<2;k++){
   let fx=34+k*22,dx=move?Math.round(Math.sin(i/n*Math.PI*2+k*Math.PI)*5):0;
   let fy=41-(move?Math.round(Math.max(0,Math.sin(i/n*Math.PI*2+k*Math.PI))*4):0);
   if(dead)fx-=Math.round(t*3);
   poly([[fx-5,30+bob],[fx+5,31+bob],[fx+dx+4,fy-4],[fx+dx+7,fy-2],[fx+dx+6,fy],[fx+dx-5,fy],[fx+dx-6,fy-3]],1);
   poly([[fx-3,32+bob],[fx+3,32+bob],[fx+dx+2,fy-4],[fx+dx+5,fy-2],[fx+dx-3,fy-1],[fx+dx-4,fy-3]],3);
   rect(fx+dx+3,fy-2,2,1,6);
  }
  // Thick flexible tail, low oval body, golden belly and ridged back.
  poly([[33,24+bob],[23,25+bob],[tailTip+8,tailY-4],[tailTip,tailY-2],[tailTip+2,tailY+2],[tailTip+10,tailY+4],[27,35+bob],[38,34+bob]],1);
  poly([[33,26+bob],[23,27+bob],[tailTip+8,tailY-2],[tailTip+2,tailY],[tailTip+11,tailY+2],[27,33+bob],[36,32+bob]],4);
  poly([[32,29+bob],[tailTip+9,tailY+1],[tailTip+13,tailY+2],[33,34+bob]],3);
  oval(46,29+bob,19,Math.max(6,11-(dead?Math.round(t*5):0)),1);oval(46,28+bob,17,Math.max(5,9-(dead?Math.round(t*4):0)),4);
  oval(47,32+bob,15,Math.max(2,5-(dead?Math.round(t*3):0)),5);rect(38,31+bob,14,2,6);
  for(let k=0;k<5;k++){let x=29+k*6,y=20+bob-Math.round(Math.sin(k/4*Math.PI)*3);poly([[x-2,y+3],[x,y-3],[x+4,y+3]],1);poly([[x,y+2],[x+1,y-1],[x+3,y+2]],5);}
  for(let k=0;k<5;k++){let x=35+k*5,y=25+bob+(k%2)*2;rect(x,y,3,2,3);pt(x,y,6)}
  // Distinct head and opening lower jaw; teeth are part of the sprite.
  let open=bite?jaw[i]:state==="bite_warn"?Math.round(t*4):0;
  let snout=headX+15;let lowerY=Math.min(40,headY+6+open);
  poly([[headX-9,headY-6],[headX-3,headY-13],[headX+5,headY-12],[headX+8,headY-5],[snout,headY-4],[snout+2,headY+1],[snout,headY+5],[headX+4,headY+5],[headX-5,headY+8],[headX-10,headY+2]],1);
  poly([[headX-8,headY-5],[headX-2,headY-11],[headX+4,headY-10],[headX+7,headY-3],[snout,headY-2],[snout,headY+3],[headX+3,headY+3],[headX-5,headY+6]],4);
  rect(headX+7,headY-2,8,2,5);rect(snout-2,headY-3,2,2,1);
  poly([[headX-7,headY+2],[headX+3,headY+4],[snout+1,lowerY-3],[snout+1,lowerY],[headX+9,Math.min(41,lowerY+2)],[headX-3,headY+9]],1);
  poly([[headX-5,headY+4],[headX+3,headY+6],[snout-1,lowerY-2],[snout-1,lowerY-1],[headX+9,Math.min(40,lowerY)],[headX-2,headY+8]],6);
  if(open>3){poly([[headX+1,headY+4],[snout,headY+4],[snout-1,lowerY-3],[headX+3,headY+7]],12);for(let k=0;k<4;k++){let x=headX+4+k*3;rect(x,headY+4,2,2,11);}for(let k=0;k<3;k++){let x=headX+7+k*3;let y=Math.round(headY+7+(lowerY-3-headY-7)*(k+1)/3);rect(x,y,2,1,11);}}
  else for(let k=0;k<4;k++)pt(headX+4+k*3,headY+5,11);
  oval(headX,headY-7,5,5,1);oval(headX,headY-7,4,4,6);
  if(dead||hurt&&i===1||state==="idle"&&i===6){rect(headX-2,headY-7,5,1,1);if(dead)rect(headX,headY-9,1,5,1);}
  else{oval(headX+1,headY-7,2,3,12);pt(headX+1,headY-8,11);if(warn||bite||tail)poly([[headX-4,headY-11],[headX+4,headY-8],[headX+4,headY-10],[headX-4,headY-13]],1);}
  // Foreground feet, toe highlights and changing step positions.
  for(let k=0;k<2;k++){let x=38+k*19,phase=Math.sin(i/n*Math.PI*2+k*Math.PI+Math.PI*.6),dx=move?Math.round(phase*5):0,y=41-(move?Math.round(Math.max(0,phase)*4):0);if(dead){x-=Math.round(t*5);y=41;}
   poly([[x-4,30+bob],[x+4,31+bob],[x+dx+3,y-4],[x+dx+7,y-2],[x+dx+6,y],[x+dx-5,y],[x+dx-5,y-4]],1);
   poly([[x-2,32+bob],[x+2,33+bob],[x+dx+2,y-3],[x+dx+5,y-2],[x+dx-3,y-1],[x+dx-3,y-3]],4);rect(x+dx+2,y-2,3,1,6);
  }
  if(bite)attackBoxes.bite.push({x:headX+4-48,y:headY-4-42,w:snout+2-(headX+4),h:Math.max(6,lowerY+2-(headY-4))});
  if(tail)attackBoxes.tail_attack.push({x:tailTip-48,y:Math.min(tailY-4,28+bob)-42,w:28-tailTip,h:Math.max(tailY+4,34+bob)-Math.min(tailY-4,28+bob)});
  return a;
 }
 for(const [state,[count,fps,loop]] of Object.entries(configs)){const start=frames.length;for(let i=0;i<count;i++)frames.push(draw(state,i,count));animations[state]={frames:Array.from({length:count},(_,i)=>start+i),fps,loop};}
 const width=cols*W,height=Math.ceil(frames.length/cols)*H,raw=new Uint8Array(width*height);
 for(let i=0;i<frames.length;i++){const f=frames[i];for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=f[y*W+x];if(v&&(x===0||x===W-1||y===0||y===H-1))edge++;raw[(Math.floor(i/cols)*H+y)*width+i%cols*W+x]=v;}}
 return {W,H,cols,palette,frames,animations,attackBoxes,width,height,raw,edge,overflow};
}
function png(raw,w,h,palette){
 const bytes=[],u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255],crc=a=>{let c=-1;for(let x of a){c^=x;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^-1)>>>0};
 function chunk(name,data){let a=Array.from(name,x=>x.charCodeAt(0)).concat(Array.from(data));bytes.push(...u32(data.length));for(let b of a)bytes.push(b);bytes.push(...u32(crc(a)))}
 bytes.push(137,80,78,71,13,10,26,10);chunk("IHDR",[...u32(w),...u32(h),8,3,0,0,0]);chunk("PLTE",palette.flatMap(c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]));chunk("tRNS",[0,...palette.slice(1).map(()=>255)]);
 const scan=new Uint8Array((w+1)*h);for(let y=0;y<h;y++)scan.set(raw.subarray(y*w,(y+1)*w),y*(w+1)+1);
 const z=[0x78,0x01];let bit=0,nb=0;function bits(v,n){bit|=v<<nb;nb+=n;while(nb>=8){z.push(bit&255);bit>>>=8;nb-=8}}
 const rev=(v,n)=>{let r=0;for(let i=0;i<n;i++)r=(r<<1)|((v>>i)&1);return r};
 function lit(v){if(v<144)bits(rev(v+48,8),8);else if(v<256)bits(rev(v-144+400,9),9);else if(v<280)bits(rev(v-256,7),7);else bits(rev(v-280+192,8),8)}
 const lb=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],le=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],db=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],de=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
 bits(1,1);bits(1,2);const last=new Int32Array(32768).fill(-1),hash=i=>((scan[i]*251+scan[i+1])*251+scan[i+2])&32767;
 let i=0;while(i<scan.length){let best=0,dist=0;if(i+2<scan.length){let key=hash(i),prev=last[key];for(const j of [prev,i-1,i-w-1]){if(j<0||i-j>32768)continue;let n=0;while(n<258&&i+n<scan.length&&scan[j+n]===scan[i+n])n++;if(n>best){best=n;dist=i-j}}}
 if(best>=3){let k=lb.length-1;while(lb[k]>best)k--;lit(257+k);bits(best-lb[k],le[k]);let d=db.length-1;while(db[d]>dist)d--;bits(rev(d,5),5);bits(dist-db[d],de[d]);for(let k=0;k<best;k++)if(i+k+2<scan.length)last[hash(i+k)]=i+k;i+=best;}else{lit(scan[i]);if(i+2<scan.length)last[hash(i)]=i;i++}}
 lit(256);if(nb)z.push(bit&255);let s1=1,s2=0;for(let v of scan){s1=(s1+v)%65521;s2=(s2+s1)%65521}z.push(...u32(((s2<<16)|s1)>>>0));chunk("IDAT",z);chunk("IEND",[]);return new Uint8Array(bytes);
}
export {makeCaiman,png};
