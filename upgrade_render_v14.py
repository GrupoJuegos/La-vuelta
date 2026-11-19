from pathlib import Path
import re
root=Path(__file__).parent
p=root/'src/game.js';s=p.read_text(encoding='utf-8')
start=s.index('function drawBG(){');end=s.index('function drawPlatform(p,id){',start)
new=r'''/* V14 — cinematic pixel-world renderer.
   All tile graphics are native 16x16; non-colliding details are drawn separately.
   World-space prop art is deterministic and camera-culled; physics and enemy hitboxes unchanged. */
function drawBG(){ctx.fillStyle=['#133c42','#281f33','#0c302a','#164b57','#252f4d'][level?.index||0];ctx.fillRect(0,0,W,H)}
function drawReferenceBackdrop(id){
 const image=sceneBackgrounds[['pueblo','colmado','monte','rio','montana'][id]];
 if(!image||!image.complete)return;
 const drift=((cam.x*.065)%W+W)%W;
 ctx.save();ctx.imageSmoothingEnabled=false;
 // Full-size native pixel matte painting with modest horizontal parallax.
 for(let k=-1;k<3;k++)ctx.drawImage(image,Math.round(k*W-drift),0,W,H);
 // The jungle gets turquoise shafts of light broken into discrete pixel steps.
 if(id===2||id===3){
  const t=frameClock;
  for(let j=0;j<6;j++){
   const xx=(j*197+82+Math.round(cam.x*.025))%1100-80;
   ctx.fillStyle=id===2?'rgba(146,251,171,.030)':'rgba(177,240,245,.025)';
   ctx.beginPath();ctx.moveTo(xx,65);ctx.lineTo(xx+26,65);ctx.lineTo(xx+130,460);ctx.lineTo(xx+56,460);ctx.closePath();ctx.fill();
   ctx.fillStyle='rgba(252,235,126,.72)';ctx.fillRect(Math.round(xx+20+Math.sin(t*2+j)*7),Math.round(175+(j*55)%240+Math.sin(t+j)*13),3,3);
  }
 }
 ctx.restore();
}
function tinyLeaf(x,y,brightness=0){
 const shades=['#163e39','#28704c','#4b9a57','#88bf69','#d6db80'];
 ctx.fillStyle=shades[Math.max(0,Math.min(4,brightness))];
 ctx.fillRect(x,y,5,3);ctx.fillRect(x+2,y-2,4,2);ctx.fillRect(x+1,y+2,2,2);
}
function drawWorldDetails(){
 if(!level)return;let biome=level.index,seed=biome*7919;
 // Grass silhouettes and flowers grow along the REAL platform surface.
 // No fake playable scenery; every visual platform uses the existing collisions.
 const l=Math.max(0,cam.x-32),r=cam.x+W+32,u=cam.y-28,d=cam.y+H+40;
 for(const p of level.platforms){if(p.broken||p.x>r||p.x+p.w<l||p.y<u||p.y>d)continue;
  if(biome===1){ // colmado: coins of scattered merchandise on shelves
   if(p.kind!=='ground')for(let x=Math.max(p.x+12,Math.ceil(l/41)*41);x<p.x+p.w-10&&x<r;x+=41){
      const a=rnd((x|0)+seed);ctx.fillStyle='#332b47';ctx.fillRect(x,p.y-10,9,10);ctx.fillStyle=a>.5?'#e6b46d':'#67b6aa';ctx.fillRect(x+2,p.y-9,6,8);ctx.fillStyle='#f4dc9a';ctx.fillRect(x+4,p.y-8,2,2);
   }
   continue;
  }
  for(let x=Math.max(p.x+7,Math.ceil(l/27)*27);x<p.x+p.w-5&&x<r;x+=27){
   const ix=Math.floor(x),a=rnd(ix*7+seed+22),b=rnd(ix*13+seed+37);
   if(a>.2){
    const sway=Math.round(Math.sin(frameClock*(1.4+a)+x*.051)*1.4);
    ctx.fillStyle=biome===4?'#86b9a0':biome===0?'#63ba5f':'#438e48';
    ctx.fillRect(ix+sway,p.y-8,2,8);ctx.fillRect(ix+3+sway,p.y-5,2,5);ctx.fillRect(ix-3+sway,p.y-4,2,4);
    if(b>.73){ctx.fillStyle=biome===4?'#f7e5c6':b>.86?'#ffb0b5':'#db89be';ctx.fillRect(ix+1+sway,p.y-13,5,5);ctx.fillStyle='#ffe3a4';ctx.fillRect(ix+3+sway,p.y-11,2,2)}
   }
   if(biome===2&&b>.54&&p.kind!=='ground'){
    // little downward root and twisting fern, matching forest ledges
    const h=8+(ix%15);ctx.fillStyle='#2a5544';ctx.fillRect(ix+12,p.y+p.h,2,h);
    tinyLeaf(ix+10,p.y+p.h+h*.5,1);
   }
  }
 }
 // Suspended glow-dust. Individual pixels move vertically, not random jitter.
 if(biome===2||biome===3||biome===4){
  const ybase=biome===4?cam.y:0;
  for(let i=0;i<52;i++){
   const wx=(i*113+seed*17)%level.info.width;if(wx<l-20||wx>r+20)continue;
   const py=(i*57+seed)% (biome===4?level.info.height:440);
   if(py<cam.y+15||py>cam.y+H-10)continue;
   const x=Math.round(wx+Math.sin(frameClock*.9+i)*5),y=Math.round(py+Math.sin(frameClock*1.6+i*.33)*10);
   ctx.globalAlpha=.46+.25*Math.sin(frameClock*3+i);
   ctx.fillStyle=i%4===0?'#fce795':biome===4?'#d9eff2':'#b2f7a1';ctx.fillRect(x,y,2,2);ctx.globalAlpha=1;
  }
 }
}
function drawPlatform(p,id){
 if(p.broken)return;if(p.x+p.w<cam.x-40||p.x>cam.x+W+40||p.y+p.h<cam.y-90||p.y>cam.y+H+50)return;
 const tile=tileSprites[['pueblo','colmado','monte','rio','montana'][id]];
 const narrow=p.kind!=='ground',upper=p.kind==='fragile'?2:p.kind==='moving'?10:narrow?3:0,lower=p.kind==='ground'?1:3;
 // Cave silhouettes immediately beneath ledges, strongly emphasizing platform depth.
 if(narrow){
  ctx.fillStyle=id===1?'#261e31':'#14121e';ctx.fillRect(p.x+3,p.y+9,p.w-6,Math.min(11,Math.max(0,p.h+6)));
  ctx.fillStyle=id===4?'#354257':id===1?'#654b49':'#383344';
  for(let x=p.x+9;x<p.x+p.w-12;x+=20){let h=3+((x|0)%7);ctx.fillRect(x,p.y+p.h+3,6,h)}
 }
 if(tile){
  let xx=Math.floor(Math.max(p.x,cam.x-32)/16)*16;const end=Math.min(p.x+p.w,cam.x+W+32);
  for(;xx<end;xx+=16){if(xx+16<p.x)continue;for(let yy=p.y;yy<p.y+p.h&&yy<cam.y+H+32;yy+=16){if(yy+16<cam.y-32)continue;
    // Use different stone texture columns so surfaces don't become a flat stripe.
    const index=yy===p.y?upper:lower;
    const texX=(index===lower && !narrow)?(1+(Math.floor(xx/16)*17+Math.floor(yy/16)*7)%1):index;
    ctx.drawImage(tile,texX*16,0,16,16,Math.round(xx),Math.round(yy),Math.min(16,p.x+p.w-xx),Math.min(16,p.y+p.h-yy));
  }}
 }else{ctx.fillStyle='#33423a';ctx.fillRect(p.x,p.y,p.w,p.h)}
 if(p.kind==='wood'){
  ctx.fillStyle='#b48b5e';for(let x=p.x+5;x<p.x+p.w-4;x+=15){ctx.fillRect(x,p.y+6,3,7);ctx.fillStyle='#2a3032';ctx.fillRect(x+5,p.y+9,1,2);ctx.fillStyle='#b48b5e';}
 }
 if(p.kind==='moving'){
  ctx.fillStyle='#ffd988';for(let x=p.x+10;x<p.x+p.w-10;x+=32){ctx.fillRect(x,p.y+4,4,3);ctx.fillStyle='#1d2d3b';ctx.fillRect(x+1,p.y+5,2,2);ctx.fillStyle='#ffd988'}
 }
 if(p.kind==='fragile'&&p.crack!=null){ctx.strokeStyle='#171825';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x+p.w*.5,p.y);ctx.lineTo(p.x+p.w*.55,p.y+9);ctx.lineTo(p.x+p.w*.37,p.y+17);ctx.stroke()}
}
'''
s=s[:start]+new+s[end:]
# There is now duplicate drawPlatform starting after replacement; remove old function from new function's next location to drawDecorActors.
first=s.index('function drawPlatform(p,id){'); second=s.index('function drawPlatform(p,id){',first+1)
end=s.index('function drawDecorActors(){',second)
s=s[:second]+s[end:]
# don't allow old environment render to obscure references
s=s.replace('for(let p of level.platforms)drawPlatform(p,level.index);\n   drawObjects()', 'for(let p of level.platforms)drawPlatform(p,level.index);\n   drawWorldDetails();drawObjects()')
s=s.replace('for(let p of level.platforms)drawPlatform(p,level.index);\n drawObjects();drawDecorActors();drawPlayer();','for(let p of level.platforms)drawPlatform(p,level.index);\n drawWorldDetails();drawObjects();drawDecorActors();drawPlayer();')
# menu has new forest matte in drawReferenceBackdrop and a tidy floor
s=s.replace("ctx.fillStyle='#486c58';ctx.fillRect(0,462,W,78);","ctx.fillStyle='#14251f';ctx.fillRect(0,463,W,77);ctx.fillStyle='#5a9b51';ctx.fillRect(0,460,W,5);")
# replace simplistic rectangular end goal art with pixel arch and glowing sign
old="const g=level.goal;if(g){ctx.fillStyle='#163b48';ctx.fillRect(g.x,g.y,g.w,g.h);ctx.fillStyle=level.boss?.alive?'#c57863':'#ffcf65';ctx.fillRect(g.x+4,g.y+4,g.w-8,g.h-8);ctx.fillStyle='#163b48';ctx.fillRect(g.x+10,g.y+16,g.w-20,g.h-22);ctx.fillStyle='#ffe7a0';ctx.font='bold 20px monospace';ctx.fillText(level.boss?.alive?'X':'>',g.x+g.w/2-9,g.y+39);ctx.fillStyle='#fff0bc';ctx.font='bold 12px monospace';ctx.fillText(g.label,g.x-5,g.y-9)}"
new_goal="""const g=level.goal;if(g){
   // Goal door: carved stone portal, animated light and clearly marked exit.
   const glow=level.boss?.alive?'#cd6c7e':'#fce38d',t=1+Math.sin(frameClock*3)*.1;
   ctx.fillStyle='#111c2a';ctx.fillRect(g.x+2,g.y+10,g.w-4,g.h-10);
   ctx.fillStyle='#4d5861';ctx.fillRect(g.x+1,g.y+7,12,g.h-7);ctx.fillRect(g.x+g.w-14,g.y+7,12,g.h-7);ctx.fillRect(g.x-4,g.y, g.w+8,13);
   ctx.fillStyle='#9a9c7d';for(let j=0;j<6;j++){ctx.fillRect(g.x+3,g.y+12+j*10,6,2);ctx.fillRect(g.x+g.w-13,g.y+12+j*10,6,2)}
   ctx.fillStyle='#353a49';ctx.fillRect(g.x+14,g.y+19,g.w-28,g.h-20);
   ctx.fillStyle=glow;ctx.globalAlpha=.6+.25*Math.sin(frameClock*3);ctx.fillRect(g.x+g.w/2-8,g.y+22,16,24);ctx.globalAlpha=1;
   ctx.fillStyle=level.boss?.alive?'#d96684':'#d8c774';ctx.fillRect(g.x+g.w/2-13,g.y+20,26,5);
   ctx.font='bold 14px monospace';ctx.textAlign='center';ctx.fillStyle='#ffefbf';ctx.fillText(g.label,g.x+g.w/2,g.y-10);ctx.textAlign='left';
  }"""
