// R2 original pixel-geometry source: species-specific defeat choreography.
// The body comes from the articulated rig and is redrawn for each frame.
export const defeatProfiles=Object.freeze({
 pipo:['fall','#d8b48b','#a34b44',.48,4],
 gallina:['feather','#fff3d2','#bc7846',.37,7],
 perro:['fall','#c69a70','#80533c',.42,5],
 cangrejo:['shell','#d86b4d','#f4b379',.39,5],
 motorista:['metal','#a5b7bf','#db8057',.47,7],
 mono:['fall','#c99a66','#785334',.44,5],
 iguana:['scale','#83ac63','#bed083',.35,5],
 serpiente:['scale','#92a758','#d6d68c',.24,4],
 abeja:['wing','#f2cf65','#c5e8e6',.51,7],
 planta:['leaf','#81a75b','#c17a55',.26,6],
 cocodrilo:['bubble','#9bdad8','#6e9a62',.57,6],
 caiman:['scale','#aab76e','#536a42',.34,6],
 roca:['stone','#a7bbc2','#586c7a',.29,9],
 monogigante:['fall','#ae8a68','#d2b38c',.38,8],
 abejagigante:['wing','#f4bd58','#c3e1d8',.46,8],
 lata:['metal','#bac5c1','#d5795b',.22,6],
 botella:['glass','#b5e3c6','#4d8f78',.19,8],
 gato:['fall','#d4b68c','#ab8057',.38,4],
 gallinagigante:['feather','#f9e8b5','#c57958',.38,9],
 radioloco:['spark','#ffe58e','#c5a7ff',.53,10]
});
const r=(x,y,w,h,c)=>'<rect x="'+Math.round(x)+'" y="'+Math.round(y)+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
const p=(points,c)=>'<polygon points="'+points.map(([x,y])=>Math.round(x)+','+Math.round(y)).join(' ')+'" fill="'+c+'"/>';
const smooth=t=>t*t*(3-2*t);
export function defeatArt(name,state,t,body,anchorY=96){
 if(!/^(?:water_|swim_)?death$|^shutdown$/.test(state)||!defeatProfiles[name])return body;
 t=Math.min(1,Math.max(0,t));const [kind,c,hi,flatten,n]=defeatProfiles[name];
 const fall=smooth(Math.min(1,Math.max(0,(t-.12)/.72)));
 const shake=t<.23?Math.sin(t*52)*2*(1-t/.23):0;
 const sy=1-(1-flatten)*fall,sx=1-.09*fall;
 const water=state.startsWith('water_')||state.startsWith('swim_'),base=water?anchorY:96;
 const dx=Math.round(shake+(kind==='metal'?4:kind==='fall'?-3:0)*fall);
 let v='<g transform="translate('+dx+' 0) translate(64 '+base+') scale('+sx.toFixed(4)+' '+sy.toFixed(4)+') translate(-64 -'+base+')">'+body+'</g>';
 const burst=Math.max(0,(t-.22)/.78);
 if(burst>0&&t<.98)for(let i=0;i<n;i++){
  const a=2*Math.PI*i/n,spread=8+burst*27,x=64+Math.cos(a)*spread,y=base-12-Math.sin(Math.PI*burst)*20+Math.sin(a)*spread*.35,color=i%2?hi:c;
  if(kind==='bubble')v+=r(x-2,y-2,5,1,color)+r(x-2,y-1,1,3,color)+r(x+2,y-1,1,3,color)+r(x-1,y+2,3,1,color);
  else if(kind==='feather'||kind==='leaf'||kind==='wing')v+=p([[x-3,y+2],[x-1,y-3],[x+4,y-4],[x+2,y+1]],color)+r(x-1,y,1,3,hi);
  else if(kind==='glass'||kind==='scale')v+=p([[x-3,y-2],[x+3,y-4],[x+1,y+4]],color);
  else if(kind==='stone')v+=p([[x-3,y-2],[x+1,y-4],[x+4,y],[x+1,y+3],[x-3,y+2]],color);
  else if(kind==='spark')v+=r(x-3,y,7,1,color)+r(x,y-3,1,7,color);
  else if(kind==='metal'||kind==='shell')v+=r(x-2,y-2,5,4,color)+r(x-1,y-2,3,1,hi);
  else v+=r(x-2,y,4,2,color)+r(x,y-2,2,2,hi);
 }
 return v;
}
