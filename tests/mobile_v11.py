from pathlib import Path
from playwright.sync_api import sync_playwright
file=Path('/mnt/data/LA_VUELTA_DE_PIPO_V11_PIXEL_ART.html')
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 context=b.new_context(viewport={'width':900,'height':480},is_mobile=True,has_touch=True,device_scale_factor=1)
 page=context.new_page();errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
 page.set_content(file.read_text(),wait_until='load',timeout=40000)
 page.wait_for_function('window.__PIPO_DEBUG && window.__PIPO_DEBUG.scene==="menu"',timeout=60000)
 page.get_by_role('button',name='▶ JUGAR').tap()
 if page.evaluate('window.__PIPO_DEBUG.scene')=='dialogue':
  for i in range(8):page.keyboard.press('e');page.wait_for_timeout(80)
 x0=page.evaluate('window.__PIPO_DEBUG.player.x')
 page.locator('[data-act="right"]').dispatch_event('pointerdown',{'pointerId':11})
 page.wait_for_timeout(400)
 page.locator('[data-act="right"]').dispatch_event('pointerup',{'pointerId':11})
 x1=page.evaluate('window.__PIPO_DEBUG.player.x')
 page.screenshot(path='/mnt/data/PIPO_V11_MOVIL.png')
 print('mobile input',x0,x1,'touch display',page.evaluate('getComputedStyle(document.querySelector("#touch")).display'),'errors',errs)
 assert x1>x0 and not errs
 b.close()
