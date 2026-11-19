import {spawnSync} from 'node:child_process';
import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const build=spawnSync(process.execPath,['scripts/build.mjs'],{cwd:root,stdio:'inherit'});
if(build.status!==0) process.exit(build.status||1);
const base=path.join(root,'dist');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=createServer((req,res)=>{
 let requested;
 try{requested=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400).end();return;}
 if(requested==='/')requested='/index.html';
 const safe=path.resolve(base,'.'+requested);
 if(!(safe===base||safe.startsWith(base+path.sep))){res.writeHead(403).end();return;}
 if(!existsSync(safe)||!statSync(safe).isFile()){res.writeHead(404).end('No encontrado');return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(safe)]||'application/octet-stream','Cache-Control':'no-cache'});
 res.end(readFileSync(safe));
});
const port=Number(process.env.PORT||4173);
server.listen(port,'127.0.0.1',()=>console.log(`Juego local en http://localhost:${port}`));
