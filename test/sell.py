import asyncio
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    await pg.evaluate("""()=>startLoading({region:'shire',gold:3000,reveal:true,speed:1,seed:3,slots:[{type:'human',faction:'rohan',team:0,color:0},{type:'ai',diff:'hard',faction:'mordor',team:0,color:1}],title:'T',mode:'skirmish'})""")
    await pg.wait_for_timeout(2500)
    # instantly raise a barracks next to the HQ
    r = await pg.evaluate("""()=>{ const h=G.blds.find(b=>b.owner===0); let s=null; for(let d=4;d<12&&!s;d++) for(const [x,y] of [[h.tx+d,h.ty],[h.tx,h.ty+d],[h.tx-d,h.ty],[h.tx,h.ty-d]]) if(canPlace(0,'musterhall',x,y,false)) {s=[x,y];break;}
       const b=placeBld(0,'musterhall',s[0],s[1],false); completeBld(b); b.hp=b.maxhp*0.8; trainUnit(b,'levy'); window.__b=b; selectSet([b]); centerCam(b.tx+1,b.ty+1); return [b.type, G.players[0].gold, b.queue.length, sellValue(b), bdef('rohan','musterhall').cost]; }""")
    print('placed', r)
    await pg.wait_for_timeout(400)
    await pg.keyboard.press('Delete'); await pg.wait_for_timeout(900)
    await pg.screenshot(path='shots/sell1.png')
    print('selling', await pg.evaluate("()=>[__b.sellT!=null, __b.queue.length, G.players[0].gold, __b.built.toFixed(2)]"))
    await pg.wait_for_timeout(2200)
    await pg.screenshot(path='shots/sell2.png', clip={'x':340,'y':60,'width':600,'height':440})
    print('after', await pg.evaluate("()=>[alive(__b), G.blds.includes(__b), G.players[0].gold, G.block[__b.ty*G.w+__b.tx]]"))
    # HQ needs confirmation
    await pg.evaluate("()=>{ const h=G.blds.find(b=>b.owner===0&&b.B.hall); window.__h=h; selectSet([h]); }")
    await pg.wait_for_timeout(200); await pg.keyboard.press('Backspace'); await pg.wait_for_timeout(300)
    print('hq after 1 press', await pg.evaluate("()=>__h.sellT!=null"))
    await pg.screenshot(path='shots/sell3.png')
    await pg.keyboard.press('Backspace'); await pg.wait_for_timeout(300)
    print('hq after 2 presses', await pg.evaluate("()=>__h.sellT!=null"))
    # AI salvage
    sv = await pg.evaluate("""()=>{ const e=G.blds.find(b=>b.owner===1&&!b.B.hall&&b.built>=1) || (()=>{const h=G.blds.find(b=>b.owner===1); let s=null; for(let d=4;d<12&&!s;d++) for(const [x,y] of [[h.tx+d,h.ty],[h.tx,h.ty+d],[h.tx-d,h.ty]]) if(canPlace(1,'orcpit',x,y,false)){s=[x,y];break;} const b=placeBld(1,'orcpit',s[0],s[1],false); completeBld(b); return b;})();
        e.hp=e.maxhp*0.1; e.hurtT=3; const g0=G.players[1].gold; aiThink(G.players[1]); return [e.type, e.sellT!=null, g0]; }""")
    print('ai salvage', sv)
    print('errs', errs[:3])
    await b.close()
asyncio.run(m())
