// ===================== DATA: factions, units, buildings, regions, campaigns =====================
const TEAM_COLORS = [
  { n: 'BLUE', c: '#3a6ee8' }, { n: 'RED', c: '#d83030' }, { n: 'GREEN', c: '#3cbc4a' }, { n: 'GOLD', c: '#e8c030' },
  { n: 'PURPLE', c: '#9a4ad8' }, { n: 'TEAL', c: '#30c4c0' }, { n: 'ORANGE', c: '#ec7a26' }, { n: 'WHITE', c: '#ecece4' }];

const ROLE = {
  worker: { hp: 70, dmg: 4, rng: 0, cd: 1.2, spd: 1.55, arm: 0, cost: 50, time: 10, sight: 6, pop: 1, size: 0.26 },
  inf: { hp: 150, dmg: 11, rng: 0, cd: 1.0, spd: 1.35, arm: 2, cost: 80, time: 12, sight: 7, pop: 1, size: 0.3 },
  rng: { hp: 85, dmg: 10, rng: 6, cd: 1.5, spd: 1.4, arm: 0, cost: 100, time: 14, sight: 8, pop: 1, size: 0.28, proj: 'arrow' },
  cav: { hp: 240, dmg: 16, rng: 0, cd: 1.1, spd: 2.7, arm: 2, cost: 170, time: 18, sight: 8, pop: 2, size: 0.42 },
  heavy: { hp: 290, dmg: 21, rng: 0, cd: 1.25, spd: 1.1, arm: 5, cost: 190, time: 20, sight: 7, pop: 2, size: 0.34 },
  siege: { hp: 220, dmg: 55, rng: 9, minr: 2.5, cd: 4.5, spd: 0.8, arm: 1, cost: 300, time: 28, sight: 9, pop: 3, size: 0.48, proj: 'rock', splash: 1.2, bld: 3.2 },
  elite: { hp: 450, dmg: 30, rng: 0, cd: 1.15, spd: 1.5, arm: 6, cost: 320, time: 26, sight: 8, pop: 3, size: 0.4 },
  titan: { hp: 2600, dmg: 85, rng: 0, cd: 2.0, spd: 0.85, arm: 8, cost: 1300, time: 55, sight: 10, pop: 6, size: 0.7, regen: 2, smash: 1, bld: 2.2 },
  hero: { hp: 1100, dmg: 38, rng: 0, cd: 1.0, spd: 1.9, arm: 6, cost: 600, time: 40, sight: 10, pop: 3, size: 0.4, regen: 3 }
};
const ROLE_NAME = { support: 'SUPPORT', elite: 'ELITE', titan: 'TITAN', worker: 'CRAFTSMAN', inf: 'INFANTRY', rng: 'RANGED', cav: 'CAVALRY', heavy: 'HEAVY', siege: 'SIEGE', hero: 'HERO' };

// ===================== REGIONS =====================
const REGIONS = [
  { id: 'shire', name: 'THE SHIRE', sub: 'Green hills of Eriador', tint: null, amb: 'leaves', mx: 0.17, my: 0.36,
    desc: 'Gentle hills, hedgerows and a winding stream. Open ground and rich mines.' },
  { id: 'trollshaws', name: 'THE TROLLSHAWS', sub: 'Wild woods east of the Weather Hills', tint: 'rgba(40,30,60,0.10)', amb: null, mx: 0.33, my: 0.30,
    desc: 'Pine-clad ridges, boulders and a cold river. Ambush country.' },
  { id: 'rivendell', name: 'RIVENDELL', sub: 'The hidden valley', tint: 'rgba(255,220,160,0.06)', amb: 'fireflies', mx: 0.39, my: 0.31,
    desc: 'A valley split by a rushing river, crossed by graceful bridges.' },
  { id: 'misty', name: 'MISTY MOUNTAINS', sub: 'The High Pass', tint: 'rgba(120,150,200,0.12)', amb: 'snow', mx: 0.45, my: 0.28,
    desc: 'Snow and sheer rock. Narrow passes between towering crags.' },
  { id: 'mirkwood', size: 'L', name: 'MIRKWOOD', sub: 'The dark forest', tint: 'rgba(10,40,20,0.22)', amb: 'fireflies', mx: 0.60, my: 0.25,
    desc: 'A choking forest crossed by old elf-paths and a black stream.' },
  { id: 'erebor', name: 'EREBOR & DALE', sub: 'The Lonely Mountain', tint: 'rgba(255,200,120,0.05)', amb: 'embers', mx: 0.72, my: 0.17,
    desc: 'Rocky slopes beneath the Mountain, beside a long cold lake.' },
  { id: 'rohan', size: 'L', name: 'ROHAN', sub: 'The Westfold', tint: 'rgba(255,220,100,0.06)', amb: 'leaves', mx: 0.45, my: 0.58,
    desc: 'Wide golden grassland. Perfect ground for a cavalry charge.' },
  { id: 'gondor', size: 'XL', name: 'GONDOR', sub: 'The Pelennor Fields', tint: null, amb: null, mx: 0.58, my: 0.72,
    desc: 'Farmland and paved roads beside the great river Anduin.' },
  { id: 'deadmarsh', name: 'THE DEAD MARSHES', sub: 'Before the Black Gate', tint: 'rgba(30,50,40,0.20)', amb: 'wisps', mx: 0.68, my: 0.52,
    desc: 'Foul pools and bog. Every path is a narrow causeway.' },
  { id: 'mordor', size: 'XL', name: 'MORDOR', sub: 'The plateau of Gorgoroth', tint: 'rgba(120,20,0,0.18)', amb: 'ash', mx: 0.80, my: 0.66,
    desc: 'Ash, black rock and rivers of fire under a burning sky.' }
];
const REGION = {}; REGIONS.forEach(r => REGION[r.id] = r);

