from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json
r=Path(__file__).resolve().parents[1];p=r/'assets/sprites'
m=json.loads((p/'visual_metrics.json').read_text())
groups=[('PROTAGONISTA Y NPC',['pipo','mama','dueno','pescador','vendedor','vecino','gato']),('ENEMIGOS: PUEBLO Y MONTE',['gallina','perro','cangrejo','motorista','mono','iguana','serpiente','abeja','planta']),('ENEMIGOS: RÍO Y MONTAÑA',['cocodrilo','roca','monogigante','abejagigante','lata','botella']),('JEFES',['gallinagigante','radioloco'])]
W=1500;G=90;canvas=Image.new('RGB',(W,100+len(groups)*205),'#142638');d=ImageDraw.Draw(canvas)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
title=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',23)
d.text((34,18),'LA VUELTA DE PIPO — AUDITORÍA DE TAMAÑOS V12',font=title,fill='#ffe19f')
d.text((34,54),'Alturas medidas sobre los píxeles visibles de cada sprite; los personajes están alineados por el suelo.',font=font,fill='#aac2d2')
for idx,(label,names) in enumerate(groups):
 y=106+idx*205;d.text((32,y),label,font=title,fill='#e3f0ee'); ground=y+143
 d.line([(30,ground),(W-30,ground)],fill='#94b48c',width=3)
 for j,n in enumerate(names):
  x=34+j*(W-68)/max(1,len(names));info=m[n];meta=json.loads((p/f'{n}.animations.json').read_text());img=Image.open(p/f'{n}.png').convert('RGBA');f=img.crop((0,meta['animations']['idle']['row']*meta['frameHeight'],meta['frameWidth'],(meta['animations']['idle']['row']+1)*meta['frameHeight']));sz=(round(f.width*info['scale']),round(f.height*info['scale']));new=f.resize(sz,Image.Resampling.NEAREST)
  xpos=round(x+54-sz[0]/2);ypos=ground-sz[1];canvas.paste(new,(xpos,ypos),new)
  d.text((x,y+159),n.upper(),font=small,fill='white')
  d.text((x,y+176),f"{info['targetVisibleHeight']} px",font=small,fill='#ffc96f')
canvas.save(r.parent/'PIPO_V12_COMPARACION_TAMANOS.png')
print('Generated size comparison:',r.parent/'PIPO_V12_COMPARACION_TAMANOS.png')
