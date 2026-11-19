from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
file=root/'LA_VUELTA_DE_PIPO_V11_PIXEL_ART.html'
with sync_playwright() as p:
    b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    page=b.new_page(viewport={'width':1440,'height':900})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(file.read_text(encoding='utf8'),wait_until='load',timeout=50000)
    page.wait_for_function("window.__PIPO_DEBUG && window.__PIPO_DEBUG.scene==='menu'",timeout=60000)
    print('menu',page.title(),'sprites',page.evaluate('Object.keys(window.PIPO_MANIFEST).length'))
    page.screenshot(path='/mnt/data/PIPO_V11_MENU.png')
    page.get_by_role('button',name='▶ JUGAR').click()
    for i in range(6):
        if page.evaluate('window.__PIPO_DEBUG.scene')!='dialogue':break
        page.keyboard.press('e'); page.wait_for_timeout(140)
    page.screenshot(path='/mnt/data/PIPO_V11_MUNDO_1.png')
    x0=page.evaluate('window.__PIPO_DEBUG.player.x')
    page.keyboard.down('ArrowRight');page.wait_for_timeout(450);page.keyboard.up('ArrowRight')
    print('move',x0,page.evaluate('window.__PIPO_DEBUG.player.x'))
    page.keyboard.press('Space');page.wait_for_timeout(140)
    print('jump y',page.evaluate('window.__PIPO_DEBUG.player.y'))
    page.keyboard.press('p');page.wait_for_timeout(120)
    print('pause',page.evaluate('window.__PIPO_DEBUG.scene'))
    page.get_by_role('button',name='▶ REANUDAR').click()
    for i in range(5):
        page.evaluate('(i)=>window.__PIPO_DEBUG.startLevel(i)',i)
        page.wait_for_timeout(180)
        page.screenshot(path=f'/mnt/data/PIPO_V11_MUNDO_{i+1}.png')
        print(i,page.evaluate('({world:window.__PIPO_DEBUG.world, enemies:window.__PIPO_DEBUG.level.enemies.length, platforms:window.__PIPO_DEBUG.level.platforms.length})'))
    print('errors',errors)
    b.close()
    if errors: raise RuntimeError(str(errors))
