"""Smoke test: Chrome real, menú, 5 mundos, físicas, diálogo, pausa y jefes."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
root=Path(__file__).parent.parent
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files'])
 page=browser.new_page(viewport={'width':1440,'height':900});errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content((root/'LA_VUELTA_DE_PIPO_JUEGO.html').read_text(encoding='utf8'),wait_until='load',timeout=25000)
 page.wait_for_function('window.__PIPO_DEBUG && window.__PIPO_DEBUG.scene === "menu"',timeout=25000)
 page.screenshot(path='/mnt/data/pipo_menu_preview.png')
 print('Menu loaded',page.title(),'sprites:',page.evaluate('Object.keys(window.PIPO_MANIFEST).length'))
 page.get_by_role('button',name='▶ JUGAR').click()
 page.wait_for_timeout(250)
 print('start state',page.evaluate('window.__PIPO_DEBUG.scene'))
 if page.evaluate('window.__PIPO_DEBUG.scene')=='dialogue':
  for i in range(5):page.keyboard.press('e');page.wait_for_timeout(110)
 page.screenshot(path='/mnt/data/pipo_world1_preview.png')
 page.keyboard.down('ArrowRight');page.wait_for_timeout(1200);page.keyboard.up('ArrowRight')
 print('x after moving',page.evaluate('window.__PIPO_DEBUG.player.x'))
 page.keyboard.press('Space');page.wait_for_timeout(280)
 print('y after jump',page.evaluate('window.__PIPO_DEBUG.player.y'))
 page.keyboard.press('KeyP');page.wait_for_timeout(120)
 print('pause state',page.evaluate('window.__PIPO_DEBUG.scene'))
 page.get_by_role('button',name='▶ REANUDAR').click()
 for i in range(5):
  page.evaluate('(i)=>window.__PIPO_DEBUG.startLevel(i)',i)
  page.wait_for_timeout(150)
  state=page.evaluate('({world:window.__PIPO_DEBUG.world,enemies:window.__PIPO_DEBUG.level.enemies.length,pickups:window.__PIPO_DEBUG.level.pickups.length,platforms:window.__PIPO_DEBUG.level.platforms.length})')
  print('world '+str(i+1),state)
  if i==4: page.screenshot(path='/mnt/data/pipo_world5_preview.png')
 print('errors',json.dumps(errors,ensure_ascii=False))
 browser.close()
 if errors:raise SystemExit(1)
