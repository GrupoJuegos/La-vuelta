from playwright.sync_api import sync_playwright
from pathlib import Path
html=(Path(__file__).parent.parent/'LA_VUELTA_DE_PIPO_JUEGO.html').read_text(encoding='utf8')
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 context=b.new_context(viewport={'width':900,'height':480},is_mobile=True,has_touch=True,device_scale_factor=1)
 page=context.new_page();errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
 page.set_content(html)
 page.wait_for_function('window.__PIPO_DEBUG.scene==="menu"',timeout=15000)
 page.get_by_role('button',name='▶ JUGAR').tap()
 if page.evaluate('window.__PIPO_DEBUG.scene')=='dialogue':
  for i in range(8):
   page.keyboard.press('e');page.wait_for_timeout(80)
 print('mobile',page.evaluate('({scene:window.__PIPO_DEBUG.scene, width:document.querySelector("#stage").clientWidth, height:document.querySelector("#stage").clientHeight, touch: getComputedStyle(document.querySelector("#touch")).display})'))
 x0=page.evaluate('window.__PIPO_DEBUG.player.x')
 page.locator('[data-act="right"]').dispatch_event('pointerdown',{'pointerId':11})
 page.wait_for_timeout(450)
 page.locator('[data-act="right"]').dispatch_event('pointerup',{'pointerId':11})
 x1=page.evaluate('window.__PIPO_DEBUG.player.x')
 print('movement with touch',x0,x1)
 page.screenshot(path='/mnt/data/pipo_mobile_preview.png')
 print('errors',errs)
 assert x1>x0, 'Touch right should move Pipo'
 assert not errs
 b.close()
