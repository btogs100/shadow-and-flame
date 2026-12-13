import asyncio, sys
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def m():
  fs = sys.argv[1].split(',') if len(sys.argv) > 1 else ['goblins','woodelves','mordor','imladris']
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    slots = [{'type':'human' if i==0 else 'ai','diff':'hard','faction':f,'team':0,'color':i} for i,f in enumerate(fs)]
    await pg.evaluate("(c)=>startLoading(c)", {'region':'mirkwood','gold':1500,'reveal':True,'speed':1,'seed':17,'slots':slots,'title':'T','mode':'skirmish'})
    await pg.wait_for_function("SCREEN==='game'", timeout=30000)
    r = await pg.evaluate("""()=>{ G.paused = true; const P0=G.players[0]; P0.ai = aiNew(P0); P0.human=false;
      const state = () => [simHash(), G.players.map(P=>Math.round(P.gold)).join('/'), G.units.filter(u=>alive(u)).length, G.blds.filter(b=>alive(b)).length, G.scrap.length, (G.planted||[]).length, G.units.filter(u=>u.inTunnel).length, SR.s].join(' | ');
      for (let i=0;i<30*360;i++) stepGame();
      const t0 = performance.now(); const J = JSON.stringify(snapshot()); const ts = performance.now()-t0;
      const out = { size: J.length, saveMs: Math.round(ts) };
      for (let i=0;i<30*180;i++) stepGame(); out.A = state();
      const t1 = performance.now(); restore(JSON.parse(J)); out.loadMs = Math.round(performance.now()-t1); G.paused = true;
      for (let i=0;i<30*180;i++) stepGame(); out.B = state();
      return out; }""")
    print('save size', r['size'], 'bytes, save', r['saveMs'], 'ms, load', r['loadMs'], 'ms')
    print('A', r['A']); print('B', r['B']); print('MATCH' if r['A']==r['B'] else 'MISMATCH')
    print('errs', errs[:3]); await b.close()
asyncio.run(m())
