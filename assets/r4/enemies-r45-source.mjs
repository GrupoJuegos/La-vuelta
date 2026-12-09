function makeEnemies(){
 const palette=["#000000","#30222c","#553b39","#9b6440","#d79550","#f5c775","#fff0c4","#fdf8e7","#8a3738","#cf5545","#ee8962","#f8db64","#3b6338","#629342","#9dc15c","#d7e8a3","#284e59","#4c8790","#85c5bf","#c2eeeb","#444754","#777b85","#afb4b9","#e2dcd3","#6c4e81","#b284c3","#66c8ee","#ff8ed0","#212f48","#365e85","#6798ba","#f0ae39"];
 const spec={gallina:[32,32,"peck"],perro:[40,40,"bite"],cangrejo:[24,24,"claw"],motorista:[64,40,"charge"],mono:[32,32,"steal"],iguana:[32,24,"tail"],serpiente:[32,24,"bite"],abeja:[24,24,"dive"],planta:[24,24,"stretch"],lata:[24,24,"charge"],botella:[24,32,"charge"],cocodrilo:[48,32,"water_bite"],roca:[32,32,"drop","roll"],monogigante:[64,64,"punch","slam","throw"],abejagigante:[48,48,"dive"],gallinagigante:[96,96,"jump","eggs","flap"],radioloco:[100,96,"sound_wave","shockwave","projectile_attack","charge","interference_beam","summon","platform_attack","gravity_attack","teleport_in","overcharge"]};
 const groups=[["gallina","perro","cangrejo","motorista"],["mono","iguana","serpiente","abeja","planta"],["lata","botella","cocodrilo","roca"],["monogigante","abejagigante"],["gallinagigante"],["radioloco"]];
 let overflow=0,edges=0;const pages=[],actors={},geometry={};
 function draw(name,state,i,n,W,H,A,phase=1){
  const [w,h]=spec[name],sx=w/64,sy=h/48,raw=new Uint8Array(W*H),t=i/Math.max(1,n-1),q=i/n*Math.PI*2,walk=state==="walk",warn=state.startsWith("warn_"),k=warn?state.slice(5):state,atk=spec[name].slice(2).includes(state),dead=state==="death",hurt=state==="hurt";
  const v=atk?Math.sin(Math.PI*t):0,b=dead?8*t:walk?-Math.abs(Math.sin(q))*2:state==="idle"?Math.sin(q):warn?3*t:hurt?3*Math.sin(Math.PI*t):0,L=atk?7*v:warn?-5*t:hurt?-5*Math.sin(Math.PI*t):0,step=walk?Math.sin(q):0;let box=null;
  const xy=(x,y)=>[Math.round(W/2+x*sx),Math.round(A+y*sy)];
  const px=(x,y,c)=>{if(x<0||y<0||x>=W||y>=H){overflow++;return}raw[y*W+x]=c};
  function r(x,y,w,h,c){const [a,b]=xy(x,y),[d,e]=xy(x+w,y+h);for(let yy=b;yy<Math.max(b+1,e);yy++)for(let xx=a;xx<Math.max(a+1,d);xx++)px(xx,yy,c);}
  function o(x,y,rx,ry,c){const [a,b]=xy(x,y),u=Math.max(1,Math.round(rx*sx)),v=Math.max(1,Math.round(ry*sy));for(let yy=b-v;yy<=b+v;yy++)for(let xx=a-u;xx<=a+u;xx++)if(((xx-a)/u)**2+((yy-b)/v)**2<=1)px(xx,yy,c);}
  function e(x,y,rx,ry,c,hi){o(x,y,rx,ry,1);o(x,y,Math.max(1,rx-2),Math.max(1,ry-2),c);if(hi!==undefined)o(x-rx*.18,y-ry*.35,rx*.5,ry*.22,hi);}
  function poly(ps,c){const a=ps.map(p=>xy(...p));for(let y=Math.min(...a.map(p=>p[1]));y<=Math.max(...a.map(p=>p[1]));y++)for(let x=Math.min(...a.map(p=>p[0]));x<=Math.max(...a.map(p=>p[0]));x++){let b=false;for(let i=0,j=a.length-1;i<a.length;j=i++){let [u,v]=a[i],[s,z]=a[j];if((v>y+.5)!=(z>y+.5)&&x+.5<(s-u)*(y+.5-v)/(z-v)+u)b=!b;}if(b)px(x,y,c);}}
  function limb(x,y,u,z,th,c){let d=Math.hypot(u-x,z-y)||1,nx=-(z-y)/d,ny=(u-x)/d;poly([[x+nx*th,y+ny*th],[u+nx*th,z+ny*th],[u-nx*th,z-ny*th],[x-nx*th,y-ny*th]],1);if(th>1)poly([[x+nx*(th-1),y+ny*(th-1)],[u+nx*(th-1),z+ny*(th-1)],[u-nx*(th-1),z-ny*(th-1)],[x-nx*(th-1),y-ny*(th-1)]],c);e(u,z,th,th,c);}
  function eye(x,y,z=5){o(x,y,z,z,1);o(x,y,z-1,z-1,7);if(dead)r(x-z+1,y,2*z-2,1,1);else{o(x+1,y,z*.43,z*.6,1);r(x+1,y-2,1,1,7);if(warn||atk)poly([[x-z,y-z],[x+z,y-z+3],[x+z,y-z+1],[x-z,y-z-1]],1);}}
  function feet(xs,c,y=-15){for(let j=0;j<xs.length;j++){let x=xs[j],d=walk?Math.sin(q+j*Math.PI)*7:0,z=-5-(walk?Math.max(0,Math.sin(q+j*Math.PI))*5:0);limb(x,y+b,x+d,z,4,c);e(x+d+3,z+1,5,2,c,5)}}
  function hit(x,y,w,h){let [a,b]=xy(x,y),[d,f]=xy(x+w,y+h);box={x:a-W/2,y:b-A,w:Math.max(1,d-a+1),h:Math.max(1,f-b+1)};}
  if(name==="gallina"||name==="gallinagigante"){
   const big=name==="gallinagigante",x=L+(k==="peck"?9*v:0),y=-29+b+(k==="peck"?9*v:0);feet([-8,9],31);poly([[-18,-22+b],[-32,-36+b],[-26,-13+b],[-9,-10+b]],1);poly([[-19,-22+b],[-29,-31+b],[-24,-15+b]],23);e(-4,-19+b,24,16,23,7);e(-9,-19+b,big?17:13,9,21,23);if(big&&(k==="flap"||k==="eggs"))limb(-12,-23+b,-30,-25-15*v,8,23);
   e(14+x,y,14,15,23,7);for(let j=0;j<3;j++)e(6+x+j*6,y-15-(j===1?4:0),4,6,9,10);eye(19+x,y-4);let bx=26+x,by=y+2,ext=k==="peck"?10*v:0;poly([[bx-3,by-5],[bx+11+ext,by],[bx-3,by+5]],1);poly([[bx-2,by-3],[bx+8+ext,by],[bx-2,by+3]],11);e(bx-4,by+6,4,5,9);if(k==="eggs"&&atk&&i<5)e(5,-10+b,5,7,7,23);hit(bx-3,by-5,14+ext,10);
  }else if(name==="perro"){
   feet([-17,-5,13,22],3,-17);limb(-22,-22+b,-31,-35+step*4,4,3);e(-3,-20+b,26,15,4,5);let x=15+L+6*v,y=-31+b,g=atk?8*v:warn?3:0;e(x,y,15,14,4,5);e(x-10,y-6,6,12,3,4);eye(x+5,y-4);e(x+13,y+5,13,7,5,6);e(x+12,y+9+g,11,4,3,5);if(g>2){r(x+3,y+5,18,g,1);for(let j=0;j<4;j++)r(x+5+j*4,y+5,2,2,7)}e(x+23,y+2,4,4,1);hit(x+6,y+1,22,12+g);
  }else if(name==="cangrejo"){
   for(let j=0;j<3;j++){limb(-12,-14,-28+j*5,-4+step*(j%2?3:-3),3,9);limb(10,-14,24-j*4,-4-step*(j%2?3:-3),3,9)}e(0,-19+b,24,17,9,10);for(const x of [-8,9]){limb(x,-29+b,x,-39+b,3,9);eye(x,-39+b);}
   for(const s of [-1,1]){let x=s*(23+(s===1?13*v:0)),y=-22+b-(warn?5:0),g=s===1?8*v:3;limb(s*17,-15+b,x,y,4,9);e(x,y,9,8,9,10);poly([[x,y-7],[x+s*(10+g),y-10],[x+s*(8+g),y-2],[x,y]],9);poly([[x,y+6],[x+s*(10+g),y+7],[x+s*(8+g),y+1],[x,y]],10);if(s===1)hit(x-3,y-10,14+g,18)}
  }else if(name==="motorista"){
   for(const x of [-22,22]){e(x,-13,12,12,20,21);e(x,-13,6,6,22);let a=walk||atk?i*1.7:0;limb(x,-13,x+Math.cos(a)*7,-13+Math.sin(a)*7,1,23)}
   poly([[-27,-21],[-12,-29],[7,-25],[23,-22],[32,-13],[19,-9],[-5,-13],[-22,-13]],1);poly([[-24,-20],[-12,-26],[7,-22],[22,-20],[28,-14],[15,-12],[-20,-15]],9);r(-10,-22,20,4,23);let x=-3+L,y=-36+b;limb(-9,-24,x,y+8,7,29);limb(x,y+7,16,-25,4,29);e(x,y,11,11,8,10);r(x+3,y-5,11,6,16);r(x+5,y-4,7,2,26);e(27,-20,6,5,11,7);hit(18,-26,16,22);if(atk)for(let j=0;j<3;j++)r(-36-j*4,-10-j*3,3,2,21);
  }else if(name==="mono"||name==="monogigante"){
   const big=name==="monogigante",x=L,y=-31+b;feet([-9,9],3);if(!big){limb(-18,-20,-31,-15+step*4,4,3);limb(-31,-15+step*4,-29,-30+step*5,3,3)}e(0,-18+b,big?24:19,17,3,4);e(1,-17+b,11,10,5,6);e(x,y,big?20:17,15,3,4);e(x-15,y,5,7,4);e(x+13,y,5,7,4);e(x+3,y+2,12,10,5,6);eye(x+7,y-4);r(x+6,y+7,7,2,1);
   let ax=17+v*(big?24:16),ay=-16+b-(k==="throw"?v*23:0);if(k==="slam")ay=-25+v*20;if(warn)ay=-31;limb(-12,-23+b,-23+step*3,-10+b,big?8:5,3);limb(13,-23+b,ax,ay,big?9:5,3);e(ax,ay,big?9:6,big?7:5,5,6);if(k==="throw"&&(!atk||i<3))e(ax+3,ay-7,6,4,11,7);
   if(k==="slam"){hit(-38,-9,76,10);if(atk&&i>=4&&i<=8)for(let j=0;j<5;j++)poly([[-33+j*16,-2],[-26+j*16,-8-(j%2)*2],[-20+j*16,-2]],5);}else hit(ax-(big?9:6),ay-(big?7:5),big?18:12,big?14:10);
  }else if(name==="iguana"||name==="cocodrilo"){
   const water=name==="cocodrilo",y=(water?-30-8*v:-17)+b,x=14+L+(k==="water_bite"?8*v:0),tx=-30-(k==="tail"?19*v:0),ty=-15+(k==="tail"?Math.sin(t*Math.PI*2)*14:step*5);feet([-11,12],12,-13);poly([[-14,-24+b],[-25,-22+b],[tx,ty-4],[tx-4,ty],[tx+1,ty+3],[-20,-11+b]],1);poly([[-15,-22+b],[-24,-20+b],[tx-2,ty],[tx+2,ty+1],[-20,-13+b]],13);e(-4,-17+b,24,13,13,14);for(let j=0;j<5;j++)poly([[-21+j*7,-25+b],[-17+j*7,-33+b],[-12+j*7,-25+b]],12);if(water)limb(8,-19+b,x-4,y+5,9,13);e(x,y,14,12,13,14);const sn=x+(water?21:12),gap=k==="water_bite"?11*v:0;poly([[x+3,y-5],[sn,y-5],[sn+3,y],[sn,y+4],[x,y+4]],1);poly([[x+4,y-3],[sn,y-3],[sn+1,y],[sn,y+2],[x+2,y+2]],14);e(x+9,y+5+gap,water?15:9,4,15,14);if(gap>2){r(x+5,y+3,sn-x-3,gap,1);for(let j=0;j<4;j++)r(x+5+j*3,y+3,2,2,7)}eye(x+3,y-6);if(k==="tail")hit(tx-4,ty-4,Math.max(12,-19-tx+4),10);else hit(x+4,y-5,sn-x,13+gap);
  }else if(name==="serpiente"){
   for(let j=0;j<7;j++)e(-27+j*7,-10+Math.sin(q+j*.8)*3,9,7,j%2?13:12,14);let x=16+18*v,y=-25+b+8*v;limb(10,-10,x,y,10,13);e(x,y,14,13,13,14);eye(x+5,y-5);e(x+9,y+6,11,5,15);if(atk){r(x+4,y+2,13,Math.max(2,v*7),1);r(x+8,y+2,2,4,7);r(x+14,y+2,2,4,7)}hit(x+3,y-3,19,16);
  }else if(name==="abeja"||name==="abejagigante"){
   const big=name==="abejagigante",y=-23+b+4*v,x=L,f=dead?0:Math.sin(q*2)*7;e(-10,y-14-f,13,10,18,19);e(5,y-15+f,14,10,18,19);e(-9+x,y,big?23:19,16,11,5);for(const dx of [-19,-6])r(dx+x,y-12,5,24,1);e(14+x,y,14,14,11,6);eye(20+x,y-3,6);limb(9+x,y-10,5+x,y-21,2,1);limb(19+x,y-10,24+x,y-20,2,1);poly([[-28+x,y-4],[-39+x,y+2],[-28+x,y+7]],1);for(let j=0;j<3;j++)limb(-9+j*9+x,y+10,-11+j*9+x,y+18+(j%2)*step*3,2,1);hit(x+7,y-11,23,23);
  }else if(name==="planta"){
   e(0,-5,23,5,12,13);poly([[-5,-4],[-30,-16],[-24,-3],[3,-2]],13);poly([[3,-4],[27,-18],[26,-4]],14);let x=4+31*v,y=-29+b;limb(0,-4,x,y+7,6,13);e(x,y,19,16,8,9);eye(x+4,y-6);let gap=11*v;e(x+10,y+5+gap,15,6,9,10);r(x+4,y+3,19,Math.max(2,gap),1);for(let j=0;j<4;j++)r(x+5+j*4,y+3,2,3,7);hit(x+1,y-5,26,17+gap);
  }else if(name==="lata"||name==="botella"){
   const bot=name==="botella",x=L,y=-23+b-(bot?4*v:0);feet([-8,9],21);e(x,y,bot?17:23,bot?20:19,bot?17:9,bot?18:10);if(bot){r(x-8,y-26,16,16,16);r(x-9,y-28,18,5,22);r(x-11,y-6,22,15,19);r(x-12,y-16,3,19,19);}else{e(x,y-15,22,6,22,23);e(x,y+15,22,5,21,23);r(x-18,y-8,36,14,23);r(x-13,y-5,10,7,9)}eye(x+7,y-3,6);limb(x+12,y+3,x+24+6*v,y+7,4,bot?17:9);hit(x+10,y-13,21+6*v,27);if(dead)for(let j=0;j<5;j++)r(-19+j*9,-8-Math.sin(t*Math.PI)*j*2,3,3,bot?18:22);
  }else if(name==="roca"){
   let y=-23+b;e(0,y,27,23,21,22);poly([[-17,y-10],[-8,y-16],[1,y-9],[-5,y+1],[-20,y+2]],20);poly([[8,y+5],[19,y],[22,y+10],[8,y+17]],20);eye(5,y-4,6);r(6,y+8,10,2,1);if(k==="drop"&&atk){for(let j=0;j<3;j++){let yy=y+10+Math.round(v*7)+j*3;poly([[-12+j*10,yy],[-7+j*10,yy-5],[-2+j*10,yy]],23);}}if(k==="roll"&&atk)for(let j=0;j<3;j++)e(Math.cos(q+j*2.1)*15,y+Math.sin(q+j*2.1)*14,4,3,23);if(dead)for(let j=0;j<6;j++)e(-23+j*9,-5-Math.sin(t*Math.PI)*(j%3)*5,4,3,22);hit(-24,k==="drop"?-12:y-21,48,k==="drop"?13:42);
  }else if(name==="radioloco"){
   const y=-25+b,ac=[26,25,27][phase-1],x=L;feet([-15,15],20);e(x,y,27,21,20,21);r(x-20,y-12,40,20,28);r(x-17,y-10,34,15,16);e(x-12,y-1,6,6,ac,19);e(x+12,y-1,6,6,ac,19);r(x-4,y+5,8,2,ac);limb(x-15,y-20,x-23,y-37,2,22);e(x-23,y-37,3,3,ac);limb(x+15,y-20,x+20+(phase-1)*3,y-36,2,22);e(x+20+(phase-1)*3,y-36,3,3,ac);
   let ax=28+9*v,ay=y+(k==="shockwave"?15:k==="gravity_attack"||k==="projectile_attack"?-13:k==="summon"?-6:2);limb(x-23,y,x-31,y+8,5,21);limb(x+23,y,ax,ay,5,21);e(ax,ay,7,7,22,ac);
   if(atk&&k!=="charge"){e(ax+3,ay,3+6*v,3+6*v,ac,19);if(k==="overcharge"||k==="teleport_in")for(let j=0;j<4;j++)e(Math.cos(q+j*1.57)*31,y+Math.sin(q+j*1.57)*22,3,3,ac);if(k==="interference_beam")r(ax+4,ay-2,15*v,4,ac);if(k==="platform_attack")r(ax-4,ay+5,15,3,ac);}
   if(phase>1){r(x-25,y-17,5,28,ac);r(x+21,y-17,5,28,ac)}if(phase===3)poly([[x-20,y-22],[x-12,y-31],[x-8,y-22],[x+8,y-30],[x+17,y-22]],ac);hit(ax-5,ay-7,14,14);
  }
  if(dead&&t>.55)for(let j=0;j<3;j++){let x=-12+j*10,y=-7-(1-t)*(j+1)*8;if(["roca","lata","botella","motorista","radioloco"].includes(name))r(x,y,3,2,name==="botella"?18:22);else if(name==="gallina"||name==="gallinagigante")e(x,y,2,3,7);}
  return {raw,box};
 }
 // Each page is bounded to 4096px. Radio phase/attack clips are split into independent pages.
 for(let g=0;g<groups.length;g++){
  const radio=g===5,W=radio?256:g>=3?224:144,H=radio?192:g>=3?176:112,A=H-18,cols=radio?12:8;
  for(const phase of radio?[1,2,3]:[1]){
   const frames=[],page=pages.length;
   for(const name of groups[g]){
    const start=frames.length,animations={},boxes={};const states={idle:[6,7,true],walk:[8,12,true],recover:[6,10,false],hurt:[4,14,false],death:[8,8,false]};
    for(const k of spec[name].slice(2)){states["warn_"+k]=[radio?4:6,12,false];states[k]=[radio?8:12,20,false];}
    for(const [state,[count,fps,loop]] of Object.entries(states)){const first=frames.length,bs=[];for(let i=0;i<count;i++){const f=draw(name,state,i,count,W,H,A,phase);frames.push(f.raw);bs.push(f.box);}animations[state]={frames:Array.from({length:count},(_,i)=>first+i),fps,loop,page};if(spec[name].slice(2).includes(state)&&!radio)boxes[state]=bs;}
    if(!actors[name])actors[name]={page,start,count:frames.length-start,size:W,animations:{},source:"R4.5 original species-specific raster art",combatKinds:spec[name].slice(2),phasePages:[]};
    if(radio){actors[name].phasePages.push({page,start,count:frames.length-start});for(const [k,v] of Object.entries(animations))actors[name].animations["p"+phase+"_"+k]=v;if(phase===1)actors[name].animations.idle=animations.idle;}
    else{actors[name].animations=animations;geometry[name]=boxes;}
   }
   const width=W*cols,height=H*Math.ceil(frames.length/cols),raw=new Uint8Array(width*height);
   for(let i=0;i<frames.length;i++){let f=frames[i];for(let y=0;y<H;y++)for(let x=0;x<W;x++){let c=f[y*W+x];if(c&&(x===0||x===W-1||y===0||y===H-1))edges++;raw[(Math.floor(i/cols)*H+y)*width+i%cols*W+x]=c;}}
   pages.push({cell:W,cellHeight:H,anchorY:A,columns:cols,count:frames.length,width,height,raw,frames});
  }
 }
 return {palette,pages,actors,geometry,overflow,edges};
}
export {makeEnemies};
