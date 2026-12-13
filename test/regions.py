import asyncio, sys
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        pg = await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(GAME_URL); await pg.wait_for_timeout(400)
        await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
        regs = sys.argv[1].split(',')
        for r in regs:
            await pg.evaluate("""(r)=>startLoading({region:r,gold:3000,reveal:true,speed:1,seed:1,slots:[{type:'human',faction:'erebor',team:0,color:0},{type:'ai',diff:'hard',faction:'goblins',team:0,color:1},{type:'ai',diff:'hard',faction:'imladris',team:0,color:2},{type:'ai',diff:'hard',faction:'rohan',team:0,color:3}],title:'T',mode:'skirmish'})""", r)
            await pg.wait_for_timeout(2300)
            await pg.evaluate("()=>{for(let i=0;i<30*200;i++) stepGame(); centerCam(30,30);}")
            await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'shots/r_{r}.png')
        print(errs, await pg.evaluate("window.__err||[]"))
        await b.close()
asyncio.run(main())
