// ===================== FACTIONS: every people has its own buildings, units, economy and mechanics =====================
// Unit defs: role (template from ROLE) + m (stat overrides) + s (sprite spec) + flags.
// Building defs: look (sprite composition), sz, hp, cost, time, sight + function flags.
const FACTIONS = {
  // ---------------------------------------------------------------- GONDOR: the bastion
  gondor: {
    name: 'MEN OF GONDOR', short: 'GONDOR', side: 'good', style: 'gondor', song: 'battle',
    desc: 'Stone, discipline and patience. Build walls, hold the line, and let the trebuchets do the talking.',
    style2: ['STONE WALLS AND THE STRONGEST BUILDINGS (+25% HEALTH)', 'SHIELD WALL: INFANTRY PLANT THEIR FEET FOR HUGE ARMOUR', 'MASONS REPAIR DAMAGED BUILDINGS', 'BEACONS SUMMON RIDERS. TREBUCHETS OUTRANGE ALL', 'FARMS PAY A SMALL TAX'],
    theme: { base: '#2e323a', light: '#a4acbc', dark: '#111318', trim: '#e0e2ec', text: '#eceef4', glow: '#c8d8ff' },
    tradeRate: 3.5, tradeDesc: 'TAXES ON RIVER TRADE ALONG THE ANDUIN.', bhp: 1.25,
    start: { hall: 'citadel', worker: 'mason' }, hero: 'captain', heroReq: 'barracks', basic: 'soldier', popWord: 'FARM',
    units: {
      mason: { role: 'worker', name: 'MASON', repair: 1, s: { kind: 'foot', body: 'human', skin: '#e0b090', hair: '#4a3020', top: '#8a7a5e', trim: '#4a3a28', legs: '#5a5048', boots: '#2e2620', helm: 'hair', wpn: 'hammer', wc: '#9a9aa0' } },
      soldier: { role: 'inf', name: 'SOLDIER OF GONDOR', ab: 'stance', m: { hp: 195, dmg: 14, arm: 3, cost: 70 }, s: { kind: 'foot', body: 'human', skin: '#e0b090', hair: '#2a2018', top: '#2a2a34', trim: '#c8c8d4', legs: '#3a3a44', boots: '#1e1e24', cloak: '#1e2030', helm: 'winged', hc: '#d8dce4', wpn: 'sword', wc: '#e4e4ec', shield: '#26262e' } },
      guard: { role: 'inf', name: 'TOWER SPEARMAN', ab: 'stance', m: { spear: 1, hp: 180, dmg: 12, cost: 85 }, s: { kind: 'foot', body: 'human', skin: '#e0b090', hair: '#2a2018', top: '#3a3a46', trim: '#d8dce4', legs: '#3a3a44', boots: '#1e1e24', cloak: '#2a2a40', helm: 'helm', hc: '#d8dce4', wpn: 'spear', wc: '#e4e4ec', shield: '#c8ccd8' } },
      ranger: { role: 'rng', name: 'RANGER OF ITHILIEN', m: { hp: 105, rng: 6.5, dmg: 13, cost: 90 }, s: { kind: 'foot', body: 'human', skin: '#d8a888', hair: '#2a1c12', top: '#4a5a32', trim: '#5a4026', legs: '#3e3a2a', boots: '#2a2018', cloak: '#3a4a26', helm: 'hood', wpn: 'bow', wc: '#7a5a34' } },
      knight: { role: 'cav', name: 'KNIGHT OF GONDOR', m: { arm: 4, hp: 285, dmg: 18, cost: 155 }, s: { kind: 'mount', mount: 'horse', mc: '#6a6a72', mane: '#2a2a2e', body: 'human', skin: '#e0b090', hair: '#2a2018', top: '#c8ccd8', trim: '#3a4a7a', legs: '#8a8a98', boots: '#3a3a44', cloak: '#2a3a6a', helm: 'crest', hc: '#d8dce4', wpn: 'spear', wc: '#e4e4ec' } },
      trebuchet: { role: 'siege', name: 'TREBUCHET', m: { rng: 13, minr: 3.5, dmg: 85, cd: 6, spd: 0.6, splash: 1.5, bld: 3.6, cost: 300 }, s: { kind: 'siege', engine: 'trebuchet', wood: '#8a6a44', trim: '#d8dce4' } },
      cguard: { role: 'elite', name: 'CITADEL GUARD', ab: 'stance', req: 'forge', m: { hp: 470, dmg: 30, arm: 8, spd: 1.25, cost: 270, pop: 2, size: 0.34 }, s: { kind: 'foot', body: 'human', skin: '#e0b090', hair: '#2a2018', top: '#d0d4dc', trim: '#2a2a34', legs: '#2a2a34', boots: '#1e1e24', cloak: '#202028', helm: 'winged', hc: '#eceef4', wpn: 'glaive', wc: '#f0f0f8' } },
      stower: { role: 'titan', name: 'SIEGE TOWER', req: 'keep', m: { rng: 8, proj: 'bolt', dmg: 40, cd: 1.0, splash: 0.6, bld: 2.2, spd: 0.6, minr: 0, smash: 0, regen: 0, hp: 3200, arm: 9 }, s: { kind: 'siege', engine: 'tower', wood: '#7a5a3a', trim: '#d8dce4' } },
      fief: { role: 'cav', name: 'FIEF RIDER', summon: 1, m: { hp: 210, dmg: 15, cost: 120 }, s: { kind: 'mount', mount: 'horse', mc: '#8a6a4a', mane: '#3a2a1a', body: 'human', skin: '#e0b090', hair: '#3a2a1a', top: '#6a7a8a', trim: '#d8dce4', legs: '#6a6a72', boots: '#3a3a44', cloak: '#4a5a7a', helm: 'helm', hc: '#c8ccd8', wpn: 'spear', wc: '#e4e4ec' } },
      captain: { role: 'hero', name: 'CAPTAIN OF THE WHITE TOWER', m: { aura: 'dmg' }, s: { kind: 'foot', body: 'human', skin: '#e4b898', hair: '#3a2a1a', top: '#d8dce8', trim: '#2a2a3a', legs: '#2a2a34', boots: '#1e1e24', cloak: '#1e2a5a', helm: 'hair', wpn: 'sword', wc: '#f4f4ff', shield: '#2a2a34' } }
    },
    blds: {
      citadel: { look: 'hq', name: 'CITADEL', sz: 3, hp: 3200, cost: 1000, time: 90, sight: 9, pop: 10, drop: 1, hall: 1, req: 'forge', max: 2, atk: { dmg: 10, rng: 7, cd: 1.3 }, trains: ['mason', 'captain'], ups: ['masonry'], desc: 'Seat of the city. Trains masons and your captain. Accepts gold.' },
      farm: { look: 'farm', name: 'TOWNLAND FARM', sz: 2, hp: 520, cost: 100, time: 20, sight: 4, pop: 10, income: 0.35, desc: '+10 population. Pays a small tax (+0.35 gold a second).' },
      granary: { look: 'store', name: 'GRANARY', sz: 2, hp: 700, cost: 150, time: 22, sight: 5, drop: 1, desc: 'Gold drop-off point. Build it near a mine.' },
      barracks: { look: 'barracks', name: 'BARRACKS', sz: 3, hp: 1200, cost: 200, time: 30, sight: 6, trains: ['soldier', 'guard', 'ranger', 'cguard'], desc: 'Trains soldiers, spearmen and rangers.' },
      stable: { look: 'stable', name: 'KNIGHTS\' STABLE', sz: 3, hp: 1250, cost: 300, time: 36, sight: 6, req: 'barracks', trains: ['knight'], desc: 'Trains the knights of Gondor.' },
      yard: { look: 'workshop', name: 'SIEGE YARD', sz: 3, hp: 1200, cost: 350, time: 40, sight: 6, req: 'barracks', trains: ['trebuchet'], desc: 'Builds trebuchets that outrange everything.' },
      tower: { look: 'tower', name: 'GUARD TOWER', sz: 1, hp: 950, cost: 220, time: 26, sight: 10, req: 'barracks', atk: { dmg: 16, rng: 8, cd: 1.2 }, desc: 'Defensive tower that shoots at enemies.' },
      wall: { look: 'wall', name: 'STONE WALL', sz: 1, hp: 800, cost: 20, time: 5, sight: 2, wall: 1, desc: 'A section of stone wall. DRAG while placing to build a whole line.' },
      beacon: { look: 'beacon', name: 'BEACON TOWER', sz: 1, hp: 700, cost: 300, time: 30, sight: 14, req: 'forge', max: 2, act: { k: 'beacon', cd: 170, name: 'LIGHT THE BEACON', desc: 'Four riders of the outer fiefs answer the fire and ride out from this beacon.' }, desc: 'Sees very far. Light it to summon four free riders.' },
      forge: { look: 'forge', name: 'GREAT FORGE', sz: 3, hp: 1800, cost: 450, time: 45, sight: 6, req: 'stable', max: 1, tier: 2, ups: ['blades', 'armour'], desc: 'TIER 2. Unlocks the Citadel Guard, beacons, merchants and more citadels.' },
      quarter: { look: 'trade', name: 'MERCHANT QUARTER', sz: 2, hp: 900, cost: 350, time: 30, sight: 5, req: 'forge', max: 3, income: 3.5, desc: 'Earns 3.5 gold a second from river trade.' },
      keep: { look: 'sanctum', name: 'TOWER OF GUARD', sz: 3, hp: 2800, cost: 800, time: 60, sight: 9, req: 'forge', max: 1, tier: 3, trains: ['stower'], ups: ['mastery'], desc: 'TIER 3. Builds the great Siege Tower.' }
    },
    order: ['farm', 'granary', 'barracks', 'stable', 'yard', 'tower', 'wall', 'beacon', 'forge', 'quarter', 'keep', 'citadel'],
    ai: { plan: ['barracks', 'granary', 'stable', 'barracks:2', 'tower', 'forge', 'quarter:2', 'beacon:1', 'yard', 'keep', 'quarter:3', 'beacon:2', 'tower:2'], mix: { soldier: 3, guard: 2, ranger: 3, knight: 2.5, trebuchet: 0.6, cguard: 2, stower: 1 }, walls: 1 },
    voice: { pitch: 120, speed: 1.0, form: 900, wave: 'p25', rough: 0.1 },
    lines: { sel: ['READY, MY LORD.', 'FOR THE WHITE CITY.', 'YOUR ORDERS?', 'STEADY AND READY.', 'THE TOWER STANDS.'], mv: ['WE MARCH.', 'AT ONCE.', 'KEEP IN STEP!', 'AS YOU COMMAND.'], at: ['SHIELDS UP, STRIKE!', 'FOR THE TOWER!', 'DRIVE THEM BACK!', 'HOLD THE LINE!'],
      worker: { sel: ['STONE AND MORTAR.', 'WALLS TO MEND?'], mv: ['ON MY WAY.', 'BRING THE TROWEL.'], at: ['WITH MY HAMMER, THEN!'] } }
  },
  // ---------------------------------------------------------------- ROHAN: riders of the mark
  rohan: {
    name: 'MEN OF ROHAN', short: 'ROHAN', side: 'good', style: 'rohan', song: 'battle',
    desc: 'The plains belong to the swift. Strike, steal, ride away, and strike again.',
    style2: ['HORSE ARCHERS SHOOT WHILE GALLOPING', 'CHARGE: CAVALRY SURGE FORWARD AND TRAMPLE FOES', 'RIDERS STEAL GOLD WHEN THEY HIT ENEMY BUILDINGS', 'CHEAP, QUICK-BUILT TIMBER BUILDINGS. FORWARD WAR CAMPS', 'HORN OF THE MARK EMPOWERS ALL RIDERS'],
    theme: { base: '#382e1e', light: '#a88c52', dark: '#17130b', trim: '#e8c050', text: '#f4e4b4', glow: '#ffd870' },
    tradeRate: 3.0, tradeDesc: 'FINE HORSES OF THE MARK SELL TO EVERY KINGDOM.', raid: 0.25,
    start: { hall: 'meadhall', worker: 'wright' }, hero: 'marshal', heroReq: 'stables', basic: 'levy', popWord: 'STEADING',
    units: {
      wright: { role: 'worker', name: 'ROHAN WRIGHT', s: { kind: 'foot', body: 'human', skin: '#e8bc98', hair: '#e0b850', top: '#7a6a40', trim: '#4a3a20', legs: '#5a4a32', boots: '#2e2416', helm: 'hair', wpn: 'hammer', wc: '#9a9aa0', beard: 1 } },
      levy: { role: 'inf', name: 'SPEARMAN OF THE MARK', m: { spear: 1, hp: 155, cost: 65, time: 9 }, s: { kind: 'foot', body: 'human', skin: '#e8bc98', hair: '#e0b850', top: '#4a6a3a', trim: '#c8a040', legs: '#5a4a32', boots: '#2e2416', cloak: '#3a5a2a', helm: 'helm', hc: '#c8c8c8', wpn: 'spear', wc: '#d8d8e0', shield: '#3a6a2a' } },
      bowman: { role: 'rng', name: 'BOWMAN OF THE MARK', m: { hp: 85, dmg: 11, cost: 75, time: 11 }, s: { kind: 'foot', body: 'human', skin: '#e8bc98', hair: '#e0b850', top: '#6a5a32', trim: '#c8a040', legs: '#5a4a32', boots: '#2e2416', cloak: '#4a5a2a', helm: 'hair', wpn: 'bow', wc: '#7a5a34', beard: 1 } },
      rider: { role: 'cav', name: 'RIDER OF THE MARK', ab: 'charge', m: { cost: 135, spear: 1 }, s: { kind: 'mount', mount: 'horse', mc: '#a0703e', mane: '#e8e0c8', body: 'human', skin: '#e8bc98', hair: '#e0b850', top: '#8a8a7a', trim: '#c8a040', legs: '#5a4a32', boots: '#2e2416', cloak: '#3a6a2a', helm: 'crest', hc: '#c8c8c8', wpn: 'spear', wc: '#d8d8e0' } },
      harcher: { role: 'rng', name: 'HORSE ARCHER', moveShoot: 1, m: { hp: 170, spd: 2.6, cost: 140, pop: 2, size: 0.42, rng: 5.5, cd: 1.3, time: 16 }, s: { kind: 'mount', mount: 'horse', mc: '#8a5a32', mane: '#3a2418', body: 'human', skin: '#e8bc98', hair: '#e0b850', top: '#5a6a3a', trim: '#c8a040', legs: '#5a4a32', boots: '#2e2416', cloak: '#3a5a2a', helm: 'hair', wpn: 'bow', wc: '#7a5a34' } },
      rguard: { role: 'heavy', name: 'ROYAL GUARD', ab: 'charge', m: { hp: 360, spd: 2.4, cost: 230, size: 0.44, pop: 3, dmg: 22 }, s: { kind: 'mount', mount: 'horse', mc: '#ece8e0', mane: '#c8bca8', body: 'human', skin: '#e8bc98', hair: '#e0b850', top: '#d4b050', trim: '#7a2a1a', legs: '#7a6a40', boots: '#3a2a16', cloak: '#2a5a2a', helm: 'crest', hc: '#e0c060', wpn: 'sword', wc: '#e8e8f0', shield: '#2a6a2a' } },
      ballista: { role: 'siege', name: 'BALLISTA', m: { proj: 'bolt', splash: 0.7, rng: 10, dmg: 50, cost: 260 }, s: { kind: 'siege', engine: 'ballista', wood: '#7a5a34', trim: '#c8a040' } },
      champion: { role: 'elite', name: 'HORSE-LORD CHAMPION', ab: 'charge', req: 'smithy', m: { spear: 1, spd: 3.0, hp: 460, cost: 290, size: 0.44 }, s: { kind: 'mount', mount: 'horse', mc: '#6a4020', mane: '#e8d8b0', body: 'human', skin: '#e8bc98', hair: '#f0c860', top: '#c8a040', trim: '#2a5a2a', legs: '#6a5a32', boots: '#2e2416', cloak: '#2a5a2a', helm: 'crest', hc: '#e0c060', wpn: 'spear', wc: '#e8e8f0' } },
      wagon: { role: 'titan', name: 'MARK WAR-WAGON', req: 'horntower', moveShoot: 1, m: { rng: 7, proj: 'arrow', dmg: 34, cd: 0.8, spd: 1.4, bld: 1.2, minr: 0, smash: 0, regen: 0, hp: 2600, cost: 1150 }, s: { kind: 'siege', engine: 'wagon', wood: '#7a5a34', trim: '#c8a040' } },
      marshal: { role: 'hero', name: 'MARSHAL OF THE MARK', ab: 'charge', m: { spd: 3.0, hp: 1150, aura: 'dmg', size: 0.46 }, s: { kind: 'mount', mount: 'horse', mc: '#f0ece4', mane: '#d8ccb8', body: 'human', skin: '#ecc4a0', hair: '#f0c860', top: '#e0c060', trim: '#2a6a2a', legs: '#7a6a40', boots: '#3a2a16', cloak: '#2a6a2a', helm: 'crest', hc: '#f0d070', wpn: 'sword', wc: '#f4f4ff', shield: '#2a6a2a' } }
    },
    blds: {
      meadhall: { look: 'hq', name: 'GOLDEN MEAD-HALL', sz: 3, hp: 2600, cost: 850, time: 70, sight: 9, pop: 10, drop: 1, hall: 1, req: 'smithy', max: 3, atk: { dmg: 8, rng: 6.5, cd: 1.4 }, trains: ['wright', 'marshal'], desc: 'Hall of the horse-lords. Trains wrights and your marshal.' },
      steading: { look: 'farm', name: 'STEADING', sz: 2, hp: 420, cost: 80, time: 15, sight: 4, pop: 10, income: 0.3, desc: '+10 population and +0.3 gold a second.' },
      storehouse: { look: 'store', name: 'STOREHOUSE', sz: 2, hp: 560, cost: 120, time: 17, sight: 5, drop: 1, desc: 'Gold drop-off point.' },
      musterhall: { look: 'barracks', name: 'MUSTER HALL', sz: 3, hp: 1000, cost: 160, time: 24, sight: 6, trains: ['levy', 'bowman'], desc: 'Raises spearmen and bowmen of the Mark.' },
      stables: { look: 'stable', name: 'HORSE STABLES', sz: 3, hp: 1100, cost: 240, time: 28, sight: 6, req: 'musterhall', trains: ['rider', 'harcher', 'rguard', 'champion'], desc: 'The heart of Rohan. Trains every kind of rider.' },
      camp: { look: 'camp', name: 'WAR CAMP', sz: 2, hp: 600, cost: 180, time: 14, sight: 7, req: 'stables', max: 4, pop: 5, trains: ['rider', 'harcher'], desc: 'A forward camp. Trains riders close to the front. +5 population.' },
      wrightyard: { look: 'workshop', name: 'WRIGHT\'S YARD', sz: 3, hp: 1000, cost: 280, time: 32, sight: 6, req: 'musterhall', trains: ['ballista'], desc: 'Builds ballistae.' },
      watchpost: { look: 'tower', name: 'WATCH-POST', sz: 1, hp: 760, cost: 170, time: 20, sight: 11, req: 'musterhall', atk: { dmg: 14, rng: 7.5, cd: 1.2 }, desc: 'Timber tower that shoots at enemies.' },
      smithy: { look: 'forge', name: 'SMITHY OF THE MARK', sz: 3, hp: 1500, cost: 380, time: 36, sight: 6, req: 'stables', max: 1, tier: 2, ups: ['blades', 'armour', 'shoes'], desc: 'TIER 2. Unlocks champions, horse fairs and more mead-halls.' },
      fair: { look: 'trade', name: 'HORSE FAIR', sz: 2, hp: 760, cost: 300, time: 24, sight: 5, req: 'smithy', max: 3, income: 3.0, desc: 'Earns 3 gold a second selling horses.' },
      horntower: { look: 'sanctum', name: 'HORN TOWER', sz: 3, hp: 2200, cost: 700, time: 48, sight: 9, req: 'smithy', max: 1, tier: 3, trains: ['wagon'], ups: ['mastery'], act: { k: 'horn', cd: 160, name: 'SOUND THE GREAT HORN', desc: 'For 15 seconds every rider you own moves 40% faster and hits 40% harder, and nearby foes falter.' }, desc: 'TIER 3. Builds the war-wagon. Sound the horn to empower your riders.' }
    },
    order: ['steading', 'storehouse', 'musterhall', 'stables', 'camp', 'wrightyard', 'watchpost', 'smithy', 'fair', 'horntower', 'meadhall'],
    ai: { plan: ['musterhall', 'storehouse', 'stables', 'watchpost', 'smithy', 'fair:2', 'camp:1', 'stables:2', 'wrightyard', 'horntower', 'fair:3', 'camp:2'], mix: { levy: 1.5, bowman: 1, rider: 4, harcher: 4, rguard: 2, ballista: 0.8, champion: 2, wagon: 1 } },
    voice: { pitch: 135, speed: 1.15, form: 1000, wave: 'p25', rough: 0.15 },
    lines: { sel: ['READY TO RIDE.', 'THE MARK ANSWERS.', 'SPEAK, AND WE RIDE.', 'HORSE AND SPEAR!'], mv: ['RIDE ON!', 'SWIFT AS WIND.', 'TO THE PLAINS!', 'AWAY!'], at: ['RIDE THEM DOWN!', 'FOR THE MARK!', 'SPEARS LOW!', 'CHARGE!'],
      worker: { sel: ['TIMBER AND THATCH.', 'WHAT NEEDS RAISING?'], mv: ['RIGHT AWAY.', 'SADDLE UP THE CART.'], at: ['OFF WITH YE!'] } }
  },
  // ---------------------------------------------------------------- MORDOR: the black host
  mordor: {
    name: 'ORCS OF MORDOR', short: 'MORDOR', side: 'evil', style: 'mordor', song: 'shadow',
    desc: 'Numbers without end. Chain slaves to the mines, beat the drums, and drown the enemy in orcs.',
    style2: ['SLAVE MINES: BUILD ON A GOLD MINE TO DRAIN IT, NO WORKERS NEEDED', 'ORC PITS SPIT OUT ORCS THREE AT A TIME', 'WAR DRUMS DRIVE NEARBY ORCS FASTER AND HARDER', 'THE SHADOW CAPTAIN WEAKENS ALL NEARBY FOES', 'CHEAP, FRAGILE, ENDLESS'],
    theme: { base: '#281c1a', light: '#704038', dark: '#0e0807', trim: '#d84a22', text: '#f4b898', glow: '#ff6030' },
    tradeRate: 2.5, tradeDesc: 'CONQUERED LANDS PAY TRIBUTE IN IRON AND GOLD.',
    start: { hall: 'fortress', worker: 'slave' }, hero: 'captain', heroReq: 'orcpit', basic: 'orc', popWord: 'SLAVE PEN',
    units: {
      slave: { role: 'worker', name: 'ORC SLAVE', m: { cost: 40, hp: 60, gather: 1.0 }, s: { kind: 'foot', body: 'orc', skin: '#7a7a5a', hair: '#1a1a14', top: '#5a4a3a', trim: '#3a2a1a', legs: '#4a3a2a', boots: '#2a2018', helm: 'bald', wpn: 'pick', wc: '#7a7a80' } },
      orc: { role: 'inf', name: 'MORDOR ORC', batch: 3, orc: 1, m: { hp: 165, dmg: 12, arm: 3, cost: 46, time: 9 }, s: { kind: 'foot', body: 'orc', skin: '#6a7258', hair: '#1a1a14', top: '#38342e', trim: '#6a2a1a', legs: '#2e2a26', boots: '#1a1612', helm: 'spike', hc: '#4a4642', wpn: 'sword', wc: '#a0a0a8', shield: '#3a2420' } },
      archer: { role: 'rng', name: 'ORC ARCHER', batch: 2, orc: 1, m: { cost: 56, hp: 90, dmg: 12, time: 11 }, s: { kind: 'foot', body: 'orc', skin: '#6a7258', hair: '#1a1a14', top: '#3a2e24', trim: '#6a2a1a', legs: '#2e2a26', boots: '#1a1612', cloak: '#2a1e18', helm: 'hood', wpn: 'bow', wc: '#4a3828' } },
      warg: { role: 'cav', name: 'WARG RIDER', orc: 1, m: { hp: 215, dmg: 15, cost: 140 }, s: { kind: 'mount', mount: 'warg', mc: '#3a3634', body: 'orc', skin: '#6a7258', hair: '#1a1a14', top: '#38342e', trim: '#6a2a1a', legs: '#2e2a26', boots: '#1a1612', helm: 'spike', hc: '#4a4642', wpn: 'sword', wc: '#a0a0a8' } },
      uruk: { role: 'heavy', name: 'BLACK URUK', orc: 1, m: { hp: 310, dmg: 23, cost: 150 }, s: { kind: 'foot', body: 'uruk', skin: '#4a4a40', hair: '#0e0e0a', top: '#24201e', trim: '#8a2a1a', legs: '#1e1a18', boots: '#100e0c', helm: 'spike', hc: '#2e2a28', wpn: 'axe', wc: '#a8a8b0', shield: '#2a1a16' } },
      catapult: { role: 'siege', name: 'SIEGE CATAPULT', m: { proj: 'fire', dmg: 60, cost: 260 }, s: { kind: 'siege', engine: 'catapult', wood: '#4a3424', trim: '#7a2a1a' } },
      olog: { role: 'elite', name: 'OLOG BRUTE', req: 'warforge', m: { hp: 650, dmg: 40, arm: 7, spd: 1.2, smash: 1, regen: 2, size: 0.55, cost: 280 }, s: { kind: 'troll', tsz: 1.1, skin: '#3a3a3c', hide: '#2a1a16', armour: '#1e1c1e', wpn: 'hammer', wc: '#6a6a72' } },
      ram: { role: 'titan', name: 'GREAT RAM', req: 'spire', m: { dmg: 140, cd: 3.0, bld: 3.5, spd: 0.7, hp: 3000, arm: 10, regen: 0 }, s: { kind: 'siege', engine: 'ram', wood: '#3a2a1e', trim: '#8a2a1a' } },
      captain: { role: 'hero', name: 'SHADOW CAPTAIN', m: { aura: 'fear', spd: 2.6, size: 0.46 }, s: { kind: 'mount', mount: 'horse', mc: '#1a1818', mane: '#0a0808', eye: '#ff3010', body: 'human', skin: '#1a1a1e', hair: '#0a0a0a', top: '#1e1c20', trim: '#4a4a52', legs: '#1a181c', boots: '#0e0c0e', cloak: '#141216', helm: 'crown', hc: '#5a5a62', wpn: 'sword', wc: '#c8c8d8', faceless: 1 } }
    },
    blds: {
      fortress: { look: 'hq', name: 'DARK FORTRESS', sz: 3, hp: 3000, cost: 900, time: 80, sight: 9, pop: 10, drop: 1, hall: 1, req: 'warforge', max: 3, atk: { dmg: 9, rng: 6.5, cd: 1.4 }, trains: ['slave', 'captain'], desc: 'Stronghold of the host. Trains slaves and your captain.' },
      pens: { look: 'farm', name: 'SLAVE PENS', sz: 2, hp: 450, cost: 100, time: 18, sight: 4, pop: 15, desc: '+15 population. Orcs are not fussy.' },
      slavemine: { look: 'pit', name: 'SLAVE MINE', sz: 2, hp: 900, cost: 280, time: 25, sight: 5, pit: 1, rate: 8, desc: 'Build it ON TOP of a gold mine. Drains 8 gold a second with no workers needed, and slaves can still dig there too.' },
      plunder: { look: 'store', name: 'PLUNDER PIT', sz: 2, hp: 650, cost: 130, time: 20, sight: 5, drop: 1, desc: 'Gold drop-off point.' },
      orcpit: { look: 'barracks', name: 'ORC PIT', sz: 3, hp: 1100, cost: 180, time: 26, sight: 6, trains: ['orc', 'archer', 'uruk', 'olog'], desc: 'Spawns orcs three at a time, archers two at a time.' },
      kennels: { look: 'stable', name: 'WARG KENNELS', sz: 3, hp: 1200, cost: 260, time: 32, sight: 6, req: 'orcpit', trains: ['warg'], desc: 'Breeds wargs and their riders.' },
      drums: { look: 'drums', name: 'WAR DRUMS', sz: 2, hp: 700, cost: 200, time: 22, sight: 6, req: 'orcpit', max: 3, aura: { k: 'drums', r: 9 }, desc: 'Orcs within 9 tiles move 20% faster and hit 20% harder.' },
      siegeforge: { look: 'workshop', name: 'SIEGE FORGE', sz: 3, hp: 1200, cost: 330, time: 38, sight: 6, req: 'orcpit', trains: ['catapult'], desc: 'Builds fire-hurling catapults.' },
      watchtower: { look: 'tower', name: 'SPIKED WATCHTOWER', sz: 1, hp: 850, cost: 200, time: 24, sight: 10, req: 'orcpit', atk: { dmg: 15, rng: 7.5, cd: 1.2 }, desc: 'Defensive tower.' },
      warforge: { look: 'forge', name: 'WAR FORGE', sz: 3, hp: 1800, cost: 420, time: 42, sight: 6, req: 'kennels', max: 1, tier: 2, ups: ['blades', 'armour', 'whips'], desc: 'TIER 2. Unlocks olog brutes, tribute pits and more fortresses.' },
      tribute: { look: 'trade', name: 'TRIBUTE PIT', sz: 2, hp: 850, cost: 320, time: 28, sight: 5, req: 'warforge', max: 3, income: 2.5, desc: 'Earns 2.5 gold a second in tribute.' },
      spire: { look: 'sanctum', name: 'THE DARK SPIRE', sz: 3, hp: 2800, cost: 800, time: 60, sight: 22, req: 'warforge', max: 1, tier: 3, trains: ['ram'], ups: ['mastery'], desc: 'TIER 3. Builds the Great Ram. Its eye sees 22 tiles in every direction.' }
    },
    order: ['pens', 'slavemine', 'plunder', 'orcpit', 'kennels', 'drums', 'siegeforge', 'watchtower', 'warforge', 'tribute', 'spire', 'fortress'],
    ai: { plan: ['slavemine:1', 'orcpit', 'slavemine:2', 'kennels', 'drums:1', 'watchtower', 'siegeforge', 'warforge', 'orcpit:2', 'tribute:2', 'slavemine:3', 'spire', 'drums:2'], mix: { orc: 5, archer: 3, warg: 2, uruk: 2, catapult: 1, olog: 2, ram: 1 }, pits: 1 },
    voice: { pitch: 95, speed: 1.25, form: 650, wave: 'p50', rough: 0.45 },
    lines: { sel: ['WHAT IS IT NOW?', 'GRRAH. READY.', 'WE HEAR, BOSS.', 'MORE KILLING?'], mv: ['MOVE, MAGGOTS!', 'YEAH, YEAH.', 'MARCH OR FEEL THE WHIP!', 'GOING!'], at: ['SMASH THEM!', 'NO MERCY!', 'CUT THEM DOWN!', 'BLOOD AND IRON!'],
      worker: { sel: ['NO REST...', 'WHAT NOW, MASTER?'], mv: ['GOING, GOING.', 'DON\'T WHIP ME.'], at: ['I BITE!'] } }
  },
  // ---------------------------------------------------------------- EREBOR: the iron hold
  erebor: {
    name: 'DWARVES OF EREBOR', short: 'EREBOR', side: 'good', style: 'erebor', song: 'battle',
    desc: 'Slow, stubborn and armoured to the teeth. Hoard gold, raise runestones, and never break.',
    style2: ['TREASURIES PAY INTEREST ON THE GOLD YOU HOARD', 'THE BEST MINERS IN THE WORLD. THEY CAN REPAIR TOO', 'DWARF INFANTRY SHRUG OFF 30% OF ARROW DAMAGE', 'RUNESTONES ARMOUR NEARBY ALLIES. RUNECASTERS TURN SKIN TO STONE', 'SLOW TO MOVE, HARD TO KILL'],
    theme: { base: '#362c22', light: '#8e7a5a', dark: '#15110c', trim: '#e8b038', text: '#f4dca0', glow: '#ffc850' },
    tradeRate: 4.0, tradeDesc: 'A SHAFT SUNK INTO THE MOUNTAIN\'S HEART YIELDS GOLD FOREVER.',
    start: { hall: 'gate', worker: 'miner' }, hero: 'thane', heroReq: 'ironhall', basic: 'axeman', popWord: 'MUSHROOM DEEP',
    units: {
      miner: { role: 'worker', name: 'DWARF MINER', repair: 1, m: { gather: 1.2, carry: 12, hp: 95 }, s: { kind: 'foot', body: 'dwarf', skin: '#e0a888', hair: '#a8582a', top: '#7a5a3a', trim: '#4a3018', legs: '#4a3a2e', boots: '#2a1e14', helm: 'cap', hc: '#8a6a4a', wpn: 'pick', wc: '#9a9aa2', beard: 1 } },
      axeman: { role: 'inf', name: 'IRON AXEMAN', resistR: 0.3, m: { hp: 190, dmg: 13, arm: 3, spd: 1.15, cost: 85 }, s: { kind: 'foot', body: 'dwarf', skin: '#e0a888', hair: '#6a3a1a', top: '#6e6e78', trim: '#c89830', legs: '#4a4048', boots: '#2a2228', helm: 'dhelm', hc: '#8a8a94', wpn: 'axe', wc: '#c8c8d0', shield: '#7a5a2a', beard: 1 } },
      xbow: { role: 'rng', name: 'EREBOR CROSSBOWMAN', resistR: 0.3, m: { hp: 115, arm: 2, spd: 1.1, rng: 7, dmg: 18, cd: 1.9, cost: 108 }, s: { kind: 'foot', body: 'dwarf', skin: '#e0a888', hair: '#3a2a1a', top: '#5a4a6a', trim: '#c89830', legs: '#4a4048', boots: '#2a2228', helm: 'dhelm', hc: '#8a8a94', wpn: 'bow', wc: '#6a4a2a', beard: 1 } },
      runecaster: { role: 'support', name: 'RUNECASTER', buffer: 1, m: { hp: 170, dmg: 12, rng: 5.5, proj: 'star', cd: 1.8, spd: 1.15, arm: 3, cost: 130, pop: 2, time: 18, sight: 8 }, s: { kind: 'foot', body: 'dwarf', skin: '#e0a888', hair: '#e0e0e0', top: '#3a4a6a', trim: '#ffc850', legs: '#3a4a6a', boots: '#2a2228', robe: 1, helm: 'hair', wpn: 'staff', wc: '#ffd060', beard: 1 } },
      boar: { role: 'cav', name: 'BOAR RIDER', m: { spd: 2.3, hp: 285, dmg: 16, arm: 3, cost: 175 }, s: { kind: 'mount', mount: 'boar', mc: '#5a3e2a', body: 'dwarf', skin: '#e0a888', hair: '#a8582a', top: '#6e6e78', trim: '#c89830', legs: '#4a4048', boots: '#2a2228', helm: 'dhelm', hc: '#8a8a94', wpn: 'hammer', wc: '#b8b8c0', beard: 1 } },
      ironguard: { role: 'heavy', name: 'IRON GUARD', resistR: 0.3, m: { arm: 7, hp: 330, spd: 1.0, cost: 200 }, s: { kind: 'foot', body: 'dwarf', skin: '#e0a888', hair: '#d8d0c0', top: '#8a8a96', trim: '#e8b038', legs: '#5a5a66', boots: '#2a2a32', helm: 'mask', hc: '#9a9aa6', wpn: 'hammer', wc: '#c8c8d4', shield: '#c89830', beard: 1 } },
      ballista: { role: 'siege', name: 'DWARVEN BALLISTA', m: { proj: 'bolt', splash: 0.8, rng: 10, dmg: 55, hp: 260 }, s: { kind: 'siege', engine: 'ballista', wood: '#6a4a2a', trim: '#e0a830' } },
      hearth: { role: 'elite', name: 'HEARTHGUARD', resistR: 0.3, req: 'anvil', m: { hp: 480, arm: 9, spd: 1.15 }, s: { kind: 'foot', body: 'dwarf', skin: '#e0a888', hair: '#c8c0b0', top: '#5a5a64', trim: '#e0b030', legs: '#3a3a44', boots: '#1e1e24', helm: 'mask', hc: '#7a7a86', wpn: 'axe', wc: '#e8e8f0', beard: 1 } },
      jugg: { role: 'titan', name: 'IRON JUGGERNAUT', req: 'throne', m: { dmg: 130, cd: 3.0, bld: 3.2, spd: 0.75, hp: 3300, arm: 12, regen: 0 }, s: { kind: 'siege', engine: 'ram', wood: '#5a4a3a', trim: '#e0a830' } },
      thane: { role: 'hero', name: 'THANE OF EREBOR', resistR: 0.3, m: { aura: 'dmg', spd: 1.6, hp: 1250, arm: 8 }, s: { kind: 'foot', body: 'dwarf', skin: '#e8b090', hair: '#2a1a12', top: '#d8a838', trim: '#6a2a1a', legs: '#5a4a3a', boots: '#2a1e14', cloak: '#5a1a2a', helm: 'crown', hc: '#f0c848', wpn: 'hammer', wc: '#e0e0ec', beard: 1 } }
    },
    blds: {
      gate: { look: 'hq', name: 'MOUNTAIN GATE', sz: 3, hp: 3400, cost: 1000, time: 95, sight: 9, pop: 10, drop: 1, hall: 1, req: 'anvil', max: 2, atk: { dmg: 11, rng: 6.5, cd: 1.4 }, trains: ['miner', 'thane'], desc: 'The great gate. Trains miners and your thane.' },
      deeps: { look: 'farm', name: 'MUSHROOM DEEPS', sz: 2, hp: 600, cost: 110, time: 22, sight: 4, pop: 10, desc: '+10 population.' },
      treasury: { look: 'store', name: 'TREASURY', sz: 2, hp: 900, cost: 200, time: 26, sight: 5, drop: 1, max: 3, interest: 1, desc: 'Drop-off point. Every 10 seconds pays 1% interest on your banked gold (up to 25 each).' },
      ironhall: { look: 'barracks', name: 'IRON HALL', sz: 3, hp: 1400, cost: 220, time: 32, sight: 6, trains: ['axeman', 'xbow', 'ironguard', 'runecaster', 'hearth'], desc: 'Forges the dwarf host.' },
      boarpens: { look: 'stable', name: 'BOAR PENS', sz: 3, hp: 1400, cost: 300, time: 36, sight: 6, req: 'ironhall', trains: ['boar'], desc: 'Raises war-boars and their riders.' },
      works: { look: 'workshop', name: 'ENGINE WORKS', sz: 3, hp: 1400, cost: 350, time: 40, sight: 6, req: 'ironhall', trains: ['ballista'], desc: 'Builds dwarven ballistae.' },
      bastion: { look: 'tower', name: 'STONE BASTION', sz: 1, hp: 1500, cost: 260, time: 30, sight: 10, req: 'ironhall', atk: { dmg: 19, rng: 7.5, cd: 1.3 }, desc: 'A squat, tough tower.' },
      runestone: { look: 'runestone', name: 'RUNESTONE', sz: 1, hp: 700, cost: 150, time: 18, sight: 6, req: 'ironhall', max: 6, aura: { k: 'rune', r: 6 }, desc: 'Allies within 6 tiles gain +3 armour.' },
      anvil: { look: 'forge', name: 'GREAT ANVIL', sz: 3, hp: 2000, cost: 450, time: 45, sight: 6, req: 'boarpens', max: 1, tier: 2, ups: ['blades', 'armour', 'delving'], desc: 'TIER 2. Unlocks hearthguard, deep shafts and more gates.' },
      shaft: { look: 'shaft', name: 'DEEP SHAFT', sz: 2, hp: 1100, cost: 400, time: 34, sight: 5, req: 'anvil', max: 2, income: 4.0, desc: 'Earns 4 gold a second from the mountain\'s heart.' },
      throne: { look: 'sanctum', name: 'THRONE HALL', sz: 3, hp: 3000, cost: 850, time: 65, sight: 9, req: 'anvil', max: 1, tier: 3, trains: ['jugg'], ups: ['mastery'], desc: 'TIER 3. Builds the Iron Juggernaut.' }
    },
    order: ['deeps', 'treasury', 'ironhall', 'boarpens', 'works', 'bastion', 'runestone', 'anvil', 'shaft', 'throne', 'gate'],
    ai: { plan: ['ironhall', 'treasury', 'boarpens', 'bastion', 'runestone:2', 'works', 'anvil', 'shaft:2', 'treasury:2', 'throne', 'runestone:4', 'ironhall:2', 'bastion:3'], mix: { axeman: 4, xbow: 3, runecaster: 1, boar: 2, ironguard: 3, ballista: 1, hearth: 2, jugg: 1 } },
    voice: { pitch: 85, speed: 0.95, form: 600, wave: 'p50', rough: 0.25 },
    lines: { sel: ['AYE?', 'STONE AND STEEL, READY.', 'SPEAK UP, THEN.', 'BEARDS AND AXES!'], mv: ['ON WE GO.', 'NO NEED TO RUSH.', 'AYE, AYE.', 'MARCHING.'], at: ['AXES HIGH!', 'BREAK THEIR SKULLS!', 'TO ME, KINSMEN!', 'FOR THE MOUNTAIN!'],
      worker: { sel: ['SMELL THAT? GOLD.', 'PICK AND SHOVEL.'], mv: ['DOWN WE GO.', 'AYE, BOSS.'], at: ['TASTE MY PICK!'] } }
  },
  // ---------------------------------------------------------------- GOBLINS: the swarm below
  goblins: {
    name: 'GOBLINS OF THE MISTY MOUNTAINS', short: 'GOBLINS', side: 'evil', style: 'goblins', song: 'shadow',
    desc: 'Dirty, cheap and everywhere. Pop out of holes, pick the battlefield clean, and run.',
    style2: ['TUNNELS: UNITS DIVE INTO ANY HOLE AND POP OUT OF ANOTHER', 'SCAVENGERS: GRAB GOLD FROM ENEMIES THAT FALL', 'HIDDEN SPIKE TRAPS', 'RABBLE AND ARCHERS HATCH IN PAIRS. EVERYTHING IS CHEAP', 'FIRE-POTS BURN BUILDINGS'],
    theme: { base: '#2c281c', light: '#6e6438', dark: '#110f09', trim: '#b4a04a', text: '#e0d8a4', glow: '#d8e060' },
    tradeRate: 2.5, tradeDesc: 'GOBLINS PICK OLD BATTLEFIELDS CLEAN FOR ANYTHING SHINY.', salvage: 0.18,
    start: { hall: 'town', worker: 'digger' }, hero: 'chief', heroReq: 'warren', basic: 'rabble', popWord: 'GRUB CAVERN',
    units: {
      digger: { role: 'worker', name: 'GOBLIN DIGGER', m: { cost: 35, hp: 55, gather: 1.05, carry: 10, spd: 1.7 }, s: { kind: 'foot', body: 'goblin', skin: '#8a8a62', hair: '#2a2a1a', top: '#5a4a32', trim: '#3a2a18', legs: '#4a3a2a', boots: '#2a2018', helm: 'bald', wpn: 'pick', wc: '#7a7a80' } },
      rabble: { role: 'inf', name: 'GOBLIN RABBLE', batch: 2, m: { hp: 78, dmg: 8, cost: 40, time: 7, spd: 1.55, size: 0.24 }, s: { kind: 'foot', body: 'goblin', skin: '#8a8a62', hair: '#2a2a1a', top: '#4a4030', trim: '#6a3a1a', legs: '#3a3024', boots: '#2a2018', helm: 'spike', hc: '#5a5048', wpn: 'sword', wc: '#8a8a90', shield: '#5a4028' } },
      archer: { role: 'rng', name: 'GOBLIN ARCHER', batch: 2, m: { hp: 58, cost: 56, dmg: 9, time: 9, size: 0.24 }, s: { kind: 'foot', body: 'goblin', skin: '#8a8a62', hair: '#2a2a1a', top: '#3a3426', trim: '#6a3a1a', legs: '#3a3024', boots: '#2a2018', helm: 'bald', wpn: 'bow', wc: '#4a3828' } },
      firepot: { role: 'rng', name: 'FIRE-POT THROWER', m: { hp: 70, dmg: 18, rng: 5, cd: 2.4, proj: 'fire', splash: 0.8, bld: 2.2, cost: 90, time: 12, size: 0.24 }, s: { kind: 'foot', body: 'goblin', skin: '#8a8a62', hair: '#2a2a1a', top: '#6a3a1a', trim: '#e08030', legs: '#3a3024', boots: '#2a2018', helm: 'hood', wpn: 'rock', wc: '#c84a18' } },
      warg: { role: 'cav', name: 'WARG RIDER', m: { hp: 200, cost: 125, dmg: 15 }, s: { kind: 'mount', mount: 'warg', mc: '#6a6460', body: 'goblin', skin: '#8a8a62', hair: '#2a2a1a', top: '#4a4030', trim: '#6a3a1a', legs: '#3a3024', boots: '#2a2018', helm: 'bald', wpn: 'spear', wc: '#8a8a90' } },
      brute: { role: 'heavy', name: 'CAVE BRUTE', m: { cost: 150, hp: 300 }, s: { kind: 'foot', body: 'brute', skin: '#7a7a56', hair: '#1a1a12', top: '#4a3a2a', trim: '#2a2018', legs: '#3a3024', boots: '#2a2018', helm: 'bald', wpn: 'club', wc: '#5a4430' } },
      catapult: { role: 'siege', name: 'GOBLIN CATAPULT', m: { cost: 230, hp: 180 }, s: { kind: 'siege', engine: 'catapult', wood: '#5a4228', trim: '#8a7a3a' } },
      shaman: { role: 'elite', name: 'GOBLIN SHAMAN', req: 'scrapforge', m: { rng: 7.5, proj: 'hex', dmg: 28, splash: 1.0, cd: 2.0, hp: 180, arm: 1, pop: 2, bld: 1.2, spd: 1.4, size: 0.28, cost: 240 }, s: { kind: 'foot', body: 'goblin', skin: '#8a8a62', hair: '#2a2a1a', top: '#4a3a5a', trim: '#a8e040', legs: '#4a3a5a', boots: '#2a2018', robe: 1, cloak: '#2a2a3a', helm: 'hood', wpn: 'staff', wc: '#a0ff60' } },
      behemoth: { role: 'titan', name: 'TUNNEL BEHEMOTH', req: 'cavern', m: { hp: 2800, cost: 1050 }, s: { kind: 'troll', tsz: 1.6, skin: '#6a6a50', hide: '#4a3a2a', armour: '#3a3632', wpn: 'club', wc: '#4a3a28' } },
      chief: { role: 'hero', name: 'GOBLIN CHIEFTAIN', m: { cost: 480, hp: 1000, aura: 'dmg' }, s: { kind: 'foot', body: 'brute', skin: '#8c8a60', hair: '#1a1a12', top: '#6a3a2a', trim: '#c8a040', legs: '#3a3024', boots: '#2a2018', cloak: '#5a2a1a', helm: 'crown', hc: '#c8a040', wpn: 'staff', wc: '#e0d080' } }
    },
    blds: {
      town: { look: 'hq', name: 'GOBLIN-TOWN', sz: 3, hp: 2600, cost: 750, time: 70, sight: 9, pop: 10, drop: 1, hall: 1, tunnel: 1, req: 'scrapforge', max: 3, atk: { dmg: 8, rng: 6.5, cd: 1.4 }, trains: ['digger', 'chief'], desc: 'The great cave-town. Trains diggers. Also works as a tunnel hole.' },
      grub: { look: 'farm', name: 'GRUB CAVERN', sz: 2, hp: 400, cost: 80, time: 16, sight: 4, pop: 10, desc: '+10 population.' },
      hoard: { look: 'store', name: 'HOARD HOLE', sz: 2, hp: 550, cost: 120, time: 18, sight: 5, drop: 1, desc: 'Gold drop-off point.' },
      warren: { look: 'barracks', name: 'GOBLIN WARREN', sz: 3, hp: 950, cost: 160, time: 24, sight: 6, trains: ['rabble', 'archer', 'firepot', 'shaman'], desc: 'Hatches goblins two at a time.' },
      wargden: { look: 'stable', name: 'WARG DEN', sz: 3, hp: 1050, cost: 240, time: 30, sight: 6, req: 'warren', trains: ['warg', 'brute'], desc: 'Wargs and cave brutes.' },
      hole: { look: 'hole', name: 'GOBLIN HOLE', sz: 2, hp: 650, cost: 150, time: 16, sight: 6, req: 'warren', max: 8, tunnel: 1, desc: 'Tunnel entrance. Send units in, then select any hole and press EMERGE. If every hole falls, those inside are lost.' },
      trap: { look: 'trap', name: 'SPIKE TRAP', sz: 1, hp: 100, cost: 60, time: 6, sight: 2, req: 'warren', trap: 140, desc: 'Invisible to the enemy. Bursts for 140 damage when foes step next to it.' },
      engine: { look: 'workshop', name: 'CRUDE ENGINEWORKS', sz: 3, hp: 1000, cost: 280, time: 34, sight: 6, req: 'warren', trains: ['catapult'], desc: 'Builds catapults.' },
      lookout: { look: 'tower', name: 'STILT LOOKOUT', sz: 1, hp: 700, cost: 170, time: 20, sight: 11, req: 'warren', atk: { dmg: 13, rng: 7.5, cd: 1.1 }, desc: 'Rickety tower that shoots at enemies.' },
      scrapforge: { look: 'forge', name: 'SCRAP FORGE', sz: 3, hp: 1500, cost: 380, time: 38, sight: 6, req: 'wargden', max: 1, tier: 2, ups: ['blades', 'armour', 'scav'], desc: 'TIER 2. Unlocks shamans, scavenger pits and more goblin-towns.' },
      scavpit: { look: 'trade', name: 'SCAVENGER PIT', sz: 2, hp: 700, cost: 280, time: 24, sight: 5, req: 'scrapforge', max: 3, income: 2.5, desc: 'Earns 2.5 gold a second.' },
      cavern: { look: 'sanctum', name: 'GRAND CAVERN', sz: 3, hp: 2400, cost: 700, time: 52, sight: 9, req: 'scrapforge', max: 1, tier: 3, trains: ['behemoth'], ups: ['mastery'], desc: 'TIER 3. Wakes the Tunnel Behemoth.' }
    },
    order: ['grub', 'hoard', 'warren', 'wargden', 'hole', 'trap', 'engine', 'lookout', 'scrapforge', 'scavpit', 'cavern', 'town'],
    ai: { plan: ['warren', 'hoard', 'hole:1', 'wargden', 'trap:2', 'lookout', 'warren:2', 'scrapforge', 'hole:3', 'engine', 'scavpit:2', 'cavern', 'trap:5', 'scavpit:3'], mix: { rabble: 6, archer: 4, firepot: 2, warg: 2, brute: 2, catapult: 1, shaman: 2, behemoth: 1 }, holes: 1 },
    voice: { pitch: 230, speed: 1.6, form: 1500, wave: 'p12', rough: 0.3 },
    lines: { sel: ['YES? YES?', 'WHAT WE STEAL?', 'SNEAKY-SNEAKY.', 'HEHEHE. READY.'], mv: ['SCURRY, SCURRY!', 'THIS WAY!', 'QUICK QUICK!', 'OKAY OKAY!'], at: ['STAB IT!', 'BITE ITS ANKLES!', 'GET THE SHINIES!', 'EVERYBODY JUMP!'],
      worker: { sel: ['DIGGY DIG.', 'SHINIES?'], mv: ['GOING!', 'NOT MY FAULT!'], at: ['EEK! FIGHT!'] } }
  },
  // ---------------------------------------------------------------- TROLLS: stone and hunger
  trolls: {
    name: 'TROLLS', short: 'TROLLS', side: 'evil', style: 'trolls', song: 'shadow',
    desc: 'Few, huge and always hungry. Every fight feeds them gold and flesh.',
    style2: ['PLUNDER: EVERY KILL PAYS GOLD', 'DEVOUR: TROLLS HEAL WHEN THEY KILL', 'RAGE: TROLLS HIT HARDER AS THEY ARE HURT', 'ALL TROLLS REGENERATE. STONE TROLLS SHRUG OFF ARROWS', 'FEW UNITS, EACH WORTH A DOZEN'],
    theme: { base: '#32302c', light: '#7c786c', dark: '#131210', trim: '#a8946a', text: '#ddd4c2', glow: '#c8b080' },
    tradeRate: 3.0, tradeDesc: 'NOBODY CROSSES THE TROLLS\' BRIDGE WITHOUT PAYING.', plunder: 0.07, devour: 0.06, enrage: 0.2,
    start: { hall: 'lair', worker: 'thrall' }, hero: 'chief', heroReq: 'den', basic: 'hill', popWord: 'BONE LARDER',
    units: {
      thrall: { role: 'worker', name: 'TROLL THRALL', m: { hp: 80, carry: 12, gather: 0.9 }, s: { kind: 'foot', body: 'goblin', skin: '#9a9282', hair: '#2a2a1a', top: '#5a4a3a', trim: '#3a2a18', legs: '#4a3a2a', boots: '#2a2018', helm: 'bald', wpn: 'pick', wc: '#7a7a80' } },
      hill: { role: 'inf', name: 'HILL TROLL', m: { hp: 275, dmg: 20, cd: 1.5, spd: 1.05, arm: 3, cost: 210, time: 20, pop: 2, size: 0.5, regen: 1, smash: 1 }, s: { kind: 'troll', tsz: 1, skin: '#7a6e5a', hide: '#5a4a32', wpn: 'club', wc: '#5a4430' } },
      hurler: { role: 'rng', name: 'ROCK HURLER', m: { hp: 250, dmg: 18, cd: 2.3, rng: 6.5, spd: 1.0, arm: 2, cost: 200, time: 22, pop: 2, size: 0.5, regen: 1, proj: 'boulder', splash: 0.9 }, s: { kind: 'troll', tsz: 1, skin: '#8a8270', hide: '#4a3a2a', wpn: 'rock', wc: '#7a766e' } },
      snow: { role: 'cav', name: 'SNOW TROLL', m: { hp: 255, dmg: 18, spd: 1.9, arm: 2, cost: 215, time: 20, pop: 2, size: 0.5, regen: 1 }, s: { kind: 'troll', tsz: 1, skin: '#d4d8dc', hide: '#8a8a94', wpn: 'claws', wc: '#e0e0e0' } },
      stone: { role: 'heavy', name: 'STONE TROLL', resistR: 0.4, m: { hp: 585, dmg: 34, cd: 1.6, spd: 0.95, arm: 7, cost: 305, time: 26, pop: 3, size: 0.55, regen: 2, smash: 1 }, s: { kind: 'troll', tsz: 1.15, skin: '#6e6e70', hide: '#3a3a40', armour: '#4a4a52', wpn: 'hammer', wc: '#8a8a94' } },
      mountain: { role: 'siege', name: 'MOUNTAIN TROLL', m: { hp: 820, dmg: 64, rng: 0, minr: 0, proj: null, splash: 0, cd: 2.5, spd: 0.85, arm: 4, cost: 400, time: 32, pop: 4, size: 0.62, regen: 2, bld: 2.6 }, s: { kind: 'troll', tsz: 1.3, skin: '#5a5850', hide: '#3a3020', wpn: 'log', wc: '#6a4a2a' } },
      ironhide: { role: 'elite', name: 'IRON-HIDE TROLL', req: 'boneforge', resistR: 0.3, m: { hp: 800, arm: 9, dmg: 40, cd: 1.5, spd: 1.0, smash: 1, regen: 3, pop: 3, size: 0.58 }, s: { kind: 'troll', tsz: 1.2, skin: '#6a6458', hide: '#3a2a1a', armour: '#5a5a62', wpn: 'hammer', wc: '#8a8a94' } },
      ancient: { role: 'titan', name: 'ANCIENT TROLL', req: 'eldercave', m: { hp: 3400, dmg: 95, regen: 5 }, s: { kind: 'troll', tsz: 1.75, skin: '#5a564c', hide: '#3a2a1a', wpn: 'log', wc: '#5a4028' } },
      chief: { role: 'hero', name: 'TROLL CHIEFTAIN', m: { hp: 1900, dmg: 52, cd: 1.4, spd: 1.35, arm: 7, size: 0.66, regen: 6, aura: 'dmg', smash: 1 }, s: { kind: 'troll', tsz: 1.4, skin: '#6a6250', hide: '#5a1a1a', armour: '#3a3a42', crown: 1, wpn: 'hammer', wc: '#a8a8b4' } }
    },
    blds: {
      lair: { look: 'hq', name: 'TROLL LAIR', sz: 3, hp: 3200, cost: 900, time: 85, sight: 9, pop: 8, drop: 1, hall: 1, req: 'boneforge', max: 2, atk: { dmg: 12, rng: 6, cd: 1.6 }, trains: ['thrall', 'chief'], desc: 'Den of the clan. Trains thralls and your chieftain.' },
      larder: { look: 'farm', name: 'BONE LARDER', sz: 2, hp: 600, cost: 140, time: 22, sight: 4, pop: 12, desc: '+12 population.' },
      hoardcave: { look: 'store', name: 'HOARD CAVE', sz: 2, hp: 800, cost: 150, time: 22, sight: 5, drop: 1, desc: 'Gold drop-off point.' },
      den: { look: 'barracks', name: 'TROLL DEN', sz: 3, hp: 1500, cost: 220, time: 32, sight: 6, trains: ['hill', 'hurler', 'ironhide'], desc: 'Hill trolls and rock hurlers.' },
      howl: { look: 'stable', name: 'HOWLING CAVE', sz: 3, hp: 1500, cost: 320, time: 36, sight: 6, req: 'den', trains: ['snow', 'stone'], desc: 'Snow trolls and stone trolls.' },
      smash: { look: 'workshop', name: 'SMASHING PIT', sz: 3, hp: 1400, cost: 360, time: 40, sight: 6, req: 'den', trains: ['mountain'], desc: 'Mountain trolls that flatten walls.' },
      totem: { look: 'tower', name: 'ROCK TOTEM', sz: 1, hp: 1100, cost: 240, time: 28, sight: 10, req: 'den', atk: { dmg: 26, rng: 7, cd: 2.2, proj: 'boulder', splash: 0.6 }, desc: 'Hurls boulders at enemies.' },
      boneforge: { look: 'forge', name: 'BONE FORGE', sz: 3, hp: 2000, cost: 450, time: 45, sight: 6, req: 'howl', max: 1, tier: 2, ups: ['blades', 'armour', 'hide'], desc: 'TIER 2. Unlocks iron-hides, toll bridges and more lairs.' },
      bridge: { look: 'trade', name: 'TOLL BRIDGE', sz: 2, hp: 900, cost: 330, time: 30, sight: 5, req: 'boneforge', max: 3, income: 3.0, desc: 'Earns 3 gold a second.' },
      eldercave: { look: 'sanctum', name: 'ELDER CAVE', sz: 3, hp: 3000, cost: 800, time: 60, sight: 9, req: 'boneforge', max: 1, tier: 3, trains: ['ancient'], ups: ['mastery'], desc: 'TIER 3. Wakes the Ancient Troll.' }
    },
    order: ['larder', 'hoardcave', 'den', 'howl', 'smash', 'totem', 'boneforge', 'bridge', 'eldercave', 'lair'],
    ai: { plan: ['den', 'hoardcave', 'howl', 'totem', 'boneforge', 'smash', 'bridge:2', 'den:2', 'eldercave', 'bridge:3', 'totem:2'], mix: { hill: 4, hurler: 3, snow: 2, stone: 2, mountain: 1, ironhide: 2, ancient: 1 } },
    voice: { pitch: 60, speed: 0.7, form: 420, wave: 'p50', rough: 0.6 },
    lines: { sel: ['HUNGRY.', 'WHO WANTS SMASH?', 'HRRMM?', 'TROLL LISTENING.'], mv: ['STOMP STOMP.', 'GOING... SLOW.', 'HRRM. FINE.', 'MOVE BIG FEET.'], at: ['SMASH!', 'CRUNCHY ONES!', 'EAT THEM!', 'BREAK! BREAK!'],
      worker: { sel: ['BIG ONES HUNGRY...', 'YES, MASTER TROLL.'], mv: ['DON\'T STEP ON ME!', 'GOING.'], at: ['HELP! BIG ONES!'] } }
  },
  // ---------------------------------------------------------------- WOOD-ELVES: shadows of the greenwood
  woodelves: {
    name: 'WOOD-ELVES OF MIRKWOOD', short: 'WOOD-ELVES', side: 'good', style: 'woodelves', song: 'battle',
    desc: 'Unseen until the arrows fly. The forest feeds them, hides them, and fights for them.',
    style2: ['FORAGERS GATHER FROM TREES, NOT MINES. GROVES PLANT NEW TREES', 'CAMOUFLAGE: UNITS THAT STAND STILL VANISH FROM ENEMY SIGHT', 'WATCH-TALANS ARE HIDDEN AND SPOT CAMOUFLAGED FOES', 'THE LONGEST BOWS IN MIDDLE-EARTH', 'THE CAPTAIN CAN ENTANGLE FOES IN ROOTS'],
    theme: { base: '#2c3824', light: '#6a8a4a', dark: '#11160d', trim: '#b4c878', text: '#e0ecc0', glow: '#9ae070' },
    tradeRate: 3.0, tradeDesc: 'TRADES TIMBER, WINE AND SILK WITH THE LAKE-MEN.', camo: 1,
    start: { hall: 'hall', worker: 'forager' }, hero: 'captain', heroReq: 'lodge', basic: 'warden', popWord: 'GLADE GARDEN',
    units: {
      forager: { role: 'worker', name: 'WOOD FORAGER', forage: 1, m: { carry: 10, gather: 0.85 }, s: { kind: 'foot', body: 'elf', skin: '#f2cca4', hair: '#d8a848', top: '#6e5032', trim: '#3a2a18', legs: '#4a3a24', boots: '#2a2014', helm: 'hair', wpn: 'hammer', wc: '#8a8a90' } },
      warden: { role: 'inf', name: 'WOODLAND WARDEN', camo: 1, m: { spear: 1, hp: 170, dmg: 12, arm: 3, cost: 85 }, s: { kind: 'foot', body: 'elf', skin: '#f2cca4', hair: '#d8a848', top: '#3e6a30', trim: '#b49448', legs: '#4a3a24', boots: '#2a2014', cloak: '#2a4a22', helm: 'hood', wpn: 'spear', wc: '#c8c8d0', shield: '#5a7a3a' } },
      archer: { role: 'rng', name: 'MIRKWOOD ARCHER', camo: 1, m: { hp: 92, rng: 7.5, dmg: 12, cost: 95 }, s: { kind: 'foot', body: 'elf', skin: '#f2cca4', hair: '#e0b858', top: '#4a7a3a', trim: '#7a5a30', legs: '#3a4a28', boots: '#2a2014', cloak: '#2a5226', helm: 'hood', wpn: 'bow', wc: '#8a6438' } },
      elk: { role: 'cav', name: 'ELK RIDER', m: { spear: 1, hp: 270, cost: 160 }, s: { kind: 'mount', mount: 'elk', mc: '#8a5e34', body: 'elf', skin: '#f2cca4', hair: '#d8a848', top: '#3e6a30', trim: '#b49448', legs: '#4a3a24', boots: '#2a2014', cloak: '#2a4a22', helm: 'hair', wpn: 'spear', wc: '#c8c8d0' } },
      pguard: { role: 'heavy', name: 'PALACE GUARD', m: { cost: 190 }, s: { kind: 'foot', body: 'elf', skin: '#f2cca4', hair: '#d8a848', top: '#c8a850', trim: '#7a5a20', legs: '#5a4a2a', boots: '#3a2a14', cloak: '#3a5a2a', helm: 'crest', hc: '#d8b858', wpn: 'glaive', wc: '#e0e0e8' } },
      bolt: { role: 'siege', name: 'BOLT THROWER', m: { proj: 'bolt', splash: 0.6, dmg: 48, rng: 10.5 }, s: { kind: 'siege', engine: 'ballista', wood: '#8a6a40', trim: '#5a8a3a' } },
      sentinel: { role: 'elite', name: 'WOODLAND SENTINEL', camo: 2, req: 'mforge', m: { rng: 8.5, dmg: 24, cd: 1.3, hp: 220, arm: 3, proj: 'arrow', spd: 1.55, pop: 2, size: 0.3, cost: 280 }, s: { kind: 'foot', body: 'elf', skin: '#f2cca4', hair: '#e8c868', top: '#2e5a2a', trim: '#e0c060', legs: '#2a3a20', boots: '#1a1a10', cloak: '#1e3a1a', helm: 'crest', hc: '#e0c060', wpn: 'bow', wc: '#d8b860' } },
      colossus: { role: 'titan', name: 'FOREST COLOSSUS', req: 'heart', m: { regen: 6, hp: 2800 }, s: { kind: 'troll', tsz: 1.6, skin: '#6a5034', hide: '#3a5a22', leafy: 1, glow: '#c8ff70', wpn: 'log', wc: '#5a4028' } },
      captain: { role: 'hero', name: 'CAPTAIN OF THE WOODLAND REALM', ab: 'entangle', detect: 7, m: { rng: 7.5, proj: 'arrow', dmg: 30, cd: 0.9, aura: 'dmg' }, s: { kind: 'foot', body: 'elf', skin: '#f6d4b0', hair: '#f0e0a0', top: '#5a8a48', trim: '#e0c060', legs: '#3a4a28', boots: '#2a2014', cloak: '#6a3a20', helm: 'hair', wpn: 'bow', wc: '#c8a050' } }
    },
    blds: {
      hall: { look: 'hq', name: 'WOODLAND HALL', sz: 3, hp: 2800, cost: 900, time: 80, sight: 9, pop: 10, drop: 1, hall: 1, req: 'mforge', max: 2, atk: { dmg: 10, rng: 7.5, cd: 1.3 }, trains: ['forager', 'captain'], desc: 'The king\'s hall. Trains foragers and your captain.' },
      glade: { look: 'farm', name: 'GLADE GARDEN', sz: 2, hp: 480, cost: 100, time: 20, sight: 4, pop: 10, desc: '+10 population.' },
      cache: { look: 'store', name: 'WOODLAND CACHE', sz: 2, hp: 620, cost: 120, time: 18, sight: 5, drop: 1, desc: 'Drop-off point. Build it beside a forest.' },
      grove: { look: 'grove', name: 'SAPLING GROVE', sz: 2, hp: 500, cost: 120, time: 18, sight: 5, max: 6, plant: 10, desc: 'Plants a young tree nearby every few seconds (up to 10 around it) for foragers to harvest.' },
      lodge: { look: 'barracks', name: 'WARDEN LODGE', sz: 3, hp: 1100, cost: 200, time: 30, sight: 7, trains: ['warden', 'archer', 'sentinel'], desc: 'Trains wardens and archers.' },
      elkgrove: { look: 'stable', name: 'ELK GROVE', sz: 3, hp: 1200, cost: 300, time: 36, sight: 6, req: 'lodge', trains: ['elk', 'pguard'], desc: 'Elk riders and palace guards.' },
      bowyer: { look: 'workshop', name: 'BOWYER HALL', sz: 3, hp: 1100, cost: 330, time: 38, sight: 6, req: 'lodge', trains: ['bolt'], desc: 'Builds bolt throwers.' },
      talan: { look: 'tower', name: 'WATCH-TALAN', sz: 1, hp: 800, cost: 220, time: 26, sight: 11, req: 'lodge', camo: 1, detect: 8, atk: { dmg: 16, rng: 8.5, cd: 1.2 }, desc: 'Hidden tree-platform. Enemies cannot see it unless close. Spots camouflaged foes.' },
      mforge: { look: 'forge', name: 'MOONLIT FORGE', sz: 3, hp: 1700, cost: 450, time: 45, sight: 6, req: 'elkgrove', max: 1, tier: 2, ups: ['blades', 'armour', 'fleet'], desc: 'TIER 2. Unlocks sentinels, the exchange and more halls.' },
      exchange: { look: 'trade', name: 'SILVAN EXCHANGE', sz: 2, hp: 850, cost: 350, time: 30, sight: 5, req: 'mforge', max: 3, income: 3.0, desc: 'Earns 3 gold a second.' },
      heart: { look: 'sanctum', name: 'HEART OF THE WOOD', sz: 3, hp: 2600, cost: 800, time: 60, sight: 9, req: 'mforge', max: 1, tier: 3, trains: ['colossus'], ups: ['mastery'], desc: 'TIER 3. Wakes the Forest Colossus.' }
    },
    order: ['glade', 'cache', 'grove', 'lodge', 'elkgrove', 'bowyer', 'talan', 'mforge', 'exchange', 'heart', 'hall'],
    ai: { plan: ['grove', 'lodge', 'cache', 'grove:2', 'talan', 'elkgrove', 'bowyer', 'mforge', 'exchange:2', 'grove:3', 'lodge:2', 'heart', 'exchange:3', 'talan:3'], mix: { warden: 3, archer: 5, elk: 2, pguard: 1.5, bolt: 1, sentinel: 3, colossus: 1 } },
    voice: { pitch: 190, speed: 1.05, form: 1300, wave: 'tri', rough: 0.0 },
    lines: { sel: ['THE WOOD WATCHES.', 'SILENT AND READY.', 'YES?', 'WE ARE HERE.'], mv: ['LIGHT OF FOOT.', 'THROUGH THE TREES.', 'UNSEEN.', 'AS THE WIND.'], at: ['LOOSE!', 'NONE PASS THE WOOD!', 'STRIKE FROM SHADOW!', 'ARROWS!'],
      worker: { sel: ['THE TREES GIVE.', 'WHAT SHALL WE GATHER?'], mv: ['GLADLY.', 'TO THE GREENWOOD.'], at: ['LEAVE US BE!'] } }
  },
  // ---------------------------------------------------------------- IMLADRIS: the last homely house
  imladris: {
    name: 'ELVES OF THE HOUSE OF ELROND', short: 'IMLADRIS', side: 'good', style: 'imladris', song: 'battle',
    desc: 'A small host of ancient warriors. Each one is precious, healed, warded and very hard to kill.',
    style2: ['FEW BUT MIGHTY: STRONG, COSTLY UNITS. POPULATION CAP 90', 'HOUSES OF HEALING MEND NEARBY ALLIES. BUILDINGS REPAIR THEMSELVES', 'LOREMASTERS HEAL THE WOUNDED IN BATTLE', 'HOUSES OF GIFTS EARN GOLD FROM THE START', 'LIGHT OF THE ELDAR HEALS YOUR WHOLE HOST'],
    theme: { base: '#2a3040', light: '#8a96b4', dark: '#10121a', trim: '#d0b878', text: '#ece6d4', glow: '#a8c8ff' },
    tradeRate: 3.0, tradeDesc: 'ELVEN CRAFTWORK FETCHES A HIGH PRICE ACROSS ERIADOR.', popMax: 90, bregen: 3,
    start: { hall: 'hall', worker: 'smith' }, hero: 'lord', heroReq: 'arms', basic: 'spear', popWord: 'HOUSE OF HEALING',
    units: {
      smith: { role: 'worker', name: 'ELVEN SMITH', m: { hp: 85, cost: 55 }, s: { kind: 'foot', body: 'elf', skin: '#f0d0b0', hair: '#3a281a', top: '#7a5a3a', trim: '#4a3020', legs: '#4a4048', boots: '#2a2420', helm: 'hair', wpn: 'hammer', wc: '#9a9aa4' } },
      spear: { role: 'inf', name: 'IMLADRIS SPEARMAN', m: { spear: 1, hp: 195, dmg: 14, arm: 4, cost: 130, time: 15 }, s: { kind: 'foot', body: 'elf', skin: '#f0d0b0', hair: '#3a281a', top: '#b8bccc', trim: '#c8a848', legs: '#6a5a4a', boots: '#3a3028', cloak: '#6a3a2a', helm: 'helm', hc: '#d4b058', wpn: 'spear', wc: '#e0e0ea', shield: '#c8a848' } },
      archer: { role: 'rng', name: 'IMLADRIS ARCHER', m: { hp: 115, dmg: 13, rng: 7, arm: 1, cost: 160, time: 17 }, s: { kind: 'foot', body: 'elf', skin: '#f0d0b0', hair: '#3a281a', top: '#a85a32', trim: '#d8b050', legs: '#5a4a3a', boots: '#3a3028', cloak: '#5a4a6a', helm: 'helm', hc: '#d4b058', wpn: 'bow', wc: '#c8a050' } },
      knight: { role: 'cav', name: 'ELVEN KNIGHT', m: { hp: 310, dmg: 19, arm: 4, cost: 250 }, s: { kind: 'mount', mount: 'horse', mc: '#e8e4dc', mane: '#c8c0b0', body: 'elf', skin: '#f0d0b0', hair: '#3a281a', top: '#c0c4d4', trim: '#d4b058', legs: '#8a8a98', boots: '#4a4a58', cloak: '#3a4a8a', helm: 'helm', hc: '#d4b058', wpn: 'spear', wc: '#e0e0ea' } },
      blade: { role: 'heavy', name: 'NOLDOR BLADEMASTER', m: { hp: 380, dmg: 30, arm: 6, cost: 275 }, s: { kind: 'foot', body: 'elf', skin: '#f0d0b0', hair: '#1a1410', top: '#d8b050', trim: '#8a5a20', legs: '#6a4a2a', boots: '#3a2a18', cloak: '#7a2a2a', helm: 'crest', hc: '#e0c060', wpn: 'glaive', wc: '#eaeaf4' } },
      lore: { role: 'support', name: 'LOREMASTER', healer: 8, m: { hp: 180, dmg: 19, rng: 8, proj: 'star', splash: 0.8, cd: 2.4, spd: 1.3, arm: 2, cost: 230, pop: 2, time: 22, bld: 1.6, sight: 9 }, s: { kind: 'foot', body: 'elf', skin: '#f0d0b0', hair: '#d8d0c8', top: '#3a4a8a', trim: '#d8c070', legs: '#3a4a8a', boots: '#2a2a3a', robe: 1, helm: 'hair', wpn: 'staff', wc: '#7ac8ff' } },
      sknight: { role: 'elite', name: 'STARLIGHT KNIGHT', req: 'eforge', m: { spear: 1, spd: 2.6, hp: 560, dmg: 34, cost: 360, size: 0.44 }, s: { kind: 'mount', mount: 'horse', mc: '#f4f4f8', mane: '#c8d0e0', body: 'elf', skin: '#f0d0b0', hair: '#e8e0d0', top: '#d8dce8', trim: '#7ab0ff', legs: '#9a9aaa', boots: '#4a4a58', cloak: '#2a3a7a', helm: 'crest', hc: '#e8e8f0', wpn: 'spear', wc: '#e0f0ff' } },
      warden: { role: 'titan', name: 'STONE WARDEN', req: 'sanctum', m: { hp: 3200, arm: 10, spd: 0.8 }, s: { kind: 'troll', tsz: 1.5, skin: '#cfcabc', hide: '#5a6a9a', armour: '#a8b0c8', golem: 1, glow: '#80c0ff', wpn: 'hammer', wc: '#c8d0e0' } },
      lord: { role: 'hero', name: 'ELF-LORD OF IMLADRIS', m: { aura: 'heal', hp: 1250 }, s: { kind: 'foot', body: 'elf', skin: '#f6dcc0', hair: '#141010', top: '#c0c8dc', trim: '#e8c860', legs: '#6a5a7a', boots: '#3a3048', cloak: '#5a2a6a', helm: 'circlet', hc: '#f0d070', wpn: 'sword', wc: '#f0f0ff' } }
    },
    blds: {
      hall: { look: 'hq', name: 'LAST HOMELY HALL', sz: 3, hp: 3000, cost: 1000, time: 90, sight: 9, pop: 15, drop: 1, hall: 1, req: 'eforge', max: 2, atk: { dmg: 12, rng: 7, cd: 1.3, proj: 'star' }, trains: ['smith', 'lord'], desc: 'The hall of the valley. Trains smiths and your elf-lord. +15 population.' },
      healing: { look: 'fountain', name: 'HOUSE OF HEALING', sz: 2, hp: 700, cost: 180, time: 24, sight: 6, pop: 8, heal: { r: 6, amt: 4 }, desc: '+8 population. Heals allies within 6 tiles (4 health a second).' },
      lorestore: { look: 'store', name: 'LORE-HOUSE STORE', sz: 2, hp: 750, cost: 150, time: 22, sight: 5, drop: 1, desc: 'Gold drop-off point.' },
      gifts: { look: 'trade', name: 'HOUSE OF GIFTS', sz: 2, hp: 900, cost: 320, time: 30, sight: 5, max: 2, income: 2.2, desc: 'Earns 2.2 gold a second. No forge needed.' },
      arms: { look: 'barracks', name: 'HALL OF ARMS', sz: 3, hp: 1300, cost: 220, time: 32, sight: 6, trains: ['spear', 'archer', 'blade'], desc: 'Trains few, but splendid, warriors.' },
      stables: { look: 'stable', name: 'ELVEN STABLES', sz: 3, hp: 1300, cost: 300, time: 36, sight: 6, req: 'arms', trains: ['knight', 'sknight'], desc: 'Elven knights.' },
      lorehouse: { look: 'workshop', name: 'HOUSE OF LORE', sz: 3, hp: 1300, cost: 320, time: 38, sight: 7, req: 'arms', trains: ['lore'], desc: 'Trains loremasters, who heal and blast with starlight.' },
      startower: { look: 'tower', name: 'STAR TOWER', sz: 1, hp: 1000, cost: 240, time: 28, sight: 10, req: 'arms', atk: { dmg: 18, rng: 8, cd: 1.5, proj: 'star', splash: 0.5 }, desc: 'Fires bolts of starlight.' },
      eforge: { look: 'forge', name: 'ELVEN FORGE', sz: 3, hp: 1800, cost: 450, time: 45, sight: 6, req: 'stables', max: 1, tier: 2, ups: ['blades', 'armour', 'light'], desc: 'TIER 2. Unlocks starlight knights and more halls.' },
      sanctum: { look: 'sanctum', name: 'STARLIT SANCTUM', sz: 3, hp: 2800, cost: 800, time: 60, sight: 9, req: 'eforge', max: 1, tier: 3, trains: ['warden'], ups: ['mastery'], act: { k: 'eldar', cd: 200, name: 'LIGHT OF THE ELDAR', desc: 'Fully heals every unit you own and wards them (+50% armour) for 10 seconds.' }, desc: 'TIER 3. Wakes the Stone Warden. Calls down the Light of the Eldar.' }
    },
    order: ['healing', 'lorestore', 'gifts', 'arms', 'stables', 'lorehouse', 'startower', 'eforge', 'sanctum', 'hall'],
    ai: { plan: ['arms', 'gifts:1', 'lorestore', 'stables', 'lorehouse', 'startower', 'gifts:2', 'eforge', 'healing:2', 'sanctum', 'startower:2'], mix: { spear: 3, archer: 3, knight: 2, blade: 2, lore: 1.5, sknight: 2, warden: 1 } },
    voice: { pitch: 150, speed: 0.85, form: 1100, wave: 'tri', rough: 0.0 },
    lines: { sel: ['WE ARE AT HAND.', 'THE STARS GUIDE US.', 'SPEAK, FRIEND.', 'AN OLD SONG STIRS.'], mv: ['SWIFTLY NOW.', 'WE GO.', 'AS YOU WISH.', 'ONWARD, UNHURRIED.'], at: ['BY STARLIGHT!', 'BEGONE, SHADOW!', 'FOR THE VALLEY!', 'STEEL AND LORE!'],
      worker: { sel: ['THE FORGE IS WARM.', 'A NEW TASK?'], mv: ['WITH CARE.', 'AT ONCE.'], at: ['I AM NO WARRIOR!'] } }
  }
};
const FACTION_KEYS = ['woodelves', 'imladris', 'gondor', 'rohan', 'mordor', 'erebor', 'goblins', 'trolls'];
const UPGRADES = {
  blades: { name: 'FORGED BLADES', cost: 400, time: 40, desc: 'All units deal 20% more damage.' },
  armour: { name: 'TEMPERED ARMOUR', cost: 400, time: 40, desc: 'All units gain +2 armour.' },
  mastery: { name: 'LEGENDARY ARMS', cost: 900, time: 60, desc: 'All your units gain 20% more health, including those already in the field.' },
  masonry: { name: 'MASTER MASONRY', cost: 350, time: 40, desc: 'Walls, towers and every other building gain 40% health.' },
  shoes: { name: 'IRON HORSESHOES', cost: 350, time: 35, desc: 'All riders move 15% faster.' },
  whips: { name: 'THE WHIP', cost: 300, time: 30, desc: 'Slaves gather and build 40% faster. Orcs move 10% faster.' },
  delving: { name: 'DEEP DELVING', cost: 350, time: 35, desc: 'Miners carry 6 more gold and dig 15% faster.' },
  scav: { name: 'SCAVENGERS', cost: 300, time: 30, desc: 'Salvage from fallen foes is worth 60% more. Diggers gather 20% faster.' },
  hide: { name: 'THICK HIDE', cost: 400, time: 40, desc: 'All trolls regenerate 3 more health a second.' },
  fleet: { name: 'FLEET OF FOOT', cost: 350, time: 35, desc: 'All elves move 15% faster.' },
  light: { name: 'GRACE OF THE VALLEY', cost: 350, time: 35, desc: 'All healing (houses, loremasters, the elf-lord) is doubled.' }
};
// ===================== GARRISON CLEARERS =====================
// one researched special unit per people: hits on a garrisoned building strike everyone inside ('burn') or drive them out ('flush')
const CLEARERS = {
  gondor: { at: 'barracks', base: 'soldier', key: 'sapper', req: 'forge', up: { k: 'pitch', name: 'PITCH AND FLAME', cost: 250, time: 30 },
    unit: { role: 'rng', name: 'PITCH SAPPER', clear: 'burn', m: { hp: 125, dmg: 16, rng: 4.5, cd: 2.0, proj: 'fire', splash: 0.7, bld: 1.4, arm: 2, cost: 130, time: 16 } }, s: { wpn: 'pot', wc: '#9a6a3a', helm: 'cap' } },
  rohan: { at: 'stables', base: 'rider', key: 'brand', req: 'smithy', up: { k: 'brands', name: 'FIRE-BRANDS', cost: 250, time: 30 },
    unit: { role: 'cav', name: 'BRAND RIDER', clear: 'burn', moveShoot: 1, m: { hp: 210, dmg: 14, rng: 4, cd: 1.9, proj: 'fire', splash: 0.6, bld: 1.4, cost: 160 } }, s: { wpn: 'torch', wc: '#ff9020' } },
  mordor: { at: 'orcpit', base: 'orc', key: 'burner', req: 'warforge', up: { k: 'mfire', name: 'CRUEL FIRES', cost: 220, time: 28 },
    unit: { role: 'rng', name: 'ORC BURNER', orc: 1, clear: 'burn', m: { hp: 120, dmg: 15, rng: 3.5, cd: 1.6, proj: 'flame', splash: 0.8, bld: 1.3, arm: 2, cost: 110, time: 14 } }, s: { wpn: 'pot', wc: '#2e2622' } },
  erebor: { at: 'ironhall', base: 'axeman', key: 'smoker', req: 'anvil', up: { k: 'smoke', name: 'CHOKING SMOKE', cost: 250, time: 30 },
    unit: { role: 'rng', name: 'SMOKE SAPPER', resistR: 0.3, clear: 'burn', m: { hp: 160, dmg: 14, rng: 4.5, cd: 2.0, proj: 'smoke', splash: 0.8, bld: 1.3, arm: 4, spd: 1.1, cost: 140, time: 16 } }, s: { wpn: 'pot', wc: '#5a5a62' } },
  goblins: { at: 'warren', base: 'rabble', key: 'stinker', req: 'scrapforge', up: { k: 'stink', name: 'CAVE-GAS', cost: 200, time: 26 },
    unit: { role: 'rng', name: 'STINK-POT GOBLIN', clear: 'burn', m: { hp: 80, dmg: 13, rng: 4.5, cd: 1.9, proj: 'gas', splash: 0.9, bld: 1.2, cost: 95, time: 11, size: 0.24 } }, s: { wpn: 'pot', wc: '#6a7a2a' } },
  trolls: { at: 'den', base: 'hill', key: 'shaker', req: 'boneforge', up: { k: 'shake', name: 'GROUND-SHAKING', cost: 260, time: 32 },
    unit: { role: 'heavy', name: 'WALL-SHAKER', clear: 'flush', m: { hp: 520, dmg: 30, cd: 1.8, spd: 1.0, arm: 5, bld: 2.0, cost: 260, size: 0.5 } }, s: { wpn: 'log', wc: '#6a5032', skin: '#8a8274' } },
  woodelves: { at: 'lodge', base: 'warden', key: 'hiver', req: 'mforge', up: { k: 'hives', name: 'HORNET HIVES', cost: 250, time: 30 },
    unit: { role: 'rng', name: 'HORNET-CALLER', clear: 'burn', m: { hp: 100, dmg: 12, rng: 5, cd: 1.8, proj: 'swarm', splash: 0.8, bld: 1.0, cost: 120, time: 15 } }, s: { wpn: 'hive', wc: '#b08a40' } },
  imladris: { at: 'arms', base: 'spear', key: 'dawn', req: 'eforge', up: { k: 'dawnlight', name: 'LIGHT OF DAWN', cost: 280, time: 32 },
    unit: { role: 'rng', name: 'DAWN-BEARER', clear: 'flush', m: { hp: 150, dmg: 15, rng: 5, cd: 2.0, proj: 'dawn', splash: 0.7, bld: 1.0, arm: 2, cost: 170, time: 18 } }, s: { wpn: 'lamp', wc: '#ffe8a0' } }
};
for (const fk in CLEARERS) {
  const C = CLEARERS[fk], F = FACTIONS[fk], at = F.blds[C.at];
  F.units[C.key] = Object.assign({}, C.unit, { reqUp: C.up.k, s: Object.assign({}, F.units[C.base].s, C.s) });
  at.trains.push(C.key); at.ups = (at.ups || []).concat([C.up.k]);
  const how = C.unit.clear === 'flush' ? 'drive everyone inside a garrisoned building back out' : 'strike every soldier hiding inside a garrisoned building';
  UPGRADES[C.up.k] = { name: C.up.name, cost: C.up.cost, time: C.up.time, req: C.req, unit: fk + '_' + C.key, desc: 'Unlocks the ' + C.unit.name + ' here. Its attacks ' + how + ', and it is strong against buildings.' };
  F.ai.mix[C.key] = 1.2;
}
// tree decor that wood-elves can forage
const TREE_KINDS = ['oak', 'pine', 'snowpine', 'dark', 'dead', 'birch', 'snag'];

