import asyncio
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    await pg.evaluate("()=>startLoading({region:'gondor',gold:5000,reveal:true,speed:1,seed:4,weather:false,slots:[{type:'human',faction:'gondor',team:0,color:0},{type:'ai',diff:'easy',faction:'mordor',team:0,color:1}],title:'T',mode:'skirmish'})")
    await pg.wait_for_function("SCREEN==='game'", timeout=20000); await pg.wait_for_timeout(500)
    await pg.evaluate("()=>{ G.players[1].ai=null; const h=G.blds[0]; for (let i=0;i<6;i++){ const sp=nearestFree(h.tx+5+i,h.ty+5); spawnUnit(0,'gondor_knight',sp[0]+.5,sp[1]+.5);} centerCam(h.tx+6,h.ty+5); G.sel=[]; }")
    for key, name in [('-', 'out1'), ('-', 'out2'), ('0', 'reset'), ('=', 'in1'), ('=', 'in2')]:
        await pg.keyboard.press(key); await pg.wait_for_timeout(250)
        z = await pg.evaluate("ZOOM")
        # click a knight at its on-screen position
        pos = await pg.evaluate("()=>{ const u=G.units.find(u=>u.def.key==='knight'); const [x,y]=toScreen(u.x,u.y); return [x*ZOOM*2, (y-8)*ZOOM*2]; }")
        await pg.mouse.click(pos[0], pos[1]); await pg.wait_for_timeout(120)
        sel = await pg.evaluate("G.sel.map(e=>e.def? e.def.key : e.type).join(',')")
        # drag-select all knights
        box = await pg.evaluate("()=>{ const ks=G.units.filter(u=>u.def.key==='knight'); let a=1e9,b=1e9,c=-1e9,d=-1e9; for(const u of ks){ const [x,y]=toScreen(u.x,u.y); a=Math.min(a,x);b=Math.min(b,y-8);c=Math.max(c,x);d=Math.max(d,y-8);} return [a*ZOOM*2-20,b*ZOOM*2-20,c*ZOOM*2+20,d*ZOOM*2+20]; }")
        await pg.mouse.move(box[0], box[1]); await pg.mouse.down(); await pg.mouse.move(box[2], box[3], steps=4); await pg.mouse.up(); await pg.wait_for_timeout(120)
        nsel = await pg.evaluate("G.sel.length")
        # world point under mouse vs target tile
        wpt = await pg.evaluate("()=>{ const h=G.blds[0]; const [x,y]=toScreen(h.tx+8,h.ty+2,0); return [x*ZOOM, y*ZOOM, h.tx+8, h.ty+2]; }")
        back = await pg.evaluate("(w)=>toWorld(w[0]/ZOOM, w[1]/ZOOM).map(v=>v.toFixed(1))", wpt)
        print(name, 'zoom', z, '| click select:', sel or '-', '| drag selected', nsel, '| world under mouse', back, 'expected', wpt[2:])
        await pg.screenshot(path=f'shots/zoom_{name}.png')
    print('errs', errs[:3]); await b.close()
asyncio.run(m())
