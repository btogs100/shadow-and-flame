import asyncio, json
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
S=2
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    await pg.evaluate("""()=>startLoading({region:'shire',gold:3000,reveal:false,speed:1,seed:2,slots:[{type:'human',faction:'rohan',team:0,color:0},{type:'ai',diff:'normal',faction:'mordor',team:0,color:1}],title:'T',mode:'skirmish'})""")
    await pg.wait_for_timeout(2800)
    # earn XP -> rank 3
    await pg.evaluate("()=>gainXP(G.players[G.human], 950)"); await pg.wait_for_timeout(200)
    print('lvl/pts', await pg.evaluate("[G.players[G.human].lvl, G.players[G.human].pts]"))
    await pg.keyboard.press('g'); await pg.wait_for_timeout(300)
    await pg.screenshot(path='shots/tech1.png')
    # click WAR tier1 node (cx0 = 62, ny = 84) then WAR tier2 then tier3
    for ti in range(3):
        await pg.mouse.click((30+80)*S, (18+50+ti*40+18)*S); await pg.wait_for_timeout(150)
    await pg.wait_for_timeout(300)
    print('tech', await pg.evaluate("JSON.stringify(G.players[G.human].tech)"), await pg.evaluate("G.players[G.human].pts"))
    await pg.screenshot(path='shots/tech2.png')
    await pg.keyboard.press('g'); await pg.wait_for_timeout(200)
    # rename: select a worker by clicking it, press N, type, Enter
    wp = await pg.evaluate("()=>{const u=G.units.find(u=>u.owner===G.human&&!u.dead); return toScreen(u.x,u.y)}")
    await pg.mouse.click(wp[0]*S, (wp[1]-8)*S); await pg.wait_for_timeout(200)
    await pg.keyboard.press('n'); await pg.wait_for_timeout(150); await pg.screenshot(path='shots/rename1.png')
    await pg.keyboard.type('Brego the Bold'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
    print('nick', await pg.evaluate("G.sel[0]&&G.sel[0].nick"))
    await pg.evaluate("()=>{for(let i=0;i<20;i++) stepGame()}")
    await pg.screenshot(path='shots/rename2.png')
    # rally power via the strip (x=6..34, y=VIEW_H-34)
    await pg.wait_for_timeout(200)
    await pg.mouse.click(20*S, (268-34+14)*S); await pg.wait_for_timeout(200)
    print('rally', await pg.evaluate("[G.players[G.human].rallyT>G.time, G.players[G.human].pw.rally-G.time]"))
    await pg.screenshot(path='shots/power.png')
    # AI long game uses tech?
    await pg.evaluate("""()=>startLoading({region:'trollshaws',gold:600,reveal:true,speed:1,seed:4,slots:[{type:'ai',diff:'hard',faction:'gondor',team:0,color:0},{type:'ai',diff:'hard',faction:'goblins',team:0,color:1},{type:'ai',diff:'normal',faction:'imladris',team:0,color:2},{type:'ai',diff:'hard',faction:'trolls',team:0,color:3}],title:'T',mode:'skirmish'})""")
    await pg.wait_for_timeout(2800)
    for mins in (8, 14):
        r=await pg.evaluate("""(m)=>{ while(G.time<m*60) stepGame(); return G.players.map(p=>[p.f,p.alive,p.lvl,Math.round(p.xp),Object.keys(p.tech).join(''),Object.keys(p.pw).map(k=>k+':'+Math.round(p.pw[k])).join(' ')])}""", mins)
        print('t=%d'%mins, json.dumps(r))
    print('veterans', await pg.evaluate("G.units.filter(u=>!u.dead&&u.rank>0).length"))
    print('errs', errs, await pg.evaluate("window.__err||[]"))
    await b.close()
asyncio.run(m())
