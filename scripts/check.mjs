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
// Check actual atlas dimensions, complete state coverage and frame bounds.
const combatAtlasFiles=['enemies-authored-v3','bosses-authored-v3','extra-enemies-authored-v3'];
for(const key of combatAtlasFiles){
 const m=parse('assets/hd/'+key+'.json'),data=fs.readFileSync(rel(m.file));
 assert(data.toString('ascii',0,4)==='RIFF'&&data.toString('ascii',8,12)==='WEBP','WebP de combate inválido');
 let width=0,height=0;
 for(let off=12;off+8<=data.length;){
  const tag=data.toString('ascii',off,off+4),size=data.readUInt32LE(off+4),i=off+8;
  assert(i+size<=data.length,'WebP de combate truncado');
  if(tag==='VP8X'&&size>=10){width=1+data.readUIntLE(i+4,3);height=1+data.readUIntLE(i+7,3);break}
  if(tag==='VP8L'&&size>=5&&data[i]===0x2f){const bits=data.readUInt32LE(i+1);width=1+(bits&0x3fff);height=1+((bits>>>14)&0x3fff);break}
  if(tag==='VP8 '&&size>=10){width=data.readUInt16LE(i+6)&0x3fff;height=data.readUInt16LE(i+8)&0x3fff;break}
  off=i+size+(size%2);
 }
 assert(width===m.columns*m.frameWidth&&height===Math.ceil(m.frameCount/m.columns)*m.frameHeight,'Dimensiones de atlas incorrectas: '+key);
 assert(m.anchorX>0&&m.anchorX<m.frameWidth&&m.anchorY>0&&m.anchorY<=m.frameHeight,'Anclaje incorrecto');
 for(const [name,a] of Object.entries(m.actors)){
  assert(a.idleHeight>0&&a.idleHeight<=m.frameHeight,'Escala inválida: '+name);
  for(const state of Object.keys(sprites[name].animations)){
   assert(Array.isArray(a.animations[state])&&a.animations[state].length>0,'Estado de combate faltante '+name+'/'+state);
   assert(a.animations[state].every(i=>Number.isInteger(i)&&i>=0&&i<m.frameCount),'Fotograma inválido '+name+'/'+state);
  }
 }
 checked+=2;
}
assert(fs.readFileSync(rel('src/game.js'),'utf8').includes('repairHDAtlas('),'Falta saneamiento de atlas HD');
assert(html.includes('src/hd_sprites_data.js'),'Falta el cargador de sprites HD de respaldo');
assert(html.includes('id="game"'),'Falta canvas del juego');
console.log(`Integridad correcta: ${checked} referencias y recursos esenciales comprobados`);

