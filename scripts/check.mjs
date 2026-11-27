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
for(const [key,entry] of Object.entries(sprites)){
 const file=`assets/sprites/${key}.png`;
 assert(fs.existsSync(rel(file)),`PNG faltante ${key}`);
 assert(entry?.frameWidth>0&&entry?.frameHeight>0,`Dimensiones inválidas ${key}`);
 const data=fs.readFileSync(rel(file));
 assert(data.length>=24&&data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),`PNG corrupto: ${key}`);
 const width=data.readUInt32BE(16),height=data.readUInt32BE(20);
 const columns=width/entry.frameWidth,rows=height/entry.frameHeight;
 assert(Number.isInteger(columns)&&columns>0&&Number.isInteger(rows)&&rows>0,`Celdas desalineadas: ${key} (${width}×${height})`);
 assert(entry.animations&&Object.keys(entry.animations).length>0,`Sin animaciones: ${key}`);
 for(const [name,animation] of Object.entries(entry.animations)){
  assert(Number.isInteger(animation.row)&&animation.row>=0&&animation.row<rows,`Fila inválida: ${key}/${name}`);
  assert(Number.isInteger(animation.frames)&&animation.frames>0&&animation.frames<=columns,`Fotogramas fuera de la hoja: ${key}/${name}`);
  assert(Number.isFinite(animation.fps)&&animation.fps>0,`Velocidad de animación inválida: ${key}/${name}`);
  assert(animation.start===animation.row*columns,`Índice inicial desalineado: ${key}/${name}`);
 }
 checked++;
}
const tiles=parse('assets/tilesets/manifest.json');
for(const world of tiles.biomes) {
 for(const p of [`assets/tilesets/${world}.png`,`assets/backgrounds/${world}.png`]){
 assert(fs.existsSync(rel(p)),`Falta ${p}`);checked++;
 }
 const svgPath=`assets/hd/tiles_${world}.svg`;
 const svg=fs.readFileSync(rel(svgPath),'utf8');
 assert(svg.includes('<svg')&&svg.includes('width="192"')&&svg.includes('height="48"'),`Atlas de texturas HD inválido: ${svgPath}`);
 assert(svg.length>10000,`Atlas de texturas incompleto: ${svgPath}`);
 checked++;
}
// New high-detail art must be present and valid; older sprites remain as fallbacks.
for(const [file,minSize] of [['assets/hd/characters.webp',100000],['assets/hd/controls.webp',10000]]){
 const data=fs.readFileSync(rel(file));
 assert(data.length>=minSize,`Atlas de alta calidad incompleto: ${file}`);
 assert(data.toString('ascii',0,4)==='RIFF'&&data.toString('ascii',8,12)==='WEBP',`Formato WebP incorrecto: ${file}`);
 checked++;
}
assert(fs.readFileSync(rel('src/game.js'),'utf8').includes('repairHDAtlas('),'Falta saneamiento de atlas HD');
assert(html.includes('src/hd_sprites_data.js'),'Falta el cargador de sprites HD de respaldo');
assert(html.includes('id="game"'),'Falta canvas del juego');
console.log(`Integridad correcta: ${checked} referencias y recursos esenciales comprobados`);
