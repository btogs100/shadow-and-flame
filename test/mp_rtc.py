# three real browsers over native WebRTC, introduced by tools/signal_server.py: join, play in lockstep, then the host leaves
import asyncio, json, subprocess, time
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
LAT=0.04
async def main():
    srv = subprocess.Popen(['python3','-m','http.server','8766'], cwd=PLAY_DIR, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    sig = subprocess.Popen(['python3', str(TEST_DIR.parent / 'tools' / 'signal_server.py'), '--port', '9077'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.0)
    owner={}; pages={}; conn_pages={}
    try:
      async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--disable-features=WebRtcHideLocalIpsWithMdns','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
        ctx = await b.new_context(viewport={'width':1280,'height':720})
        await ctx.add_init_script("window.SF_SIGNAL='ws://localhost:9077/peerjs'")
        errs=[]
        async def deliver(key, m):
            await asyncio.sleep(LAT)
            pg=pages.get(key)
            if pg and not pg.is_closed():
                try: await pg.evaluate("m=>window.__fpIn(m)", m)
                except Exception: pass
        def mk_net(key):
            async def net(m):
                k=m['k']
                if k=='claim':
                    if m['id'] in owner: return False
                    owner[m['id']]=key; return True
                if k=='release':
                    if owner.get(m['id'])==key: del owner[m['id']]
                    return True
                if k=='connect':
                    to=owner.get(m['to'])
                    if not to: return False
                    asyncio.ensure_future(deliver(to, {'k':'incoming','c':m['c'],'from':m['from'],'to':m['to']})); return True
                to=owner.get(m.get('to'))
                if to: asyncio.ensure_future(deliver(to, m))
                return True
            return net
        async def mk(key):
            pg = await ctx.new_page(); pages[key]=pg
            pg.on('pageerror', lambda e,k=key: errs.append(k+' '+str(e)))
            await pg.goto('http://localhost:8766/index.html'); await pg.wait_for_timeout(400)
            await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
            await pg.evaluate("SCREEN='mp'; mpInit()"); await pg.wait_for_timeout(300)
            return pg
        A=await mk('A'); B=await mk('B'); C=await mk('C')
        print('mode', await A.evaluate("MP.mode"))
        await A.bring_to_front(); await A.screenshot(path='shots/peer_menu.png')
        await A.evaluate("mpHost()"); await A.wait_for_timeout(1000)
        code = await A.evaluate("MP.code"); print('code', code, await A.evaluate("SCREEN"), await A.evaluate("MP.err"))
        await B.evaluate(f"MP.name='BORIN'; mpJoin('{code.upper()}')"); await C.evaluate(f"MP.name='CELA'; mpJoin('{code}')")
        await B.wait_for_timeout(1500)
        print('B', await B.evaluate("[SCREEN, MP.err]"), 'bad join', await C.evaluate("0"))
        await B.evaluate("MP.me.f='erebor'; MP.me.col=2; MP.me.team=1"); await C.evaluate("MP.me.f='mordor'; MP.me.col=1; MP.me.team=2")
        await A.evaluate("MP.me.team=1; MP.lob.slots[3]={k:'ai',d:'normal',f:'goblins',team:2,col:3}; MP.lob.gold=3000; MP.lob.speed=1.5; MP.lob.region='rohan'")
        await A.wait_for_timeout(1500)
        await A.bring_to_front(); await A.screenshot(path='shots/peer_council.png')
        print('lob', await A.evaluate("JSON.stringify(MP.lob.slots.map(s=>[s.k,s.f,s.team]))"))
        await A.evaluate("mpHostStart()"); await A.wait_for_timeout(4500)
        print('screens', [await x.evaluate("[SCREEN, G&&G.human, G&&G.w]") for x in (A,B,C)])
        orders = """()=>{ const me=G.human; const hq=G.blds.find(b=>b.owner===me&&b.B.hall); const P0=G.players[me]; for(let i=0;i<3;i++) issue({t:'tr',g:hq.id,r:P0.F.start.worker}); const RAX=P0.F.order.find(k=>P0.F.blds[k].look==='barracks');
            const ws=G.units.filter(u=>u.owner===me&&u.def.role==='worker'); const P=G.players[me]; P.ai=aiNew(P); const s=aiFindSpot(P,RAX,P.start[0]+1,P.start[1]+1,4,10); P.ai=null; if(s) issue({t:'bd',u:[ws[0].id],k:RAX,x:s[0],y:s[1]}); }"""
        for x in (A,B,C): await x.evaluate(orders)
        for i in range(4):
            await A.wait_for_timeout(5000)
            for x in (A,B,C): await x.evaluate("""()=>{const me=G.human; for(const b of G.blds) if(b.owner===me&&b.B.look==='barracks'&&b.built>=1&&b.queue.length<2) issue({t:'tr',g:b.id,r:b.B.trains[0]});}""")
            print('et', [await x.evaluate("JSON.stringify([MP.g.et, MP.g.desync])") for x in (A,B,C)])
        hs=[json.loads(await x.evaluate("JSON.stringify(MP.g.hashes)")) for x in (B,C,A)]
        keys=[k for k in hs[0] if k in hs[1] and k in hs[2]]; print('hash compare', len(keys), all(hs[0][k]==hs[1][k]==hs[2][k] for k in keys))
        # host A quits mid-battle -> relay migration
        await A.evaluate("mpLeave()"); await A.close(); pages.pop('A')
        t0=time.time()
        for i in range(30):
            await B.wait_for_timeout(1000)
            st=[await x.evaluate("JSON.stringify([MP.g.et, MP.g.dropAt, MP.g.waitT|0])") for x in (B,C)]
            if i%4==0: print('t+%ds'%i, st)
            d=json.loads(st[0])
            if d[1] and d[0] > list(d[1].values())[0]+20: break
        await B.wait_for_timeout(4000)
        hs=[json.loads(await x.evaluate("JSON.stringify(MP.g.hashes)")) for x in (B,C)]
        keys=[k for k in hs[0] if k in hs[1]]; print('post-migration hash compare', len(keys), all(hs[0][k]==hs[1][k] for k in keys), max(map(int,keys)) if keys else None)
        print('humans after', await B.evaluate("JSON.stringify(G.players.map(p=>[p.f,p.human]))"))
        await B.bring_to_front(); await B.screenshot(path='shots/peer_after.png')
        print('errs', errs[:8], await B.evaluate("window.__err||[]"))
        await b.close()
    finally:
        sig.terminate()
        srv.terminate()
asyncio.run(main())
