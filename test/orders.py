import asyncio
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def scr(pg, x, y):
    sx, sy = await pg.evaluate("([x,y])=>toScreen(x,y)", [x, y]); return sx * 2, sy * 2
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    await pg.evaluate("()=>startLoading({region:'rohan',gold:5000,reveal:true,speed:1,seed:4,slots:[{type:'human',faction:'gondor',team:0,color:0},{type:'ai',diff:'easy',faction:'mordor',team:0,color:1}],title:'T',mode:'skirmish'})")
    await pg.wait_for_timeout(2600)
    hx, hy = await pg.evaluate("()=>{ G.players[1].ai=null; const h=G.blds[0]; for (let i=0;i<4;i++){ const sp=nearestFree(h.tx+5+i,h.ty+5); spawnUnit(0,'gondor_knight',sp[0]+.5,sp[1]+.5);} selectSet(G.units.filter(u=>u.def.key==='knight')); centerCam(h.tx+8,h.ty+6); return [h.tx,h.ty]; }")
    await pg.wait_for_timeout(300)
    pts = [(hx+12, hy+6), (hx+12, hy+12), (hx+4, hy+12)]
    for i,(x,y) in enumerate(pts):
        sx, sy = await scr(pg, x, y)
        if i: await pg.keyboard.down('Shift')
        await pg.mouse.click(sx, sy, button='right'); await pg.wait_for_timeout(80)
        if i: await pg.keyboard.up('Shift')
    q = await pg.evaluate("()=>G.units.filter(u=>u.def.key==='knight').map(u=>(u.oq||[]).length)")
    await pg.wait_for_timeout(200); await pg.screenshot(path='shots/o_way.png')
    await pg.evaluate("()=>{ for(let i=0;i<30*25;i++) stepGame(); }")
    end = await pg.evaluate("()=>G.units.filter(u=>u.def.key==='knight').map(u=>[Math.round(u.x),Math.round(u.y),!!u.order,(u.oq||[]).length])")
    print('queued per knight', q, '| after 25s', end, 'last waypoint', pts[-1])
    # patrol
    await pg.keyboard.press('r'); sx, sy = await scr(pg, hx+14, hy+4); await pg.mouse.click(sx, sy); await pg.wait_for_timeout(100)
    xs = []
    for k in range(6):
        await pg.evaluate("()=>{ for(let i=0;i<30*4;i++) stepGame(); }"); xs.append(await pg.evaluate("()=>Math.round(G.units.find(u=>u.def.key==='knight').x)"))
    print('patrol x over time', xs, 'order', await pg.evaluate("()=>{const u=G.units.find(u=>u.def.key==='knight'); return u.order && u.order.t + (u.order.pat?'+pat':'')}"))
    # hold
    await pg.keyboard.press('x'); await pg.wait_for_timeout(100)
    r = await pg.evaluate("""()=>{ const k=G.units.filter(u=>u.def.key==='knight'); const x0=k.map(u=>[u.x,u.y]); const sp=nearestFree(Math.floor(k[0].x)+6, Math.floor(k[0].y)); const orc=spawnUnit(1,'mordor_archer',sp[0]+.5,sp[1]+.5); for(let i=0;i<30*6;i++) stepGame();
        return [k.every(u=>u.hold), Math.max(...k.map((u,i)=>hyp(u.x-x0[i][0],u.y-x0[i][1]))).toFixed(2), alive(orc)]; }""")
    print('hold: all holding / max drift / orc archer (6 tiles away) alive', r)
    # shift-queued builds
    await pg.evaluate("()=>{ selectSet(G.units.filter(u=>u.owner===0&&u.def.role==='worker').slice(0,1)); }")
    placed = 0
    for i, (x, y) in enumerate([(hx-6, hy+6), (hx-6, hy+9), (hx-6, hy+12)]):
        await pg.evaluate("()=>{ HUD.place={type:'farm'}; }"); await pg.wait_for_timeout(60)
        sx, sy = await scr(pg, x+1, y+1); await pg.mouse.move(sx, sy); await pg.wait_for_timeout(80)
        await pg.keyboard.down('Shift'); await pg.mouse.click(sx, sy); await pg.keyboard.up('Shift'); await pg.wait_for_timeout(60)
    w = await pg.evaluate("()=>{ const w=G.sel[0]; return [w.order&&w.order.t, (w.oq||[]).length, G.blds.filter(b=>b.type==='farm').length]; }")
    await pg.evaluate("()=>{ for(let i=0;i<30*70;i++) stepGame(); }"); print("w state", await pg.evaluate("()=>{const w=G.sel[0]; return [alive(w), w.order&&w.order.t, G.blds.filter(b=>b.type==='farm').map(b=>b.built.toFixed(2)), G.wx.cur]}"))
    done = await pg.evaluate("()=>G.blds.filter(b=>b.type==='farm'&&b.built>=1).length")
    print('builder order/queue/farms placed', w, '-> farms finished after 70s', done)
    print('errs', errs[:3]); await b.close()
asyncio.run(m())
