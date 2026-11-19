"""Verificación determinista de todas las hojas de sprite y de sus JSON."""
from pathlib import Path
from PIL import Image
import json,hashlib
root=Path(__file__).resolve().parents[1]
assets=root/'assets/sprites'
manifest=json.loads((assets/'manifest.json').read_text(encoding='utf8'))
frames_total=states_total=0
failures=[]
for name,m in manifest.items():
 path=assets/(name+'.png');jp=assets/(name+'.animations.json')
 if not path.exists():failures.append(f'{name}: PNG faltante');continue
 if not jp.exists():failures.append(f'{name}: JSON individual faltante');continue
 assert json.loads(jp.read_text(encoding='utf8'))==m, f'{name} metadata mismatch'
 sheet=Image.open(path).convert('RGBA');w,h=m['frameWidth'],m['frameHeight']
 assert sheet.size==(w*m['columns'],h*m['rows']),(name,sheet.size)
 assert w>0 and h>0
 if name!='water_animation':assert sheet.getpixel((sheet.width-1,sheet.height-1))[3]==0,f'{name}: esquina debe ser transparente'
 states_total+=len(m['animations'])
 for state,meta in m['animations'].items():
  frames_total+=meta['frames'];seen=set()
  for col in range(meta['frames']):
   frame=sheet.crop((w*col,h*meta['row'],w*(col+1),h*(meta['row']+1)))
   if frame.getchannel('A').getbbox() is None:failures.append(f'{name}/{state}/{col}: vacío')
   key=hashlib.blake2b(frame.tobytes(),digest_size=12).digest()
   if key in seen:failures.append(f'{name}/{state}/{col}: fotograma duplicado')
   seen.add(key)
  if meta['fps']<1 or meta['frames']<1:failures.append(f'{name}/{state}: datos inválidos')
for name in ['pueblo','colmado','monte','rio','montana']:
 im=Image.open(root/'assets/tilesets'/(name+'.png'))
 if im.size!=(224,48):failures.append(f'{name}: tileset con tamaño inválido {im.size}')
print(f'Assets verificados: {len(manifest)} spritesheets, {states_total} animaciones, {frames_total} fotogramas, 5 tilesets')
print('Fallos:',failures[:30])
assert not failures
