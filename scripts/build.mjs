import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildActorSheets } from './build_actor_sheets.mjs';
import { rebuildNativeArt } from './rebuild_native_art.mjs';
import { buildMotionV6 } from './build_motion_v6.mjs';
import { buildMountainV8 } from './build_mountain_v8.mjs';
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

await rebuildNativeArt(root,output);
await buildMotionV6(root,output);
await buildMountainV8(root,output);
buildActorSheets(output,output);
fs.appendFileSync(path.join(output,'src','animation2x.js'),'window.PIPO_REBUILT_NATIVE=true;\n');
const html=path.join(output,'index.html');
const source=fs.readFileSync(html,'utf8');
const tag='<script src="src/game.js" defer></script>';
if(!source.includes(tag))throw Error('No game script tag for animation atlas injection');
fs.writeFileSync(html,source.replace(tag,'<script src="src/animation2x.js"></script>\n  <script src="src/motion-v6.js"></script>\n  <script src="src/mountain-v8.js"></script>\n  '+tag));
