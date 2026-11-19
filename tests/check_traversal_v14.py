from playwright.sync_api import sync_playwright
from pathlib import Path
import json
h=(Path(__file__).resolve().parents[2]/'LA_VUELTA_DE_PIPO_V14_BOSQUE_PIXEL_ART.html').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page();page.set_content(h,wait_until='load');page.wait_for_function('window.__PIPO_DEBUG?.scene==="menu"')
 checks=[]
 for w in range(5):
  result=page.evaluate('''(w)=>{
    const g=window.__PIPO_DEBUG;g.save.introDone=true;g.startLevel(w);g.player.invuln=9999;
    const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}));
    key('keydown','ArrowRight');let max=0,stalls=0,stalled=0,latest=0,hp=6;
    for(let i=0;i<3600;i++){
     if(g.scene!=='play')break;
     if(i%48===0){key('keydown','Space');}
     if(i%48===28){key('keyup','Space');}
     if(w>=1&&g.level.boss?.alive&&g.player.x>g.level.boss.x-190){for(let j=0;j<3;j++){g.damageBoss(g.level.boss);g.level.boss.invuln=0;}}
     if(i%100===0){if(g.player.x<latest+12)stalled++;latest=g.player.x;}
     g.tick(1/60);max=Math.max(max,g.player.x);
    }
    key('keyup','ArrowRight');key('keyup','Space');
    return {world:w,x:Math.round(g.player.x),max:Math.round(max),scene:g.scene,goal:g.level.goal.x,stalled,life:g.player.hp};
  }''',w)
  assert result['scene'] in ('cleared','dialogue','ending'), result
  assert result['x']>result['goal']-60,result
  checks.append(result)
  print('PASS traversal',result,flush=True)
 b.close()
 (Path(__file__).resolve().parents[1]/'REPORTE_TRAVESIA.json').write_text(json.dumps({'checks':checks,'passed':len(checks)},ensure_ascii=False,indent=2)+'\n')
