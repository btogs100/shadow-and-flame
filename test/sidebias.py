import asyncio, sys, json
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def m():
  reg = sys.argv[1]; nt = sys.argv[2] == 'on'; f = sys.argv[3] if len(sys.argv) > 3 else 'gondor'
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360)
    for seed in [21, 22, 23, 24]:
      slots=[{'type':'ai','diff':'hard','faction':f,'team':0,'color':0},{'type':'ai','diff':'hard','faction':f,'team':0,'color':1}]
      await pg.evaluate("(c)=>startLoading(c)", {'region':reg,'gold':800,'reveal':True,'speed':1,'seed':seed,'neutrals':nt,'slots':slots,'title':'T','mode':'skirmish'})
      await pg.wait_for_function("SCREEN==='game'", timeout=30000)
      r = await pg.evaluate("""()=>{ G.paused=true; const e5=[]; for(let i=0;i<30*60*8;i++){ stepGame(); if(i===30*300) e5.push(...G.players.map(P=>Math.round(P.stats.gold))); if(i%300===0 && G.players.filter(P=>P.alive).length<2) break; }
        return { t:Math.round(G.time), alive:G.players.map(P=>P.alive), earned:G.players.map(P=>Math.round(P.stats.gold)), e5, army:G.players.map(P=>G.units.filter(u=>alive(u)&&u.owner===P.id).length), lost:G.players.map(P=>P.stats.lost), held: G.blds.filter(b=>b.B.nt).map(b=>b.type[0]+(b.B.nt==='post'?b.owner:b.hold)).join(' ') }; }""")
      print(reg, 'neutrals', nt, 'seed', seed, json.dumps(r), flush=True)
    print('errs', errs[:3]); await b.close()
asyncio.run(m())