// Dedicated river atlas must contain all independent aquatic frames with valid indices.
{
 const m=parse('assets/hd/river/river-art-v4.json');
 const {createHash}=await import('node:crypto');const raw=fs.readFileSync(rel(m.file));
 assert(createHash('sha256').update(raw).digest('hex')===m.sha256,'River atlas checksum mismatch');
 const sharp=(await import('sharp')).default;
 const {data,info}=await sharp(raw).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert(info.width===m.columns*m.cell&&info.height===m.rows*m.cell,'River atlas grid mismatch');
 assert(m.frameCount===184&&Object.keys(m.actors.pipo.animations).length===13&&Object.keys(m.actors.cocodrilo.animations).length===13&&Object.keys(m.effects).length===7,'River atlas state coverage');
 const clips=[...Object.values(m.actors).flatMap(a=>Object.values(a.animations)),...Object.values(m.effects)];
 for(const a of clips)assert(a.fps>0&&a.frames.length>1&&a.frames.every(i=>Number.isInteger(i)&&i>=0&&i<m.frameCount),'River frame index');
 for(let f=0;f<m.frameCount;f++){let pixels=0;const x0=(f%m.columns)*m.cell,y0=Math.floor(f/m.columns)*m.cell;for(let y=0;y<m.cell;y++)for(let x=0;x<m.cell;x++)if(data[((y0+y)*info.width+x0+x)*4+3]>35)pixels++;assert(pixels>0,'Empty aquatic frame '+f);}
 console.log('PASS: 184 aquatic resource cells, SHA-256, 26 actor clips, 7 effect families, all nonempty');
}

 // V6 standalone terrestrial atlas: rasterize the actual SVG, inspect every cell and report duplicates honestly.
{
 const m=parse('assets/hd/v6/caiman.json'),raw=fs.readFileSync(rel(m.file));
 const sharp=(await import('sharp')).default,{createHash}=await import('node:crypto');
 const {data,info}=await sharp(raw).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert(info.width===m.columns*m.frameWidth&&info.height===m.rows*m.frameHeight,'Caiman atlas dimensions');
 const hashes=new Set();let duplicates=0;const ranges=[];
 for(const [name,a] of Object.entries(m.animations)){assert(a.frames>0&&a.fps>0&&a.start>=0&&a.start+a.frames<=m.frameCount,'Caiman invalid animation: '+name);ranges.push(...Array.from({length:a.frames},(_,i)=>a.start+i));}
 assert(new Set(ranges).size===m.frameCount&&ranges.length===m.frameCount,'Caiman frame coverage');
 for(let f=0;f<m.frameCount;f++){
  const x=f%m.columns*m.frameWidth,y=Math.floor(f/m.columns)*m.frameHeight;
  const cell=Buffer.alloc(m.frameWidth*m.frameHeight*4);let pixels=0,edge=0;
  for(let j=0;j<m.frameHeight;j++){
   const off=((y+j)*info.width+x)*4;
   data.copy(cell,j*m.frameWidth*4,off,off+m.frameWidth*4);
   for(let i=0;i<m.frameWidth;i++)if(data[off+i*4+3]>32){pixels++;if(i===0||j===0||i===m.frameWidth-1||j===m.frameHeight-1)edge++;}
  }
  assert(pixels>100&&edge===0,'Caiman cell empty or clipped: '+f);
  const hash=createHash('sha256').update(cell).digest('hex');if(hashes.has(hash))duplicates++;hashes.add(hash);
 }
 console.log('Caiman atlas: '+m.frameCount+' occupied cells, '+hashes.size+' distinct rendered cells, '+duplicates+' repeated cells, '+Object.keys(m.animations).length+' states; no edge clipping.');
}

 // Pipo V6: audit the actual movement atlas rather than merely counting its cells.
{
 const m=parse('assets/hd/v6/pipo-locomotion.json'),sharp=(await import('sharp')).default,{createHash}=await import('node:crypto');
 const {data,info}=await sharp(rel(m.file)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert(info.width===m.columns*m.frameWidth&&info.height===m.rows*m.frameHeight,'Pipo V6 atlas dimensions');
 const hashes=new Set();
 for(let f=0;f<m.frameCount;f++){
  const x=f%m.columns*m.frameWidth,y=Math.floor(f/m.columns)*m.frameHeight;const cell=Buffer.alloc(m.frameWidth*m.frameHeight*4);let count=0,edge=0;
  for(let j=0;j<m.frameHeight;j++){const off=((y+j)*info.width+x)*4;data.copy(cell,j*m.frameWidth*4,off,off+m.frameWidth*4);for(let i=0;i<m.frameWidth;i++)if(data[off+i*4+3]>32){count++;if(i===0||j===0||i===m.frameWidth-1||j===m.frameHeight-1)edge++;}}
  assert(count>100&&!edge,'Invalid Pipo V6 cell '+f);hashes.add(createHash('sha256').update(cell).digest('hex'));
 }
 assert(hashes.size===24,'Pipo V6 duplicate movement poses');console.log('PASS: 24 distinct Pipo V6 movement frames, no clipped edges');
}
