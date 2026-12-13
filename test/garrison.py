import asyncio, json
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    slots=[{'type':'human','diff':'normal','faction':'gondor','team':0,'color':0},{'type':'ai','diff':'easy','faction':'mordor','team':0,'color':1}]
    await pg.evaluate("(c)=>startLoading(c)", {'region':'shire','gold':5000,'reveal':True,'speed':1,'seed':3,'slots':slots,'title':'T','mode':'skirmish'})
    await pg.wait_for_function("SCREEN==='game'", timeout=30000)
    await pg.evaluate("()=>{ G.paused=true; }")
    # 1. garrison the hall, shoot an enemy, evacuate
    r = await pg.evaluate("""()=>{ const H=G.players[0], hq=G.blds.find(b=>b.owner===0&&b.B.hall); const sp=(k,x,y,o=0)=>{const f=nearestFree(x,y); return spawnUnit(o,k,f[0]+.5,f[1]+.5);};
      const rs=[0,1,2,3,4,5].map(i=>sp('gondor_ranger', hq.tx+hq.n+1+i%3, hq.ty+hq.n+1));
      execCmd(0,{t:'gr',u:rs.map(u=>u.id),g:hq.id}); for(let i=0;i<30*8;i++) stepGame();
      const inside=(hq.gar||[]).length, hidden=rs.filter(u=>u.hidden).length, extra=rs.filter(u=>!u.garr).length;
      const orc=sp('mordor_orc', hq.tx+hq.n+5, hq.ty+1, 1); G.players[1].team=99; const hp0=orc.hp; orc.order=null;
      const rhp=rs.map(u=>u.hp); for(let i=0;i<30*6;i++) stepGame();
      const out={inside, hidden, extra, cap:hq.B.garr, orcHurt: !alive(orc) || orc.hp<hp0, orcAlive: alive(orc), rangersUnhurt: rs.filter(u=>u.garr).every((u,i)=>u.hp>=rhp[i]) };
      execCmd(0,{t:'ex',g:hq.id}); out.afterEx=(hq.gar||[]).length; out.outside=rs.filter(u=>!u.hidden&&!u.garr).length; G.players[1].team=0; return out; }""")
    print('hall garrison', json.dumps(r))
    # 2. clear a creep-held watchtower, then garrison it
    r = await pg.evaluate("""()=>{ const t=G.blds.find(b=>b.type==='ruin'); const sp=(k,x,y)=>{const f=nearestFree(x,y); return spawnUnit(0,k,f[0]+.5,f[1]+.5);};
      const before={owner:t.owner, inside:t.gar.length};
      const army=[]; for(let i=0;i<8;i++) army.push(sp(i<5?'gondor_knight':'gondor_soldier', t.tx+5+(i%3), t.ty+5+(i>>2)));
      cmdAttack(army, t); let cleared=-1; for(let i=0;i<30*90;i++){ stepGame(); if(cleared<0 && t.owner!==-1) cleared=G.time; }
      const wildLeft=G.units.filter(u=>alive(u)&&u.owner===-1&&u.camp===t.id).length;
      const inf=army.filter(u=>alive(u)&&canGarr(u)); execCmd(0,{t:'gr',u:inf.map(u=>u.id),g:t.id}); for(let i=0;i<30*10;i++) stepGame();
      return {before, clearedAt: cleared>0?Math.round(cleared):null, ownerAfterClear:t.owner, wildLeft, armyAlive: army.filter(alive).length, garrisoned:t.gar.length, ownerNow:t.owner, col:t.col}; }""")
    print('creep tower', json.dumps(r))
    # 3. capture a treasury after clearing its camp; income; contest; enemy takeover
    r = await pg.evaluate("""()=>{ const t=G.blds.filter(b=>b.type==='treasury').sort((a,b)=>distPE(9,9,a)-distPE(9,9,b))[0]; const sp=(k,x,y,o=0)=>{const f=nearestFree(x,y); return spawnUnit(o,k,f[0]+.5,f[1]+.5);};
      const camp=G.units.filter(u=>alive(u)&&u.camp===t.id); const g0=G.players[0].gold;
      const army=[]; for(let i=0;i<6;i++) army.push(sp('gondor_knight', t.tx+1+(i%3), t.ty+4+(i>>2)));
      for(let i=0;i<30*25;i++) stepGame(); const campDead=camp.every(u=>!alive(u)); const bounty=Math.round(G.players[0].gold-g0);
      cmdMove(army, t.tx+1, t.ty+3, false); let capAt=null; for(let i=0;i<30*15;i++){ stepGame(); if(capAt===null && t.hold===0) capAt=G.time; }
      const gA=G.players[0].gold; for(let i=0;i<30*10;i++) stepGame(); const income=(G.players[0].gold-gA)/10;
      G.players[1].team=99; const foes=[0,1,2,3].map(i=>sp('mordor_orc', t.tx+i, t.ty-1, 1)); for(const f of foes) f.order=null;
      for(const u of army) if(alive(u)) { u.x=t.tx+12; u.y=t.ty+12; u.order=null; u.target=null; u.path=null; }
      const tl=[]; for(let i=0;i<30*24;i++){ stepGame(); if(i%90===0) tl.push([t.hold,+t.cv.toFixed(2)]); }
      G.players[1].team=0; for(const f of foes) if(alive(f)) kill(f,null);
      return {campN:camp.length, campDead, bounty, capAt: capAt&&Math.round(capAt), income:+income.toFixed(2), timeline:tl, holdNow:t.hold}; }""")
    print('treasury', json.dumps(r))
    # 4. leash: a unit pulls a camp then runs away; creeps go home and heal
    r = await pg.evaluate("""()=>{ const t=G.blds.find(b=>b.type==='spring'); const camp=G.units.filter(u=>alive(u)&&u.camp===t.id); const sp=(k,x,y)=>{const f=nearestFree(x,y); return spawnUnit(0,k,f[0]+.5,f[1]+.5);};
      const bait=sp('gondor_knight', camp[0].home[0]+4, camp[0].home[1]+1); bait.hp=bait.maxhp=5000; for(let i=0;i<30*4;i++) stepGame();
      const aggro=camp.filter(u=>u.target===bait).length; cmdMove([bait], bait.x+22, bait.y+3, false); for(let i=0;i<30*25;i++) stepGame();
      return {campN:camp.length, kinds:camp.map(u=>u.def.key).join(','), aggro, homeDist: camp.filter(alive).map(u=>+hyp(u.x-u.home[0],u.y-u.home[1]).toFixed(1)), hpFrac: camp.filter(alive).map(u=>+(u.hp/u.maxhp).toFixed(2)), baitAlive: alive(bait)}; }""")
    print('leash', json.dumps(r))
    print('errs', errs[:4]); await b.close()
asyncio.run(m())
