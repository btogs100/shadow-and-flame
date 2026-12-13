import asyncio, json, sys
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
FS = sys.argv[1].split(','); MINS = int(sys.argv[2]); REG = sys.argv[3] if len(sys.argv) > 3 else 'shire'
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    for f in FS:
        slots = [{'type':'ai','diff':'normal','faction':f,'team':0,'color':i} for i in range(4)]
        await pg.evaluate("(c)=>startLoading(c)", {'region':REG,'gold':800,'reveal':True,'speed':1,'seed':11,'neutrals':False,'slots':slots,'title':'T','mode':'skirmish'})
        await pg.wait_for_timeout(2600)
        res = await pg.evaluate("""(mins)=>{ const out=[]; for (let m=1;m<=mins;m++) { for (let i=0;i<30*60;i++) { for (const P of G.players) if (P.ai) { P.ai.thresh = 1e9; P.ai.attacking = false; } stepGame(); }
            if (m % 3 === 0) { let g=0, a=0; for (const P of G.players) { g += P.stats.gold; a += G.units.filter(u=>alive(u)&&u.owner===P.id&&u.def.role!=='worker').reduce((s,u)=>s+u.def.cost,0) + G.blds.filter(b=>alive(b)&&b.owner===P.id&&!b.B.nt).reduce((s,b)=>s+b.B.cost,0); } out.push(Math.round(g/4)+'g ' + Math.round(a/4)+'v'); } } return out; }""", MINS)
        print(f.ljust(10), '   '.join(res), flush=True)
    print('errs', errs[:3]); await b.close()
asyncio.run(m())
