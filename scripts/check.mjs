import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const rel=(p)=>path.join(root,p);
const assert=(c,m)=>{if(!c)throw Error(m)};
const parse=(p)=>JSON.parse(fs.readFileSync(rel(p),'utf8'));
const html=fs.readFileSync(rel('index.html'),'utf8');
let checked=0;
for(const p of ['src/style.css','src/manifest.js','src/visual_metrics.js','src/game.js']) {
 assert(html.includes(p),`index.html no incluye ${p}`);
 assert(fs.statSync(rel(p)).size>0,`Archivo vacío: ${p}`); checked++;
}
const sprites=parse('assets/sprites/manifest.json');
for(const [key,entry] of Object.entries(sprites)) {
 assert(fs.existsSync(rel(`assets/sprites/${key}.png`)),`PNG faltante ${key}`);
 assert(entry?.frameWidth>0&&entry?.frameHeight>0,`Dimensiones inválidas ${key}`);
 assert(entry?.animations&&Object.keys(entry.animations).length>0,`Sin animaciones ${key}`);
 checked++;
}
const tiles=parse('assets/tilesets/manifest.json');
for(const world of tiles.biomes) {
 for(const p of [`assets/tilesets/${world}.png`,`assets/backgrounds/${world}.png`]){
 assert(fs.existsSync(rel(p)),`Falta ${p}`);checked++;
 }
}
assert(html.includes('id="game"'),'Falta canvas del juego');
console.log(`Integridad correcta: ${checked} referencias y recursos esenciales comprobados`);
