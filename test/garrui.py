import asyncio, json
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def scr(pg, x, y):
    sx, sy = await pg.evaluate("([x,y])=>{ const s=toScreen(x,y); return [s[0]*ZOOM, s[1]*ZOOM]; }", [x, y]); return sx * 2, sy * 2
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360)
    slots=[{'type':'human','diff':'normal','faction':'erebor','team':0,'color':0},{'type':'ai','diff':'easy','faction':'mordor','team':0,'color':1}]
    await pg.evaluate("(c)=>startLoading(c)", {'region':'erebor','gold':3000,'reveal':True,'speed':1,'seed':3,'slots':slots,'title':'T','mode':'skirmish'})
    await pg.wait_for_function("SCREEN==='game'", timeout=30000)
    hq = await pg.evaluate("""()=>{ const hq=G.blds.find(b=>b.owner===0&&b.B.hall); const ks=Object.keys(FACTIONS.erebor.units).filter(k=>canGarr({def:UDEF['erebor_'+k]})&&UDEF['erebor_'+k].role!=='hero'); const us=[];
      for(let i=0;i<4;i++){ const f=nearestFree(hq.tx+hq.n+2+i%2, hq.ty+hq.n+1+(i>>1)); us.push(spawnUnit(0,'erebor_'+ks[i%ks.length],f[0]+.5,f[1]+.5)); }
      selectSet(us); centerCam(hq.tx+hq.n/2+1, hq.ty+hq.n/2+1); return {tx:hq.tx, ty:hq.ty, n:hq.n, kinds: us.map(u=>u.def.key)}; }""")
    sx, sy = await scr(pg, hq['tx']+hq['n']/2, hq['ty']+hq['n']/2)
    await pg.mouse.move(sx, sy); await pg.wait_for_timeout(150); await pg.mouse.click(sx, sy, button='right'); await pg.wait_for_timeout(5000)
    r1 = await pg.evaluate("()=>{ const hq=G.blds.find(b=>b.owner===0&&b.B.hall); return {inside:(hq.gar||[]).length, sel:G.sel.length}; }")
    await pg.mouse.click(sx, sy); await pg.wait_for_timeout(200)
    sel = await pg.evaluate("()=>G.sel.map(e=>e.k+':'+(e.type||e.def.key))")
    await pg.screenshot(path='/tmp/garrui.png')
    await pg.keyboard.press('v'); await pg.wait_for_timeout(400)
    r2 = await pg.evaluate("()=>{ const hq=G.blds.find(b=>b.owner===0&&b.B.hall); return {inside:(hq.gar||[]).length, out: G.units.filter(u=>alive(u)&&u.owner===0&&u.def.role!=='worker'&&!u.hidden).length}; }")
    print('kinds', hq['kinds'], 'after right-click', r1, 'selected', sel, 'after V', r2, 'errs', errs[:3]); await b.close()
asyncio.run(m())
