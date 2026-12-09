import fs from 'node:fs';

async function runSuite(source){
 const check=(condition,label)=>{if(!condition)throw Error(label);};
 const frame=page=>({page,x:0,y:0,w:20,h:20,ox:0,oy:0,durationMs:100});
 const idle={fps:10,loop:true,frames:[frame('a'),frame('b')]};
 const swim={fps:10,loop:true,frames:[frame('a'),frame('b')]};
 const pack={pages:{a:{url:'a.png',width:64,height:64},b:{url:'b.png',width:64,height:64}},entities:{pipo:{group:'personajes',pivot:{x:10,y:20},animations:{idle,swim}}}};
 const blocked=new Set(['b.png']);
 let slow=null;
 const window={};
 class FakeImage{
  set src(value){this.file=value.replace(/^assets\/r12\//,'');}
  get naturalWidth(){return this.file.startsWith('arte/')?480:64;}
  get naturalHeight(){return this.file.startsWith('arte/')?270:64;}
  async decode(){
   if(slow&&slow.file===this.file){const gate=slow;slow=null;gate.entered();await gate.wait;}
   if(blocked.has(this.file))throw Error('missing '+this.file);
  }
 }
 const fetch=async()=>({ok:true,json:async()=>pack});
 // The fixture uses only simple query strings; native URLSearchParams when available.
 const Params=typeof URLSearchParams==='undefined'?class{constructor(q){this.params=new Map(q.slice(1).split('&').map(x=>x.split('=')));}get(k){return this.params.get(k)??null;}}:URLSearchParams;
 new Function('URLSearchParams','location','window','fetch','Image',source)(Params,{search:'?art=r12&complete=r12'},window,fetch,FakeImage);
 const r=window.PIPO_R12;
 const context={draws:0,save(){},restore(){},translate(){},scale(){},drawImage(){this.draws++;}};
 const metric={scale:1,targetVisibleHeight:20},meta={frameWidth:20,frameHeight:20};
 const actor=clock=>r.actor(context,'pipo','idle',0,0,false,1,clock,metric,meta,1);
 const complete=clock=>r.completeActor(context,'pipo','swim_forward',0,0,false,1,clock,null,metric,meta,1);
 const bg=()=>r.background(context,96,54,0);
 await r.prepare(['pipo'],0);
 check(r.stats().pages.includes('a')&&!r.stats().pages.includes('b'),'fixture partial atlas');
 check(!actor(0)&&!actor(.15)&&!complete(0)&&!complete(.15),'entire missing clip falls back on both render paths');
 check(context.draws===0,'fallback must leave canvas untouched');
 check(r.stats().errors.length===1,'asset failure recorded');
 blocked.clear();
 await r.prepare(['pipo'],0);
 check(actor(0)&&actor(.15)&&complete(0)&&complete(.15),'retry restores full animation');
 check(r.stats().errors.length===0&&r.stats().preparedWorld===0&&!r.stats().loading,'successful retry publishes new snapshot');
 let entered,release;
 const waiting=new Promise(resolve=>{entered=resolve;});
 const gate=new Promise((_,reject)=>{release=reject;});
 slow={file:'arte/colmado/medio.png',entered,wait:gate};
 const old=r.prepare(['pipo'],1);
 await waiting;
 const draws=context.draws;
 check(r.stats().loading&&r.stats().preparedWorld===null&&!actor(0)&&!bg(),'loading cannot render old-world assets');
 check(context.draws===draws,'loading fallback does not draw');
 await r.prepare(['pipo'],2);
 check(r.stats().preparedWorld===2&&!r.stats().loading&&bg()&&actor(0),'latest world publishes');
 release(Error('obsolete world failure'));
 await old;
 check(r.stats().preparedWorld===2&&!r.stats().loading&&!r.stats().errors.length&&bg()&&actor(0),'obsolete request cannot overwrite snapshot or diagnostics');
 await r.prepare(['pipo'],-1);
 check(r.stats().preparedWorld===2,'invalid world ignored');
 return 'PASS: atomic clips, retry, loading fallback, obsolete generation, invalid world';
}

console.log(await runSuite(fs.readFileSync(new URL('../src/r12-art.js',import.meta.url),'utf8')));
