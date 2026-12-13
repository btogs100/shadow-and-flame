import asyncio
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); ctx=await b.new_context(viewport={'width':1280,'height':720}); pg=await ctx.new_page()
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    slots=[{'type':'human','diff':'normal','faction':'rohan','team':0,'color':0},{'type':'ai','diff':'normal','faction':'mordor','team':1,'color':1}]
    await pg.evaluate("(c)=>startLoading(c)", {'region':'rohan','gold':1500,'reveal':False,'speed':1,'seed':5,'slots':slots,'title':'T','mode':'skirmish'})
    await pg.wait_for_function("SCREEN==='game'", timeout=30000)
    await pg.evaluate("()=>{ for(let i=0;i<30*130;i++) stepGame(); }")
    before = await pg.evaluate("()=>[simHash(), Math.floor(G.time), G.units.length]")
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
    await pg.screenshot(path='/tmp/pause.png')
    # click SAVE & QUIT: panel x240 y76, button at y+130, internal coords *2
    await pg.mouse.click((240+80)*2, (76+130+11)*2); await pg.wait_for_timeout(500)
    print('screen after save&quit', await pg.evaluate("SCREEN"), 'stored', await pg.evaluate("!!localStorage.getItem('sf_save1')"))
    await pg.reload(); await pg.wait_for_timeout(500); await pg.mouse.click(640,360); await pg.wait_for_timeout(400)
    await pg.screenshot(path='/tmp/title.png')
    await pg.mouse.click(640, 130*2+11*2); await pg.wait_for_timeout(300)
    await pg.wait_for_function("SCREEN==='game'", timeout=30000)
    after = await pg.evaluate("()=>{ const S=JSON.parse(localStorage.getItem('sf_save1')); return [S.tick, G.tick, S.ents.length, G.ents.length]; }")
    print('saved tick/live tick/saved ents/live ents', after, 'game time before save', before[1])
    await pg.wait_for_timeout(1500); await pg.screenshot(path='/tmp/resumed.png')
    print('errs', errs[:3]); await b.close()
asyncio.run(m())
