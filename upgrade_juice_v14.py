from pathlib import Path
p=Path(__file__).parent/'src/game.js'
s=p.read_text()
needle='function drawPlayer(){'
assert needle in s
s=s.replace(needle,"""// Magic arcs are made of discrete pixel lights rather than blurry CSS circles.
function drawMagicArc(cx,cy,r,progress,color='#fce88a',alpha=.95){
 ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=color;
 for(let k=0;k<41;k++){
  let angle=(k/40)*Math.PI*1.64-.98+progress*3.4;
  let x=Math.round(cx+Math.cos(angle)*r),y=Math.round(cy+Math.sin(angle)*r*.75);
  if(k%5===0){ctx.fillRect(x-2,y-2,5,5);ctx.fillStyle='#fff4bd';ctx.fillRect(x,y,2,2);ctx.fillStyle=color}
  else if(k%2===0)ctx.fillRect(x,y,2,2);
 }
 ctx.restore();
}
"""+needle)
needle="drawActor(player,'pipo',state,player.dir<0,alpha);if(player.powerTime>0)"
assert needle in s
s=s.replace(needle,"""drawActor(player,'pipo',state,player.dir<0,alpha);
 if(player.attackFlash>.19){let life=1-player.attackFlash/.64;drawMagicArc(player.x+24+player.dir*16,player.y+22,28+life*23,life,'#ffe38a',.72)}
 if(player.powerTime>0&&Math.floor(frameClock*10)%3===0){ctx.fillStyle=player.powerType==='cafe'?'#ffe685':player.powerType==='platano'?'#a4e66f':'#79dafa';const a=Math.sin(frameClock*3);ctx.fillRect(player.x+2+Math.round(a*9),player.y-8,4,4);ctx.fillRect(player.x+39-Math.round(a*9),player.y+17,3,3)}
 if(player.powerTime>0)""")
# Draw shimmering ring on special collectible without modifying hitbox.
needle="if(c.secret){ctx.fillStyle='#ffedb2';"
assert needle in s
s=s.replace(needle,"if(c.type==='specialcoin'||['cafe','platano','chancla'].includes(c.type)){drawMagicArc(c.x+c.w/2,yy+c.h/2,17+Math.sin(frameClock*3+c.clock)*2,frameClock*.09,'#ffdf91',.55)}if(c.secret){ctx.fillStyle='#ffedb2';")
p.write_text(s)
