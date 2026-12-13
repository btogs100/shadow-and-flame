import asyncio, json, sys
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    regs=sys.argv[1].split(',')
    for r in regs:
        st = await pg.evaluate("""(r)=>{ const t0=performance.now(); const M=genMap(r,3); const t1=performance.now(); bakeTerrain(M); const t2=performance.now();
          let lv=[0,0,0,0], cl=0, rp=0; for(let i=0;i<M.w*M.h;i++){lv[M.hgt[i]]++; cl+=M.cliff[i]; rp+=M.ramp[i];}
          return [M.w, Math.round(t1-t0), Math.round(t2-t1), lv.join('/'), cl, rp]; }""", r)
        await pg.evaluate("""(r)=>startLoading({region:r,gold:3000,reveal:true,speed:1,seed:3,slots:[{type:'human',faction:'gondor',team:0,color:0},{type:'ai',diff:'hard',faction:'mordor',team:0,color:1},{type:'ai',diff:'hard',faction:'erebor',team:0,color:2},{type:'ai',diff:'hard',faction:'trolls',team:0,color:3}],title:'T',mode:'skirmish'})""", r)
        await pg.wait_for_timeout(2600)
        reach = await pg.evaluate("""()=>{ const w=G.w,h=G.h, seen=new Uint8Array(w*h); const s0=G.players[0].start; const f0=nearestFree(s0[0]+2,s0[1]+2); const q=[f0[1]*w+f0[0]]; seen[q[0]]=1; while(q.length){const i=q.pop(),x=i%w,y=(i/w)|0; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy; if(nx<0||ny<0||nx>=w||ny>=h) continue; const j=ny*w+nx; if(!seen[j]&&!G.block[j]){seen[j]=1;q.push(j);}}}
           const near=(tx,ty,n)=>{ for(let y=ty-1;y<=ty+n;y++) for(let x=tx-1;x<=tx+n;x++) if(x>=0&&y>=0&&x<w&&y<h&&seen[y*w+x]) return 1; return 0;}; const st=G.players.map(P=>near(P.start[0]-1,P.start[1]-1,3)); const mines=G.minesL.map(m=>{ for(let y=m.ty-1;y<=m.ty+2;y++) for(let x=m.tx-1;x<=m.tx+2;x++) if(x>=0&&y>=0&&x<w&&y<h&&seen[y*w+x]) return 1; return 0;}); return [st.join(''), mines.filter(v=>v).length+'/'+mines.length]; }""")
        await pg.evaluate("()=>{ for(let i=0;i<30*240;i++) stepGame(); let best=null,bs=-1; for(let ty=10;ty<G.h-10;ty+=4) for(let tx=10;tx<G.w-10;tx+=4){ let c=0; for(let dy=-4;dy<=4;dy++) for(let dx=-4;dx<=4;dx++){const i=(ty+dy)*G.w+tx+dx; c+=G.cliff[i]+G.ramp[i]*3;} if(c>bs){bs=c;best=[tx,ty];} } centerCam(best[0],best[1]); }")
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=f'shots/t_{r}.png')
        print(r, st, 'reach starts', reach[0], 'mines', reach[1])
    print('errs', errs[:5], await pg.evaluate("window.__err||[]"))
    await b.close()
asyncio.run(m())
