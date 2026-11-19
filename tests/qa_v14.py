"""QA del juego real en Chromium: escalas, assets, escenas, combate y móvil.
Only assertions actually executed here are reported as PASS.
"""
import json, math
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE=Path(__file__).resolve().parents[1]
HTML=(BASE.parent/'LA_VUELTA_DE_PIPO_V14_BOSQUE_PIXEL_ART.html').read_text(encoding='utf-8')
results=[]
def ok(name,condition,extra=''):
    if not condition:raise AssertionError(f'{name}: {extra}')
    results.append({'test':name,'status':'PASS','detail':str(extra)})
    print('PASS',name,extra)

def browser_test(browser):
    page=browser.new_page(viewport={'width':1440,'height':900})
    errors=[];consoleerrors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:consoleerrors.append(m.text) if m.type=='error' else None)
    page.set_content(HTML,wait_until='load',timeout=60000)
    page.wait_for_function("window.__PIPO_DEBUG && window.__PIPO_DEBUG.scene==='menu'",timeout=60000)
    j=lambda expr:page.evaluate(expr)
    g='window.__PIPO_DEBUG'
    ok('arranque_menu',j(g+'.scene')=='menu')
    ok('recursos_45_cargados',j('Object.keys(window.PIPO_EMBEDDED_SPRITES).length')==45)
    ok('metrics_24',j(f'Object.keys({g}.metrics).length')==24)
    scale=j(f'{g}.metrics')
    ok('escala_protagonista_58',abs(scale['pipo']['effectiveVisibleHeight']-58)<1)
    ok('npc_mama_56',abs(scale['mama']['effectiveVisibleHeight']-56)<1)
    ok('npc_dueno_56',abs(scale['dueno']['effectiveVisibleHeight']-56)<1)
    ok('pescador_sentado_39',abs(scale['pescador']['effectiveVisibleHeight']-39)<1)
    ok('jefes_112_114',abs(scale['gallinagigante']['effectiveVisibleHeight']-114)<1 and abs(scale['radioloco']['effectiveVisibleHeight']-112)<1)
    page.screenshot(path=str(BASE.parent/'PIPO_ESCALA_MENU.png'))
    page.get_by_role('button',name='▶ JUGAR').click()
    ok('dialogo_inicial',j(g+'.scene')=='dialogue')
    for _ in range(4):page.keyboard.press('e');page.wait_for_timeout(85)
    ok('control_escena_jugar',j(g+'.scene')=='play')
    x=j(g+'.player.x');page.keyboard.down('ArrowRight');page.wait_for_timeout(300);page.keyboard.up('ArrowRight')
    ok('movimiento_derecha',j(g+'.player.x')>x+20)
    yy=j(g+'.player.y');page.keyboard.press('Space');page.wait_for_timeout(130)
    ok('salto',j(g+'.player.y')<yy-8)
    page.keyboard.press('p');ok('pausa_teclado',j(g+'.scene')=='pause')
    px=j(g+'.player.x');page.wait_for_timeout(175)
    ok('pausa_congela_fisica',abs(j(g+'.player.x')-px)<0.01)
    page.get_by_role('button',name='▶ REANUDAR').click();ok('reanudar',j(g+'.scene')=='play')
    # All five maps have real level data, game loop ticks, art, checkpoint and enemies.
    for i in range(5):
        j(f'{g}.startLevel({i})');page.wait_for_timeout(120)
        q=j(f'({{world:{g}.world,hp:{g}.player.hp,enemies:{g}.level.enemies.length,platforms:{g}.level.platforms.length,pickups:{g}.level.pickups.length}})')
        ok(f'mundo_{i+1}_carga_y_fisica',q['world']==i and q['hp']>0 and q['enemies']>=7 and q['platforms']>=10 and q['pickups']>=10,q)
        page.screenshot(path=str(BASE.parent/f'PIPO_QA_MUNDO_{i+1}.png'))
    # Healing/invulnerability, powerup and actual contact pickup.
    j(g+'.startLevel(0)')
    before=j(g+'.player.hp')
    j(g+'.player.hurt(1)');j(g+'.player.hurt(1)')
    ok('invulnerabilidad_sin_doble_dano',j(g+'.player.hp')==before-1)
    j(g+".player.setPower('cafe')")
    ok('powerup_velocidad',j(g+".player.powerType==='cafe' && "+g+'.player.powerTime>7'))
    j(g+'.player.invuln=90')
    pickup_result=j(f"""(()=>{{const g={g};g.startLevel(0);g.player.invuln=90;
      const c=g.level.pickups.find(c=>c.type==='coin'&&!c.taken);
      const before=g.save.coins;g.player.x=c.x-8;g.player.y=c.y-17;
      g.player.vx=0;g.player.vy=0;g.player.hitTime=0;
      g.tick(1/60);
      return {{taken:c.taken,before,after:g.save.coins}};
    }})()""")
    ok('monedas_recolectables', pickup_result['taken'] and pickup_result['after']>=pickup_result['before']+1, pickup_result)
    # Actual world completion, stage unlock and next-world UI.
    j(g+'.startLevel(0)')
    j(f'(()=>{{let p={g}.player,x={g}.level.goal;p.x=x.x+10;p.y=x.y+15;p.vx=0;p.vy=0;p.invuln=90}})()')
    j(g+'.tick(1/60)')
    ok('meta_mundo_1_se_completa_al_tocarla',j(g+'.scene')=='cleared')
    page.get_by_role('button',name='▶ SIGUIENTE MUNDO').click()
    ok('transicion_real_mundo_1_a_2',j(g+'.world')==1 and j(g+'.scene')=='play')
    # Power-up expiration and monkey theft/recovery.
    j(g+'.startLevel(2)')
    j(f'(()=>{{let p={g}.player,e={g}.level.enemies.find(x=>x.type===\'mono\');p.x=e.x;p.y=e.y;p.vx=0;p.vy=0;p.invuln=90;{g}.save.coins=12;}})()')
    j(g+'.tick(1/60)')
    ok('mono_roba_moneda',j(g+'.save.coins')==11)
    mono=j(f'{g}.level.enemies.find(x=>x.type===\'mono\')')
    ok('mono_guarda_moneda',mono['stolen']>=1)
    j(f'(()=>{{let e={g}.level.enemies.find(x=>x.type===\'mono\');{g}.damageEnemy(e,1);e.invuln=0;{g}.damageEnemy(e,1)}})()')
    ok('mono_suelta_moneda_al_ser_derrotado',j(f'{g}.level.pickups.some(c=>c.autoReturn===true)'))
    j(g+".player.setPower('platano')")
    j(g+'.player.powerTime=.005');j(g+'.tick(1/60)')
    ok('powerup_expira',j(g+".player.powerType===''") and j(g+'.player.powerTime')==0)
    # Water is hazardous and sends the player to a checkpoint.
    j(g+'.startLevel(3)')
    j(f'(()=>{{let p={g}.player;p.x=1100;p.y=483;p.vx=0;p.vy=0;p.invuln=0}})()')
    j(g+'.tick(1/60)')
    ok('caida_al_agua_quita_vida_y_reaparece',j(g+'.player.hp')==5 and j(g+'.player.x')<200)
    # Game-over and retry are connected.
    j(g+'.startLevel(0)')
    j(f'(()=>{{let p={g}.player;p.hp=1;p.invuln=0;p.hurt(1)}})()')
    ok('game_over_al_perder_vidas',j(g+'.scene')=='gameover')
    page.get_by_role('button',name='↻ REINTENTAR').click()
    ok('reintentar_restaurar_vidas',j(g+'.scene')=='play' and j(g+'.player.hp')==6)
    # Saves, checkpoints, and continue in first world.
    j(g+'.startLevel(0)')
    j(f'(()=>{{let p={g}.player;p.x=1455;p.y=412;p.vx=0;p.vy=0;p.invuln=90}})()')
    page.wait_for_timeout(130)
    ok('checkpoints_son_persistidos',j(g+'.save.checkpoints[0]')==1440)
    j(g+'.showMenu()')
    continue_enabled=page.get_by_role('button',name='↻ CONTINUAR').is_enabled()
    ok('continuar_habilitado_con_checkpoint',continue_enabled)
    page.get_by_role('button',name='↻ CONTINUAR').click(timeout=3500,force=True)
    ok('continuar_desde_checkpoint',j(g+'.world')==0 and j(g+'.player.x')>=1450)
    # Fragile platform disappears and reappears through simulation time, without async timers.
    j(g+'.startLevel(1)')
    v=j(f'{g}.level.platforms.find(p=>p.kind===\'fragile\')')
    ok('plataforma_fragil_existe',v is not None)
    j(f'(()=>{{let p={g}.level.platforms.find(x=>x.kind===\'fragile\');p.crack=.01;}})()')
    j(f'(()=>{{for(let i=0;i<3;i++){g}.tick(1/60)}})()')
    ok('plataforma_se_rompe',j(f'{g}.level.platforms.find(p=>p.kind===\'fragile\').broken') is True)
    j(f'(()=>{{for(let i=0;i<116;i++){g}.tick(1/60)}})()')
    ok('plataforma_reaparece',j(f'{g}.level.platforms.find(p=>p.kind===\'fragile\').broken') is False)
    # Boss gate must not be skipped.
    j(g+'.startLevel(4)')
    j(f'(()=>{{let p={g}.player,x={g}.level.goal;p.x=x.x;p.y=x.y;p.vx=0;p.vy=0;p.invuln=90}})()')
    j(g+'.tick(1/60)')
    ok('meta_bloqueada_con_jefe_vivo',j(g+'.scene')=='play')
    # Boss can be damaged by keyboard attack released on its drawn animation impact frame.
    j(g+'.startLevel(1)')
    j(f'(()=>{{let p={g}.player,b={g}.level.boss;p.x=b.x-50;p.y=412;p.vx=0;p.vy=0;p.dir=1;p.invuln=90;{g}.level.enemies=[];}})()')
    page.keyboard.press('z');page.wait_for_timeout(355)
    hp=j(g+'.level.boss.hp')
    ok('golpe_real_jefe_1_sin_debug_damage',hp==2,{'hp':hp})
    page.wait_for_timeout(1300)
    page.keyboard.press('z');page.wait_for_timeout(320)
    hp2=j(g+'.level.boss.hp')
    ok('fase_2_gallina',hp2==1,{'hp':hp2})
    page.wait_for_timeout(1450)
    page.keyboard.press('z');page.wait_for_timeout(320)
    ok('gallina_derrotada_por_controles',j(g+'.level.boss.alive') is False)
    # Bosso 2 and ending. 3 actual hits using keyboard, with invulnerability windows.
    j(g+'.startLevel(4)')
    j(f'(()=>{{let p={g}.player,b={g}.level.boss;p.x=b.x-48;p.y=b.y+49;p.vx=0;p.vy=0;p.dir=1;p.invuln=90;{g}.level.enemies=[]}})()')
    for expected in (2,1,0):
        page.keyboard.press('z');page.wait_for_timeout(340)
        actual=j(g+'.level.boss.hp')
        ok(f'radioloco_hp_{expected}',actual==expected,{'expected':expected,'actual':actual})
        page.wait_for_timeout(1320)
    ok('radioloco_derrotado',j(g+'.level.boss.alive') is False)
    j(f'(()=>{{let p={g}.player,x={g}.level.goal;p.x=x.x;p.y=x.y;p.vx=0;p.vy=0}})()')
    j(g+'.tick(1/60)')
    ok('dialogo_final_del_arroz',j(g+'.scene')=='dialogue')
    for _ in range(6):page.keyboard.press('e');page.wait_for_timeout(90)
    ok('pantalla_final',j(g+'.scene')=='ending')
    ok('final_con_animacion_canvas',page.locator('#ending-canvas').count()==1)
    page.screenshot(path=str(BASE.parent/'PIPO_QA_FINAL.png'))
    ok('errores_js_cero',len(errors)==0,errors)
    ok('errores_consola_cero',len(consoleerrors)==0,consoleerrors)
    page.close()

