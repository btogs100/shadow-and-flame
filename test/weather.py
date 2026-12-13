import asyncio
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    for reg, kind in [('gondor','storm'), ('misty','blizzard'), ('mirkwood','fog'), ('mordor','ash'), ('shire','rain')]:
        await pg.evaluate("(r)=>startLoading({region:r,gold:3000,reveal:false,speed:1,seed:4,slots:[{type:'human',faction:'erebor',team:0,color:0},{type:'ai',diff:'easy',faction:'mordor',team:0,color:1}],title:'T',mode:'skirmish'})", reg)
        await pg.wait_for_timeout(2600)
        r = await pg.evaluate("""(k)=>{ const s = G.wx.segs.find(q=>q.k===k); if (!s) return 'no '+k+' in '+G.wx.segs.slice(0,6).map(q=>q.k).join(','); G.time = s.a + 12; weatherTick();
          const h=G.blds[0]; const sp=nearestFree(h.tx+5,h.ty+5); const orc=spawnUnit(0,'erebor_axeman',sp[0]+.5,sp[1]+.5); const sp2=nearestFree(h.tx+6,h.ty+5); const o2=spawnUnit(1,'mordor_orc',sp2[0]+.5,sp2[1]+.5); const a2=spawnUnit(0,'erebor_xbow',sp[0]+.5,sp[1]+1.5);
          return [G.wx.k, G.wx.I.toFixed(2), 'sightPen', wxSight(), 'dwarfSpd', wxSpd(orc).toFixed(2), 'orcSpd', wxSpd(o2).toFixed(2), 'xbowDmg', wxDmg(a2).toFixed(2), 'orcDmg', wxDmg(o2).toFixed(2), 'first at', Math.round(G.wx.segs[0].a)]; }""", kind)
        print(reg, r)
        await pg.wait_for_timeout(1500); await pg.screenshot(path=f'shots/wx_{kind}.png')
    print('errs', errs[:3]); await b.close()
asyncio.run(m())
