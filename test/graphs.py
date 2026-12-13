import asyncio
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    await pg.evaluate("()=>startLoading({region:'shire',gold:800,reveal:true,speed:1,seed:9,slots:[{type:'human',faction:'rohan',team:0,color:0},{type:'ai',diff:'normal',faction:'mordor',team:0,color:1},{type:'ai',diff:'normal',faction:'imladris',team:0,color:2},{type:'ai',diff:'normal',faction:'goblins',team:0,color:3}],title:'T',mode:'skirmish'})")
    await pg.wait_for_function("SCREEN==='game'", timeout=20000)
    await pg.evaluate("()=>{ G.players[0].ai = aiNew(G.players[0]); G.players[0].human=false; for(let i=0;i<30*600;i++) stepGame(); G.players[0].human=true; G.players[0].ai=null; issue({t:'gg'}); }")
    await pg.wait_for_timeout(3500); await pg.screenshot(path='shots/end_sum.png')
    await pg.evaluate("()=>{ G.over.tab='gr'; }"); await pg.wait_for_timeout(300); await pg.screenshot(path='shots/end_gr.png')
    print('hist points', await pg.evaluate("G.hist && G.hist.t.length"), 'over', await pg.evaluate("!!G.over"), errs[:3]); await b.close()
asyncio.run(m())
