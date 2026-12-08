import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildActorSheets } from './build_actor_sheets.mjs';
import { rebuildNativeArt } from './rebuild_native_art.mjs';
import { buildMotionV6 } from './build_motion_v6.mjs';
import { buildMountainV8 } from './build_mountain_v8.mjs';
import { buildR12 } from './build_r12.mjs';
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
buildR12(root,output);
buildActorSheets(output,output);
fs.appendFileSync(path.join(output,'src','animation2x.js'),'window.PIPO_REBUILT_NATIVE=true;\n');
const html=path.join(output,'index.html');
const source=fs.readFileSync(html,'utf8');
const tag='<script src="src/game.js" defer></script>';
if(!source.includes(tag))throw Error('No game script tag for animation atlas injection');
fs.writeFileSync(html,source.replace(tag,'<script src="src/animation2x.js"></script>\n  <script src="src/motion-v6.js"></script>\n  <script src="src/mountain-v8.js"></script>\n  '+tag));

// El candidato solo se incluye en la preview de comparación, nunca en producción.
const includeReview=process.env.VERCEL_ENV!=='production' && (process.env.PIPO_INCLUDE_REVIEW==='1'||(process.env.VERCEL_ENV==='preview'&&process.env.VERCEL_GIT_COMMIT_REF==='review/r1.2-integration'));
if(includeReview){
 const candidate=path.join(root,'review','r1.2','index.html');
 const reviewOutput=path.join(output,'revision-r12');
 fs.mkdirSync(reviewOutput,{recursive:true});
 fs.copyFileSync(candidate,path.join(reviewOutput,'index.html'));
 console.log('Candidato R1.2 disponible en /revision-r12/ (solo revisión).');
}
