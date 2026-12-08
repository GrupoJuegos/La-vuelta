import fs from 'node:fs';
import path from 'node:path';
function extract(html,name){const m=html.match(new RegExp("window\\."+name+"=(.*?);(?=window\\.|</script>)"));if(!m)throw Error("Missing "+name);return JSON.parse(m[1]);}
function validate(pack,images){
 let clips=0,frames=0;const pages=Object.entries(pack.pages);
 for(const [id,p] of pages){if(!images[p.url]?.startsWith("data:image/png;base64,")||p.width<=0||p.height<=0)throw Error("Missing atlas "+id);}
 for(const [id,e] of Object.entries(pack.entities)){if(!Number.isFinite(e.pivot?.x)||!Number.isFinite(e.pivot?.y))throw Error("Invalid pivot "+id);
 for(const [state,a] of Object.entries(e.animations)){clips++;if(!a.frames.length||!Number.isFinite(a.fps)||!(a.fps>0))throw Error("Empty clip "+id+"/"+state);for(const f of a.frames){frames++;const p=pack.pages[f.page];if((f.durationMs!=null&&(!Number.isFinite(f.durationMs)||f.durationMs<=0))||!p||![f.x,f.y,f.w,f.h,f.ox,f.oy].every(Number.isFinite)||f.x<0||f.y<0||f.w<=0||f.h<=0||f.x+f.w>p.width||f.y+f.h>p.height)throw Error("Invalid frame "+id+"/"+state);}}}
 return {pages:pages.length,entities:Object.keys(pack.entities).length,clips,frames};
}
export function buildR12(root, output) {
 const html=fs.readFileSync(path.join(root,'review/r1.2/index.html'),'utf8');
 const pack=extract(html,'R1_PACK'),images=extract(html,'R1_IMAGES');
 const stats=validate(pack,images);
 const target=path.join(output,'assets/r12');
 for(const [file,url] of Object.entries(images)){
   if(!/^(atlas|arte)\/[a-z0-9_/-]+\.png$/.test(file)||file.split('/').includes('..'))throw Error('Unexpected R1.2 path '+file);
   if(!url.startsWith('data:image/png;base64,'))throw Error('Invalid image '+file);
   const bytes=Buffer.from(url.slice('data:image/png;base64,'.length),'base64');
   if(bytes.length<24||bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||bytes.toString('ascii',12,16)!=='IHDR')throw Error('Invalid PNG '+file);
   const meta=Object.values(pack.pages).find(p=>p.url===file);
   if(meta&&(bytes.readUInt32BE(16)!==meta.width||bytes.readUInt32BE(20)!==meta.height))throw Error('Incorrect PNG size '+file);
   const dest=path.join(target,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,bytes);
 }
 fs.writeFileSync(path.join(target,'manifest.json'),JSON.stringify(pack));
 fs.writeFileSync(path.join(target,'audit.json'),JSON.stringify({...stats,images:Object.keys(images).length},null,2));
 console.log('R1.2 validated and extracted:',stats);
 return stats;
}
