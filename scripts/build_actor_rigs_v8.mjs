// V8 additional character rigs. Each species has its own articulated design.
// Human head/cap pixels are conserved from the approved original source.
// All limbs, body positions and attack gestures are drawn in new pose geometry.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {defeatArt} from '../assets/r2/defeat-art.mjs';
const round=Math.round,D='#242632',R=(x,y,w,h,c)=>'<rect x="'+round(x)+'" y="'+round(y)+'" width="'+Math.max(1,round(w))+'" height="'+Math.max(1,round(h))+'" fill="'+c+'"/>';
const P=(v,c)=>'<polygon points="'+v.map(([x,y])=>round(x)+','+round(y)).join(' ')+'" fill="'+c+'"/>';
const B=(x,y,w,h,c,l,d)=>R(x,y,w,h,D)+R(x+2,y+2,w-4,h-4,c)+R(x+3,y+3,w-6,2,l)+R(x+w-4,y+6,2,h-8,d)+R(x+3,y+h-4,w-6,2,d);
function L(x,y,ex,ey,w,c,l,d=D){const dx=ex-x,dy=ey-y,n=Math.hypot(dx,dy)||1,ux=-dy/n*w/2,uy=dx/n*w/2;return P([[x+ux,y+uy],[ex+ux,ey+uy],[ex-ux,ey-uy],[x-ux,y-uy]],D)+P([[x+ux*.7,y+uy*.7],[ex+ux*.7,ey+uy*.7],[ex-ux*.7,ey-uy*.7],[x-ux*.7,y-uy*.7]],c)+P([[x+ux*.7,y+uy*.7],[ex+ux*.7,ey+uy*.7],[ex+ux*.3,ey+uy*.3],[x+ux*.3,y+uy*.3]],l);}
const Q=(t)=>Math.sin(t*Math.PI*2),pulse=t=>Math.sin(t*Math.PI);
const attack=s=>/attack|bite|charge|dive|tail|stretch|steal|eggs|throw/.test(s);
const move=s=>/walk|run|swim_forward|swim_fast|patrol|accelerate|flee|brake/.test(s);
const hurt=s=>/hurt|knockback|crash|slip/.test(s);
const dead=s=>/death/.test(s);
const warn=s=>/warn|prepare|hide|scared|panic/.test(s);
const pose=(s,t)=>({q:t*Math.PI*2,p:pulse(t),step:move(s)?Q(t)*10:0,bob:move(s)?Math.abs(Q(t))*3:Q(t)*1.2,dead:dead(s)?t*13:0});
function eye(x,y,w=8,h=8,c='#ffefc0'){return R(x,y,w,h,D)+R(x+1,y+1,w-2,h-2,c)+R(x+w-3,y+2,2,h-4,D);}
function animalFace(x,y,c,hi,shade,jaw=0){
 return B(x,y,29,24,c,hi,shade)+eye(x+13,y+4,8,8)+B(x+19,y+11-jaw*.35,19,10,c,hi,shade)+R(x+33,y+12-jaw*.35,4,4,D)+(jaw>1?B(x+20,y+20+jaw*.5,15,5,hi,c,shade)+R(x+24,y+18,11,2,'#f8e8c9'):R(x+21,y+19,14,2,D));
}
function chicken(s,t,giant=false){
 const a=pose(s,t),lift=/jump|fall/.test(s)?Math.sin(t*Math.PI)*13:0,peck=attack(s)?a.p*13:0,bodyY=58+a.bob+a.dead-lift,headY=35+a.bob+a.dead-lift+peck*.45,headX=75+peck*.7,feather=giant?'#dfdfc7':'#f2e6c9',hi='#fff6dc',shade='#a7b2b1',comb=giant?'#ba3d49':'#d85542';
 let v='';
 for(const [x,k] of [[50,a.step],[72,-a.step]]){v+=L(x,bodyY+17,x+k,91-lift,5,'#d89944','#f7ce74')+R(x+k-6,91-lift,15,4,D)+R(x+k-5,91-lift,13,2,'#e9ae4c');}
 const tailX=30+(s==='warn'?-3*a.p:0),tailY=bodyY-5;
 v+=P([[45,bodyY+12],[tailX-7,tailY+7],[tailX-13,tailY-13],[tailX+4,tailY-6],[tailX+7,tailY-19],[tailX+18,tailY-7],[57,bodyY+6]],D);
 v+=P([[45,bodyY+8],[tailX-5,tailY+4],[tailX-9,tailY-9],[tailX+7,tailY-3],[tailX+9,tailY-15],[tailX+16,tailY-4],[55,bodyY+5]],giant?'#53728c':shade);
 v+=P([[36,bodyY-6],[55,bodyY-17],[77,bodyY-12],[88,bodyY+3],[84,bodyY+23],[61,bodyY+30],[42,bodyY+25],[33,bodyY+10]],D)+P([[39,bodyY-5],[56,bodyY-13],[75,bodyY-9],[84,bodyY+4],[81,bodyY+20],[61,bodyY+26],[44,bodyY+22],[37,bodyY+10]],feather)+P([[40,bodyY-4],[57,bodyY-12],[73,bodyY-7],[63,bodyY+2],[42,bodyY+3]],hi);
 let wx=49,wy=bodyY+6,tipX=61+a.step*.5,tipY=wy+13;
 if(warn(s)||/jump|eggs/.test(s)){tipX=33;tipY=wy-19*a.p;}if(attack(s)){tipX=37;tipY=wy+16;}
 v+=P([[wx,wy-7],[wx+21,wy-5],[tipX+11,tipY],[tipX,tipY+6],[wx-5,wy+8]],D)+P([[wx,wy-4],[wx+17,wy-3],[tipX+8,tipY],[tipX,tipY+3],[wx-2,wy+6]],shade)+R(wx+1,wy,10,2,hi);
 v+=B(headX-7,headY+13,16,24,feather,hi,shade)+B(headX,headY,26,25,feather,hi,shade);
 v+=P([[headX,headY+4],[headX-2,headY-6],[headX+4,headY-10],[headX+9,headY-5],[headX+14,headY-12],[headX+19,headY-5],[headX+24,headY-7],[headX+25,headY+5]],D)+P([[headX+1,headY+1],[headX+1,headY-5],[headX+5,headY-7],[headX+10,headY-2],[headX+14,headY-8],[headX+18,headY-2],[headX+23,headY-4],[headX+23,headY+3]],comb);
 v+=eye(headX+12,headY+7,8,8)+P([[headX+25,headY+12],[headX+38,headY+17],[headX+25,headY+20]],D)+P([[headX+25,headY+14],[headX+34,headY+17],[headX+25,headY+18]],'#f4bb50')+R(headX+21,headY+21,7,7,comb);
 if(giant){v+=R(46,bodyY-1,6,3,'#bf6f5b')+R(50,bodyY+7,5,2,'#ce8e59')+R(headX+2,headY+2,7,2,'#f4d19f');}return v;
}
function dogCat(s,t,cat=false){
 const a=pose(s,t),c=cat?'#d9a458':'#a86a43',hi=cat?'#f1d2a0':'#dca77a',shade=cat?'#8d633f':'#704432',y=60+a.bob+(dead(s)?9:0),sleep=cat&&s==='idle',jump=s==='jump'?a.p*14:0,step=a.step*(cat?.7:1);
 let v='';
 for(let i=0;i<4;i++){const x=40+(i%2)*34+(i>=2?7:0),stride=(i%2===i>>1?1:-1)*step,footY=sleep||dead(s)?91:95-jump;v+=L(x,y+13-jump,x+stride,footY-4,9,i<2?shade:c,hi)+B(x+stride-5,footY-5,12,6,hi,'#f5ddbc',shade);}
 const tailY=y-5-jump,tailTip=tailY-19+Q(t)*8;
 v+=L(33,tailY,19,tailY-9,9,shade,hi)+L(19,tailY-9,16,tailTip,8,c,hi)+B(12,tailTip-2,8,7,cat?'#fff1d8':shade,hi,shade);
 v+=P([[32,y-jump],[46,y-10-jump],[74,y-8-jump],[86,y+5-jump],[81,y+21-jump],[44,y+23-jump],[31,y+13-jump]],D)+P([[35,y-jump],[46,y-7-jump],[73,y-5-jump],[82,y+5-jump],[78,y+18-jump],[44,y+20-jump],[34,y+12-jump]],c)+P([[41,y-5-jump],[59,y-6-jump],[61,y+9-jump],[47,y+13-jump],[38,y+8-jump]],cat?'#fbecd4':hi);
 const headY=y-24-jump+(sleep?12:0),hx=72+(attack(s)?9*a.p:0),jaw=attack(s)?9*a.p:0;
 v+=animalFace(hx,headY,c,hi,shade,jaw);
 if(cat){v+=P([[hx+1,headY+6],[hx-2,headY-12],[hx+12,headY-1],[hx+21,headY-1],[hx+30,headY-13],[hx+31,headY+6]],D)+P([[hx+1,headY+2],[hx+1,headY-8],[hx+10,headY+2],[hx+23,headY+2],[hx+29,headY-9],[hx+28,headY+3]],c)+R(hx+4,headY-4,4,5,'#d78a83')+R(hx+25,headY-4,3,5,'#d78a83')+R(hx+14,headY+15,21,5,'#fff0dc');}
 else v+=P([[hx+1,headY+1],[hx-8,headY+6],[hx-8,headY+23],[hx+3,headY+28],[hx+10,headY+12]],D)+P([[hx+1,headY+3],[hx-5,headY+7],[hx-5,headY+21],[hx+2,headY+24],[hx+7,headY+12]],shade);
 if(sleep||dead(s))v+=R(hx+14,headY+7,7,4,c)+R(hx+14,headY+9,7,2,D);return v;
}
function reptile(s,t,kind){
 const a=pose(s,t),water=s.startsWith('water_'),croc=kind==='cocodrilo',caim=kind==='caiman',c=croc?'#456b42':caim?'#778347':'#67a15b',hi=croc?'#7ba467':caim?'#abb760':'#a4cd75',lo=croc?'#2c4a36':caim?'#46582f':'#3d694b',belly='#cdb87b';
 const y=(water?71:70)+a.bob+(dead(s)?7:0),tailKick=s==='tail_attack'||s==='tail'?a.p*25:0,tailW=croc?26:caim?18:24;
 const tx=22-(croc?6:0),ty=y+4+Q(t)*5-tailKick,midY=y+Q(t+.2)*5-tailKick*.55;
 let v=L(48,y+6,tx+tailW,midY,14,lo,hi)+L(tx+tailW,midY,tx,ty,10,c,hi)+L(tx,ty,Math.max(7,tx-14),ty+Q(t+.4)*6,5,c,hi);
 for(let i=0;i<4;i++){const x=44+(i%2)*33+(i>=2?6:0),stride=move(s)||water?Q(t+i*.25)*(water?9:7):0,footY=water?y+20+Q(t+i*.25)*6:95;v+=L(x,y+11,x+stride,footY-3,caim?10:7,i<2?lo:c,hi)+R(x+stride-2,footY-4,9,4,D)+R(x+stride-1,footY-4,7,2,hi);}
 v+=P([[35,y-8],[50,y-16],[75,y-17],[91,y-10],[96,y+8],[81,y+18],[47,y+17],[34,y+10]],D)+P([[37,y-6],[51,y-13],[74,y-14],[88,y-8],[92,y+7],[80,y+14],[47,y+13],[37,y+8]],c)+P([[42,y+8],[80,y+10],[90,y+4],[89,y+11],[79,y+14],[49,y+13]],belly);
 for(let x=42;x<85;x+=8){v+=R(x,y-12,4,3,hi)+R(x+2,y-4,4,2,lo)+R(x,y+1,3,2,hi);if(!caim)v+=P([[x,y-12],[x+2,y-18-(croc?1:4)],[x+6,y-12]],lo);}
 const hx=79+(attack(s)?5*a.p:0),hy=y-13,jaw=(/bite|attack|charge/.test(s)?Math.sin(Math.PI*t)*11:warn(s)?2:0),snout=croc?29:caim?22:15;
 v+=P([[hx-5,hy+4],[hx+2,hy-6],[hx+15,hy-5],[hx+18,hy+1-jaw],[hx+snout+8,hy+3-jaw],[hx+snout+8,hy+10-jaw],[hx+9,hy+12],[hx-4,hy+8]],D)+P([[hx-2,hy+4],[hx+3,hy-3],[hx+14,hy-2],[hx+18,hy+3-jaw],[hx+snout+6,hy+5-jaw],[hx+snout+6,hy+8-jaw],[hx+9,hy+10]],hi);
 v+=P([[hx+3,hy+11],[hx+snout+6,hy+13+jaw],[hx+snout+5,hy+17+jaw],[hx+11,hy+17],[hx,hy+14]],D)+P([[hx+5,hy+13],[hx+snout+4,hy+15+jaw],[hx+11,hy+15]],belly)+eye(hx+4,hy,8,7,'#f0c84b')+R(hx+snout+2,hy+5-jaw,3,2,lo);
 if(jaw>4)for(let x=hx+13;x<hx+snout+5;x+=4)v+=R(x,hy+9-jaw,2,3,'#fff1cc');return v;
}
function serpent(s,t){
 const a=pose(s,t),c='#71954c',hi='#c1d17d',lo='#465d3b',rise=warn(s)||attack(s)?12+20*a.p:5,headX=88+(attack(s)?17*a.p:0),headY=76-rise;
 let pts=[];for(let i=0;i<7;i++)pts.push([20+i*10,86+Math.sin(a.q+i*.9)*(move(s)?6:3)]);pts.push([78,76-rise*.35],[headX,headY+10]);
 let v='';for(let i=1;i<pts.length;i++)v+=L(...pts[i-1],...pts[i],i<3?10:13,c,hi,lo);
 v+=animalFace(headX-9,headY-7,c,hi,lo,attack(s)?10*a.p:0);
 if(attack(s))v+=R(headX+26,headY+10,9,2,'#e97477');return v;
}
function crab(s,t){
 const a=pose(s,t),c='#ba6246',hi='#f1a46a',lo='#793c34',y=68+a.bob+a.dead;
 let v='';for(let i=0;i<3;i++)for(const dir of [-1,1]){let x=64+dir*(15+i*5),ex=64+dir*(25+i*8)+Q(t+i*.23)*5;v+=L(x,y+10,ex,y+22,6,c,hi)+L(ex,y+22,ex+dir*6,95,5,lo,hi);}
 v+=P([[37,y+3],[46,y-12],[79,y-12],[92,y+2],[85,y+20],[43,y+20]],D)+P([[40,y+3],[48,y-9],[77,y-9],[88,y+3],[82,y+17],[46,y+17]],c)+R(48,y-7,28,3,hi)+eye(50,y-10,9,12)+eye(69,y-10,9,12);
 for(const dir of [-1,1]){const cx=64+dir*(31+(attack(s)?10*a.p:0)),cy=y-5-(warn(s)?7:0),open=attack(s)?9*a.p:3;
 v+=L(64+dir*20,y+5,cx,cy+8,9,lo,hi)+B(cx-8,cy-5,17,16,c,hi,lo)+P([[cx-8,cy],[cx-10,cy-15-open],[cx-2,cy-17-open],[cx+2,cy-6]],D)+P([[cx+8,cy],[cx+10,cy-15-open],[cx+2,cy-17-open],[cx-2,cy-6]],D)+R(cx-8,cy-13-open,5,9,hi)+R(cx+3,cy-13-open,5,9,hi);}
 return v;
}
function bike(s,t){
 const a=pose(s,t),tilt=s==='accelerate'||s==='attack'?-6*a.p:s==='brake'?5*a.p:0,y=76+a.bob,red='#bd4a42',metal='#526474',hi='#a8b5b6';
 let v='';
 for(const x of [30,99]){const wy=y+(x===30?tilt:-tilt);v+=P([[x-15,wy-6],[x-6,wy-15],[x+6,wy-15],[x+15,wy-6],[x+15,wy+6],[x+6,wy+15],[x-6,wy+15],[x-15,wy+6]],D)+P([[x-10,wy-5],[x-5,wy-10],[x+5,wy-10],[x+10,wy-5],[x+10,wy+5],[x+5,wy+10],[x-5,wy+10],[x-10,wy+5]],metal);
 for(let j=0;j<4;j++){const q=a.q+j*Math.PI/2;v+=L(x,wy,x+Math.cos(q)*9,wy+Math.sin(q)*9,3,hi,hi);}v+=R(x-2,wy-2,5,5,'#f5c56a');}
 v+=L(30,y+tilt,56,y-15,7,metal,hi)+L(56,y-15,99,y-tilt,7,metal,hi)+L(30,y+tilt,77,y+1,6,metal,hi)+L(99,y-tilt,83,y-25,7,metal,hi);
 v+=B(40,y-21,39,14,red,'#ef9271','#6a343c')+B(55,y-6,21,14,metal,hi,'#283c4b')+B(84,y-27,14,9,'#d59d4a','#fff1a2','#9f6e38')+R(88,y-25,7,5,'#fff1c7');
 const px=58+(attack(s)?8*a.p:0),py=y-45+(hurt(s)?5:0);
 v+=L(px,py+17,px-7,y-7,12,'#354b65','#63778a')+L(px-7,y-7,px+17,y-5,10,'#354b65','#63778a')+B(px-13,py,25,24,'#ac5548','#ef9b7b','#733837')+L(px+7,py+7,84,y-28,8,'#d89d62','#f3c58b')+B(px-4,py-22,28,24,'#3f5266','#91b2c6','#263b4f')+R(px+12,py-15,11,8,'#d7ebde')+R(px+14,py-14,8,4,'#5d859b');
 return v;
}
function monkey(s,t){
 const a=pose(s,t),fur='#a66c40',hi='#dcaa69',lo='#694331',skin='#edbe82',y=53+a.bob+a.dead-(s==='jump'?a.p*12:0),arm=attack(s)||s==='steal'?a.p*19:0;
 let v=L(45,y+24,26,y+14,8,fur,hi)+L(26,y+14,20,y-4-Q(t)*5,7,fur,hi)+L(20,y-4-Q(t)*5,30,y-10,6,fur,hi);
 for(const [x,st] of [[48,a.step],[71,-a.step]])v+=L(x,y+24,x+st,89,10,fur,hi)+B(x+st-4,89,16,6,skin,'#ffe0a7',lo);
 v+=B(43,y,37,35,fur,hi,lo)+B(51,y+7,23,25,skin,'#f5d49a','#c28a52')+L(46,y+6,35-a.step*.5,y+27,10,fur,hi)+B(30-a.step*.5,y+22,13,13,skin,'#ffe3ac',lo)+L(75,y+6,83+arm,y+25-arm*.5,11,fur,hi)+B(79+arm,y+20-arm*.5,15,15,skin,'#ffe0a7',lo);
 v+=B(48,y-26,37,32,fur,hi,lo)+B(58,y-16,31,23,skin,'#f7d69f','#c28a52')+B(41,y-18,12,16,fur,hi,lo)+R(45,y-14,5,7,skin)+eye(64,y-14,8,9)+eye(78,y-14,8,9)+R(75,y+1,11,3,lo);
 if(s==='steal'&&t>.4)v+=B(87+arm,y+16-arm*.5,8,8,'#f4be45','#fff2a0','#b37c35');return v;
}
function insect(s,t){
 const a=pose(s,t),y=62+a.bob+(dead(s)?9:0),w=Q(t*2)*19,tilt=attack(s)?a.p*9:0;
 let v=P([[53,y],[29,y-22-w],[19,y-27-w],[15,y-17-w],[28,y+1],[52,y+10]],D)+P([[48,y],[29,y-19-w],[20,y-23-w],[19,y-17-w],[30,y-1]],'#c4e8e7')+P([[57,y],[80,y-27+w],[95,y-25+w],[94,y-13+w],[70,y+6]],D)+P([[59,y],[81,y-23+w],[91,y-22+w],[90,y-14+w],[70,y+2]],'#e0f5ea');
 v+=P([[23,y+7],[39,y-6],[68,y-9],[80,y+7],[73,y+23],[40,y+26],[22,y+18],[10,y+13]],D)+P([[25,y+7],[40,y-3],[66,y-5],[76,y+7],[70,y+20],[40,y+23],[25,y+16]],'#e6b545');
 for(let i=0;i<3;i++)v+=P([[37+i*12,y],[43+i*12,y-2],[48+i*12,y+21],[40+i*12,y+22]],'#5a4234');
 v+=B(75+tilt,y-10,29,28,'#d7a53d','#fbe18a','#96703a')+eye(88+tilt,y-4,12,13,'#fcf3bf')+L(84+tilt,y-7,80+tilt,y-23,4,'#4b4036','#c3a369')+L(96+tilt,y-8,104+tilt,y-21,4,'#4b4036','#c3a369');
 for(let j=0;j<3;j++)v+=L(48+j*11,y+17,43+j*11+Q(t+j*.2)*5,y+32,4,'#66513c','#d4a94b');if(attack(s))v+=P([[101+tilt,y+11],[118,y+16],[100+tilt,y+21]],'#e2b05a');return v;
}
function plant(s,t){
 const a=pose(s,t),extend=attack(s)?a.p*22:warn(s)?a.p*8:0,hx=62+extend,hy=49-extend*.5+(dead(s)?20:0),c='#bc5249',hi='#ef9271',lo='#733a43',g='#56854d';
 let v=P([[41,94],[48,84],[62,80],[79,86],[88,94]],D)+P([[46,93],[51,86],[63,83],[77,88],[84,93]],'#977748');
 v+=L(64,87,59,72,11,g,'#8dbb6a')+L(59,72,hx,hy+16,12,g,'#8dbb6a')+P([[58,76],[39,66],[29,71],[40,82],[59,82]],D)+P([[55,77],[39,69],[34,71],[42,79]],'#8abd64')+P([[61,79],[77,70],[91,73],[81,84],[63,84]],D)+P([[65,79],[78,73],[87,74],[80,81]],'#7baa5a');
 const open=attack(s)?Math.sin(Math.PI*t)*15:warn(s)?5:2;
 v+=P([[hx-19,hy+4],[hx-10,hy-12],[hx+7,hy-15],[hx+22,hy-7-open],[hx+21,hy+3-open],[hx+4,hy+8],[hx-15,hy+12]],D)+P([[hx-16,hy+4],[hx-8,hy-9],[hx+7,hy-12],[hx+19,hy-5-open],[hx+18,hy+1-open],[hx+3,hy+6],[hx-12,hy+9]],c);
 v+=P([[hx-14,hy+11],[hx+4,hy+11],[hx+23,hy+10+open],[hx+18,hy+22+open],[hx+2,hy+27],[hx-10,hy+23]],D)+P([[hx-11,hy+13],[hx+4,hy+13],[hx+19,hy+13+open],[hx+16,hy+19+open],[hx+2,hy+24],[hx-8,hy+21]],c);
 for(let i=0;i<4;i++){v+=R(hx-3+i*5,hy+1-open,3,5,'#f8ebcf')+R(hx-1+i*5,hy+12+open,3,4,'#f8ebcf');}for(let i=0;i<3;i++)v+=R(hx-12+i*8,hy-6+i%2*5,3,3,hi);return v;
}
function containerEnemy(s,t,bottle){
 const a=pose(s,t),hop=/jump|attack/.test(s)?a.p*14:0,y=(bottle?38:54)+a.bob+a.dead-hop,body=bottle?'#649f83':'#b76454',hi=bottle?'#a9d8bb':'#ecc18c',shade=bottle?'#37665d':'#843e3a',w=bottle?28:38,x=64-w/2;
 let v='';for(const [xx,st] of [[x+7,a.step],[x+w-10,-a.step]])v+=L(xx,83-hop,xx+st,92-hop,7,shade,hi)+B(xx+st-4,90-hop,13,5,shade,hi,D);
 if(bottle)v+=B(x+7,y-11,14,20,body,hi,shade)+B(x+5,y-15,18,8,'#d9b35a','#f8d58d','#93763f')+P([[x+7,y+2],[x+21,y+2],[x+w,y+17],[x+w,y+46],[x,y+46],[x,y+17]],D)+P([[x+9,y+4],[x+19,y+4],[x+w-3,y+18],[x+w-3,y+43],[x+3,y+43],[x+3,y+18]],body);
 else v+=B(x,y,w,37,body,hi,shade)+B(x-2,y-4,w+4,7,'#7f9399','#d9e3d9','#4d636d')+B(x-2,y+33,w+4,6,'#7f9399','#d9e3d9','#4d636d');
 v+=B(x+4,y+14,w-8,19,bottle?'#ecdeb6':'#dcb563','#fff1c3','#9d854f')+eye(x+7,y+17,8,8)+eye(x+w-15,y+17,8,8)+R(x+w/2-5,y+29,10,2,D);
 const reach=attack(s)?a.p*15:0;v+=L(x+1,y+22,x-8-reach,y+31,6,shade,hi)+L(x+w-1,y+22,x+w+8+reach,y+30,6,shade,hi);
 return v;
}
const humanColors={
 pipo:{shirt:'#f3e3c7',accent:'#b9444c',pants:'#365c91',shoe:'#c35049',skin:'#d58f54'},
 mama:{shirt:'#d88c80',accent:'#f4e3c8',pants:'#b36f72',shoe:'#845548',skin:'#d49c65'},
 dueno:{shirt:'#f1dcc3',accent:'#3c6592',pants:'#48627f',shoe:'#895947',skin:'#bd7b4e'},
 pescador:{shirt:'#f2d4ad',accent:'#bd5a4c',pants:'#49618b',shoe:'#8a5545',skin:'#c38a56'},
 vendedor:{shirt:'#eacb68',accent:'#b37c45',pants:'#756251',shoe:'#8d5142',skin:'#d09357'},
 vecino:{shirt:'#e7dfc9',accent:'#b64c53',pants:'#3f6191',shoe:'#b94b45',skin:'#d69a62'}
};
function human(s,t,name,head){
 const a=pose(s,t),c=humanColors[name],water=s.startsWith('swim_'),swim=water&&s!=='swim_exit'&&s!=='swim_jump',running=move(s),jump=/jump|fall/.test(s),crouch=/crouch|slide|land|slip/.test(s),atk=attack(s)||s==='interact'||s==='point'||s==='call_out',talk=/talk|scold|laugh|shrug/.test(s);
 const shift=crouch?(/crouch|slide/.test(s)?11*Math.min(1,t*3):7*a.p):dead(s)?t*12:0,bob=a.bob+shift,skinHi='#f1bd83',skinLo='#986341',shoeHi='#f7d7bb',shade='#41425a';
 let v='';
 const headAt=(x,y)=>'<image x="'+round(x)+'" y="'+round(y)+'" width="'+head.w+'" height="'+head.h+'" xlink:href="data:image/png;base64,'+head.data+'"/>';
 if(swim){
  const cy=66+(s==='swim_up'?-4*a.p:s==='swim_down'?4*a.p:0),hx=79,stroke=Q(t)*11*(dead(s)?1-t:1),kick=Q(t+.3)*7*(dead(s)?1-t:1);
  v+=L(40,cy+4,22,cy+9+kick,9,c.pants,'#6984aa')+B(13,cy+6+kick,14,8,c.shoe,shoeHi,'#89443d')+L(43,cy+10,24,cy+19-kick,9,c.pants,'#6984aa')+B(15,cy+16-kick,14,8,c.shoe,shoeHi,'#89443d');
  v+=B(40,cy-7,34,25,c.shirt,'#fff3dc',shade)+B(41,cy-16,22,12,c.accent,'#ea8a73','#74343d')+R(60,cy-2,5,18,c.accent)+R(65,cy+2,6,5,'#365c91');
  v+=L(64,cy+8,82+(atk?12:0),cy+12+stroke,9,c.skin,skinHi)+B(79+(atk?12:0),cy+8+stroke,11,8,c.skin,skinHi,skinLo)+L(60,cy-4,75,cy-10-stroke,8,c.skin,skinHi);
  if(s==='swim_attack')v+=B(92,cy+7+stroke,15,5,'#ad6045','#f1bd85','#663d36');
  return v+headAt(hx-head.w/2,cy-head.h*.7);
 }
 const torsoY=54+bob-(jump?5*a.p:0),hip=torsoY+23,headY=torsoY-head.h+5,step=running?(s==='run'||s==='run_rice'?15:10)*Q(t):0;
 const lift=jump?9*a.p:0,footY=95-lift;
 for(const [x,st] of [[55,step],[70,-step]]){
  let kneeX=x+st*.62,kneeY=hip+7-(running?Math.max(0,st)*.27:0),footX=x+st;
  v+=L(x,hip,kneeX,kneeY,10,c.pants,'#7290b0')+L(kneeX,kneeY,footX,footY-6,9,c.pants,'#7290b0')+B(footX-5,footY-7,15,7,c.shoe,shoeHi,'#77443e');}
 if(name==='pipo'||name==='vecino')v+=B(43,torsoY-2,15,28,c.accent,'#ef9b83','#71363e')+R(47,torsoY+4,3,15,'#f1ae82');
 v+=B(49,torsoY,31,25,c.shirt,'#fff0dd',shade)+R(57,torsoY+3,12,2,c.accent)+R(51,torsoY+19,27,2,shade);
 if(name==='mama'){v+=P([[50,torsoY+18],[78,torsoY+18],[84,hip+10],[45,hip+10]],D)+P([[52,torsoY+20],[76,torsoY+20],[81,hip+8],[48,hip+8]],c.pants)+B(56,torsoY+7,20,21,c.accent,'#fff8dc','#c8b8a1');}
 else if(name==='dueno'){v+=B(55,torsoY+10,21,24,c.accent,'#7da4bd','#354b66')+R(55,torsoY+2,4,12,c.accent)+R(72,torsoY+2,4,12,c.accent);}
 else {v+=R(53,torsoY+1,4,19,c.accent)+R(73,torsoY+1,4,19,c.accent)+R(59,torsoY+8,11,8,'#f2e3c9')+R(59,torsoY+8,5,3,'#365c91')+R(65,torsoY+12,5,3,'#c1494b');}
 let ax=43-step*.5,ay=torsoY+21,fx=85+step*.5,fy=torsoY+20;
 if(atk){fx=88+16*a.p;fy=torsoY+5-8*a.p;}if(talk){fx=90+4*a.p;fy=torsoY+5+Q(t)*5;}if(s==='arms_crossed'){ax=67;ay=torsoY+12;fx=56;fy=torsoY+12;}
 if(s==='celebrate'||s==='scared'){ax=43;fx=86;ay=fy=torsoY-12-6*a.p;}
 if(s==='cast'||s==='reel'||s==='line_tension'){fx=88+Q(t)*3;fy=torsoY+3-Q(t)*5;}
 v+=L(50,torsoY+4,ax,ay,9,c.skin,skinHi)+B(ax-5,ay-4,10,10,c.skin,skinHi,skinLo)+L(79,torsoY+5,fx,fy,9,c.skin,skinHi)+B(fx-4,fy-4,11,10,c.skin,skinHi,skinLo);
 if(name==='pipo'&&/chancla/.test(s)&&!(s==='throw_chancla'&&t>.36))v+=B(fx+4,fy-8,15,7,'#b77954','#f1c6a0','#6e473b')+R(fx+7,fy-6,8,2,'#613a36')+R(fx+12,fy-7,3,3,'#e7ad77');
 if(name==='vendedor'){v+=B(66,torsoY+15,35,16,'#a8794b','#d3ac72','#6c4934');for(let i=0;i<4;i++)v+=B(70+i*7,torsoY+10+(i%2)*2,6,8,i%2?'#dfac3d':'#71a553','#f7d374','#825b39');}
 if(name==='dueno'&&s==='restock')v+=B(fx-2,fy-13,11,13,'#b9844e','#edd29d','#744f34');
 if(name==='pescador'){const rodX=fx+22,rodY=fy-26-Q(t)*7;v+=L(fx,fy,rodX,rodY,3,'#b38b58','#e2c08b')+L(rodX,rodY,rodX+7,rodY-9,2,'#b38b58','#e2c08b')+L(rodX+7,rodY-9,rodX+7,rodY+30,1,'#d3d7c5','#d3d7c5')+R(rodX+5,rodY+29,4,6,'#e98166');}
 return v+headAt(64-head.w/2,headY);
}
async function headAssets(root){
 const result={},p=await sharp(path.join(root,'assets/hd/pipo-authored-v3.webp')).extract({left:51,top:41,width:59,height:49}).resize(45,37,{fit:'fill',kernel:'nearest'}).png().toBuffer();
 result.pipo={w:45,h:37,data:p.toString('base64')};
 const specs={mama:[0,45,11,59,48],dueno:[15,50,14,56,48],pescador:[29,49,11,56,49],vendedor:[42,40,10,78,49],vecino:[57,46,10,59,49]};
 for(const [name,[id,x,y,w,h]] of Object.entries(specs)){
  const hh=36,ww=Math.round(w/h*hh),png=await sharp(path.join(root,'assets/hd/npc-authored-v3.webp')).extract({left:id%8*160+x,top:Math.floor(id/8)*116+y,width:w,height:h}).resize(ww,hh,{fit:'fill',kernel:'nearest'}).png().toBuffer();
  result[name]={w:ww,h:hh,data:png.toString('base64')};
 }
 return result;
}
export async function buildActorRigsV8(root,output){
 const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8')),base=read('assets/sprites/manifest.json'),river=read('assets/hd/river/river-art-v4.json'),caiman=read('assets/hd/v6/caiman.json'),heads=await headAssets(root);
 const actors={
 pipo:{draw:(s,t)=>human(s,t,'pipo',heads.pipo),scale:.71,extra:['brake',...Object.keys(river.actors.pipo.animations)]},
 mama:{draw:(s,t)=>human(s,t,'mama',heads.mama),scale:.72},dueno:{draw:(s,t)=>human(s,t,'dueno',heads.dueno),scale:.72},
 pescador:{draw:(s,t)=>human(s,t,'pescador',heads.pescador),scale:.54},
 vendedor:{draw:(s,t)=>human(s,t,'vendedor',heads.vendedor),scale:.64},vecino:{draw:(s,t)=>human(s,t,'vecino',heads.vecino),scale:.64},
 gato:{draw:(s,t)=>dogCat(s,t,true),scale:.48},
 gallina:{draw:(s,t)=>chicken(s,t),scale:.52},perro:{draw:(s,t)=>dogCat(s,t),scale:.59},
 cangrejo:{draw:crab,scale:.48},motorista:{draw:bike,scale:.58},mono:{draw:monkey,scale:.52},
 iguana:{draw:(s,t)=>reptile(s,t,'iguana'),scale:.43},serpiente:{draw:serpent,scale:.46},
 abeja:{draw:insect,scale:.36},planta:{draw:plant,scale:.42},
 lata:{draw:(s,t)=>containerEnemy(s,t,false),scale:.55},botella:{draw:(s,t)=>containerEnemy(s,t,true),scale:.43},
 cocodrilo:{draw:(s,t)=>reptile(s,t,'cocodrilo'),scale:.69,extra:Object.keys(river.actors.cocodrilo.animations)},
 caiman:{draw:(s,t)=>reptile(s,t,'caiman'),scale:.64,extra:Object.keys(caiman.animations)},
 gallinagigante:{draw:(s,t)=>chicken(s,t,true),scale:1.36}
 };
 const dir=path.join(output,'assets/hd/v8');fs.mkdirSync(dir,{recursive:true});
 const manifest={},report={source:'R2.0: articulated pixel geometry, improved movement cadence, species-specific defeat poses and effects; original identity head crops conserved. Procedural source art, not hand-drawn frame by frame.',actors:{}};
 for(const [name,c] of Object.entries(actors)){
  const states=[...new Set([...Object.keys(base[name]?.animations||{}),...(c.extra||[]),...(!heads[name]&&!['gato','caiman','cocodrilo','gallinagigante'].includes(name)?['warn','recover']:[])])];
  const W=160,H=144,cols=name==='pipo'?20:14,clips={},cells=[];let idx=0;
  for(const state of states){
   const native=base[name]?.animations[state],aquatic=river.actors[name]?.animations[state],ca=name==='caiman'?caiman.animations[state]:null;
   const count=dead(state)?20:move(state)?16:attack(state)?12:8;
   const loop=aquatic?.loop??ca?.loop??native?.loop??['idle','breathe','walk','run','hover'].includes(state);
   const fps=attack(state)?20:move(state)?18:12;
   const duration=name==='pipo'&&['attack_chancla','throw_chancla','swim_attack'].includes(state)?.64:dead(state)?(name==='gallinagigante'?2.2:1.35):count/fps;
   clips[state]={start:idx,count,fps:count/duration,loop:!!loop,duration,water:!!aquatic};
   for(let i=0;i<count;i++,idx++){const t=loop?i/count:i/(count-1);cells.push('<g transform="translate('+(idx%cols*W+8)+' '+(Math.floor(idx/cols)*H+24)+')">'+defeatArt(name,state,t,c.draw(state,t),67)+'</g>');}
  }
  const rows=Math.ceil(idx/cols),width=W*cols,height=rows*H,svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+width+'" height="'+height+'" shape-rendering="crispEdges">'+cells.join('')+'</svg>';
  if(height>4096)throw Error('V8 atlas exceeds texture dimensions '+name);
  const {data}=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const hashes=new Map(),unique=[],remap=[];let left=W,top=H,right=0,bottom=0;
  for(let f=0;f<idx;f++){
   const x=f%cols*W,y=Math.floor(f/cols)*H,b=Buffer.alloc(W*H*4);let n=0,edge=0;
   for(let yy=0;yy<H;yy++){const off=((y+yy)*width+x)*4;data.copy(b,yy*W*4,off,off+W*4);for(let xx=0;xx<W;xx++)if(data[off+xx*4+3]>32){n++;left=Math.min(left,xx);top=Math.min(top,yy);right=Math.max(right,xx);bottom=Math.max(bottom,yy);if(xx===0||yy===0||xx===W-1||yy===H-1)edge++;}}
   if(n<80||edge)throw Error('V8 empty or clipped '+name+' '+f+' '+n+'/'+edge);
   const hash=createHash('sha256').update(b).digest('hex');
   if(!hashes.has(hash)){hashes.set(hash,unique.length);unique.push(b);}remap.push(hashes.get(hash));
  }
  // One common crop per actor, never per pose; stable anchor, deduplicated pages.
  left=Math.max(0,left-3);top=Math.max(0,top-3);right=Math.min(W-1,right+3);bottom=Math.min(H-1,bottom+3);
  const fw=right-left+1,fh=bottom-top+1,columns=Math.max(1,Math.ceil(Math.sqrt(unique.length*fh/fw))),pw=columns*fw,ph=Math.ceil(unique.length/columns)*fh;
  if(pw>4096||ph>4096)throw Error('V8 packed atlas too large '+name);
  const packed=Buffer.alloc(pw*ph*4);
  for(let i=0;i<unique.length;i++){const x=i%columns*fw,y=Math.floor(i/columns)*fh,b=unique[i];for(let yy=0;yy<fh;yy++){const off=((top+yy)*W+left)*4;b.copy(packed,((y+yy)*pw+x)*4,off,off+fw*4);}}
  for(const a of Object.values(clips))a.indices=Array.from({length:a.count},(_,i)=>remap[a.start+i]);
  const file=name+'-rig.webp';await sharp(packed,{raw:{width:pw,height:ph,channels:4}}).webp({lossless:true,effort:3}).toFile(path.join(dir,file));
  manifest[name]={width:fw,height:fh,columns,anchorX:72-left,anchorY:120-top,waterAnchorY:91-top,scale:c.scale,pages:[{file:'assets/hd/v8/'+file,width:pw,height:ph}],animations:clips};
  report.actors[name]={clips:states.length,cells:idx,unique:unique.length,decodedBytes:pw*ph*4,source:heads[name]?'original head + newly articulated body':'new articulated pixel geometry'};
 }
 fs.writeFileSync(path.join(dir,'actor-rig-report.json'),JSON.stringify(report,null,2));console.log('V8 character rigs '+JSON.stringify(report.actors));
 return manifest;
}
