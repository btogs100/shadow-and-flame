import asyncio
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def start(pg, f):
    await pg.evaluate("(f)=>startLoading({region:'shire',gold:5000,reveal:true,speed:1,seed:4,slots:[{type:'human',faction:f,team:0,color:0},{type:'ai',diff:'easy',faction:'gondor',team:0,color:1}],title:'T',mode:'skirmish'})", f)
    await pg.wait_for_timeout(2600); await pg.evaluate("()=>{ G.players[1].ai = null; }")
async def scr(pg, x, y):  # world tile -> page pixel
    sx, sy = await pg.evaluate("([x,y])=>toScreen(x,y)", [x, y]); return sx * 2, sy * 2
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    # ---- GONDOR: wall drag, stance, page 2, voice subtitle
    await start(pg, 'gondor')
    hx, hy = await pg.evaluate("()=>{ const h=G.blds[0]; selectSet(G.units.filter(u=>u.owner===0).slice(0,2)); centerCam(h.tx+6,h.ty+2); return [h.tx,h.ty]; }")
    await pg.wait_for_timeout(300)
    sub = await pg.evaluate("()=>VOX.sub && VOX.sub.who + ': ' + VOX.sub.text")
    await pg.evaluate("()=>{ HUD.place = { type: 'wall' }; }")
    x0, y0 = await scr(pg, hx + 5.5, hy - 2.5); x1, y1 = await scr(pg, hx + 11.5, hy - 2.5)
    await pg.mouse.move(x0, y0); await pg.wait_for_timeout(100); await pg.mouse.down(); await pg.wait_for_timeout(100)
    await pg.mouse.move(x1, y1, steps=6); await pg.wait_for_timeout(150); await pg.screenshot(path='shots/h_walldrag.png'); await pg.mouse.up(); await pg.wait_for_timeout(300)
    walls = await pg.evaluate("()=>G.blds.filter(b=>b.type==='wall').length")
    await pg.evaluate("()=>{ for (let i=0;i<30*20;i++) stepGame(); }")
    wb = await pg.evaluate("()=>G.blds.filter(b=>b.type==='wall'&&b.built>=1).length")
    await pg.evaluate("()=>{ const h=G.blds[0]; for (let i=0;i<4;i++){ const sp=nearestFree(h.tx+5+i,h.ty+5); spawnUnit(0,'gondor_soldier',sp[0]+.5,sp[1]+.5);} selectSet(G.units.filter(u=>u.def.key==='soldier')); }")
    await pg.keyboard.press('q'); await pg.wait_for_timeout(200)
    st = await pg.evaluate("()=>G.units.filter(u=>u.def.key==='soldier'&&u.stance).length")
    await pg.screenshot(path='shots/h_stance.png')
    await pg.evaluate("()=>{ selectSet(G.units.filter(u=>u.owner===0&&u.def.role==='worker').slice(0,1)); }"); await pg.wait_for_timeout(100)
    await pg.keyboard.press('c'); await pg.wait_for_timeout(200); await pg.screenshot(path='shots/h_page2.png')
    print('GONDOR voice:', sub, '| walls placed', walls, 'built', wb, '| stance', st, '| page', await pg.evaluate("HUD.bpage"))
    # ---- ROHAN charge
    await start(pg, 'rohan')
    await pg.evaluate("()=>{ const h=G.blds[0]; for (let i=0;i<3;i++){ const sp=nearestFree(h.tx+5+i,h.ty+5); spawnUnit(0,'rohan_rider',sp[0]+.5,sp[1]+.5);} selectSet(G.units.filter(u=>u.def.key==='rider')); }")
    await pg.keyboard.press('w'); await pg.wait_for_timeout(200)
    print('ROHAN charging:', await pg.evaluate("()=>G.units.filter(u=>u.chargeT>0).length"))
    # ---- MORDOR slave mine placement with the mouse
    await start(pg, 'mordor')
    mx, my = await pg.evaluate("()=>{ const h=G.blds[0]; const m=G.minesL.slice().sort((a,b)=>hyp(a.tx-h.tx,a.ty-h.ty)-hyp(b.tx-h.tx,b.ty-h.ty))[0]; centerCam(m.tx+1,m.ty+1); selectSet(G.units.filter(u=>u.owner===0).slice(0,1)); HUD.place={type:'slavemine'}; return [m.tx,m.ty]; }")
    await pg.wait_for_timeout(200); px, py = await scr(pg, mx + 1.3, my + 1.2); await pg.mouse.move(px, py); await pg.wait_for_timeout(200); await pg.screenshot(path='shots/h_pit.png'); await pg.mouse.click(px, py); await pg.wait_for_timeout(300)
    print('MORDOR pit on mine:', await pg.evaluate("()=>G.blds.filter(b=>b.type==='slavemine').map(b=>[b.tx,b.ty,!!b.mine])"), 'mine at', mx, my)
    # ---- GOBLINS tunnel in / emerge
    await start(pg, 'goblins')
    r = await pg.evaluate("""()=>{ const h=G.blds[0]; let s=null; for (let d=5; d<14 && !s; d++) if (canPlace(0,'hole',h.tx+d,h.ty+d,false)) s=[h.tx+d,h.ty+d]; const hole = placeBld(0,'hole',s[0],s[1],true);
       for (let i=0;i<5;i++){ const sp=nearestFree(h.tx+4,h.ty+4+i); spawnUnit(0,'goblins_rabble',sp[0]+.5,sp[1]+.5);} selectSet(G.units.filter(u=>u.def.key==='rabble')); centerCam(h.tx+3,h.ty+3); window.__hole=hole; return [hole.tx, hole.ty]; }""")
    await pg.wait_for_timeout(300); qx, qy = await scr(pg, r[0] + 1, r[1] + 1)
    await pg.mouse.click(qx, qy, button='right'); await pg.wait_for_timeout(200)
    await pg.evaluate("()=>{ for (let i=0;i<30*12;i++) stepGame(); }")
    inside = await pg.evaluate("()=>G.units.filter(u=>u.inTunnel).length")
    await pg.evaluate("()=>{ selectSet([G.blds[0]]); }"); await pg.wait_for_timeout(100); await pg.keyboard.press('f'); await pg.wait_for_timeout(200)
    out = await pg.evaluate("()=>G.units.filter(u=>u.def.key==='rabble'&&!u.inTunnel).length")
    print('GOBLINS inside tunnel:', inside, 'after emerge at town:', out)
    # ---- WOOD-ELVES forage + camo
    await start(pg, 'woodelves')
    t = await pg.evaluate("()=>{ const h=G.blds[0]; const t=nearestTree(h.tx+1,h.ty+1,20,1); selectSet(G.units.filter(u=>u.owner===0&&u.def.role==='worker')); centerCam(t[0],t[1]); return t; }")
    await pg.wait_for_timeout(300); qx, qy = await scr(pg, t[0] + 0.5, t[1] + 0.5); await pg.mouse.click(qx, qy - 10, button='right'); await pg.wait_for_timeout(200)
    o = await pg.evaluate("()=>G.units.filter(u=>u.order&&u.order.t==='forage').length")
    g0 = await pg.evaluate("()=>G.players[0].stats.gold"); await pg.evaluate("()=>{ for (let i=0;i<30*40;i++) stepGame(); }"); g1 = await pg.evaluate("()=>G.players[0].stats.gold")
    await pg.evaluate("()=>{ const h=G.blds[0]; for (let i=0;i<3;i++){ const sp=nearestFree(h.tx+5+i,h.ty+5); spawnUnit(0,'woodelves_archer',sp[0]+.5,sp[1]+.5);} for (let i=0;i<30*3;i++) stepGame(); }")
    camo = await pg.evaluate("()=>G.units.filter(u=>u.def.key==='archer'&&u.hid).length")
    print('ELVES foraging:', o, 'gold in 40s:', round(g1 - g0), 'camouflaged archers:', camo)
    print('errs', errs[:4]); await b.close()
asyncio.run(m())