// ===================== THE WILD: neutral creeps and the structures they guard =====================
FACTIONS.wild = { name: 'THE WILD', short: 'WILD', style: 'wild', side: 'neutral', order: [],
  units: {
    wolf: { role: 'inf', name: 'GREY WOLF', bounty: 20, m: { hp: 140, dmg: 10, arm: 1, spd: 2.2, cost: 50, sight: 7, size: 0.3 }, s: { kind: 'beast', beast: 'warg', mc: '#8a8680', mane: '#4a4642' } },
    warg: { role: 'inf', name: 'WILD WARG', bounty: 30, m: { hp: 210, dmg: 14, arm: 2, spd: 2.3, cost: 70, sight: 7, size: 0.34 }, s: { kind: 'beast', beast: 'warg', mc: '#4e4238', mane: '#2a221c', bz: 1.2 } },
    boar: { role: 'inf', name: 'WILD BOAR', bounty: 20, m: { hp: 190, dmg: 11, arm: 3, spd: 1.8, cost: 50, sight: 6, size: 0.3 }, s: { kind: 'beast', beast: 'boar', mc: '#6a4a32' } },
    spider: { role: 'inf', name: 'GREAT SPIDER', bounty: 22, m: { hp: 130, dmg: 13, arm: 1, spd: 2.0, cost: 55, sight: 7, size: 0.32 }, s: { kind: 'beast', beast: 'spider', mc: '#3a322c', eye: '#e04020' } },
    brood: { role: 'elite', name: 'BROOD-MOTHER', bounty: 160, m: { hp: 950, dmg: 30, arm: 4, spd: 1.5, cost: 300, sight: 8, size: 0.55, regen: 4 }, s: { kind: 'beast', beast: 'spider', mc: '#241e1a', eye: '#ff3010', bz: 1.8 } },
    outlaw: { role: 'inf', name: 'OUTLAW', bounty: 25, m: { hp: 150, dmg: 11, arm: 2, cost: 60 }, s: { kind: 'foot', body: 'human', skin: '#d8a888', hair: '#3a2a1a', top: '#5a4a3a', trim: '#7a6a4a', legs: '#4a4034', boots: '#2a2018', cloak: '#3a342a', helm: 'hood', wpn: 'axe', wc: '#a0a0a8' } },
    poacher: { role: 'rng', name: 'OUTLAW BOWMAN', bounty: 25, m: { hp: 90, dmg: 10, cost: 60 }, s: { kind: 'foot', body: 'human', skin: '#d0a080', hair: '#2a1c10', top: '#4a4232', trim: '#6a5a3a', legs: '#3a3428', boots: '#2a2018', cloak: '#2e2a22', helm: 'hood', wpn: 'bow', wc: '#7a5a34' } },
    ghoul: { role: 'inf', name: 'MIRE GHOUL', bounty: 22, m: { hp: 160, dmg: 12, arm: 1, spd: 1.3, cost: 55 }, s: { kind: 'foot', body: 'human', skin: '#9aa89a', hair: '#3a4a3a', top: '#3a4a3c', trim: '#5a6a4a', legs: '#2a3a2c', boots: '#1a221a', cloak: '#2a3a2a', helm: 'hood', wpn: 'claws', wc: '#c8d8c0', faceless: 1, eye: '#80ff90' } },
    troll: { role: 'elite', name: 'WILD TROLL', bounty: 200, m: { hp: 1300, dmg: 40, arm: 5, spd: 1.0, cost: 350, sight: 8, size: 0.55, regen: 5 }, s: { kind: 'troll', skin: '#7a8466', hide: '#4a3a26', wc: '#5a4632', wpn: 'club', tsz: 1.1 } }
  },
  blds: {
    ruin: { look: 'ruintower', name: 'RUINED WATCHTOWER', sz: 2, hp: 900, soft: 1, sight: 11, garr: 5, nt: 'post', desc: 'Send infantry inside to hold it. They shoot farther from the walls and cannot be hurt until the tower is cleared.' },
    treasury: { look: 'treasury', name: 'OLD TREASURY', sz: 2, hp: 1000, sight: 6, nt: 'gold', desc: 'Whoever holds it earns 1.2 gold a second.' },
    spring: { look: 'spring', name: 'HEALING SPRING', sz: 2, hp: 1000, sight: 6, nt: 'heal', desc: 'Heals the holder\'s troops within 7 tiles.' },
    stones: { look: 'stones', name: 'STANDING STONES', sz: 2, hp: 1000, sight: 7, nt: 'pop', desc: '+10 population for the holder, even past the normal limit.' }
  }
};
const NT_COL = '#9a9488';
// Build flattened unit defs
const UDEF = {};
for (const fk of FACTION_KEYS.concat(['wild'])) {
  const F = FACTIONS[fk];
  for (const key in F.units) {
    const u = F.units[key]; const base = ROLE[u.role === 'support' ? 'rng' : u.role];
    const d = Object.assign({}, base, u.m || {});
    for (const k in u) if (k !== 'm' && k !== 's') d[k] = u[k];
    d.id = fk + '_' + key; d.key = key; d.f = fk; d.s = u.s;
    if (fk === 'goblins' && !(u.m && u.m.cost)) d.cost = Math.round(d.cost * 0.75);
    if (fk === 'trolls') d.regen = d.regen || 1.5;
    d.mounted = u.s.kind === 'mount'; d.big = u.s.kind === 'troll' || u.s.kind === 'siege' || (u.s.bz || 1) >= 1.5;
    if (fk === 'wild') d.creep = 1;
    UDEF[d.id] = d;
  }
  for (const id in F.blds) { const B = F.blds[id]; B.id = id; if (fk !== 'wild') { if (B.hall && !B.tunnel) B.garr = 5; else if (B.look === 'tower' && B.atk) B.garr = 3; } }
  F.bld = {}; for (const id in F.blds) F.bld[id] = F.blds[id].name;
}
function bdef(fk, t) { return FACTIONS[fk].blds[t]; }
function bname(fk, t) { const B = FACTIONS[fk].blds[t]; return B ? B.name : t; }
