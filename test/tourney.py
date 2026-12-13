import asyncio, json, sys, itertools
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
FS = ['gondor','rohan','mordor','erebor','goblins','trolls','woodelves','imladris']
REG = sys.argv[1] if len(sys.argv) > 1 else 'shire'; MINS = int(sys.argv[2]) if len(sys.argv) > 2 else 14
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    score = {f: 0.0 for f in FS}; rows = []
    pairs = list(itertools.combinations(FS, 2))
    sched = []
    for k, (a, c) in enumerate(pairs): sched += [(k, a, c), (k, c, a)]
    for k, A, Cc in sched:
        slots = [{'type':'ai','diff':'hard','faction':A,'team':0,'color':0},{'type':'ai','diff':'hard','faction':Cc,'team':0,'color':1}]
        await pg.evaluate("(c)=>startLoading(c)", {'region':REG,'gold':800,'reveal':True,'speed':1,'seed':21+k,'slots':slots,'title':'T','mode':'skirmish'})
        await pg.wait_for_timeout(2300)
        r = await pg.evaluate("""(mins)=>{ let err=null; try { for (let i=0;i<30*60*mins;i++) { stepGame(); if (i % 300 === 0 && G.players.filter(P=>P.alive).length < 2) break; } } catch(e) { err = e.stack.split('\\n').slice(0,3).join(' | '); }
          const val = P => G.units.filter(u=>alive(u)&&u.owner===P.id).reduce((s,u)=>s+(u.def.summon?100:u.def.cost),0) + G.blds.filter(b=>alive(b)&&b.owner===P.id&&!b.B.nt).reduce((s,b)=>s+b.B.cost*b.hp/b.maxhp,0);
          return { err, t: Math.round(G.time), alive: G.players.map(P=>P.alive), val: G.players.map(val), earned: G.players.map(P=>Math.round(P.stats.gold)), kills: G.players.map(P=>P.stats.kills) }; }""", MINS)
        va, vc = r['val']
        if not r['alive'][1] and r['alive'][0]: w = A; res = 1.0
        elif not r['alive'][0] and r['alive'][1]: w = Cc; res = 0.0
        else: res = 0.5 + 0.5 * (va - vc) / max(1, va + vc); w = (A if va > vc else Cc) + '~'
        score[A] += res; score[Cc] += 1 - res
        print(f"{A:10} v {Cc:10} -> {w:12} t={r['t']:4} val={int(va)}/{int(vc)} earned={r['earned'][0]}/{r['earned'][1]} kills={r['kills'][0]}/{r['kills'][1]} {r['err'] or ''}", flush=True)
    print('\nSCORES (out of 14):'); [print(f"  {f:10} {score[f]:.2f}") for f in sorted(FS, key=lambda f: -score[f])]
    print('errs', errs[:3]); await b.close()
asyncio.run(m())
