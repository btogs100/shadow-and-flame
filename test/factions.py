import asyncio, json, sys
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
GAMES = [['gondor','rohan','mordor','erebor'], ['goblins','trolls','woodelves','imladris']]
async def m():
  mins = int(sys.argv[1]) if len(sys.argv) > 1 else 15
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    for gi, fs in enumerate(GAMES):
        region = sys.argv[2] if len(sys.argv) > 2 else 'shire'
        slots = [{'type':'ai','diff':'hard','faction':f,'team':0,'color':i} for i,f in enumerate(fs)]
        await pg.evaluate("(c)=>startLoading(c)", {'region':region,'gold':800,'reveal':True,'speed':1,'seed':5+gi,'slots':slots,'title':'T','mode':'skirmish'})
        await pg.wait_for_timeout(2800)
        res = await pg.evaluate("""(mins)=>{ const out=[]; let err=null; try { for (let i=0;i<30*60*mins;i++) { stepGame(); if (i % (30*60*5) === 0 && i) out.push('t'+Math.round(G.time)); } } catch(e) { err = e.stack.split('\\n').slice(0,4).join(' | '); }
          const rep = G.players.map(P => { const bs={}, us={}; for (const b of G.blds) if (alive(b) && b.owner===P.id) bs[b.type]=(bs[b.type]||0)+1; for (const u of G.units) if (alive(u) && u.owner===P.id) us[u.def.key]=(us[u.def.key]||0)+1;
            return P.f+' alive='+P.alive+' gold='+Math.round(P.gold)+' earned='+Math.round(P.stats.gold)+' trained='+P.stats.trained+' kills='+P.stats.kills+' bk='+P.stats.bkills+' lvl='+P.lvl+' ups='+Object.keys(P.up).join(',')+'\\n   B '+JSON.stringify(bs)+'\\n   U '+JSON.stringify(us); });
          return {err, rep, scrap: G.scrap.length, t: Math.round(G.time)}; }""", mins)
        print('GAME', gi, fs, 'time', res['t'], 'err', res['err'])
        for r in res['rep']: print(' ', r)
        await pg.evaluate("()=>{ SCREEN='game'; }"); await pg.wait_for_timeout(600); await pg.screenshot(path=f'shots/fx{gi}.png')
    print('pageerrors', errs[:5])
    await b.close()
asyncio.run(m())