// ===================== CAMPAIGNS (original text) =====================
const CAMPAIGNS = {
  free: { name: 'THE FREE PEOPLES', sub: 'Stand against the rising Shadow', missions: [
    { name: 'NIGHT ON THE ROAD', region: 'trollshaws', you: 'imladris', allies: [], foes: [['trolls', 'easy']], gold: 800,
      brief: 'Trolls have come down from the high moors and the East Road is no longer safe. Raise a camp in the Trollshaws, gather your strength and drive the brutes back into their caves before the sun fails.' },
    { name: 'THE HIGH PASS', region: 'misty', you: 'erebor', allies: [], foes: [['goblins', 'easy']], gold: 800,
      brief: 'A dwarven caravan bound for the west was ambushed in the High Pass. The goblins have dug a new warren among the crags. Mine the passes, forge your host and break their tunnels open.' },
    { name: 'SHADOWS UNDER THE EAVES', region: 'mirkwood', you: 'woodelves', allies: [], foes: [['goblins', 'normal'], ['mordor', 'easy']], gold: 800,
      brief: 'Orcs and goblins creep along the old forest road. The Woodland Realm will not suffer them. Use the narrow elf-paths and the reach of your bows to clear the forest.' },
    { name: 'FIRE ON THE MOUNTAIN', region: 'erebor', you: 'erebor', allies: [['woodelves', 'normal']], foes: [['goblins', 'normal'], ['trolls', 'normal']], gold: 1000,
      brief: 'A great host marches on the Lonely Mountain. The elves of the wood have come to your aid. Hold the gate, then strike back together.' },
    { name: 'RIDERS OF THE WESTFOLD', region: 'rohan', you: 'rohan', allies: [], foes: [['mordor', 'normal']], gold: 1000,
      brief: 'Orc raiders burn the farms of the Westfold. Gather the riders of the Mark and ride them down across the open grass.' },
    { name: 'THE WHITE CITY BESIEGED', region: 'gondor', you: 'gondor', allies: [['rohan', 'normal']], foes: [['mordor', 'normal'], ['trolls', 'normal']], gold: 1200,
      brief: 'The Black Land empties its armies onto the fields before the city. Hold the walls. The horns of the north are coming, but they cannot win this alone.' },
    { name: 'INTO THE BLACK LAND', region: 'mordor', you: 'gondor', allies: [['imladris', 'hard']], foes: [['mordor', 'hard'], ['mordor', 'normal']], gold: 1500,
      brief: 'The last march. With the elves of the hidden valley at your side, carry the war into Gorgoroth itself and cast down the fortresses of the enemy.' }
  ] },
  shadow: { name: 'THE SHADOW', sub: 'Darkness spreads across Middle-earth', missions: [
    { name: 'HUNGER IN THE HILLS', region: 'trollshaws', you: 'trolls', allies: [], foes: [['imladris', 'easy']], gold: 900,
      brief: 'Elves have built watch-posts in the troll-country. Smash their camp and feast on their stores.' },
    { name: 'BELOW THE MOUNTAINS', region: 'misty', you: 'goblins', allies: [], foes: [['erebor', 'easy']], gold: 800,
      brief: 'Dwarves are digging in our mountains. Swarm out of the tunnels and drive the beards away from the passes.' },
    { name: 'THE DARKENING WOOD', region: 'mirkwood', you: 'goblins', allies: [['trolls', 'normal']], foes: [['woodelves', 'normal']], gold: 900,
      brief: 'The elves of the wood shoot any goblin who strays near. With the trolls beside us, burn a road through their forest.' },
    { name: 'THE MARSHES BURN', region: 'deadmarsh', you: 'mordor', allies: [], foes: [['gondor', 'normal']], gold: 1000,
      brief: 'A Gondorian outpost watches the marsh roads. Drown it in the bog and clear the way for the great host.' },
    { name: 'THE LAST RIDE', region: 'rohan', you: 'mordor', allies: [['goblins', 'normal']], foes: [['rohan', 'normal'], ['gondor', 'normal']], gold: 1200,
      brief: 'The horse-lords and the men of the south stand together. Break them both and the West will fall.' }
  ] }
};

