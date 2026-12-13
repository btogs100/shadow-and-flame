import asyncio
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    await pg.evaluate("""()=>startLoading({region:'shire',gold:3000,reveal:true,speed:1,seed:3,slots:[{type:'human',faction:'gondor',team:0,color:0},{type:'ai',diff:'easy',faction:'mordor',team:0,color:1}],title:'T',mode:'skirmish'})""")
    await pg.wait_for_timeout(2500)
    await pg.evaluate("""()=>{ const h=G.blds.find(b=>b.owner===0); centerCam(h.tx+1,h.ty+1); window.__h=h; }""")
    await pg.wait_for_timeout(300); await pg.screenshot(path='shots/c0.png', clip={'x':340,'y':60,'width':600,'height':440})
    await pg.evaluate("()=>{ const h=window.__h; h.hp=0; kill(h, null); }")
    for i,t in enumerate([350,500,700,1500,4000]):
        await pg.wait_for_timeout(t); await pg.screenshot(path=f'shots/c{i+1}.png', clip={'x':340,'y':60,'width':600,'height':440})
    print('ruins', await pg.evaluate("G.ruins.length"), 'errs', errs[:3])
    await b.close()
asyncio.run(m())
