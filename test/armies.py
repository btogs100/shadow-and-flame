import asyncio, json, sys, itertools
from playwright.async_api import async_playwright
from _paths import GAME_URL, CHROME, PLAY_DIR, TEST_DIR
FS = ['gondor','rohan','mordor','erebor','goblins','trolls','woodelves','imladris']
BUDGET = int(sys.argv[1]) if len(sys.argv) > 1 else 1500
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME); pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    await pg.goto(GAME_URL); await pg.wait_for_timeout(400); await pg.mouse.click(640,360); await pg.wait_for_timeout(300)
    await pg.evaluate("(c)=>startLoading(c)", {'region':'rohan','gold':800,'reveal':True,'speed':1,'seed':3,'slots':[{'type':'human','faction':'gondor','team':0,'color':0},{'type':'ai','diff':'easy','faction':'mordor','team':0,'color':1}],'title':'T','mode':'skirmish'})
    await pg.wait_for_timeout(2600)
    score = {f:0.0 for f in FS}
    res = await pg.evaluate("""([FS, BUDGET])=>{
      // tier-1 armies: each faction's own infantry, ranged and cavalry from its first two production buildings, bought in the AI's mix
      const army = (f) => { const F = FACTIONS[f]; const ks = Object.keys(F.units).filter(k => { const d = UDEF[f+'_'+k]; return ['inf','rng','cav','support'].includes(d.role) && !d.summon && !d.req; }); const out = []; let g = BUDGET, i = 0; while (g > 0 && i < 200) { const k = ks[i % ks.length]; const d = UDEF[f+'_'+k]; g -= d.cost; if (g >= -40) out.push(k); i++; } return out; };
      const out = [];
      for (let a = 0; a < FS.length; a++) for (let c = a + 1; c < FS.length; c++) {
        let wa = 0;
        for (const side of [0, 1]) {
          const fa = side ? FS[c] : FS[a], fc = side ? FS[a] : FS[c];
          for (const u of G.units) u.remove = true; G.units = []; G.ents = G.ents.filter(e => e.k !== 'u'); G.projs = []; G.scrap = [];
          G.players[0].f = fa; G.players[0].F = FACTIONS[fa]; G.players[1].f = fc; G.players[1].F = FACTIONS[fc];
          for (const P of G.players) { P.up = {}; P.tech = {}; P.ai = null; }
          const cx = G.w / 2, cy = G.h / 2; const spawn = (pid, f, ks, x0) => ks.forEach((k, i) => { const sp = nearestFree(Math.floor(x0 + (i % 4)), Math.floor(cy - 3 + Math.floor(i / 4))); spawnUnit(pid, f + '_' + k, sp[0] + 0.5, sp[1] + 0.5); });
          spawn(0, fa, army(fa), cx - 9); spawn(1, fc, army(fc), cx + 6);
          for (const u of G.units) cmdMove([u], u.owner ? cx - 12 : cx + 12, u.y, true);
          for (let i = 0; i < 30 * 90; i++) { stepGame(); if (i % 30 === 0 && (!G.units.some(u => alive(u) && u.owner === 0) || !G.units.some(u => alive(u) && u.owner === 1))) break; }
          const v = pid => G.units.filter(u => alive(u) && u.owner === pid).reduce((s, u) => s + u.def.cost * u.hp / u.maxhp, 0);
          const v0 = v(0), v1 = v(1); wa += side ? (v1 - v0) / BUDGET : (v0 - v1) / BUDGET;
        }
        out.push([FS[a], FS[c], wa / 2]);
      }
      return out; }""", [FS, BUDGET])
    for a, c, w in res:
        score[a] += w; score[c] -= w; print(f"{a:10} v {c:10}  {w:+.2f}")
    print('\nNET (sum of surviving-value margins):'); [print(f"  {f:10} {score[f]:+.2f}") for f in sorted(FS, key=lambda f: -score[f])]
    print('errs', errs[:3]); await b.close()
asyncio.run(m())