const TIPS = [
  'CRAFTSMEN GATHER GOLD FROM MINES. BUILD A STOREHOUSE NEAR A DISTANT MINE TO SHORTEN THE TRIP.',
  'SPEARMEN DEAL BONUS DAMAGE TO CAVALRY. CAVALRY SHREDS ARCHERS.',
  'SIEGE ENGINES WRECK BUILDINGS BUT CANNOT FIRE AT ENEMIES STANDING TOO CLOSE.',
  'UNITS GAIN RANKS AFTER KILLS. VETERANS HIT HARDER AND LAST LONGER.',
  'PRESS A FOR ATTACK-MOVE: YOUR ARMY WILL FIGHT ANYTHING IT MEETS ON THE WAY.',
  'HEROES STRENGTHEN NEARBY ALLIES. ONLY ONE MAY TAKE THE FIELD AT A TIME.',
  'CTRL + NUMBER SAVES A GROUP. PRESS THE NUMBER TO RECALL IT.',
  'BUILD FARMS TO RAISE YOUR POPULATION LIMIT.',
  'PRESS . TO FIND AN IDLE CRAFTSMAN. PRESS H TO JUMP HOME.',
  'GONDOR: SELECT SOLDIERS AND PRESS Q FOR A SHIELD WALL. DRAG TO LAY A LINE OF STONE WALLS.',
  'ROHAN: PRESS W TO CHARGE. RIDERS STEAL GOLD EVERY TIME THEY HIT AN ENEMY BUILDING.',
  'MORDOR: A SLAVE MINE BUILT ON A GOLD MINE EARNS GOLD WITH NO WORKERS AT ALL.',
  'EREBOR: KEEP GOLD IN THE BANK. EVERY TREASURY PAYS INTEREST ON IT.',
  'GOBLINS: RIGHT CLICK A GOBLIN HOLE TO HIDE YOUR ARMY, THEN EMERGE FROM ANOTHER HOLE.',
  'WOOD-ELVES: ELVES STANDING STILL OR IN FOREST CANNOT BE SEEN UNTIL THE ENEMY IS CLOSE.',
  'TROLLS: EVERY KILL FEEDS YOUR TROLLS AND FILLS YOUR HOARD.',
  'IMLADRIS: FEW BUT MIGHTY. KEEP YOUR HOST NEAR A HOUSE OF HEALING.'
];

// ===================== COMMANDER XP & TECH TREE =====================
const CMD_XP = [0, 300, 900, 2000, 3800];
const CMD_RANKS = { good: ['CAPTAIN', 'COMMANDER', 'MARSHAL', 'HIGH MARSHAL', 'LORD OF HOSTS'], evil: ['CHIEFTAIN', 'WARBOSS', 'DREADLORD', 'OVERLORD', 'LORD OF RUIN'] };
const UNIT_XP = [60, 160, 320];
const TECH_BRANCHES = [
  { k: 'war', name: 'WAR', col: '#d84a2a' }, { k: 'def', name: 'DEFENCE', col: '#4a8ad8' }, { k: 'gold', name: 'WEALTH', col: '#e0b040' }];
const TECH = {
  w1: { br: 'war', tier: 1, name: 'SHARPENED STEEL', icon: 'blades', desc: 'All your units deal 10% more damage.' },
  w2: { br: 'war', tier: 2, name: 'BATTLE DRILL', icon: 'drill', desc: 'Units train 25% faster.' },
  w3: { br: 'war', tier: 3, name: 'RALLY BANNER', icon: 'rally', power: 'rally', cd: 180, desc: 'POWER: every unit you own fights 30% harder for 20 seconds.' },
  w4: { br: 'war', tier: 4, name: 'RAIN OF FIRE', icon: 'fire', power: 'fire', cd: 240, target: 1, desc: 'POWER: call down a storm of burning stones on any spot you choose.' },
  d1: { br: 'def', tier: 1, name: 'STOUT HEARTS', icon: 'stout', desc: 'All your units gain 10% health.' },
  d2: { br: 'def', tier: 2, name: 'MASONRY', icon: 'masonry', desc: 'Buildings gain 25% health. Towers and strongholds shoot 1 tile further.' },
  d3: { br: 'def', tier: 3, name: 'FIELD DRESSING', icon: 'dressing', desc: 'Units out of combat slowly heal (2 health a second).' },
  d4: { br: 'def', tier: 4, name: 'SHIELD WALL', icon: 'wall', power: 'wall', cd: 180, target: 1, desc: 'POWER: your units near the chosen spot take half damage for 15 seconds.' },
  e1: { br: 'gold', tier: 1, name: 'DEEP VEINS', icon: 'veins', desc: 'Craftsmen mine 15% faster.' },
  e2: { br: 'gold', tier: 2, name: 'MASTER BUILDERS', icon: 'build', desc: 'Buildings go up 30% faster.' },
  e3: { br: 'gold', tier: 3, name: 'TITHES', icon: 'spoils', desc: 'Trade buildings earn 50% more gold.' },
  e4: { br: 'gold', tier: 4, name: 'CALL TO ARMS', icon: 'muster', power: 'muster', cd: 240, desc: 'POWER: 6 infantry muster at your stronghold at once, free of charge.' }
};
const TECH_ORDER = ['w1', 'w2', 'w3', 'w4', 'd1', 'd2', 'd3', 'd4', 'e1', 'e2', 'e3', 'e4'];