assert old in s
s=s.replace(old,new_goal)
p.write_text(s,encoding='utf-8')
print('game patched',len(s),'BG functions',s.count('function drawBG()'), 'platform funcs',s.count('function drawPlatform('))
# style
c=root/'src/style.css';css=c.read_text()
css+='''\n/* V14 — dense cinematic pixel action look, framed interface like the reference */
:root{--ink:#150f29;--gold:#efd47e;--cream:#fff2cf;--shadow:#080d19;--red:#ff5a70}
html,body{background:#090d19;font-family:monospace}
#stage{border:4px solid #34283d;box-shadow:0 0 0 3px #6b5573,0 0 0 8px #160e25,0 14px 60px #000c}
#hud{padding:9px 13px;font-size:clamp(11px,1.05vw,19px);filter:drop-shadow(2px 3px 0 #100c25)}
.hud-left{background:#271a39dd;padding:4px 9px;border:2px solid #8b747d;box-shadow:2px 3px #140d22;min-width:0}
.hud-center{background:#25172bdb;border:2px solid #8b747d;padding:4px 15px;color:#fff5bd}
.hud-right{min-width:0}
.hud-btn{border:2px solid #e9bd82;background:#352840;box-shadow:2px 3px #120c23}
#boss-bar{background:#20162bdc;padding:6px 12px;border:2px solid #ab7a90;left:25%;right:25%;top:11%}
.meter{background:#191125;height:15px}.meter i{background:linear-gradient(90deg,#d74d72,#ff9870)}
#tip{background:#20152de8;border:2px solid #b99880;border-radius:0;box-shadow:4px 4px #100d1c}
.panel{background:linear-gradient(160deg,#120b24ee,#0c1b20ee 68%,#20152de9)}
.panel:before{background:repeating-linear-gradient(0deg,transparent 0,transparent 4px,#fafad3 5px);opacity:.045}
.main-title{color:#ffe8a4;text-shadow:3px 3px #7f4a77,6px 6px #19112b}
.big-btn{border:3px solid #24152e;background:#c58e6c;box-shadow:4px 5px #100c23;border-radius:0;color:#23162b}
.big-btn:hover:not(:disabled){background:#eac28b}.big-btn.secondary{background:#b7b8a7}
.bubble{background:#f3e9ca;border-color:#352440}.portrait{background:#a26f82;border-color:#352440}
#touch button{border-radius:3px;background:#2f2042ce;border-color:#d4b49a;box-shadow:3px 4px #100d1db8}
#touch button.pressed{background:#e8bb81;color:#251a36}
#instructions{color:#adbdad}
'''
c.write_text(css)
