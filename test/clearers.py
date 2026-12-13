import asyncio, json
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360)
    out = {}
    for fk in ['gondor','rohan','mordor','erebor','goblins','trolls','woodelves','imladris','none']:
      me = fk if fk != 'none' else 'gondor'
      slots=[{'type':'human','diff':'normal','faction':me,'team':0,'color':0},{'type':'ai','diff':'easy','faction':'rohan' if me=='mordor' else 'mordor','team':1,'color':1}]
      await pg.evaluate("(c)=>startLoading(c)", {'region':'shire','gold':9000,'reveal':True,'speed':1,'seed':3,'neutrals':False,'slots':slots,'title':'T','mode':'skirmish'})
      await pg.wait_for_function("SCREEN==='game'", timeout=30000)
      r = await pg.evaluate("""(fk)=>{ G.paused=true; const P=G.players[0], E=G.players[1]; E.ai=null; const res={};
        const C = CLEARERS[fk==='none'?'gondor':fk], at=C.at; const sp=(o,k,x,y)=>{const f=nearestFree(x,y); return spawnUnit(o,k,f[0]+.5,f[1]+.5);};
        // gating: building present, no research, no forge
        const tb = placeBld(0, at, P.start[0]+5, P.start[1]+1, true); res.trainNoResearch = trainUnit(tb, C.key);
        res.researchNoForge = startUpgrade(tb, C.up.k);
        placeBld(0, C.req, P.start[0]+1, P.start[1]+6, true); res.researchOk = startUpgrade(tb, C.up.k); for (let i=0;i<30*(C.up.time+1);i++) stepGame(); res.trainAfter = trainUnit(tb, C.key);
        // target: enemy hall with 5 archers inside
        const hq=G.blds.find(b=>b.owner===1&&b.B.hall); const ek = E.f==='mordor' ? 'mordor_archer' : 'rohan_bowman';
        const inside=[0,1,2,3,4].map(i=>{ const u=sp(1, ek, hq.tx+hq.n+1, hq.ty+i); enterGarr(u,hq); return u; });
        hq.hp = hq.maxhp = 99999;
        const key = fk==='none' ? 'gondor_soldier' : fk+'_'+C.key; const n = fk==='none' ? 6 : 4;
        const att=[]; for(let i=0;i<n;i++) att.push(sp(0, key, hq.tx-3-(i%2), hq.ty+hq.n+2+(i>>1)));
        cmdAttack(att, hq); let t0=null;
        for (let i=0;i<30*40;i++){ stepGame(); if (t0===null && (hq.gar||[]).length===0) t0=G.time; }
        res.unit = key; res.garrisonGoneAt = t0 ? +(t0 - (G.time-40)).toFixed(1) : null; res.insideDead = inside.filter(u=>!alive(u)).length; res.insideOut = inside.filter(u=>alive(u)&&!u.garr).length; res.attackersAlive = att.filter(alive).length + '/' + n;
        return res; }""", fk)
      out[fk] = r; print(fk, json.dumps(r), flush=True)
    print('errs', errs[:4]); await b.close()
asyncio.run(m())