def mobile_test(browser):
    page=browser.new_page(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=1)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(HTML,wait_until='load',timeout=60000)
    page.wait_for_function("window.__PIPO_DEBUG?.scene==='menu'",timeout=60000)
    page.get_by_role('button',name='▶ JUGAR').click()
    for _ in range(4):page.locator('#dialogue').tap();page.wait_for_timeout(75)
    ok('movil_botones_visibles',page.locator('#touch').evaluate('(el)=>getComputedStyle(el).display')!='none')
    x=page.evaluate('window.__PIPO_DEBUG.player.x')
    box=page.locator('[data-act="right"]').bounding_box();assert box
    page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);page.mouse.down();page.wait_for_timeout(500);page.mouse.up()
    ok('movil_derecha_responde',page.evaluate('window.__PIPO_DEBUG.player.x')>x+10)
    page.screenshot(path=str(BASE.parent/'PIPO_QA_MOVIL.png'))
    ok('movil_sin_excepciones_js',not errors,errors)
    page.close()

with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    try:
        browser_test(browser)
        mobile_test(browser)
    finally:browser.close()

outfile=BASE/'REPORTE_QA_INTEGRAL.json'
outfile.write_text(json.dumps({'tests':results,'passed':len(results),'failed':0},ensure_ascii=False,indent=2)+'\n')
print('QA OK:',len(results),'checks. Saved:',outfile)
