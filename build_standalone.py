"""Empaqueta el juego HTML5 con PNG, fondos, tilesets y metadatos en un HTML autónomo."""
from pathlib import Path
import base64,json
root=Path(__file__).parent
html=(root/'index.html').read_text(encoding='utf-8')
css=(root/'src/style.css').read_text(encoding='utf-8')
manifest=(root/'src/manifest.js').read_text(encoding='utf-8')
scales=(root/'src/visual_metrics.js').read_text(encoding='utf-8')
engine=(root/'src/game.js').read_text(encoding='utf-8')
def encode_files(folder):
 return {f.stem:'data:image/png;base64,'+base64.b64encode(f.read_bytes()).decode('ascii') for f in sorted(folder.glob('*.png'))}
resources={
 'PIPO_EMBEDDED_SPRITES':encode_files(root/'assets/sprites'),
 'PIPO_EMBEDDED_TILESETS':encode_files(root/'assets/tilesets'),
 'PIPO_EMBEDDED_BACKGROUNDS':encode_files(root/'assets/backgrounds'),
}
assert '<link rel="stylesheet" href="src/style.css">' in html
assert '<script src="src/game.js" defer></script>' in html
html=html.replace('<link rel="stylesheet" href="src/style.css">','<style>'+css+'</style>')
html=html.replace('<script src="src/manifest.js"></script>','<script>'+manifest+'</script>')
html=html.replace('<script src="src/visual_metrics.js"></script>','<script>'+scales+'</script>')
inline='\n'.join('<script>window.'+key+'='+json.dumps(value,separators=(',',':'))+';</script>' for key,value in resources.items())
html=html.replace('<script src="src/game.js" defer></script>',inline+'\n<script>'+engine+'</script>')
output=root.parent/'LA_VUELTA_DE_PIPO_V14_BOSQUE_PIXEL_ART.html'
output.write_text(html,encoding='utf-8')
dist=root/'dist'/'index.html'
dist.parent.mkdir(parents=True,exist_ok=True)
dist.write_text(html,encoding='utf-8')
print('Standalone:',output,'size:',output.stat().st_size,'bytes; dist:',dist)
