import asyncio
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        pg = await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(GAME_URL); await pg.wait_for_timeout(400)
        await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
        await pg.evaluate("SCREEN='campaign'"); await pg.wait_for_timeout(300)
        await pg.mouse.click(1110*1, 571); await pg.wait_for_timeout(2600)  # begin mission (internal 488..622, 274..296)
        print('screen', await pg.evaluate("SCREEN"))
        await pg.evaluate("()=>{for(let i=0;i<30*90;i++) stepGame()}"); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/s_camp1.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/s_pause.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        await pg.evaluate("()=>{ for(const b of G.blds) if(b.owner!==G.human) kill(b,null); for(const u of G.units) if(u.owner!==G.human) kill(u,null); for(let i=0;i<40;i++) stepGame(); }")
        await pg.wait_for_timeout(3200)
        await pg.screenshot(path='shots/s_victory.png')
        print('prog', await pg.evaluate("JSON.stringify(PROG)"))
        print(errs, await pg.evaluate("window.__err||[]"))
        await b.close()
asyncio.run(main())
