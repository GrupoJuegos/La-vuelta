import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const output=path.join(root,'dist');
for(const key of ['index.html','src/style.css','src/game.js','src/manifest.js','src/visual_metrics.js','assets/sprites/manifest.json']) {
  if(!fs.existsSync(path.join(root,key))) throw Error(`Falta recurso obligatorio: ${key}`);
}
fs.rmSync(output,{recursive:true,force:true});
fs.mkdirSync(output,{recursive:true});
for(const key of ['index.html','src','assets']) {
  fs.cpSync(path.join(root,key),path.join(output,key),{recursive:true});
}
console.log(`Preparado para Vercel: ${output} (HTML, JS, CSS y recursos)`);
