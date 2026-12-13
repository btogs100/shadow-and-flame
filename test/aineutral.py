import asyncio, sys, json
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def m():
  reg = sys.argv[1] if len(sys.argv)>1 else 'shire'; fs = (sys.argv[2] if len(sys.argv)>2 else 'gondor,mordor').split(',')
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360)
    slots=[{'type':'human' if i==0 else 'ai','diff':'normal','faction':f,'team':0,'color':i} for i,f in enumerate(fs)]
    await pg.evaluate("(c)=>startLoading(c)", {'region':reg,'gold':600,'reveal':True,'speed':1,'seed':5,'slots':slots,'title':'T','mode':'skirmish'})
    await pg.wait_for_function("SCREEN==='game'", timeout=30000)
    r = await pg.evaluate("""()=>{ G.paused=true; const P0=G.players[0]; P0.ai=aiNew(P0); P0.human=false; const out=[];
      for(let m=1;m<=16;m++){ for(let i=0;i<30*60;i++){ stepGame(); if(G.over || G.players.filter(P=>P.alive).length<2) break; }
        const nt=G.blds.filter(b=>b.B.nt).map(b=>b.type[0]+(b.B.nt==='post'?b.owner:b.hold)).join(' ');
        const wild=G.units.filter(u=>alive(u)&&u.owner===-1).length, garr=G.units.filter(u=>alive(u)&&u.owner>=0&&u.garr).length;
        out.push(m+'m '+nt+' | wild '+wild+' garr '+garr+' | '+G.players.map(P=>P.f.slice(0,4)+(P.alive?'':'X')+':'+Math.round(P.gold)+'/'+G.units.filter(u=>alive(u)&&u.owner===P.id).length).join(' '));
        if (G.players.filter(P=>P.alive).length<2) break; }
      return out; }""")
    for l in r: print(l)
    print('errs', errs[:3]); await b.close()
asyncio.run(m())
