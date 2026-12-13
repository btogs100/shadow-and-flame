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
        await pg.evaluate("""()=>startLoading({region:'gondor',gold:3000,reveal:false,speed:1,seed:2,slots:[{type:'human',faction:'gondor',team:0,color:0},{type:'ai',diff:'normal',faction:'mordor',team:0,color:1}],title:'T',mode:'skirmish'})""")
        await pg.wait_for_timeout(2400)
        await pg.evaluate("""()=>{ const roles=['inf','rng','cav','heavy','siege','hero']; for(let i=0;i<70;i++){ const r=roles[i%6]; spawnUnit(0,'gondor_'+r,26+(i%10)*0.8,26+Math.floor(i/10)*0.8); spawnUnit(1,(i%2?'trolls_':'mordor_')+r,34+(i%10)*0.8,34+Math.floor(i/10)*0.8);} 
           G.units.filter(u=>u.owner===0&&u.def.role!=='worker').forEach(u=>{u.order={t:'move',x:36,y:36,amove:true}}); centerCam(31,31); }""")
        for i in range(4):
            await pg.wait_for_timeout(1200)
            await pg.screenshot(path=f'shots/h_{i}.png')
        print('fps', await pg.evaluate("FPS"), 'units', await pg.evaluate("G.units.filter(u=>!u.dead).length"), 'parts', await pg.evaluate("G.parts.length"))
        print(errs, await pg.evaluate("window.__err||[]"))
        await b.close()
asyncio.run(main())
