import asyncio, json, subprocess, time
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def main():
    srv = subprocess.Popen(['python3','-m','http.server','8765'], cwd=PLAY_DIR, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    try:
      async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
        ctx = await b.new_context(viewport={'width':1280,'height':720})
        await ctx.add_init_script(path=str(TEST_DIR / 'mockroom.js'))
        A = await ctx.new_page(); B = await ctx.new_page()
        errs=[]
        for n,pg in (('A',A),('B',B)): pg.on('pageerror', lambda e,n=n: errs.append(n+' '+str(e)))
        for pg in (A,B):
            await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(500)
            await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
            await pg.evaluate("SCREEN='mp'; mpInit()")
        await A.wait_for_timeout(800)
        await A.evaluate("mpHost()"); await A.wait_for_timeout(1200)
        await B.bring_to_front(); await B.wait_for_timeout(600)
        await B.screenshot(path='shots/mp_list.png')
        code = await A.evaluate("MP.code"); print('code', code)
        await B.evaluate(f"mpJoin('{code}')"); await B.wait_for_timeout(1500)
        await B.evaluate("MP.me.f='mordor'; MP.me.col=1")
        await A.evaluate("MP.lob.slots[2]={k:'ai',d:'normal',f:'trolls',team:0,col:2}; MP.lob.gold=3000; MP.lob.speed=1.5; MP.lob.region='gondor'")
        await A.wait_for_timeout(1200)
        await A.bring_to_front(); await A.wait_for_timeout(300); await A.screenshot(path='shots/mp_council.png')
        await B.bring_to_front(); await B.wait_for_timeout(300); await B.screenshot(path='shots/mp_council_b.png')
        print('lobA', await A.evaluate("JSON.stringify(MP.lob.slots)"))
        await A.evaluate("mpHostStart()")
        await A.wait_for_timeout(3500)
        print('screens', await A.evaluate("SCREEN"), await B.evaluate("SCREEN"), await A.evaluate("G&&G.human"), await B.evaluate("G&&G.human"))
        # give orders on both sides
        orders = """()=>{ const me=G.human; const hq=G.blds.find(b=>b.owner===me&&b.B.hall); const P0=G.players[me]; for(let i=0;i<3;i++) issue({t:'tr',g:hq.id,r:P0.F.start.worker}); const RAX=P0.F.order.find(k=>P0.F.blds[k].look==='barracks');
            const ws=G.units.filter(u=>u.owner===me&&u.def.role==='worker'); const P=G.players[me]; P.ai=aiNew(P); const s=aiFindSpot(P,RAX,P.start[0]+1,P.start[1]+1,4,10); P.ai=null;
            issue({t:'bd',u:[ws[0].id,ws[1].id],k:RAX,x:s[0],y:s[1]}); return s; }"""
        print(await A.evaluate(orders), await B.evaluate(orders))
        for pg_ in (A,B): await pg_.evaluate("()=>{const u=G.units.find(u=>u.owner===G.human); issue({t:'nm',g:u.id,n:'HERO OF '+G.human}); issue({t:'tech',k:'w1'});}")
        for i in range(6):
            await A.wait_for_timeout(5000)
            await A.evaluate("()=>{const P=G.players[G.human]; for(const k of TECH_ORDER) if(techAvail(P,k)){issue({t:'tech',k});break;} if(powerReady(P,'rally')) issue({t:'pw',k:'rally'});}")
            await A.evaluate("""()=>{ const me=G.human; for(const b of G.blds) if(b.owner===me&&b.B.look==='barracks'&&b.built>=1&&b.queue.length<3){ issue({t:'tr',g:b.id,r:b.B.trains[0]}); issue({t:'tr',g:b.id,r:b.B.trains[1]}); }
                const army=G.units.filter(u=>u.owner===me&&!u.dead&&u.def.role!=='worker'); const en=G.blds.find(b=>!b.dead&&b.owner===1); if(army.length>4&&en) issue({t:'mv',u:army.map(u=>u.id),x:en.tx+1,y:en.ty+1,a:1}); }""")
            await B.evaluate("""()=>{ const me=G.human; for(const b of G.blds) if(b.owner===me&&b.B.look==='barracks'&&b.built>=1&&b.queue.length<3){ issue({t:'tr',g:b.id,r:b.B.trains[0]}); } }""")
            ha = await A.evaluate("JSON.stringify([MP.g.et, MP.g.desync, Object.keys(MP.g.hashes).length])"); hb = await B.evaluate("JSON.stringify([MP.g.et, MP.g.desync])")
            print('turn A/B', ha, hb)
        print('nicks', await A.evaluate("JSON.stringify(G.units.filter(u=>u.nick).map(u=>u.nick))"), await B.evaluate("JSON.stringify(G.units.filter(u=>u.nick).map(u=>u.nick))"), 'techA', await A.evaluate("JSON.stringify(G.players.map(p=>[p.lvl,Object.keys(p.tech).join('')]))"), 'techB', await B.evaluate("JSON.stringify(G.players.map(p=>[p.lvl,Object.keys(p.tech).join('')]))"))
        common = await A.evaluate("JSON.stringify(MP.g.hashes)"); commonB = await B.evaluate("JSON.stringify(MP.g.hashes)")
        ha=json.loads(common); hb=json.loads(commonB); keys=[k for k in ha if k in hb]
        print('hash compare', len(keys), all(ha[k]==hb[k] for k in keys))
        print('ping A', await A.evaluate('mpPing()'), 'ping B', await B.evaluate('mpPing()'))
        await A.bring_to_front(); await A.wait_for_timeout(400); await A.screenshot(path='shots/mp_ping.png')
        print('state A', await A.evaluate("JSON.stringify(G.players.map(p=>[p.f,p.human,Math.round(p.gold),G.units.filter(u=>u.owner===p.id&&!u.dead).length]))"))
        print('state B', await B.evaluate("JSON.stringify(G.players.map(p=>[p.f,p.human,Math.round(p.gold),G.units.filter(u=>u.owner===p.id&&!u.dead).length]))"))
        await A.bring_to_front(); await A.evaluate("()=>{const u=G.units.find(u=>!u.dead&&u.owner===G.human&&u.def.role!=='worker')||G.units.find(u=>!u.dead&&u.owner===G.human); centerCam(u.x,u.y)}"); await A.wait_for_timeout(400); await A.screenshot(path='shots/mp_game_a.png')
        # chat test
        await A.keyboard.press('Enter'); await A.keyboard.type('hello from the west'); await A.keyboard.press('Enter'); await A.wait_for_timeout(800)
        print('B chat', await B.evaluate("JSON.stringify(MP.chat.map(c=>c.who+':'+c.t))"))
        # drop test: B vanishes
        await B.evaluate("window.__drop=true; window.__mockLeaveAll()"); await B.close()
        await A.wait_for_timeout(25000)
        print('after drop', await A.evaluate("JSON.stringify([MP.g.et, MP.g.dropAt, G.players.map(p=>p.human), MP.g.waitT])"))
        await A.screenshot(path='shots/mp_after_drop.png')
        print('big presence rejects', await A.evaluate("window.__big||0"))
        print(errs[:10], await A.evaluate("window.__err||[]"))
        await b.close()
    finally:
        srv.terminate()
asyncio.run(main())
