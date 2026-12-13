import asyncio, sys, json
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
REG = sys.argv[1] if len(sys.argv) > 1 else 'mirkwood'
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    slots=[{'type':'human','diff':'normal','faction':'gondor','team':0,'color':0},{'type':'ai','diff':'normal','faction':'mordor','team':0,'color':1}]
    await pg.evaluate("(c)=>startLoading(c)", {'region':REG,'gold':1500,'reveal':True,'speed':1,'seed':3,'slots':slots,'title':'T','mode':'skirmish'})
    await pg.wait_for_function("SCREEN==='game'", timeout=30000)
    info = await pg.evaluate("""()=>({ sites: G.M.sites, creeps: G.units.filter(u=>u.owner===-1).map(u=>u.def.key+(u.garr?'(in)':'')).join(','), nts: G.blds.filter(b=>b.B.nt).map(b=>b.type+'@'+b.tx+','+b.ty+' o'+b.owner).join(' ') })""")
    print(json.dumps(info))
    for k in ['ruin','treasury','spring','stones']:
      await pg.evaluate("(k)=>{ G.paused=true; const b=G.blds.find(b=>b.type===k); if(b) centerCam(b.tx+1,b.ty+1.5); ZOOM=2; }", k)
      await pg.wait_for_timeout(250); await pg.screenshot(path=f'/tmp/nt_{k}.png')
    await pg.evaluate("()=>{ZOOM=1}")
    print('errs', errs[:4]); await b.close()
asyncio.run(m())
