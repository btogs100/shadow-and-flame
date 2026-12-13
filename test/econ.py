import asyncio, json, sys
from playwright.async_api import async_playwright
import os
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
GAMES = json.loads(os.environ.get('GAMES','[["gondor","rohan","mordor","erebor"],["goblins","trolls","woodelves","imladris"]]'))
async def m():
  diff = sys.argv[1] if len(sys.argv) > 1 else 'normal'; region = sys.argv[2] if len(sys.argv) > 2 else 'shire'
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    for gi, fs in enumerate(GAMES):
        slots = [{'type':'ai','diff':diff,'faction':f,'team':0,'color':i} for i,f in enumerate(fs)]
        await pg.evaluate("(c)=>startLoading(c)", {'region':region,'gold':800,'reveal':True,'speed':1,'seed':11,'slots':slots,'title':'T','mode':'skirmish'})
        await pg.wait_for_timeout(2800)
        res = await pg.evaluate("""()=>{ const rows = {}; for (const P of G.players) rows[P.f+P.id] = [];
          for (let m=1;m<=12;m++) { for (let i=0;i<30*60;i++) { for (const P of G.players) if (P.ai) { P.ai.thresh = 1e9; P.ai.attacking = false; } stepGame(); } if (m % 3 === 0) for (const P of G.players) { const w = G.units.filter(u=>alive(u)&&u.owner===P.id&&u.def.role==='worker').length, a = G.units.filter(u=>alive(u)&&u.owner===P.id&&u.def.role!=='worker').reduce((s,u)=>s+u.def.cost,0); rows[P.f+P.id].push(Math.round(P.stats.gold)+'g/'+w+'w/arm'+a); } }
          return rows; }""")
        for f, r in res.items(): print(f.ljust(10), '  '.join(r))
    print('errs', errs[:3]); await b.close()
asyncio.run(m())
