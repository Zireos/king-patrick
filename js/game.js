
(() => {
'use strict';
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = n => Math.floor(Math.random() * n);
const MAXHP = 80;
const EGG_NEED = 6;

/* ---------------- data ---------------- */
const WEAPONS = [
  { id:'dagger',  mult:1, name:'Little Dagger',        short:'Little Dagger', why:'One little blade = ×1' },
  { id:'cutlass', mult:2, name:'Pirate Cutlass',       short:'Cutlass',       why:'Two red gems on the hilt = ×2' },
  { id:'trident', mult:3, name:'Trident of the Tides', short:'Trident',       why:'Three prongs = ×3' },
  { id:'hammer',  mult:4, name:'Four-Leaf Clover Hammer', short:'Clover Hammer', why:'Four lucky leaves = ×4' },
  { id:'starfish', mult:5, name:'Starfish Blade',      short:'Starfish Blade', why:'Five starfish points = ×5' },
  { id:'axe',     mult:6, name:'Honeycomb Axe',        short:'Honeycomb Axe', why:'Six sides on every honeycomb = ×6' },
  { id:'bow',     mult:7, name:'Rainbow Bow',          short:'Rainbow Bow',   why:'Seven colors in every rainbow = ×7' },
  { id:'spear',   mult:8, name:'Kraken Spear',         short:'Kraken Spear',  why:'Eight kraken arms = ×8' },
  { id:'claws',   mult:9, name:'Nine-Lives Cat Claws', short:'Cat Claws',     why:'A cat has nine lives = ×9' },
  { id:'scepter', mult:10, name:'Royal Scepter',       short:'Royal Scepter', why:'Ten jewels on the Royal Scepter = ×10' },
];
const FUTURE = [];
/* ---- New activities data (Jonathan, Dec 12). Patrick reads at about a first-grade level, so words stay short. ---- */
/* Shop: armor gives more health in fights; pet hats are just for fun. Save codes depend on the order of ACCS, so add new ones at the end only. */
/* Dec 14 call: Jonathan kept these prices ("Leave those prices"); a piece costs cost / 4.
   The shop shows one set at a time ("only make available one of them at a time"); the next set shows once all 4 pieces are bought. */
const ARMOR = [
  { name:'Squire Armor',       hp:10,  cost:30,   e:'🗡️' },
  { name:'Knight Armor',       hp:20,  cost:80,   e:'🛡️' },
  { name:'Dragon Armor',       hp:35,  cost:160,  e:'🐲' },
  { name:'Star King Armor',    hp:50,  cost:300,  e:'👑' },
  /* Dec 14: Jonathan's 7 new armor pictures, in his order, rainbow last. */
  { name:'Leaf Armor',         hp:60,  cost:360, e:'🍃' },
  { name:'Ice Armor',          hp:70,  cost:420, e:'❄️' },
  { name:'Gold Armor',         hp:80,  cost:480, e:'✨' },
  { name:'Shadow Armor',       hp:90,  cost:560, e:'🌙' },
  { name:'Rainbow Sun Armor',  hp:100, cost:640, e:'🌈' },
  { name:'Rainbow Wing Armor', hp:110, cost:720, e:'🦋' },
  { name:'Rainbow Lion Armor', hp:120, cost:800, e:'🦁' },
];
/* Jonathan's painted armor (Dec 13): each outfit is 4 pieces, bought one at a time. King Patrick wears each piece
   as he gets it, and with all 4 pieces he wears the painted outfit. S.armor counts whole outfits; S.apc marks the
   pieces of the next outfit (1 crown, 2 chest, 4 boots, 8 cape). */
const ARMOR_SHORT = ['Squire', 'Knight', 'Dragon', 'Star King', 'Leaf', 'Ice', 'Gold', 'Shadow', 'Rainbow Sun', 'Rainbow Wing', 'Rainbow Lion'];
const ARMOR_PARTS = ARMOR.map(() => ['Crown', 'Chest', 'Boots', 'Cape']);
/* Dec 15 (Jonathan): pieces cost double, and the chest (piece 1) costs triple. */
const partCost = (i, j) => Math.ceil(ARMOR[i].cost / 4) * (j === 1 ? 3 : 2);
const apcN = () => [0, 1, 2, 3].filter(j => ((S.apc || 0) >> j) & 1).length;
const armorHP = () => {
  const k = Math.min(S.armor, ARMOR.length), lo = k ? ARMOR[k - 1].hp : 0;
  return k >= ARMOR.length ? lo : lo + Math.round((ARMOR[k].hp - lo) * apcN() / 4);
};
/* The outfit each part of King Patrick wears: 0 is his royal clothes, 1 to 4 the armor outfits. */
/* Dec 16: S.wear is picked in the shop: 0 = no armor, 1..S.armor = one whole set he has, missing = all he has. It changes the look only; health stays. */
/* Dec 21 (Jonathan): in Achievements he can also mix pieces from different sets. S.look = [crown, chest, boots, cape],
   each an outfit number he owns for that piece (0 = royal clothes). Look only; health still comes from all he owns. */
const ownsPiece = (o, j) => o === 0 || o <= Math.min(S.armor, ARMOR.length) || (o === S.armor + 1 && o <= ARMOR.length && !!(((S.apc || 0) >> j) & 1));
const bestLook = () => [0, 1, 2, 3].map(j => Math.min(ARMOR.length, S.armor + (S.armor < ARMOR.length && ((S.apc || 0) >> j) & 1 ? 1 : 0)));
const kingLook = () => { const w = S.wear;
  if (w === 0) return [0, 0, 0, 0];
  if (w >= 1 && w <= Math.min(S.armor, ARMOR.length)) return [w, w, w, w];
  const best = bestLook();
  if (Array.isArray(S.look)) return best.map((b, j) => { const o = S.look[j]; return Number.isInteger(o) && o >= 0 && ownsPiece(o, j) ? o : b; });
  return best; };
const armorImg = i => outfitSVG(i + 1);
const ACCS = [
  { id:'bow',    e:'🎀', name:'Pink Bow',   cost:10 },
  { id:'flower', e:'🌸', name:'Flower',     cost:12 },
  { id:'cap',    e:'🧢', name:'Ball Cap',   cost:20 },
  { id:'tophat', e:'🎩', name:'Top Hat',    cost:25 },
  { id:'star',   e:'⭐', name:'Gold Star',  cost:30 },
  { id:'grad',   e:'🎓', name:'Smart Cap',  cost:40 },
  { id:'crown',  e:'👑', name:'Tiny Crown', cost:60 },
];
/* Daily quests: three a day, the same three all day. Finish all three for a rare (rainbow) mini. */
const QUESTS = {
  beatCh:{ need:5,  e:'🗺️', txt:q => `Beat 5 monsters in Chapter ${q.ch} (×${q.ch})` },
  beat:  { need:8,  e:'⚔️', txt:() => 'Beat 8 monsters' },
  right: { need:15, e:'✅', txt:() => 'Get 15 right answers' },
  super: { need:2,  e:'⚡', txt:() => 'Do 2 Super Strikes' },
  build: { need:2,  e:'🏰', txt:() => 'Build 2 castle parts' },
  race:  { need:1,  e:'👻', txt:() => 'Race your ghost' },
  chase: { need:1,  e:'🐉', txt:() => 'Play Dragon Chase' },
  door:  { need:1,  e:'🚪', txt:() => 'Open a mystery door' },
};
const PIECES = ['Stone Wall','Big Gate','Left Tower','Right Tower','Flags','Garden','Moat','Stable','Tall Tower','Rainbow Bridge'];
/* Pets: 3 per chapter. Chapter 1 bugs are tiny friends with no power.
   type: 'dmg' adds to the attack answer, 'heal' asks health + amt, 'block' asks hit − amt. */
const PETS = {
  /* Chapter 1 (×1): tiny bugs, no power. Rainbow pet hatches last. */
  dot:     { ch:1, name:'Dot',            kind:'Ladybug',              type:null },
  buzz:    { ch:1, name:'Buzz',           kind:'Bumblebee',            type:null },
  glim:    { ch:1, name:'Glim',           kind:'Firefly',              type:null },
  prism:   { ch:1, name:'Prism',          kind:'Rainbow Butterfly',    type:null, rainbow:true },
  /* Chapter 2 (×2): power 1 */
  squeak:  { ch:2, name:'Squeak',         kind:'Mouse',                type:'dmg',   amt:1 },
  hoot:    { ch:2, name:'Professor Hoot', kind:'Owl',                  type:'dmg',   amt:1 },
  hop:     { ch:2, name:'Hop',            kind:'Frog',                 type:'heal',  amt:1 },
  bun:     { ch:2, name:'Bun-Bun',        kind:'Bunny',                type:'heal',  amt:1 },
  prickle: { ch:2, name:'Prickle',        kind:'Hedgehog',             type:'block', amt:1 },
  twinkle: { ch:2, name:'Twinkle',        kind:'Baby Rainbow Unicorn', type:'heal',  amt:1, rainbow:true },
  /* Chapter 3 (×3): power 2 */
  ember:   { ch:3, name:'Ember',          kind:'Baby Dragon',          type:'dmg',   amt:2 },
  pinchy:  { ch:3, name:'Pinchy',         kind:'Baby Crab',            type:'dmg',   amt:2, mon:['crab','#ff9fb8'] },
  bubbles: { ch:3, name:'Bubbles',        kind:'Baby Jellyfish',       type:'heal',  amt:2, mon:['jelly','#8fd3ff'] },
  shelly:  { ch:3, name:'Shelly',         kind:'Turtle',               type:'block', amt:2 },
  pebble:  { ch:3, name:'Pebble',         kind:'Rock Golem',           type:'block', amt:2 },
  sparkle: { ch:3, name:'Sparkle',        kind:'Rainbow Unicorn',      type:'heal',  amt:2, rainbow:true },
  /* Chapter 4 (×4): power 3 */
  batty:   { ch:4, name:'Batty',          kind:'Baby Crystal Bat',     type:'dmg',   amt:3, mon:['bat','#b9a3ff'] },
  glint:   { ch:4, name:'Glint',          kind:'Baby Wyrm',            type:'dmg',   amt:3, mon:['wyrm','#ff8fc8'] },
  pip:     { ch:4, name:'Pip',            kind:'Baby Gem Slime',       type:'heal',  amt:3, mon:['slime','#8fe8ff'] },
  boulder: { ch:4, name:'Boulder',        kind:'Baby Cave Troll',      type:'block', amt:3, mon:['goblin','#a3b0cc'] },
  shimmer: { ch:4, name:'Shimmer',        kind:'Crystal Fox',          type:'block', amt:3 },
  aurora:  { ch:4, name:'Aurora',         kind:'Rainbow Pegacorn',     type:'heal',  amt:3, rainbow:true },
  /* Chapter 5 (×5): power 4. Three pets, then the rainbow pet. */
  finn:    { ch:5, name:'Finn',           kind:'Baby Shark',           type:'dmg',   amt:4 },
  inky:    { ch:5, name:'Inky',           kind:'Baby Octopus',         type:'heal',  amt:4, mon:['octo','#ff8fc8'] },
  starla:  { ch:5, name:'Starla',         kind:'Baby Starfish',        type:'block', amt:4 },
  splash:  { ch:5, name:'Splash',         kind:'Rainbow Narwhal',      type:'heal',  amt:4, rainbow:true },
  /* Chapter 6 (×6): power 5. Four pets, then two rainbow pets. */
  zippy:   { ch:6, name:'Zippy',          kind:'Baby Wasp',            type:'dmg',   amt:5, mon:['bee','#ffd23f'] },
  petal:   { ch:6, name:'Petal',          kind:'Baby Hummingbird',     type:'dmg',   amt:5 },
  goldie:  { ch:6, name:'Goldie',         kind:'Baby Honey Slime',     type:'heal',  amt:5, mon:['slime','#ffc93c'] },
  honey:   { ch:6, name:'Honey',          kind:'Baby Bear',            type:'block', amt:5 },
  blossom: { ch:6, name:'Blossom',        kind:'Rainbow Bee',          type:'heal',  amt:5, rainbow:true },
  comet:   { ch:6, name:'Comet',          kind:'Rainbow Dragon',       type:'dmg',   amt:5, rainbow:true },
  /* Chapter 7 (×7): power 6. Four pets, then the rainbow pet. */
  nimbus:  { ch:7, name:'Nimbus',         kind:'Baby Cloud',           type:'heal',  amt:6, mon:['cloud','#f4f7ff'] },
  zap:     { ch:7, name:'Zap',            kind:'Baby Storm Bat',       type:'dmg',   amt:6, mon:['bat','#6f8cff'] },
  fluff:   { ch:7, name:'Fluff',          kind:'Baby Cloud Lamb',      type:'block', amt:6 },
  talon:   { ch:7, name:'Talon',          kind:'Baby Eagle',           type:'dmg',   amt:6 },
  iris:    { ch:7, name:'Iris',           kind:'Rainbow Phoenix',      type:'heal',  amt:6, rainbow:true },
  /* Chapter 8 (×8): power 7. Four pets, then the rainbow pet. */
  boo:     { ch:8, name:'Boo',            kind:'Baby Ghost',           type:'heal',  amt:7, mon:['ghost','#eef2ff'] },
  barney:  { ch:8, name:'Barney',         kind:'Baby Barnacle Crab',   type:'block', amt:7, mon:['crab','#7fc9b4'] },
  flipper: { ch:8, name:'Flipper',        kind:'Baby Seal',            type:'dmg',   amt:7 },
  squiddy: { ch:8, name:'Squiddy',        kind:'Baby Kraken',          type:'dmg',   amt:7, mon:['octo','#3fb08a'] },
  coral:   { ch:8, name:'Coral',          kind:'Rainbow Seahorse',     type:'heal',  amt:7, rainbow:true },
  /* Chapter 9 (×9): power 8. Four pets, then the rainbow pet. */
  mittens: { ch:9, name:'Mittens',        kind:'Baby Kitten',          type:'dmg',   amt:8, mon:['cat','#ffb36b'] },
  pumpkin: { ch:9, name:'Pumpkin',        kind:'Baby Pumpkin Slime',   type:'heal',  amt:8, mon:['slime','#ff9f1c'] },
  midnight:{ ch:9, name:'Midnight',       kind:'Baby Black Cat',       type:'block', amt:8, mon:['cat','#4a4266'] },
  luna:    { ch:9, name:'Luna',           kind:'Baby Moon Moth',       type:'dmg',   amt:8 },
  nova:    { ch:9, name:'Nova',           kind:'Rainbow Kitty',        type:'dmg',   amt:8, rainbow:true },
  /* Chapter 10 (×10): power 9. Four pets, then two rainbow pets. */
  leo:     { ch:10, name:'Leo',           kind:'Baby Lion',            type:'dmg',   amt:9 },
  shade:   { ch:10, name:'Shade',         kind:'Baby Shadow Slime',    type:'heal',  amt:9, mon:['slime','#7b6be0'] },
  tusk:    { ch:10, name:'Tusk',          kind:'Baby Elephant',        type:'block', amt:9 },
  biscuit: { ch:10, name:'Biscuit',       kind:'Royal Corgi Puppy',    type:'dmg',   amt:9 },
  majesty: { ch:10, name:'Majesty',       kind:'Rainbow Alicorn',      type:'heal',  amt:9, rainbow:true },
  roary:   { ch:10, name:'Roary',         kind:'Rainbow Lion',         type:'dmg',   amt:9, rainbow:true },
  /* Trail friends who can stay for good (Jonathan, Dec 13). Never hatch from eggs. Not in the save code yet. */
  gus:       { ch:4, trail:true, name:'Gus',       kind:'Goat',           type:'dmg',   amt:3 },
  pepper:    { ch:4, trail:true, name:'Pepper',    kind:'Baby Goat',      type:'block', amt:3 },
  sprinkles: { ch:4, trail:true, name:'Sprinkles', kind:'Little Unicorn', type:'heal',  amt:3 },
  /* Jonathan's painted minis (Dec 13). Found on the trail like the others; they grow with their level. */
  kit:   { ch:1,  name:'Kit',   kind:'Kitten',          type:null },
  mew:   { ch:1,  name:'Mew',   kind:'Wing Kitten',     type:null },
  nub:   { ch:1,  name:'Nub',   kind:'Baby Mushroom',   type:null },
  cap:   { ch:2,  name:'Cap',   kind:'Mushroom',        type:'heal',  amt:1 },
  nutty: { ch:2,  name:'Nutty', kind:'Squirrel',        type:'dmg',   amt:1 },
  star:  { ch:3,  name:'Star',  kind:'Deer',            type:'heal',  amt:2 },
  spot:  { ch:3,  name:'Spot',  kind:'Big Mushroom',    type:'block', amt:2 },
  bo:    { ch:3,  name:'Bo',    kind:'Badger',          type:'block', amt:2 },
  red:   { ch:4,  name:'Red',   kind:'Fox',             type:'dmg',   amt:3 },
  zoom:  { ch:4,  name:'Zoom',  kind:'Flying Squirrel', type:'heal',  amt:3 },
  flap:  { ch:5,  name:'Flap',  kind:'Wing Badger',     type:'block', amt:4 },
  fern:  { ch:6,  name:'Fern',  kind:'Deer',            type:'heal',  amt:5 },
  moss:  { ch:6,  name:'Moss',  kind:'Moss Bear',       type:'block', amt:5 },
  mane:  { ch:7,  name:'Mane',  kind:'Wing Lion',       type:'dmg',   amt:6 },
  glow:  { ch:9,  name:'Glow',  kind:'Forest Beast',    type:'heal',  amt:8 },
  sunny: { ch:10, name:'Sunny', kind:'Gold Dragon',     type:'dmg',   amt:9 },
  /* Jonathan's spare painted friends (Dec 13). Friendly goblins are always friends, never bad guys. */
  daisy: { ch:1, name:'Daisy', kind:'Baby Deer',     type:null },
  pixie: { ch:2, name:'Pixie', kind:'Fairy',         type:'heal',  amt:1 },
  acorn: { ch:2, name:'Acorn', kind:'Owl',           type:'dmg',   amt:1 },
  hoo:   { ch:3, name:'Hoo',   kind:'Owl',           type:'dmg',   amt:2 },
  gem:   { ch:4, name:'Gem',   kind:'Crystal Owl',   type:'dmg',   amt:3 },
  hazel: { ch:5, name:'Hazel', kind:'Deer',          type:'heal',  amt:4 },
  scoop: { ch:5, name:'Scoop', kind:'Goblin Friend', type:'dmg',   amt:4 },
  apple: { ch:6, name:'Apple', kind:'Goblin Friend', type:'heal',  amt:5 },
  leaf:  { ch:7, name:'Leaf',  kind:'Leaf Deer',     type:'block', amt:6 },
  shine: { ch:8, name:'Shine', kind:'Glow Deer',     type:'heal',  amt:7 },
  grin:  { ch:4, trail:true, name:'Grin', kind:'Goblin Friend', type:'dmg', amt:3 },
};
const PET_IDS = Object.keys(PETS);

PET_IDS.forEach(id => { PETS[id].id = id; });
/* Jonathan's painted pets (Dec 13). A growth pet shows the look for its level: 1 is the baby, 10 the glowing legend.
   Pets level up from right answers while they help in a chapter and from love in Mini Care.
   Bigger means stronger: +1 power at levels 4, 7 and 10, and the pet is drawn bigger. */
const PAINT = {"deerA":[["images/deera-1.webp",100,94,0.58],["images/pic-1.webp",80,112,0.637],["images/pic-2.webp",69,112,0.694],["images/pic-3.webp",66,112,0.753],["images/pic-4.webp",67,112,0.8],["images/pic-5.webp",69,112,0.831],["images/pic-6.webp",73,112,0.867],["images/pic-7.webp",70,112,0.904],["images/pic-8.webp",70,112,0.935],["images/pic-9.webp",72,112,1.0]],"squirrel":[["images/squirrel-1.webp",69,67,0.58],["images/squirrel-2.webp",82,98,0.651],["images/pic-10.webp",103,112,0.688],["images/pic-11.webp",85,112,0.734],["images/pic-12.webp",97,112,0.757],["images/pic-13.webp",88,112,0.775],["images/pic-14.webp",79,112,0.814],["images/pic-15.webp",94,112,0.837],["images/pic-16.webp",89,112,0.89],["images/pic-17.webp",90,112,1.0]],"unicorn":[["images/unicorn-1.webp",87,80,0.58],["images/unicorn-2.webp",92,106,0.663],["images/pic-18.webp",90,112,0.714],["images/pic-19.webp",101,112,0.733],["images/pic-20.webp",89,112,0.784],["images/pic-21.webp",94,112,0.838],["images/pic-22.webp",88,112,0.882],["images/pic-23.webp",91,112,0.879],["images/pic-24.webp",87,112,0.962],["images/pic-25.webp",96,112,1.0]],"owl":[["images/owl-1.webp",59,68,0.58],["images/owl-2.webp",70,95,0.662],["images/pic-26.webp",71,112,0.726],["images/pic-27.webp",76,112,0.729],["images/pic-28.webp",71,112,0.76],["images/pic-29.webp",131,112,0.775],["images/pic-30.webp",67,112,0.83],["images/pic-31.webp",110,112,0.842],["images/pic-32.webp",99,112,0.942],["images/pic-33.webp",108,112,1.0]],"deerB":[["images/deerb-1.webp",85,47,0.58],["images/deerb-2.webp",90,112,0.704],["images/pic-34.webp",78,112,0.741],["images/pic-35.webp",70,112,0.799],["images/pic-36.webp",68,112,0.843],["images/pic-37.webp",71,112,0.881],["images/pic-38.webp",75,112,0.9],["images/pic-39.webp",72,112,0.936],["images/pic-40.webp",77,112,0.958],["images/pic-41.webp",76,112,1.0]],"bear":[["images/bear-1.webp",78,46,0.58],["images/bear-2.webp",69,96,0.678],["images/pic-42.webp",98,97,0.68],["images/pic-43.webp",97,111,0.707],["images/pic-44.webp",92,112,0.736],["images/pic-45.webp",104,112,0.752],["images/pic-46.webp",88,112,0.807],["images/pic-47.webp",85,112,0.859],["images/pic-48.webp",81,112,0.904],["images/pic-49.webp",73,112,1.0]],"frog":[["images/frog-1.webp",125,92,0.58],["images/pic-50.webp",113,112,0.751],["images/pic-51.webp",117,112,0.72],["images/pic-52.webp",126,112,0.777],["images/pic-53.webp",123,112,0.881],["images/pic-54.webp",140,101,0.782],["images/pic-55.webp",135,112,0.938],["images/pic-56.webp",140,108,0.886],["images/pic-57.webp",126,112,0.953],["images/pic-58.webp",133,112,1.0]],"dragon":[["images/dragon-1.webp",116,112,0.587],["images/pic-59.webp",105,112,0.58],["images/pic-60.webp",119,112,0.665],["images/pic-61.webp",118,112,0.764],["images/pic-62.webp",132,112,0.81],["images/pic-63.webp",131,112,0.816],["images/pic-64.webp",138,112,0.882],["images/pic-65.webp",140,102,0.934],["images/pic-66.webp",140,104,0.967],["images/pic-67.webp",140,102,1.0]],"hedgehog":[["images/hedgehog-1.webp",129,112,1]],"badger":[["images/badger-1.webp",109,112,1]],"fox":[["images/fox-1.webp",128,112,1]],"flysq":[["images/flysq-1.webp",118,112,1]],"mossbear":[["images/mossbear-1.webp",127,112,1]],"beast":[["images/beast-1.webp",104,112,1]],"kit":[["images/kit-1.webp",56,50,1]],"mew":[["images/mew-1.webp",94,80,1]],"nub":[["images/nub-1.webp",65,76,1]],"cap":[["images/cap-1.webp",74,82,1]],"spot":[["images/spot-1.webp",98,112,1]],"mane":[["images/mane-1.webp",140,102,1]],"phoenix":[["images/phoenix-1.webp",140,111,1]],"flap":[["images/flap-1.webp",140,109,1]],"gdragon":[["images/gdragon-1.webp",119,112,1]],"pony":[["images/pony-1.webp",80,112,1]],"turtle":[["images/turtle-1.webp",140,86,1]],"slime_pink":[["images/slime_pink-1.webp",130,112,1]],"slime_blue":[["images/slime_blue-1.webp",140,104,1]],"slime_yellow":[["images/slime_yellow-1.webp",103,74,1]],"slime_green":[["images/slime_green-1.webp",59,71,1]]};
Object.assign(PAINT, {"daisy": [["images/daisy-1.webp", 87, 112, 1]], "acorn": [["images/acorn-1.webp", 81, 112, 1]], "hazel": [["images/hazel-1.webp", 74, 112, 1]], "leaf": [["images/leaf-1.webp", 84, 112, 1]], "gem": [["images/gem-1.webp", 83, 112, 1]], "shine": [["images/shine-1.webp", 78, 112, 1]], "pixie": [["images/pixie-1.webp", 57, 62, 1]], "hoo": [["images/hoo-1.webp", 78, 94, 1]], "grin": [["images/grin-1.webp", 111, 110, 1]], "scoop": [["images/scoop-1.webp", 99, 112, 1]], "apple": [["images/apple-1.webp", 107, 112, 1]]});
/* Jonathan's painted minis and trail friends (Dec 14). */
Object.assign(PAINT, {"pp_batty":[["images/pp_batty-1.webp",180,136,1]],"pp_glint":[["images/pp_glint-1.webp",160,180,1]],"pp_pip":[["images/pp_pip-1.webp",180,151,1]],"pp_boulder":[["images/pp_boulder-1.webp",164,180,1]],"pp_shimmer":[["images/pp_shimmer-1.webp",158,180,1]],"pp_aurora":[["images/pp_aurora-1.webp",180,173,1]],"pp_gus":[["images/pp_gus-1.webp",155,180,1]],"pp_pepper":[["images/pp_pepper-1.webp",179,180,1]],"pp_dot":[["images/pp_dot-1.webp",180,136,1]],"pp_buzz":[["images/pp_buzz-1.webp",176,180,1]],"pp_glim":[["images/pp_glim-1.webp",160,180,1]],"pp_prism":[["images/pp_prism-1.webp",180,166,1]],"pp_squeak":[["images/pp_squeak-1.webp",167,180,1]],"pp_finn":[["images/pp_finn-1.webp",180,114,1]],"pp_inky":[["images/pp_inky-1.webp",180,170,1]],"pp_starla":[["images/pp_starla-1.webp",180,175,1]],"pp_splash":[["images/pp_splash-1.webp",180,122,1]],"pp_zippy":[["images/pp_zippy-1.webp",180,179,1]],"pp_petal":[["images/pp_petal-1.webp",180,154,1]],"pp_goldie":[["images/pp_goldie-1.webp",180,170,1]],"pp_blossom":[["images/pp_blossom-1.webp",179,180,1]],"pp_comet":[["images/pp_comet-1.webp",178,180,1]],"pp_nimbus":[["images/pp_nimbus-1.webp",180,144,1]],"pp_nimbus_old":[["images/pp_nimbus_old-1.webp",180,132,1]],"pp_zap":[["images/pp_zap-1.webp",180,128,1]],"pp_fluff":[["images/pp_fluff-1.webp",180,133,1]],"pp_talon":[["images/pp_talon-1.webp",180,147,1]],"pp_boo":[["images/pp_boo-1.webp",173,180,1]],"pp_barney":[["images/pp_barney-1.webp",180,145,1]],"pp_flipper":[["images/pp_flipper-1.webp",180,143,1]],"pp_squiddy":[["images/pp_squiddy-1.webp",172,180,1]],"pp_coral":[["images/pp_coral-1.webp",98,180,1]],"pp_mittens":[["images/pp_mittens-1.webp",162,180,1]],"pp_pumpkin":[["images/pp_pumpkin-1.webp",180,161,1]],"pp_midnight":[["images/pp_midnight-1.webp",148,180,1]],"pp_luna":[["images/pp_luna-1.webp",180,134,1]],"pp_nova":[["images/pp_nova-1.webp",180,164,1]],"pp_nova_old":[["images/pp_nova_old-1.webp",168,180,1]],"pp_leo":[["images/pp_leo-1.webp",156,180,1]],"pp_shade":[["images/pp_shade-1.webp",180,145,1]],"pp_tusk":[["images/pp_tusk-1.webp",180,169,1]],"pp_biscuit":[["images/pp_biscuit-1.webp",149,180,1]],"pp_majesty":[["images/pp_majesty-1.webp",171,180,1]],"pp_roary":[["images/pp_roary-1.webp",178,180,1]],"pp_roary_old":[["images/pp_roary_old-1.webp",166,180,1]],"pp_bun":[["images/pp_bun-1.webp",162,180,1]],"pp_pinchy":[["images/pp_pinchy-1.webp",180,138,1]],"pp_bubbles":[["images/pp_bubbles-1.webp",150,180,1]],"pp_pebble":[["images/pp_pebble-1.webp",152,180,1]],"pp_sparkle":[["images/pp_sparkle-1.webp",180,168,1]]});
const PET_PAINT = { hoot:'owl', hop:'frog', twinkle:'unicorn', ember:'dragon', honey:'bear', prickle:'hedgehog', sprinkles:'pony', shelly:'turtle', iris:'phoenix',
  kit:'kit', mew:'mew', nub:'nub', cap:'cap', nutty:'squirrel', star:'deerA', spot:'spot', bo:'badger', red:'fox', zoom:'flysq', flap:'flap',
  fern:'deerB', moss:'mossbear', mane:'mane', glow:'beast', sunny:'gdragon',
  daisy:'daisy', pixie:'pixie', acorn:'acorn', hoo:'hoo', gem:'gem', hazel:'hazel', scoop:'scoop', apple:'apple', leaf:'leaf', shine:'shine', grin:'grin',
  batty:'pp_batty', glint:'pp_glint', pip:'pp_pip', boulder:'pp_boulder', shimmer:'pp_shimmer', aurora:'pp_aurora', gus:'pp_gus', pepper:'pp_pepper', dot:'pp_dot', buzz:'pp_buzz', glim:'pp_glim', prism:'pp_prism', squeak:'pp_squeak', finn:'pp_finn', inky:'pp_inky', starla:'pp_starla', splash:'pp_splash', zippy:'pp_zippy', petal:'pp_petal', goldie:'pp_goldie', blossom:'pp_blossom', comet:'pp_comet', nimbus:'pp_nimbus', zap:'pp_zap', fluff:'pp_fluff', talon:'pp_talon', boo:'pp_boo', barney:'pp_barney', flipper:'pp_flipper', squiddy:'pp_squiddy', coral:'pp_coral', mittens:'pp_mittens', pumpkin:'pp_pumpkin', midnight:'pp_midnight', luna:'pp_luna', nova:'pp_nova', leo:'pp_leo', shade:'pp_shade', tusk:'pp_tusk', biscuit:'pp_biscuit', majesty:'pp_majesty', roary:'pp_roary', bun:'pp_bun', pinchy:'pp_pinchy', bubbles:'pp_bubbles', pebble:'pp_pebble', sparkle:'pp_sparkle' };
/* Pets face the bad guys (to the right), so pictures that look left are flipped. */
const PAINT_FLIP = { pony:1, turtle:1, phoenix:1, flap:1, mane:1, gdragon:1, hedgehog:1, beast:1, flysq:1, mossbear:1, kit:1, dragon:[6, 7], bear:[0], pixie:1, grin:1, leaf:1, pp_glint:1, pp_shimmer:1, pp_gus:1, pp_pepper:1, pp_glim:1, pp_splash:1, pp_blossom:1, pp_comet:1, pp_fluff:1, pp_flipper:1, pp_coral:1, pp_tusk:1, pp_majesty:1, pp_sparkle:1 };
const LV_AT = [0, 4, 10, 18, 28, 40, 55, 72, 92, 115];
const petXP = id => (typeof S !== 'undefined' && S && S.plv && S.plv[id]) || 0;
const petLv = id => LV_AT.reduce((l, n, i) => petXP(id) >= n ? i + 1 : l, 1);
const petBonus = id => { const l = petLv(id); return (l >= 4 ? 1 : 0) + (l >= 7 ? 1 : 0) + (l >= 10 ? 1 : 0); };
const petAmt = p => (p.amt || 0) + petBonus(p.id);
const lvTag = id => (typeof S !== 'undefined' && S && S.pets && S.pets.includes(id)) ? ` <span class="lvtag">Lv ${petLv(id)}</span>` : '';
/* Dec 16 (Jonathan: "ground pets shouldn't hover or float"): how each mini moves. f = flies, b = flies with fast wings,
   s = drifts or swims, j = slime jiggle; everyone else walks on the ground. Owl and squirrel fly only in their flying looks. */
const PET_MOVE = { iris:'f', talon:'f', glint:'f', pixie:'b', batty:'b', zap:'b', buzz:'b', glim:'b', prism:'b', zippy:'b', petal:'b', blossom:'b', luna:'b',
  nimbus:'s', boo:'s', bubbles:'s', finn:'s', splash:'s', coral:'s', pip:'j', goldie:'j', pumpkin:'j', shade:'j' };
const PET_FLY_LV = { hoot:[5, 7, 8, 9], nutty:[6] };
const petMove = (id, fi) => PET_MOVE[id] || (PET_FLY_LV[id] && PET_FLY_LV[id].includes(fi) ? 'f' : 'g');
function paintSVG(id){
  const key = PET_PAINT[id], arr = PAINT[key], lv = petLv(id);
  const fi = arr.length > 1 ? Math.min(arr.length, lv) - 1 : 0, f = arr[fi], fl = PAINT_FLIP[key];
  const flip = fl === 1 || (Array.isArray(fl) && fl.includes(fi));
  const k = arr.length > 1 ? .7 + .3 * f[3] : .82 + .02 * (lv - 1);
  const W = +(100 * k).toFixed(1), x = +((100 - W) / 2).toFixed(1), y = +(100 - W).toFixed(1);
  const img = `<image href="${f[0]}" x="${x}" y="${y}" width="${W}" height="${W}" preserveAspectRatio="xMidYMax meet"/>`;
  const pd = -([...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 27) / 10;
  const glow = ` style="--pd:${pd}s${lv >= 7 && arr.length === 1 ? `;filter:drop-shadow(0 0 ${lv - 5}px #fff3a6)` : ''}"`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="paint pm mv-${petMove(id, fi)}"${glow}>${flip ? `<g transform="translate(100 0) scale(-1 1)">${img}</g>` : img}</svg>`;
}
/* A right answer (or love in Mini Care) helps a pet grow. */
function petGrow(n, id){
  if (!id || !PETS[id] || !S.pets.includes(id)) return;
  if (!S.plv || typeof S.plv !== 'object') S.plv = {};
  const before = petLv(id);
  S.plv[id] = Math.min(9999, petXP(id) + n);
  const after = petLv(id);
  if (after <= before) return;
  const p = PETS[id];
  toast(`${p.name} grew to level ${after}!${petBonus(id) > (before >= 4 ? 1 : 0) + (before >= 7 ? 1 : 0) + (before >= 10 ? 1 : 0) ? ' Stronger now!' : ''}`);
  try { SFX.love(); } catch(e){}
  const pf = document.getElementById('petF');
  if (pf && run && run.pet === id){
    const sv = pf.querySelector('svg'); if (sv) sv.outerHTML = petSVG(id);
    pf.className = pf.className.replace(/\bs\d+\b/, petSize(id));
  }
}
/* Painted slimes for Chapter 1 (Jonathan's picture). Bigger slime = more health. */
const SLIME_PAINT = { 'Green Slime':'slime_green', 'Blue Slime':'slime_blue', 'Pink Slime':'slime_pink', 'Gold Slime':'slime_yellow' };
function slimePic(m){
  const key = m && m.kind === 'slime' && !m.boss && !m.big && SLIME_PAINT[m.name];
  if (!key || !PAINT[key]) return '';
  const f = PAINT[key][0];
  let H = Math.min(132, 92 + Math.max(0, (m.hp || 16) - 16) * 3), W = H * f[1] / f[2];
  if (W > 176){ H *= 176 / W; W = 176; }
  return `<svg viewBox="0 0 200 200" aria-hidden="true">${shadow(Math.max(30, W * .42), .26)}<image href="${f[0]}" x="${(100 - W / 2).toFixed(1)}" y="${(193 - H).toFixed(1)}" width="${W.toFixed(1)}" height="${H.toFixed(1)}" preserveAspectRatio="xMidYMax meet"/></svg>`;
}
function powerText(id){
  const p = PETS[id];
  if (p.type === 'dmg')   return `+${petAmt(p)} damage. Add ${petAmt(p)} to your attack answer.`;
  if (p.type === 'heal')  return `Heals ${petAmt(p)}. Add ${petAmt(p)} to your health.`;
  if (p.type === 'block') return `Blocks ${petAmt(p)}. Subtract ${petAmt(p)} from the monster’s hit.`;
  if (p.rainbow) return 'The rare rainbow pet! It sparkles and cheers. No power yet.';
  return 'A tiny friend who cheers you on. No power yet.';
}
/* One chapter per weapon. 'big' = tough monster mid-chapter; 'boss' = the mini-boss that ends it.
   'bg' switches the scenery mid-chapter; 'enter' shows a short story card before that fight. */
const ZONES = [
  { id:'meadow', num:1, title:'The Slime Problem', name:'Slime Meadow', best:1, prize:'cutlass',
    intro:['Oh no! Slimes are bouncing all over the royal garden and gobbling up the cabbages.',
           'King Patrick grabs his Little Dagger. It is small, but every hero starts somewhere!',
           'Clear the meadow and find out where the slimes are coming from.'],
    outro:'Big Bloop pops with a giant SPLORT! Something shiny was stuck inside his goo. It is a pirate’s Cutlass!',
    monsters:[
    { name:'Green Slime', kind:'slime', color:'#6fd36b', hp:16, atk:1, say:'Blorp! These cabbages are YUMMY!' },
    { name:'Blue Slime',  kind:'slime', color:'#5bb8ff', hp:20, atk:1, say:'You can’t catch me! Bloop bloop!' },
    { name:'Pink Slime',  kind:'slime', color:'#ff8fc8', hp:24, atk:1, say:'We just follow the Big Boss Slime!' },
    { name:'Gold Slime',  kind:'slime', color:'#ffd23f', hp:28, atk:1, say:'Big Bloop lives by the old well. Don’t go there!' },
    { name:'Big Bloop',   kind:'slime', img:'pt_bigbloop', color:'#a46bff', hp:48, atk:2, boss:true, say:'I am BIG BLOOP! This meadow belongs to the slimes now!' },
  ]},
  { id:'woods', num:2, title:'The Stolen Pie Recipe', name:'Goblin Woods & Mushroom Hollow', best:2, prize:'trident',
    intro:['The royal baker is crying. Goblins stole the Super Secret Pie Recipe!',
           'Their muddy footprints lead into the Goblin Woods. Time to try out the new Cutlass.'],
    outro:'Grandpa Toadstool stops sneezing spores and hands back the pie recipe. To say sorry, he pulls a glowing Trident out from his roots. It once belonged to the Sea King! Back home, the baker makes pies for everyone.',
    monsters:[
    { name:'Tiny Goblin',   kind:'goblin', img:'tiny', color:'#86c95a', hp:36, atk:1, bg:'woods', say:'Halt! No kings in the woods! Poke poke!' },
    { name:'Pot Hat Goblin', kind:'goblin', img:'pothat', color:'#5fb39a', hp:44, atk:2, bg:'woods', say:'My pot is my hat! Bonk!' },
    { name:'Chief Grub', kind:'goblin', img:'chief', color:'#9cc43a', hp:70, atk:2, big:true, bg:'woods', say:'Grub wants PIE! You can’t have the recipe back!' },
    { name:'Spore Shroom',  kind:'shroom', img:'pt_spore', color:'#ff5a5a', hp:44, atk:2, bg:'hollow',
      enter:'Chief Grub gives up and points down the path: “I traded the recipe to Grandpa Toadstool!” King Patrick marches into Mushroom Hollow, where purple spores are making everyone sleepy.',
      say:'Achoo! Grandpa Toadstool told us to make everyone sleepy!' },
    { name:'Purple Shroom', kind:'shroom', img:'pt_purpleshroom', color:'#b47bff', hp:52, atk:2, bg:'hollow', say:'The spores make Grandpa grumpy. Please help him!' },
    { name:'Grandpa Toadstool', kind:'shroom', img:'pt_grandpa', color:'#7d5cf0', hp:90, atk:2, boss:true, bg:'hollow', say:'Harrumph! Who woke me from my 100-year nap? The recipe is MINE!' },
  ]},
  { id:'coast', num:3, title:'Captain Pinch’s Treasure', name:'Coral Coast', best:3, prize:'hammer',
    intro:['A message in a bottle washes up: “HELP! Captain Pinch took over the beach!”',
           'With the Trident of the Tides in hand, King Patrick heads for the shore.'],
    outro:'Captain Pinch gives up and shares his treasure with the whole kingdom. King Patrick wins the Royal Trophy! At the very bottom of the chest is a hammer with a lucky four-leaf clover on it. Then the trophy starts to glow and points toward the mountains…',
    monsters:[
    { name:'Snappy Crab',     kind:'crab', img:'pt_snappy',   color:'#ff7a45', hp:60, atk:2, say:'Pinch pinch! This sand is OURS!' },
    { name:'Puff the Puffer', kind:'puffer', img:'pt_puff', color:'#ffd23f', hp:64, atk:2, say:'Don’t make me puff up! …Too late!' },
    { name:'Wobble Jelly',    kind:'jelly', img:'pt_wobble',  color:'#c58bff', hp:68, atk:2, say:'Wibble wobble, I’m a jelly in trouble!' },
    { name:'Little Crab',     kind:'crab', img:'pt_little',   color:'#ff9f6b', hp:72, atk:2, say:'The treasure is buried by the big rock!' },
    { name:'Pink Jelly',      kind:'jelly', img:'pt_pinkjelly',  color:'#ff8fc8', hp:76, atk:2, say:'The Captain says jellies get treasure too!' },
    { name:'Mega Puff',       kind:'puffer', img:'pt_megapuff', color:'#ffb347', hp:80, atk:3, say:'I’m the BIGGEST puffer in the sea! Puff puff!' },
    { name:'Captain Pinch',   kind:'crab', img:'pt_pinch',   color:'#e8443a', hp:150, atk:3, boss:true, say:'Arr! Captain Pinch never gives up his treasure!' },
  ]},
  { id:'caves', num:4, title:'The Stolen Rainbows', name:'Crystal Caves', best:4, prize:'starfish',
    intro:['The Royal Trophy is glowing and pointing at the mountains. All the rainbows in the kingdom have gone gray!',
           'Deep in the Crystal Caves, a grumpy dragon is hoarding every rainbow for himself.',
           'King Patrick lifts the Four-Leaf Clover Hammer. Time to bring the colors back!'],
    outro:'The Glitter Wyrm lets the rainbows go, and colors burst across the whole sky! He was only lonely in the dark. Now he shines rainbows over the castle every morning, and King Patrick wins the Rainbow Crown! In the bottom of the rainbow nest is a sparkly blade shaped like a starfish. One rainbow points out to sea…',
    monsters:[
    { name:'Crystal Bat',     kind:'bat', img:'pt_crystalbat',    color:'#8a7cf0', hp:80,  atk:3, say:'Squeak! No kings in the dark caves!' },
    { name:'Sling Goblin',    kind:'goblin', img:'sling', color:'#9aa6c4', hp:88,  atk:3, say:'Zing! I shoot rocks with my sling!' },
    { name:'Spy Goblin',      kind:'goblin', img:'spy', color:'#b47bff', hp:92,  atk:3, say:'I spy a king! The gems are MINE!' },
    { name:'Big Thud', kind:'goblin', img:'barrel', color:'#7f8fb3', hp:140, atk:4, big:true, say:'THUD guards the dragon! THUD SMASH!' },
    { name:'Twinkle Bat',     kind:'bat', img:'pt_twinklebat',    color:'#ff8fc8', hp:96,  atk:3, say:'The dragon keeps the rainbows in his crystal nest!' },
    { name:'Gem Slime',       kind:'slime', img:'pt_gemslime',  color:'#5bd8ff', hp:100, atk:3, say:'I ate a crystal and now I sparkle! Bloop!' },
    { name:'Glitter Wyrm',    kind:'wyrm', img:'pt_glitterwyrm',   color:'#7d5cf0', hp:220, atk:4, boss:true, say:'RAWR! The rainbows are MINE! It’s so dark down here without them!' },
  ]},
  { id:'reef', num:5, title:'The Missing Pearls', name:'Starfish Reef & Deep Dark Cave', best:5, prize:'axe',
    intro:['The mermaids of Starfish Reef are sad. All their glowing pearls are gone, and the whole sea has gone dark!',
           'Someone with lots of wiggly arms has been sneaking the pearls away into a deep, dark cave.',
           'King Patrick holds up the Starfish Blade. Time to dive in!'],
    outro:'Queen Inkabelle gives back every pearl. She only wanted night-lights for her dark cave, so the mermaids give her a glowing jellyfish lamp. At the bottom of her treasure pile is a golden axe, dripping with honey! A tiny bee buzzes out: “Help! Wasps took over our hive!”',
    monsters:[
    { name:'Bubble Jelly',    kind:'jelly', img:'pt_bubble',  color:'#7fe0ff', hp:100, atk:4, bg:'reef', say:'Bloop! The pearls were shiny, so we gave them away!' },
    { name:'Spiky Puffer',    kind:'puffer', img:'pt_spiky', color:'#9be07a', hp:105, atk:4, bg:'reef', say:'Puff! Nobody swims past ME!' },
    { name:'Hermit Crab',     kind:'crab', img:'pt_hermit',   color:'#ffb36b', hp:110, atk:4, bg:'reef', say:'Snip snip! The Queen lives down in the deep cave!' },
    { name:'Sergeant Snip',   kind:'crab', img:'pt_snip',   color:'#c94bd6', hp:170, atk:5, big:true, bg:'reef', say:'Halt! Sergeant Snip guards the way to the Queen!' },
    { name:'Glow Jelly',      kind:'jelly', img:'pt_glow',  color:'#ffe36b', hp:115, atk:4, bg:'deep',
      enter:'Sergeant Snip lets King Patrick pass. Down, down, down he swims into the Deep Dark Cave, where only glowing jellies light the way.',
      say:'Wibble! It’s so dark down here, we glow to see!' },
    { name:'Pearl Puffer',    kind:'puffer', img:'pt_pearl', color:'#ffc8e6', hp:120, atk:4, bg:'deep', say:'I swallowed a pearl by mistake! Hic!' },
    { name:'Queen Inkabelle', kind:'octo', img:'pt_inkabelle',   color:'#9b5cf0', hp:280, atk:5, boss:true, bg:'deep', say:'Eight arms need LOTS of pearls! They light up my cave!' },
  ]},
  { id:'hive', num:6, title:'The Honey Heist', name:'Honeycomb Hills & Giant Hive', best:6, prize:'bow',
    intro:['The bees of Honeycomb Hills need help! Grumpy wasps chased them out of their giant hive and are gobbling up all the honey.',
           'No honey means no honey cakes for the royal feast!',
           'King Patrick lifts the Honeycomb Axe. Bzzz, let’s go!'],
    outro:'Queen Waspina’s crown falls off and she starts to cry. She never learned how to make honey! The bees teach the wasps, and now they all share. The royal feast has honey cakes for everyone, and King Patrick wins the Golden Honey Medal! Tucked in the medal box is a shimmering bow with all seven colors of the rainbow. Then, high above, the thunder starts to rumble…',
    monsters:[
    { name:'Wasp Scout',      kind:'bee', img:'pt_waspscout',    color:'#ffb000', hp:125, atk:5, bg:'hive', say:'Bzzt! No kings near OUR hive!' },
    { name:'Honey Slime',     kind:'slime', img:'pt_honeyslime',  color:'#ffc93c', hp:130, atk:5, bg:'hive', say:'Blorp! I fell in the honey and now I’m STICKY!' },
    { name:'Buzzy Wasp',      kind:'bee', img:'pt_buzzy',    color:'#ff7a45', hp:135, atk:5, bg:'hive', say:'Bzz bzz! The honey is all ours now!' },
    { name:'General Stinger', kind:'bee', img:'pt_general',    color:'#e0443a', hp:210, atk:6, big:true, bg:'hive', say:'ATTEN-TION! General Stinger guards the hive door!' },
    { name:'Lamp Goblin',     kind:'goblin', img:'lamp', color:'#d9a441', hp:140, atk:5, bg:'hivein',
      enter:'General Stinger buzzes off. King Patrick climbs inside the giant hive, where everything is golden, warm and very, very sticky.',
      say:'I fix the hive. The wasps pay me in honey!' },
    { name:'Wasp Guard',      kind:'bee', img:'pt_guard',    color:'#c58bff', hp:145, atk:5, bg:'hivein', say:'Bzzt! The Queen is in the honey room!' },
    { name:'Queen Waspina',   kind:'bee', img:'pt_queenwasp',    color:'#ff4d6d', hp:330, atk:6, boss:true, bg:'hivein', say:'BZZZT! All the honey belongs to the Wasp Queen!' },
  ]},
  { id:'sky', num:7, title:'The Thunder Castle', name:'Cloud Kingdom & Thunder Castle', best:7, prize:'spear',
    intro:['Rumble rumble! A giant storm cloud is parked right over the kingdom, and it won’t stop raining on the royal picnic.',
           'Up in the Cloud Kingdom, grumpy King Thunderpuff is making all the storms.',
           'King Patrick grabs the Rainbow Bow. Up, up into the clouds!'],
    outro:'King Thunderpuff sneezes out one last raindrop and starts to giggle. He only made storms because his cloud castle was so gray! King Patrick paints it with rainbow arrows, and now the sun shines on the picnic. On the castle floor is a long spear with eight curly arms. Far below, a shipwreck is bubbling…',
    monsters:[
    { name:'Fluffy Cloud',    kind:'cloud', img:'pt_fluffy',  color:'#e9eefc', hp:145, atk:6, bg:'sky', say:'Puff puff! No sunshine allowed!' },
    { name:'Storm Bat',       kind:'bat', img:'pt_stormbat',    color:'#5b6fd6', hp:150, atk:6, bg:'sky', say:'Squeak! We fly in the thunder!' },
    { name:'Bow Goblin',      kind:'goblin', img:'bow', color:'#7fc4ff', hp:155, atk:6, bg:'sky', say:'Zip zip! My arrows fly up to the clouds!' },
    { name:'Thunderbolt Wyrm', kind:'wyrm', img:'pt_thunderwyrm',  color:'#ffc93c', hp:245, atk:7, big:true, bg:'sky', say:'ZAP! Nobody gets to the Thunder Castle!' },
    { name:'Hail Puffer',     kind:'puffer', img:'pt_hail', color:'#cfe8ff', hp:160, atk:6, bg:'storm',
      enter:'The Thunderbolt Wyrm zooms away. King Patrick hops from cloud to cloud right up to the Thunder Castle, where the sky is dark and rumbly.',
      say:'Puff! I’m full of icy hail!' },
    { name:'Frog Goblin',     kind:'goblin', img:'frog', color:'#8fa8d8', hp:165, atk:6, bg:'storm', say:'Hop hop! My big frog jumps to the top!' },
    { name:'King Thunderpuff', kind:'cloud', img:'pt_thunderpuff', color:'#7d86a8', hp:385, atk:7, boss:true, bg:'storm', say:'BOOM! I am King Thunderpuff, and I LOVE storms!' },
  ]},
  { id:'ship', num:8, title:'The Sunken Ship', name:'Shipwreck Bay & Kraken’s Lair', best:8, prize:'claws',
    intro:['Captain Pinch sends a message in a bottle: “HELP! A giant Kraken sank my ship, and ghost pirates took my map!”',
           'The ship is lying at the bottom of Shipwreck Bay, right next to the Kraken’s Lair.',
           'King Patrick holds up the Kraken Spear. Eight arms, ×8. Dive!'],
    outro:'The Kraken lets go of the ship with all eight arms. He was only trying to give it a hug! The ghost pirates say sorry, and everyone helps Captain Pinch float his ship back up. Inside the map case is a pair of sharp, sparkly cat claws. The map shows a spooky tower in a moonlit town…',
    monsters:[
    { name:'Ghost Pirate',    kind:'ghost', img:'pt_ghostpirate',  color:'#e4ecff', hp:165, atk:6, bg:'ship', say:'Boo! Arr! This ship is haunted now!' },
    { name:'Barnacle Crab',   kind:'crab', img:'pt_barnacle',   color:'#6fb3a0', hp:172, atk:6, bg:'ship', say:'Snip! I’m stuck to the ship forever!' },
    { name:'Angler Puffer',   kind:'puffer', img:'pt_angler', color:'#7a8be0', hp:178, atk:6, bg:'ship', say:'Puff! Follow my little light… hee hee!' },
    { name:'Captain Bones',   kind:'ghost', img:'pt_bones',  color:'#cfe0ff', hp:280, atk:7, big:true, bg:'ship', say:'Yo ho ho! Captain Bones guards the treasure map!' },
    { name:'Lantern Jelly',   kind:'jelly', img:'pt_lantern',  color:'#9be07a', hp:185, atk:6, bg:'lair',
      enter:'Captain Bones floats out of the way. King Patrick swims past the broken ship into the Kraken’s Lair. Huge wiggly arms are everywhere!',
      say:'Wibble! The Kraken is hiding in the dark!' },
    { name:'Shield Goblin',   kind:'goblin', img:'shield', color:'#4fb3a6', hp:192, atk:6, bg:'lair', say:'Clang! My big shield keeps me safe!' },
    { name:'The Kraken',      kind:'octo', img:'pt_kraken',   color:'#2f9e7a', hp:440, atk:7, boss:true, bg:'lair', say:'SPLOOSH! Eight arms are better than two!' },
  ]},
  { id:'town', num:9, title:'The Witch’s Cats', name:'Moonlit Town & Witch Tower', best:9, prize:'scepter',
    intro:['The moon is up, and the town is full of naughty cats knocking things off every table!',
           'They all live with Madame Whiskers, a cat witch at the top of the old tower.',
           'King Patrick puts on the Nine-Lives Cat Claws. Nine lives, ×9. Here, kitty kitty!'],
    outro:'Madame Whiskers drops her broom and purrs. Her cats were only bored, so King Patrick gives them a giant ball of yarn to play with. Then her crystal ball turns dark. A shadow is creeping toward King Patrick’s own castle! She gives him a golden scepter with ten shining jewels. “Hurry home, Your Majesty!”',
    monsters:[
    { name:'Alley Cat',       kind:'cat', img:'pt_alleycat',    color:'#ffa65c', hp:188, atk:7, bg:'town', say:'Mrrow! I knocked your crown off the table!' },
    { name:'Sword Goblin',    kind:'goblin', img:'sword', color:'#b47bff', hp:195, atk:7, bg:'town', say:'I have a sword AND a shield!' },
    { name:'Pumpkin Slime',   kind:'slime', img:'pt_pumpkin',  color:'#ff9f1c', hp:202, atk:7, bg:'town', say:'Blorp! I’m a slime AND a pumpkin!' },
    { name:'Big Tom',         kind:'cat', img:'pt_bigtom',    color:'#8a8fa8', hp:315, atk:8, big:true, bg:'town', say:'Hiss! Big Tom is the boss of this town!' },
    { name:'Spooky Ghost',    kind:'ghost', img:'pt_spooky',  color:'#f1e8ff', hp:208, atk:7, bg:'tower',
      enter:'Big Tom curls up for a nap. King Patrick climbs the twisty stairs of the Witch Tower, past bubbling pots and flickering candles.',
      say:'Ooooo! The witch is at the very top!' },
    { name:'Magic Goblin',    kind:'goblin', img:'magic', color:'#9f7ad6', hp:215, atk:7, bg:'tower', say:'I do magic too! Ding ding!' },
    { name:'Madame Whiskers', kind:'cat', img:'pt_whiskers',    color:'#6a4fb8', hp:495, atk:8, boss:true, bg:'tower', say:'Meow-ha-ha! My cats will knock over EVERYTHING!' },
  ]},
  { id:'shadow', num:10, title:'The Shadow King', name:'Shadow Castle & Throne Room', best:10, prize:'trophy',
    intro:['Oh no! A giant shadow has covered King Patrick’s castle, and it made shadow copies of every boss he ever beat!',
           'Sitting on the royal throne is the mysterious Shadow King.',
           'King Patrick lifts the Royal Scepter. Ten jewels, ×10. This is the biggest battle of all!'],
    outro:'The Shadow King shrinks smaller and smaller until he is just a tiny shadow. He was lonely and wanted to be a king too! King Patrick makes him the Royal Night-Light Keeper, and all the shadow monsters turn back into friends. The whole kingdom throws the biggest party ever, and King Patrick wins the Crown of Ten Jewels!',
    monsters:[
    { name:'Shadow Bloop',    kind:'slime', img:'pt_shadowbloop',  color:'#5a4f9a', hp:210, atk:7, bg:'shadow', say:'Blorp! I’m Big Bloop’s shadow!' },
    { name:'Shadow Grub',     kind:'goblin', img:'chief', tint:'shadow', color:'#5c6b8a', hp:218, atk:7, bg:'shadow', say:'Grub wants SHADOW pie!' },
    { name:'Shadow Pinch',    kind:'crab', img:'pt_shadowpinch',   color:'#6a4a8f', hp:226, atk:7, bg:'shadow', say:'Arr! Even my shadow loves treasure!' },
    { name:'Shadow Wyrm',     kind:'wyrm', img:'pt_shadowwyrm',   color:'#3f3a78', hp:350, atk:8, big:true, bg:'shadow', say:'RAWR! The Shadow King took ALL the light!' },
    { name:'Shadow Inkabelle', kind:'octo', img:'pt_shadowinka',  color:'#4a3f8f', hp:234, atk:7, bg:'throne',
      enter:'The Shadow Wyrm fades away. King Patrick marches through his own castle doors and into the dark throne room.',
      say:'Eight shadow arms! Wiggle wiggle!' },
    { name:'Shadow Waspina',  kind:'bee', img:'pt_shadowwasp',    color:'#5b4a8f', hp:242, atk:7, bg:'throne', say:'Bzzt! The Shadow King is on YOUR throne!' },
    { name:'The Shadow King', kind:'shadow', img:'pt_shadowking', color:'#2b2453', hp:550, atk:8, boss:true, bg:'throne', say:'Ha! I am the Shadow King! This castle is MINE now!' },
  ]},
];
/* Balance (Jonathan, Dec 6): every enemy has 20% more health and hits 3 times as hard as the numbers above. */
ZONES.forEach(z => z.monsters.forEach(m => { m.hp = Math.round(m.hp * 1.2); m.atk *= 3; }));


/* ---------------- exploring between fights (Jonathan, Dec 13) ----------------
   Before each bad guy, King Patrick walks a trail and picks a path. One path leads straight to the bad guy,
   the other to a find (treasure chest, candy, math-lock chest, coins to count, a healing spring or a trail friend),
   and then the bad guy. Every chapter still has exactly the same bad guys. Words stay short: Patrick reads at about a first-grade level. */
const chS = () => run ? Math.ceil(ZONES[run.zi].num / 2) : 1;   /* candy and friend power grows with the chapter */
/* Candy bag: kept in the normal save (S.candy), not in the save code. Add new candies at the end. */
const CANDY = {
  lolly:  { e:'🍭', name:'Lollipop',       heal:5,  w:30 },
  gummy:  { e:'🍬', name:'Power Candy',    atk:1,   w:20 },
  berry:  { e:'🍓', name:'Berry Gummy',    heal:10, w:18 },
  choco:  { e:'🍫', name:'Big Chocolate',  heal:20, atk:-2, w:10 },
  cookie: { e:'🍪', name:'Shield Cookie',  def:1,   w:12 },
  donut:  { e:'🍩', name:'Shield Donut',   def:2,   w:7 },
  cupcake:{ e:'🧁', name:'Shield Cupcake', def:3,   w:4 },
};
const CANDY_IDS = Object.keys(CANDY);
/* Pet treats (Dec 13): sold in the shop, fed to minis in Mini Care. Add new ones at the end. */
const TREATS = {
  bone:   { e:'🦴', name:'Pet Treat', full:35, love:6,  cost:6,  say:'Crunch, crunch! Yum!' },
  pcandy: { e:'🍡', name:'Pet Candy', full:20, fun:30, love:10, cost:12, say:'So sweet! I feel bouncy!' },
  cake:   { e:'🍰', name:'Pet Cake',  full:60, love:16, cost:20, say:'Cake! You are the best!' },
};
const TREAT_IDS = Object.keys(TREATS);
/* Trail friends: met once per chapter at most, help for 3 fights, then say goodbye. */
const FRIENDS = [
  { id:'goat',    pet:'gus',       keep:'candy', cls:'b-goat',    e:'🐐', name:'Gus',       kind:'little goat',    type:'hit',   amt:3, w:40, help:'bonks bad guys with his horns',
    hi:'Maa! I am Gus. Can I come with you?', bye:'Maa! Thank you, King Patrick! We bonked {n} together. You are my best friend. Bye bye!' },
  { id:'goat2',   pet:'pepper',    keep:'right', cls:'b-goat2',   e:'🐐', name:'Pepper',    kind:'baby goat',      type:'block', amt:3, w:25, help:'jumps in front of you to block hits',
    hi:'Meh-eh! I am Pepper. I want to help!', bye:'Meh-eh! Thank you, King Patrick! We beat {n}. I will miss you so much. Bye bye!' },
  { id:'unicorn', pet:'sprinkles', keep:'gold',  cls:'b-unicorn', e:'🦄', name:'Sprinkles', kind:'little unicorn', type:'heal',  amt:3, w:35, help:'heals you with rainbow sparkles',
    hi:'Hi! I am Sprinkles. I love sparkles. Can I help?', bye:'Thank you, King Patrick! We beat {n}. That was so much fun. Bye bye, my friend!' },
  { id:'goblin',  pet:'grin',      keep:'right', cls:'b-goblin',  e:'💚', name:'Grin',      kind:'nice goblin',    type:'hit',   amt:3, w:30, help:'throws apples at bad guys',
    hi:'Hi! I am Grin. I am a nice goblin! Can I help you?', bye:'Thank you, King Patrick! We beat {n}. Goblins and kings can be friends! Bye bye!' },
];
const FRIEND_FIGHTS = 3;
const KEEP_RIGHT = 5, KEEP_GOLD = 30;
/* How a trail friend can stay for good (Jonathan, Dec 13: candy on you, enough gold, or a mission). */
const keepGoal = f => f.keep === 'candy' ? `${f.name} loves candy! Have a candy at the end, and ${f.name} can stay.`
  : f.keep === 'right' ? `Get ${KEEP_RIGHT} right with ${f.name}. Then ${f.name} can stay!`
  : `Have ${KEEP_GOLD} gold at the end. Build ${f.name} a home, and ${f.name} can stay!`;
const canKeep = f => f.keep === 'candy' ? candyTotal() > 0 : f.keep === 'right' ? (f.right || 0) >= KEEP_RIGHT : S.gold >= KEEP_GOLD;
const friendPool = () => FRIENDS.filter(x => !S.pets.includes(x.pet));
function payKeep(f){
  if (f.keep === 'candy'){ const id = [...CANDY_IDS].sort((a, b) => CANDY[b].w - CANDY[a].w).find(k => (S.candy[k] || 0) > 0); if (id){ S.candy[id]--; if (!S.candy[id]) delete S.candy[id]; return CANDY[id].e; } }
  if (f.keep === 'gold'){ S.gold -= KEEP_GOLD; setGold(); }
  return '';
}
const PATHS = {
  meadow:[['🌻','Flower path'],['🪵','Log path'],['🌉','Bridge'],['🐇','Bunny hill']],
  woods:[['🌲','Dark trees'],['🍄','Mushroom path'],['🪨','Big rocks'],['🦉','Owl tree']],
  hollow:[['🍄','Mushroom path'],['🌲','Dark trees'],['🐸','Frog pond'],['🪨','Big rocks']],
  coast:[['🏖️','Sandy beach'],['🪨','Tide rocks'],['🐚','Shell path'],['⛵','Boat dock']],
  caves:[['💎','Gem tunnel'],['🕯️','Candle path'],['🪨','Rock tunnel'],['🦇','Bat cave']],
  reef:[['🐚','Shell path'],['🪸','Coral path'],['🫧','Bubble path'],['🐠','Fish path']],
  deep:[['🫧','Bubble path'],['🪸','Coral path'],['🐙','Dark cave'],['🐠','Fish path']],
  hive:[['🌼','Daisy path'],['🍯','Honey path'],['🐝','Buzzy path'],['🌳','Tree path']],
  hivein:[['🍯','Honey hall'],['🐝','Buzzy hall'],['🕳️','Wax tunnel'],['🌼','Flower room']],
  sky:[['☁️','Cloud path'],['🌈','Rainbow path'],['🪁','Kite path'],['⭐','Star path']],
  storm:[['⚡','Zap path'],['☁️','Cloud stairs'],['🌧️','Rain path'],['🌈','Rainbow path']],
  ship:[['⚓','Anchor path'],['🪸','Coral path'],['🫧','Bubble path'],['🗝️','Key door']],
  lair:[['🫧','Bubble path'],['🐙','Wiggly path'],['🪸','Coral path'],['🗝️','Key door']],
  town:[['🏠','House path'],['🎃','Pumpkin path'],['🌙','Moon path'],['🐈','Cat alley']],
  tower:[['🪜','Stairs'],['🕯️','Candle hall'],['🧹','Broom room'],['🚪','Old door']],
  shadow:[['🕯️','Candle hall'],['🚪','Big door'],['🪞','Mirror hall'],['🌑','Dark hall']],
  throne:[['🕯️','Candle hall'],['🚪','Big door'],['🪞','Mirror hall'],['👑','Gold hall']],
};
/* A real treasure chest (Jonathan, Dec 13: "should look like a chest with treasure, not a present"). Wood, gold bands, coins and gems. */
function chestSVG(open, locked){ return shade3D(chestFlat(open, locked), 'c'); }
function chestFlat(open, locked){
  const band = (x, y1, y2) => `<rect x="${x}" y="${y1}" width="7" height="${y2 - y1}" rx="1.5" fill="#e0b13a" stroke="#8a5a00" stroke-width="1.2"/>`;
  const rivets = (x, ys) => ys.map(y => `<circle cx="${x + 3.5}" cy="${y}" r="1.4" fill="#fff1b0"/>`).join('');
  const body = `<rect x="12" y="50" width="76" height="38" rx="4" fill="#9a5a2c" stroke="#4a260c" stroke-width="2.2"/>
    <path d="M13 62 H87 M13 75 H87" stroke="#6b3a17" stroke-width="1.6" fill="none"/>
    ${band(20, 50, 88)}${band(73, 50, 88)}${rivets(20, [55, 68, 82])}${rivets(73, [55, 68, 82])}
    <rect x="12" y="84" width="76" height="5" rx="2" fill="#e0b13a" stroke="#8a5a00" stroke-width="1.2"/>`;
  const plate = locked
    ? `<rect x="41" y="52" width="18" height="16" rx="3" fill="#c9ccd6" stroke="#4a4f63" stroke-width="1.6"/><path d="M45 52 V46 a5 5 0 0 1 10 0 V52" stroke="#4a4f63" stroke-width="3" fill="none"/><circle cx="50" cy="59" r="2.2" fill="#2b2f40"/><rect x="49.2" y="59" width="1.6" height="5" fill="#2b2f40"/>`
    : `<rect x="43" y="50" width="14" height="13" rx="2.5" fill="#ffd23f" stroke="#8a5a00" stroke-width="1.4"/><circle cx="50" cy="55" r="1.8" fill="#4a260c"/><rect x="49.2" y="55" width="1.6" height="4" fill="#4a260c"/>`;
  const shadow = `<ellipse cx="50" cy="91" rx="40" ry="5" fill="#000" opacity=".22"/>`;
  if (!open){
    const skull = `<g><path d="M41 27 L59 41 M59 27 L41 41" stroke="#f4efe0" stroke-width="3.2" stroke-linecap="round" fill="none"/><circle cx="50" cy="31" r="6.5" fill="#f4efe0" stroke="#4a260c" stroke-width="1"/><rect x="46.5" y="34" width="7" height="5" rx="1.5" fill="#f4efe0"/><circle cx="47.6" cy="31" r="1.7" fill="#2b1a0a"/><circle cx="52.4" cy="31" r="1.7" fill="#2b1a0a"/><path d="M48.5 38 V40 M50 38 V40 M51.5 38 V40" stroke="#4a260c" stroke-width=".8"/></g>`;
    const corners = [[12,50],[82,50],[12,82],[82,82]].map(([x,y]) => `<rect x="${x}" y="${y}" width="6" height="6" rx="1" fill="#5b6170" stroke="#2b2f40" stroke-width="1"/>`).join('');
    const lid = `<path d="M12 52 V38 Q12 20 50 20 Q88 20 88 38 V52 Z" fill="#b06a35" stroke="#4a260c" stroke-width="2.2"/>
      <path d="M14 36 Q50 26 86 36" stroke="#7a4219" stroke-width="1.4" fill="none"/>
      <path d="M20 52 V30 Q22 24 27 23 V52 Z" fill="#e0b13a" stroke="#8a5a00" stroke-width="1.2"/>
      <path d="M73 52 V23 Q78 24 80 30 V52 Z" fill="#e0b13a" stroke="#8a5a00" stroke-width="1.2"/>
      <rect x="11" y="48" width="78" height="5" rx="2" fill="#e0b13a" stroke="#8a5a00" stroke-width="1.2"/>`;
    const glint = locked ? '' : `<path d="M50 6 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#fff6c8" opacity=".9"/><path d="M78 12 l1.4 3.4 3.4 1.4 -3.4 1.4 -1.4 3.4 -1.4 -3.4 -3.4 -1.4 3.4 -1.4z" fill="#fff6c8" opacity=".8"/>`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${shadow}${body}${corners}${lid}${skull}${plate}${glint}</svg>`;
  }
  const coin = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#ffd23f" stroke="#b07d00" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="2.6" fill="none" stroke="#b07d00" stroke-width=".9"/>`;
  const gem = (x, y, c, s = 1) => `<polygon points="${x},${y - 6 * s} ${x + 5 * s},${y - 1 * s} ${x},${y + 6 * s} ${x - 5 * s},${y - 1 * s}" fill="${c}" stroke="#2b1f55" stroke-width="1"/><path d="M${x - 2 * s} ${y - 2 * s} l2 -2" stroke="#fff" stroke-width="1.2" opacity=".8"/>`;
  const lid = `<path d="M14 50 L18 16 Q50 6 82 16 L86 50 Z" fill="#7a4219" stroke="#4a260c" stroke-width="2.2"/>
    <path d="M18 46 L21 19 Q50 11 79 19 L82 46 Z" fill="#3a1e0e"/>
    <path d="M21 50 L24 17 H31 L28 50 Z" fill="#e0b13a" stroke="#8a5a00" stroke-width="1.2"/><path d="M72 50 L69 17 H76 L79 50 Z" fill="#e0b13a" stroke="#8a5a00" stroke-width="1.2"/>`;
  const glow = `<ellipse cx="50" cy="42" rx="38" ry="18" fill="#fff1a8" opacity=".45"/>`;
  const pile = `<path d="M14 52 Q20 36 32 38 Q40 28 50 32 Q60 26 68 36 Q80 34 86 52 Z" fill="#ffc93c" stroke="#b07d00" stroke-width="1.4"/>`
    + [[24,46],[34,40],[46,36],[58,35],[70,40],[78,47],[30,49],[62,46],[52,44],[40,47]].map(([x, y]) => coin(x, y)).join('')
    + gem(38, 34, '#ff4d6d') + gem(63, 31, '#5bb8ff', 1.1) + gem(52, 27, '#2fbf71', .9) + gem(75, 38, '#b47bff', .8)
    + `<circle cx="28" cy="38" r="2.2" fill="#fff" stroke="#c9ccd6" stroke-width=".8"/><circle cx="31.5" cy="36" r="2.2" fill="#fff" stroke="#c9ccd6" stroke-width=".8"/><circle cx="35" cy="35" r="2.2" fill="#fff" stroke="#c9ccd6" stroke-width=".8"/>`;
  const spill = coin(8, 86) + coin(92, 84) + gem(90, 74, '#ff4d6d', .8);
  const sparks = `<path d="M30 14 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z" fill="#fff6c8" opacity=".9"/><path d="M72 8 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#fff6c8" opacity=".9"/><path d="M88 28 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2z" fill="#fff6c8" opacity=".8"/>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${shadow}${lid}${glow}${pile}${body}${spill}${sparks}</svg>`;
}
const emo = e => `<svg viewBox="0 0 100 100" aria-hidden="true"><text x="50" y="84" font-size="84" text-anchor="middle">${e}</text></svg>`;
const wpick = list => { let t = list.reduce((a, x) => a + x[1], 0) * Math.random(); for (const x of list){ t -= x[1]; if (t <= 0) return x[0]; } return list[0][0]; };
const pickCandy = () => wpick(CANDY_IDS.map(id => [id, CANDY[id].w]));
const candyTotal = () => CANDY_IDS.reduce((a, id) => a + ((S.candy && S.candy[id]) || 0), 0);
function addCandy(id, n = 1){ if (!S.candy || typeof S.candy !== 'object') S.candy = {}; S.candy[id] = Math.min(99, (S.candy[id] || 0) + n); }
function candyText(id, s = chS()){
  const c = CANDY[id], t = [];
  if (c.heal) t.push(`+${c.heal * s} health`);
  if (c.atk) t.push(`${c.atk > 0 ? '+' : '−'}${Math.abs(c.atk) * s} attack`);
  if (c.def) t.push(`+${c.def * s} shield`);
  return t.join(', ');
}
function buffsInner(){
  if (!run) return '';
  const t = [];
  if (run.buffAtk) t.push(`<span class="${run.buffAtk < 0 ? 'bad' : ''}">⚔️ ${run.buffAtk > 0 ? '+' : '−'}${Math.abs(run.buffAtk)}</span>`);
  if (run.buffDef) t.push(`<span>🛡️ +${run.buffDef}</span>`);
  if (run.friend) t.push(`<span>${run.friend.e} ${run.friend.name}${run.friend.keep === 'right' ? ` ⭐${Math.min(run.friend.right || 0, KEEP_RIGHT)}/${KEEP_RIGHT}` : ''}</span>`);
  return t.join('');
}
function buffsUI(){ const b = $('#buffs'); if (b) b.innerHTML = buffsInner(); }
function updateKHP(){ const a = $('#khp'), n = $('#khpN'); if (a) a.style.width = (run.kingHp / maxHP() * 100) + '%'; if (n) n.textContent = `${run.kingHp}/${maxHP()}`; }
const buddyHTML = (arrive) => run && run.friend ? `<div class="fighter buddy ${run.friend.cls}${arrive ? ' arrive' : ''}" id="budF"><div class="bud-in"><div class="bud-face${PET_PAINT[run.friend.pet] ? ' bud-paint' : ''}">${friendArt(run.friend)}</div></div><i class="spk"></i><i class="spk"></i><i class="spk"></i></div>` : '';
const friendArt = f => PET_PAINT[f.pet] ? petSVG(f.pet) : emo(f.e);
const buddyBlock = () => run && run.friend && run.friend.type === 'block' ? run.friend.amt * chS() : 0;
const candyBtnHTML = () => { const n = candyTotal(); return n ? `<button class="candybtn" id="candyBtn"><span class="ce">🍬</span>Candy bag (${n})</button>` : ''; };
function bindCandyBtn(after){ const b = $('#candyBtn'); if (b) b.onclick = () => openCandy(after); }


/* Walking (Jonathan, Dec 13: more walking animation from scene to scene). The trail king gets swinging legs and arm,
   a step bounce, dust puffs, and the scenery slides past while he walks. */
function kingWalkSVG(wid){
  let k = kingSVG(wid);
  const leg = x => new RegExp(`<rect x="${x}" y="190"[^>]*/>`), boot = x => new RegExp(`<ellipse cx="${x}" cy="218"[^>]*/>`);
  const L = k.match(leg(82)), R = k.match(leg(104)), BL = k.match(boot(91)), BR = k.match(boot(117));
  if (L && R && BL && BR){
    k = k.replace(L[0], '').replace(R[0], '').replace(BL[0], '').replace(BR[0], '');
    k = k.replace(/(<path d="M74 130 Q70 196)/, `<g class="legL">${L[0]}${BL[0]}</g><g class="legR">${R[0]}${BR[0]}</g>$1`);
  }
  const A = k.match(/<ellipse cx="76" cy="154"[^>]*\/>/);
  if (A) k = k.replace(A[0], `<g class="armL">${A[0]}</g>`);
  return k;
}
const DECOR = {
  meadow:'🌳🌼🪨🌷', woods:'🌲🍄🌿🌲', hollow:'🍄🌿🍄🪨', coast:'🌴🐚🪨🌴', caves:'💎🪨💎🪨', reef:'🪸🐚🫧🪸', deep:'🫧🪸🫧🐚',
  hive:'🌻🌳🌼🌻', hivein:'🍯🌼🍯🌼', sky:'☁️⭐☁️🌈', storm:'☁️⚡☁️🌧️', ship:'🪸⚓🫧🪸', lair:'🫧🪸🫧🪸', town:'🏠🎃🏠🌙',
  tower:'🕯️🧹🕯️🪜', shadow:'🕯️🌑🕯️🪞', throne:'🕯️👑🕯️🪞',
};
const passbyHTML = bg => `<div class="passby" aria-hidden="true">${[...(DECOR[bg] || DECOR.meadow)].filter(c => c.codePointAt(0) > 255).map((e, i) =>
  `<i style="--d:${-i * 0.7}s;--b:${[3, 14, 6, 18][i % 4]}cqh;--z:${[11, 7, 9, 6][i % 4]}cqh">${e}</i>`).join('')}</div>
  <div class="dust" aria-hidden="true"><i></i><i></i><i></i></div>`;
async function walk(ms){
  const sc = $('#scene'); if (!sc) return;
  sc.classList.add('moving');
  if (sc.classList.contains('painted')) await pathWalk(ms); else await sleep(ms);
  const s2 = $('#scene'); if (s2) s2.classList.remove('moving');
}
/* The candy bag. In a chapter you can eat candy; at the castle you can only look. */
function openCandy(after){
  const eat = !!run, s = chS();
  const tiles = CANDY_IDS.filter(id => eat ? S.candy[id] > 0 : true).map(id => {
    const n = (S.candy && S.candy[id]) || 0;
    return `<button class="tile ctile ${n ? '' : 'empty'}" data-c="${id}" ${eat && n ? '' : 'tabindex="-1"'}><span class="cnt">${n}</span><div class="ce">${CANDY[id].e}</div><div class="nm">${CANDY[id].name}</div><div class="sub">${candyText(id, s)}</div></button>`;
  }).join('');
  openModal(`<h2>🍬 Candy bag</h2><p>${eat ? 'Tap a candy to eat it! Attack and shield last for this fight.' : 'Find candy on the trail or buy it in the shop. Eat it in a chapter with the candy bag button.'}</p>
    <div class="pickgrid">${tiles || '<p>No candy yet. Explore to find some!</p>'}</div><div class="btns"><button class="btn" id="cDone">Done</button></div>`, m => {
    $('#cDone').onclick = () => { closeModal(); after && after(); };
    if (eat) m.querySelectorAll('[data-c]').forEach(b => b.onclick = () => eatCandy(b.dataset.c, after));
  });
}
function eatCandy(id, after){
  const c = CANDY[id], s = chS();
  if (!run || !(S.candy[id] > 0)) return;
  if (c.heal && !(c.atk > 0) && !c.def && run.kingHp >= maxHP()){ toast('Your health is already full!'); return; }
  S.candy[id]--; save();
  const k = $('#kingF');
  if (c.heal){ const h = Math.min(c.heal * s, maxHP() - run.kingHp); run.kingHp += h; updateKHP(); if (h) floater(k, `+${h}`, 'heal'); }
  if (c.atk) run.buffAtk = (run.buffAtk || 0) + c.atk * s;
  if (c.def) run.buffDef = (run.buffDef || 0) + c.def * s;
  buffsUI(); SFX.heal(); anim(k, 'lunge', 560);
  toast(`${c.e} Yum! ${candyText(id, s)}`);
  if (candyTotal()) openCandy(after); else { closeModal(); after && after(); }
}

/* Trail screen: same stage as a fight, with a trail on the ground and a spot where finds and bad guys pop up. */
const TRAIL_ART = { walk:'images/walk-1.webp',
  fork:['images/fork-1.webp', 'images/pic-68.webp'],
  cave:['images/cave-1.webp', 'images/pic-69.webp', 'images/pic-70.webp'],
  ship:['images/ship-1.webp', 'images/pic-71.webp', 'images/pic-72.webp'],
  sea:['images/sea-1.webp', 'images/pic-73.webp', 'images/pic-74.webp'],
  cas:['images/cas-1.webp', 'images/pic-75.webp', 'images/pic-76.webp', 'images/pic-77.webp', 'images/pic-78.webp'],
  town:['images/town-1.webp', 'images/pic-79.webp', 'images/pic-80.webp', 'images/pic-81.webp'],
  sky:['images/sky-1.webp', 'images/pic-82.webp', 'images/pic-83.webp'],
  lair:'images/lair-1.webp',
  tower:'images/tower-1.webp',
  hivein:['images/hivein-1.webp', 'images/pic-84.webp', 'images/pic-85.webp'],
  reef:['images/reef-1.webp', 'images/pic-86.webp', 'images/pic-87.webp'],
  deep:['images/deep-1.webp', 'images/pic-88.webp', 'images/pic-89.webp', 'images/pic-90.webp'] };
const PAINTED = { meadow:1, woods:1, hive:1, caves:2, ship:3, coast:4, shadow:5, throne:14, town:6, sky:7, storm:8, lair:9, tower:10, hivein:11, reef:12, deep:13 };
/* Painted scene sets: 1 = meadow (one walk picture, two forks), 2 = Jonathan's caves (three pictures take turns
   as walking tiles and as forks). Tiles alternate normal and mirrored so the path joins up at every seam. */
const paintHTML = bg => {
  const id = PAINTED[bg], P = id && PSET[id]; if (!P) return '';
  /* Split site: the walk tiles are set as a CSS variable, which a stylesheet in css/ would read as css/images/…, so give the full address. */
  const n = P.per + 2, tiles = Array.from({ length:n }, (_, i) => `<i style="--wi:url(${new URL(P.tiles[i % P.tiles.length], document.baseURI).href})"></i>`).join('');
  if (run) run.forkI = rnd(P.forks.length);
  return `<div class="paint walkp" data-ps="${id}" aria-hidden="true"><div class="walkstrip" style="width:calc(${n} * 177.8cqh)">${tiles}</div></div><div class="paint forkp" id="forkP" aria-hidden="true" style="background-image:url(${P.forks[(run && run.forkI) || 0]})"></div>`;
};
const forkOn = on => {
  const f = $('#forkP'); if (f) f.classList.toggle('on', on);
  const sc = $('#scene'); if (!sc || !sc.classList.contains('painted')) return;
  delete sc.dataset.go;
  if (on){ sc.classList.add('forkmode', 'glide'); pathFit(); setTimeout(() => sc.classList.remove('glide'), 800); return; }
  sc.classList.remove('forkmode', 'goleft', 'glide');
  sc.querySelectorAll('#kingF,#petF,#budF').forEach(el => { el.style.transition = ''; el.classList.remove('walk'); void el.offsetWidth; el.classList.add('walk'); });
  pathFit();
};
const trailwayHTML = () => `<svg class="trailway" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-2 34 C 18 34, 30 30, 48 26 C 62 23, 78 16, 102 12" stroke="rgba(255,236,190,.55)" stroke-width="7" fill="none" stroke-linecap="round"/>
        <path d="M48 26 C 64 28, 82 32, 102 36" stroke="rgba(255,236,190,.45)" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M-2 34 C 18 34, 30 30, 48 26 C 62 23, 78 16, 102 12" stroke="rgba(150,110,60,.35)" stroke-width="1" stroke-dasharray="2 3" fill="none"/>
      </svg>`;
/* Walking on the painted dirt trails (Jonathan, Dec 13: "king patrick needs to walk on the visible trails").
   Feet go on the path drawn in the picture, sized for that spot (smaller farther away). Points are fractions of the
   800x450 pictures: [x, y of the path under a foot]. */
const WALK_LINE = [[0,.611],[.1,.622],[.2,.644],[.3,.667],[.4,.689],[.5,.689],[.6,.667],[.7,.644],[.8,.616],[.9,.593],[1,.578]];
const FORK_PATH = [
  { line:[[0,.89],[.1,.82],[.2,.76],[.3,.70],[.4,.655],[.5,.61],[.6,.585],[.7,.55],[.8,.505],[.9,.46],[1,.44]],
    br:[[[.42,.635],[.12,.49]], [[.42,.635],[.84,.445]]] },
  { line:[[0,.64],[.25,.645],[.5,.635],[.6,.625],[.75,.61],[1,.615]],
    br:[[[.55,.625],[.50,.445]], [[.76,.61],[.90,.38]]] },
];
/* Cave pictures (all three share one layout): stone floor on the left, steps up past the signpost, bridge,
   then the high ledge on the right. Fork: the dark tunnel path behind the sign (left) or up the steps (right). */
const CAVE_LINE = [[0,.81],[.1,.78],[.2,.75],[.3,.745],[.4,.72],[.45,.70],[.5,.665],[.55,.625],[.6,.585],[.65,.555],[.7,.54],[.75,.52],[.8,.49],[.9,.475],[1,.475]];
const CAVE_FORK = { line:[[0,.81],[.1,.78],[.2,.75],[.3,.745],[.4,.72],[.5,.69],[.6,.66],[1,.66]],
  br:[[[.36,.68],[.24,.605]], [[.52,.66],[.80,.475]]] };
/* Jonathan's ship rooms (cannon deck, map room, galley), sea shore (ruins, shipwreck, palms), castle rooms
   (armory, library, grand hall, used for the Shadow Castle chapter) and town, Dec 15. In each, the floor or sand runs along the bottom, stairs go up on the right
   and a door, arch or cave sits low beside them. Fork: left button = stairs up, right button = the low door/arch. */
const SHIP_LINE = [[0,.79],[.25,.79],[.45,.81],[.6,.84],[.72,.88],[.85,.91],[1,.91]];
const SHIP_FL = [[0,.79],[.3,.79],[.5,.80],[.6,.81],[1,.81]];
const SHIP_FORKS = [
  { line:SHIP_FL, br:[[[.60,.78],[.73,.50]], [[.70,.87],[.81,.89]]] },
  { line:SHIP_FL, br:[[[.64,.77],[.72,.60]], [[.72,.88],[.84,.89]]] },
  { line:SHIP_FL, br:[[[.64,.78],[.76,.50]], [[.74,.88],[.85,.91]]] }];
const SHIP_LAB = [['🪜','Stairs up'], ['🚪','Door']];
const SEA_LINE = [[0,.75],[.25,.76],[.5,.78],[.7,.80],[1,.80]];
const SEA_FL = [[0,.75],[.3,.76],[.5,.77],[1,.77]];
const SEA_FORKS = [
  { line:SEA_FL, br:[[[.53,.74],[.63,.50]], [[.72,.80],[.86,.72]]] },
  { line:SEA_FL, br:[[[.62,.62],[.72,.40]], [[.80,.80],[.92,.73]]] },
  { line:SEA_FL, br:[[[.55,.75],[.64,.45]], [[.68,.80],[.86,.76]]] }];
const SEA_LAB = [[['🪜','Stairs up'], ['🪨','Rock arch']], [['⛵','Ship ramp'], ['🕳️','Cave']], [['🪜','Stairs up'], ['🪨','Rock arch']]];
/* Shadow Castle (Jonathan's five darker castle rooms, Dec 15; they replace the bright rooms): dark library, gothic hall
   with the throne, crypt, dungeon with the forge, bell tower. King on the front floor, stepping down to the lower floor
   on the right. The Throne Room part walks the gothic hall only. */
const CAS_LINE = [[0,.82],[.3,.82],[.45,.81],[.55,.85],[.66,.90],[1,.92]];
const CAS_FL = [[0,.82],[.3,.82],[.45,.82],[1,.82]];
const CAS_FORKS = [
  { line:CAS_FL, br:[[[.20,.80],[.06,.74]], [[.66,.90],[.88,.90]]] },
  { line:CAS_FL, br:[[[.56,.79],[.70,.46]], [[.40,.70],[.37,.64]]] },
  { line:CAS_FL, br:[[[.30,.76],[.38,.62]], [[.58,.86],[.86,.88]]] },
  { line:CAS_FL, br:[[[.38,.70],[.36,.58]], [[.62,.70],[.76,.42]]] },
  { line:CAS_FL, br:[[[.20,.79],[.05,.73]], [[.48,.77],[.60,.58]]] }];
const CAS_LAB = [[['🚪','Big door'], ['🕯️','Candle hall']], [['🪜','Big stairs'], ['👑','To the throne']], [['⚰️','Tomb hall'], ['🪜','Stairs down']], [['🔥','Fire room'], ['🪜','Stairs up']], [['🚪','Big door'], ['🔔','Bell stairs']]];
/* Moonlit Town (Jonathan's four night pictures, Dec 15: canal town, hilltop castle street, harbor dock, water mill
   village; they replace the old market, canal and clockwork pictures). King on the cobblestone street along the bottom.
   The witch tower part has its own picture. */
const TOWN_LINE = [[0,.84],[.3,.85],[.5,.86],[.7,.87],[1,.88]];
const TOWN_FL = [[0,.84],[.3,.84],[.5,.83],[1,.83]];
const TOWN_FORKS = [
  { line:TOWN_FL, br:[[[.72,.80],[.76,.60]], [[.84,.80],[.92,.66]]] },
  { line:TOWN_FL, br:[[[.69,.78],[.71,.48]], [[.84,.78],[.90,.63]]] },
  { line:TOWN_FL, br:[[[.72,.77],[.80,.62]], [[.76,.70],[.92,.56]]] },
  { line:TOWN_FL, br:[[[.70,.78],[.76,.62]], [[.82,.82],[.88,.74]]] }];
const TOWN_LAB = [[['🪜','Stone steps'], ['🏛️','Archway']], [['🏰','Castle stairs'], ['🚪','Town gate']], [['⚓','Pier steps'], ['🏛️','Town archway']], [['🌉','Mill bridge'], ['🌿','Garden gate']]];
/* Sky (windmill islands, storm island, rainbow islands), Dec 15. Cloud Kingdom walks all three; the Thunder Castle
   part (with King Thunderpuff) stays on the stormy island. Left = stairs up, right = arch / glowing cave / cloud tunnel. */
const SKY_LINE = [[0,.72],[.25,.70],[.4,.68],[.55,.74],[.75,.80],[1,.82]];
const STORM_LINE = [[0,.72],[.25,.72],[.4,.68],[.55,.74],[.75,.80],[1,.80]];
const SKY_FL = [[0,.72],[.25,.70],[.4,.68],[1,.68]];
const SKY_FORKS = [
  { line:SKY_FL, br:[[[.50,.66],[.52,.47]], [[.58,.73],[.72,.74]]] },
  { line:SKY_FL, br:[[[.54,.66],[.60,.42]], [[.58,.74],[.66,.72]]] },
  { line:SKY_FL, br:[[[.57,.76],[.52,.54]], [[.60,.76],[.65,.69]]] }];
const SKY_LAB = [[['🪜','Stairs up'], ['🪨','Rock arch']], [['🪜','Stairs up'], ['🕳️','Glow cave']], [['🪜','Stairs up'], ['☁️','Cloud tunnel']]];
/* Kraken's Lair (Jonathan's underwater picture, Dec 15): wide sandy floor, ruin stairs up to the big arch. One picture,
   mirrored every other step. Fork: up the ruin stairs or along the open sand. */
const LAIR_LINE = [[0,.82],[.2,.80],[.5,.79],[.8,.80],[1,.82]];
const LAIR_FORK = { line:[[0,.82],[.2,.80],[.5,.79],[1,.79]], br:[[[.60,.70],[.66,.50]], [[.60,.82],[.78,.85]]] };
const LAIR_LAB = [['🪜','Ruin stairs'], ['🐚','Sandy path']];
/* Witch Tower (Jonathan's witch room, Dec 15): stone floor with the rune circle, big staircase up on the left,
   cauldron on steps in the middle. Fork: up the big stairs or onto the rune circle. */
const TOWER_LINE = [[0,.86],[.3,.86],[.6,.87],[1,.86]];
const TOWER_FORK = { line:[[0,.86],[.3,.86],[1,.86]], br:[[[.36,.80],[.24,.46]], [[.40,.88],[.54,.91]]] };
const TOWER_LAB = [['🪜','Big stairs'], ['🔮','Rune circle']];
/* Inside the giant hive (Jonathan's honeycomb rooms, Dec 15): honey cave, waterfall hall, balcony chamber, all with
   a wide hexagon floor. Forks: tunnel or honey falls; honey falls or stairs up; ladder up or the honey hall. */
const HIVE_LINE = [[0,.86],[.5,.85],[1,.86]];
const HIVE_FL = [[0,.86],[.5,.85],[1,.85]];
const HIVE_FORKS = [
  { line:HIVE_FL, br:[[[.24,.78],[.18,.64]], [[.60,.80],[.80,.74]]] },
  { line:HIVE_FL, br:[[[.42,.88],[.52,.83]], [[.74,.82],[.82,.56]]] },
  { line:HIVE_FL, br:[[[.18,.84],[.10,.58]], [[.50,.84],[.62,.76]]] }];
const HIVE_LAB = [[['🕳️','Honey tunnel'], ['🍯','Honey falls']], [['🍯','Honey falls'], ['🪜','Stairs up']], [['🪜','Ladder up'], ['🐝','Honey hall']]];
/* Starfish Reef (Jonathan's three reef pictures, Dec 15): sandy path through the coral. Forks: sandy steps or the
   shell path; the rock arch or the waterfall; the rock arch or the sandy path. The Deep Dark Cave stays drawn. */
const REEF_LINE = [[0,.84],[.3,.82],[.5,.80],[.7,.82],[1,.86]];
const REEF_FL = [[0,.84],[.3,.82],[.5,.80],[1,.80]];
const REEF_FORKS = [
  { line:REEF_FL, br:[[[.58,.74],[.66,.50]], [[.55,.84],[.72,.86]]] },
  { line:REEF_FL, br:[[[.26,.70],[.24,.58]], [[.55,.76],[.64,.68]]] },
  { line:REEF_FL, br:[[[.22,.56],[.12,.42]], [[.40,.66],[.42,.36]]] }];
const REEF_LAB = [[['🪜','Sandy steps'], ['🐚','Shell path']], [['🪨','Rock arch'], ['💧','Waterfall']], [['🪨','Rock arch'], ['🐚','Sandy path']]];
/* Deep Dark Cave (Jonathan's four glowing cave pictures, Dec 15): sandy floor under the jellyfish. Forks: the glow
   tunnel on the left or the path up to the right (lantern path, statue path, rock bridge, rope path). */
const DEEP_LINE = [[0,.86],[.3,.85],[.5,.83],[.7,.84],[1,.87]];
const DEEP_FL = [[0,.86],[.3,.84],[.5,.80],[1,.80]];
const DEEP_FORKS = [
  { line:DEEP_FL, br:[[[.30,.64],[.20,.48]], [[.70,.68],[.80,.44]]] },
  { line:DEEP_FL, br:[[[.25,.70],[.14,.54]], [[.68,.70],[.78,.46]]] },
  { line:DEEP_FL, br:[[[.30,.70],[.20,.57]], [[.70,.70],[.82,.60]]] },
  { line:DEEP_FL, br:[[[.28,.68],[.14,.50]], [[.70,.70],[.82,.42]]] }];
const DEEP_LAB = [[['🕳️','Glow tunnel'], ['🏮','Lantern path']], [['🕳️','Glow tunnel'], ['🗿','Statue path']], [['🕳️','Back tunnel'], ['🌉','Rock bridge']], [['🕳️','Glow tunnel'], ['🪢','Rope path']]];
const PSET = {
  1:{ tiles:[TRAIL_ART.walk], forks:TRAIL_ART.fork, line:WALK_LINE, fp:FORK_PATH, per:2 },
  2:{ tiles:TRAIL_ART.cave, forks:TRAIL_ART.cave, line:CAVE_LINE, fp:[CAVE_FORK, CAVE_FORK, CAVE_FORK], per:6 },
  3:{ tiles:TRAIL_ART.ship, forks:TRAIL_ART.ship, line:SHIP_LINE, fp:SHIP_FORKS, per:6, lab:[SHIP_LAB, SHIP_LAB, SHIP_LAB] },
  4:{ tiles:TRAIL_ART.sea, forks:TRAIL_ART.sea, line:SEA_LINE, fp:SEA_FORKS, per:6, lab:SEA_LAB },
  5:{ tiles:TRAIL_ART.cas, forks:TRAIL_ART.cas, line:CAS_LINE, fp:CAS_FORKS, per:10, lab:CAS_LAB },
  14:{ tiles:[TRAIL_ART.cas[1]], forks:[TRAIL_ART.cas[1]], line:CAS_LINE, fp:[CAS_FORKS[1]], per:2, lab:[CAS_LAB[1]] },
  6:{ tiles:TRAIL_ART.town, forks:TRAIL_ART.town, line:TOWN_LINE, fp:TOWN_FORKS, per:4, lab:TOWN_LAB },
  7:{ tiles:TRAIL_ART.sky, forks:TRAIL_ART.sky, line:SKY_LINE, fp:SKY_FORKS, per:6, lab:SKY_LAB },
  8:{ tiles:[TRAIL_ART.sky[1]], forks:[TRAIL_ART.sky[1]], line:STORM_LINE, fp:[SKY_FORKS[1]], per:2, lab:[SKY_LAB[1]] },
  9:{ tiles:[TRAIL_ART.lair], forks:[TRAIL_ART.lair], line:LAIR_LINE, fp:[LAIR_FORK], per:2, lab:[LAIR_LAB] },
  10:{ tiles:[TRAIL_ART.tower], forks:[TRAIL_ART.tower], line:TOWER_LINE, fp:[TOWER_FORK], per:2, lab:[TOWER_LAB] },
  11:{ tiles:TRAIL_ART.hivein, forks:TRAIL_ART.hivein, line:HIVE_LINE, fp:HIVE_FORKS, per:6, lab:HIVE_LAB },
  12:{ tiles:TRAIL_ART.reef, forks:TRAIL_ART.reef, line:REEF_LINE, fp:REEF_FORKS, per:6, lab:REEF_LAB },
  13:{ tiles:TRAIL_ART.deep, forks:TRAIL_ART.deep, line:DEEP_LINE, fp:DEEP_FORKS, per:4, lab:DEEP_LAB },
};
const psetOf = sc => { const w = sc && sc.querySelector('.walkp'); return PSET[w && w.dataset.ps] || PSET[1]; };
const lerpLine = (L, x) => { x = Math.max(L[0][0], Math.min(L[L.length - 1][0], x));
  for (let i = 1; i < L.length; i++) if (x <= L[i][0]){ const a = L[i - 1], b = L[i], t = (x - a[0]) / (b[0] - a[0] || 1); return a[1] + (b[1] - a[1]) * t; }
  return L[L.length - 1][1]; };
const depthK = fy => Math.max(.14, Math.min(.48, 1.1 * (fy - .27)));
const PET_MULT = { s1:1, s2:2, s3:3, s4:4, s5:5, s6:6, s7:6.25, s8:6.5, s9:6.75, s10:7 };
function sceneMap(sc){
  const W = sc.clientWidth, H = sc.clientHeight;
  if (sc.classList.contains('forkmode')){ const pw = Math.max(W, H * 16 / 9), ph = pw * 9 / 16; return { W, H, pw, ph, x0:(W - pw) / 2, yt:(H - ph) * .6 }; }
  return { W, H, pw:H * 16 / 9, ph:H, x0:0, yt:0 };
}
/* Where a figure goes: centre x (px) and the path y under it (fraction of the picture). */
function placeAt(el, M, cx, fy, mult, aspect, pad, minK){
  const kh = Math.max(depthK(fy), minK || 0) * M.ph, bottom = M.H - (M.yt + fy * M.ph);
  let h = kh * mult;
  if (el.id === 'petF'){ el.style.setProperty('--pu', (kh * .106).toFixed(1) + 'px'); const k = Object.keys(PET_MULT).find(c => el.classList.contains(c)); h = kh * .106 * (PET_MULT[k] || 4); }
  else if (el.id === 'xspot') el.style.width = h.toFixed(1) + 'px';
  else el.style.height = h.toFixed(1) + 'px';
  el.style.left = Math.max(2, Math.min(M.W - h * aspect - 2, cx - h * aspect / 2)).toFixed(1) + 'px';
  el.style.bottom = (bottom - h * pad).toFixed(1) + 'px';
  el.style.right = 'auto';
}
const FIT = [['#petF', .1, 1, 1, .03], ['#kingF', .26, 1, 220 / 240, .05], ['#budF', .45, .45, 1, .04], ['#monF', .77, .95, 1, .05], ['#xspot', .77, .95, 1, .06]];
function pathFit(){
  const sc = $('#scene'); if (!sc || !run || !sc.classList.contains('painted')) return;
  const M = sceneMap(sc); if (!M.W || !M.H) return;
  const P = psetOf(sc), fork = sc.classList.contains('forkmode') ? (P.fp[run.forkI || 0] || P.fp[0]) : null;
  const T = M.H * 16 / 9, off = ((run.walkU || 0) % P.per) * T;
  const strip = sc.querySelector('.walkstrip'); if (strip) strip.style.transform = `translateX(${(-off).toFixed(1)}px)`;
  if (sc.dataset.go) return;
  const under = cx => { if (fork) return lerpLine(fork.line, (cx - M.x0) / M.pw);
    const q = (cx + off) % (P.per * T), ti = Math.floor(q / T), f = q / T - ti; return lerpLine(P.line, ti % 2 ? 1 - f : f); };
  const kf = sc.querySelector('#kingF'), kingK = depthK(under(M.W * (kf && kf.classList.contains('roomier') ? .34 : kf && kf.classList.contains('roomy') ? .31 : .26)));
  for (const [sel, fx, mult, aspect, pad] of FIT){
    const el = sc.querySelector(sel); if (!el) continue;
    let cxf = fx;
    if (sel === '#kingF') cxf = el.classList.contains('roomier') ? .34 : el.classList.contains('roomy') ? .31 : .26;
    const boss = sel === '#monF' && el.classList.contains('boss');
    const cx = M.W * cxf;
    /* a bad guy or a find up on a high ledge still looks about as big as the king, so it is easy to see */
    placeAt(el, M, cx, under(cx), boss ? 1.12 : mult, aspect, pad, (sel === '#monF' || sel === '#xspot') ? kingK * .8 : 0);
  }
}
const nextFrame = f => (window.requestAnimationFrame ? requestAnimationFrame(f) : setTimeout(f, 16));
async function pathWalk(ms){
  const me = run; let on = true, last = performance.now();
  const step = () => {
    if (!on || run !== me) return;
    const sc = $('#scene'); if (!sc) return;
    const t = performance.now();
    if (!sc.classList.contains('forkmode')){ run.walkU = (run.walkU || 0) + (t - last) / 4500; pathFit(); }
    last = t; nextFrame(step);
  };
  nextFrame(step);
  await sleep(ms); on = false;
}
/* At a fork, walk up the branch that was picked: first to where the paths split, then along it, getting smaller. */
async function forkGo(pick, ms){
  const sc = $('#scene');
  if (!sc || !sc.classList.contains('forkmode') || !run) return walk(ms);
  const M = sceneMap(sc), fps = psetOf(sc).fp, br = (fps[run.forkI || 0] || fps[0]).br[pick] || fps[0].br[0];
  sc.dataset.go = '1'; sc.classList.remove('glide'); sc.classList.add('moving');
  const leg = (p, dur, delay) => FIT.forEach(([sel, , mult, aspect, pad]) => {
    const el = sc.querySelector(sel); if (!el || sel === '#monF' || sel === '#xspot') return;
    const dx = sel === '#petF' ? -.05 : sel === '#budF' ? .035 : 0;
    const d = sel === '#kingF' ? delay : delay + 160;
    el.style.transition = `left ${dur}ms linear ${d}ms,bottom ${dur}ms linear ${d}ms,height ${dur}ms linear ${d}ms,width ${dur}ms linear ${d}ms`;
    placeAt(el, M, M.x0 + (p[0] + dx) * M.pw, p[1], mult, aspect, pad);
  });
  const k = sc.querySelector('#kingF'), kx = k ? parseFloat(k.style.left) || 0 : 0;
  const j = M.x0 + br[0][0] * M.pw, e = M.x0 + br[1][0] * M.pw;
  const t1 = Math.round(ms * .42);
  if (j < kx - M.W * .08) sc.classList.add('goleft');
  leg(br[0], t1, 0);
  await sleep(t1 + 80);
  if (run && $('#scene') === sc){ sc.classList.toggle('goleft', e < j - M.W * .08); leg(br[1], ms - t1 - 80, 0); }
  await sleep(ms - t1 - 80 + 160);
  const s2 = $('#scene'); if (s2 === sc){ s2.classList.remove('moving'); FIT.forEach(([sel]) => { const el = sc.querySelector(sel); if (el) el.style.transition = ''; }); }
}
let fitRO = null;
function watchFit(){
  const sc = $('#scene'); if (!sc || !sc.classList.contains('painted')) return;
  pathFit();
  if (window.ResizeObserver){ if (fitRO) fitRO.disconnect(); fitRO = new ResizeObserver(() => pathFit()); fitRO.observe(sc); }
}
window.addEventListener('resize', () => pathFit());

function drawTrail(bg){
  const z = ZONES[run.zi];
  const pips = z.monsters.map((x,i) => `<span class="${i < run.idx ? 'done' : i === run.idx ? 'now' : ''} ${x.boss ? 'boss' : ''}"></span>`).join('');
  const petCls = run.pet && PETS[run.pet].ch >= 8 ? 'roomier' : run.pet && PETS[run.pet].ch >= 5 ? 'roomy' : '';
  screen.innerHTML = `<div class="battle">
    <div class="scene ${bg} ${PAINTED[bg] ? 'painted' : ''}" id="scene">
      ${zoneBG(bg)}${paintHTML(bg)}<div class="stage3d"></div>
      ${trailwayHTML()}
      <div class="hp k"><div class="row"><b>King Patrick${S.armor ? ' ' + ARMOR[S.armor - 1].e : ''}</b><span class="num" id="khpN">${run.kingHp}/${maxHP()}</span></div><div class="bar"><i id="khp" style="width:${run.kingHp / maxHP() * 100}%"></i></div><div class="buffs" id="buffs">${buffsInner()}</div></div>
      <div class="hp m xinfo"><div class="row"><b>🗺️ Exploring</b><span class="num">Bad guy ${run.idx + 1} of ${z.monsters.length}</span></div><div class="pips" aria-label="Bad guy ${run.idx + 1} of ${z.monsters.length}">${pips}</div></div>
      ${passbyHTML(bg)}
      <div class="fighter king walk ${petCls}" id="kingF">${kingWalkSVG(run.weapon)}</div>
      ${run.pet ? `<div class="fighter pet walk ${petSize(run.pet)} ${PETS[run.pet].rainbow ? 'rainbow' : ''}" id="petF">${petSVG(run.pet)}${accHTML()}</div>` : ''}
      ${buddyHTML()}
      <div class="xspot" id="xspot"></div>
      ${k3motes()}<div id="fx"></div>
    </div>
    <div class="panel" id="panel"></div>
  </div>`;
  watchFit();
}
function showSpot(html, cls = 'pop'){
  const sp = $('#xspot'); if (!sp) return;
  sp.className = 'xspot'; sp.innerHTML = html; void sp.offsetWidth;
  if (cls) cls.split(' ').forEach(c => sp.classList.add(c));
}
function xPanel(left, right = ''){
  const p = $('#panel'); if (!p) return;
  p.classList.remove('locked');
  p.innerHTML = `<div class="left">${left}</div>${right}`;
}
/* One big button. withCandy also shows the candy bag (before a big fight). */
function xOk(left, label = 'Keep going!', withCandy = false){
  const me = run;
  return new Promise(res => {
    if (!run) return;
    run.phase = 'xok';
    run.xok = () => { if (run !== me || run.phase !== 'xok') return; run.xok = null; run.phase = 'busy'; SFX.key(); res(); };
    const draw = () => {
      if (run !== me) return;
      xPanel(left, `<div class="xbtns">${withCandy ? candyBtnHTML() : ''}<button class="big" id="xokB">${label}</button></div>`);
      $('#xokB').onclick = () => run && run.xok && run.xok();
      if (withCandy) bindCandyBtn(draw);
      $('#xokB').focus({ preventScroll:true });
    };
    draw();
  });
}
function xPick(opts, hints){
  const me = run;
  return new Promise(res => {
    if (!run) return;
    run.phase = 'xpick';
    const btn = (o, i) => `<button class="pathbtn" data-path="${i}">${hints ? `<span class="ph">${hints[i][0]} ${hints[i][1]}</span>` : `<span class="ph q">❓</span>`}<span class="pe">${o[0]}</span>${o[1]}</button>`;
    xPanel(`<div class="xq">Which way?</div><div class="xsub">${hints ? '✨ Shiny = treasure. 👣 Tracks = a bad guy. Be brave or be sneaky!' : 'Pick a path. What will you find?'}</div>`,
      `<div class="paths">${opts.map(btn).join('')}</div>`);
    $('#panel').querySelectorAll('[data-path]').forEach(b => b.onclick = () => {
      if (run !== me || run.phase !== 'xpick') return;
      run.phase = 'busy'; SFX.key(); res(+b.dataset.path);
    });
  });
}
/* A number question on the trail. A wrong answer shows the answer, then you type it. Always ends with the right answer. */
function xAsk(left, probInner, answer){
  const me = run;
  return new Promise(res => {
    if (!run) return;
    const draw = (help) => {
      if (run !== me) return;
      run.phase = 'xq'; run.input = ''; run.xans = answer;
      xPanel(`${left}<div class="prob long" aria-live="polite">${probInner}<span class="op">=</span><span class="pa" id="ans">?</span></div>${help ? `<div class="xsub">It is <b>${answer}</b>. Type ${answer}.</div>` : ''}`, padHTML());
      $('#panel').querySelectorAll('[data-k]').forEach(b => b.onclick = () => press(b.dataset.k));
    };
    run.xres = ok => { if (run !== me) return; if (ok){ run.xres = null; run.phase = 'busy'; res(); } else draw(true); };
    draw(false);
  });
}
function submitX(){
  if (!run || run.phase !== 'xq' || !run.input || !run.xres) return;
  const ok = Number(run.input) === run.xans;
  ok ? SFX.win() : SFX.soft();
  run.xres(ok);
}

async function explore(){
  if (!run) return;
  const me = run, gone = () => run !== me;
  const z = ZONES[run.zi], m = curMon(), bg = m.bg || z.id;
  run.phase = 'walk'; run.brave = false; run.buffAtk = 0; run.buffDef = 0;
  drawTrail(bg);
  xPanel(`<div class="xq">Walking…</div><div class="xsub">King Patrick walks down the trail.</div>`);
  await walk(1900); if (gone()) return;
  if (m.boss || m.big){
    /* A big bad guy is close: you see its shadow, maybe find a spring, and can eat candy first. */
    showSpot(`<div class="mon-in shadowy">${monsterSVG(m)}</div>`, 'pop'); SFX.hurt();
    await xOk(`<div class="xq">${m.boss ? 'The boss is close!' : 'A big bad guy is close!'}</div><div class="xsub">You see a big shadow. Get ready!</div>`, 'Sneak closer'); if (gone()) return;
    xPanel(`<div class="xq">Sneaking…</div>`); await walk(1200); if (gone()) return;
    if (run.kingHp < maxHP()) await findSpring();
    else if (Math.random() < .5) await findCandy(1);
    if (gone()) return;
    showSpot(`<div class="mon-in shadowy">${monsterSVG(m)}</div>`, '');
    await xOk(`<div class="xq">Ready, King Patrick?</div><div class="xsub">${candyTotal() ? 'You can eat candy first.' : 'Here we go!'}</div>`, `${ICON.sword}Fight!`, true); if (gone()) return;
    run.phase = 'roll'; run.roll = null; run.input = ''; renderBattle();
    return;
  }
  const PL = $('#scene.painted') && psetOf($('#scene')).lab, opts = PL ? PL[run.forkI || 0] || PL[0] : [...(PATHS[bg] || PATHS[z.id] || PATHS.meadow)].sort(() => Math.random() - .5).slice(0, 2);
  const fight = rnd(2), hints = Math.random() < .5;
  forkOn(true);
  const pick = await xPick(opts, hints ? [0,1].map(i => i === fight ? ['👣','Tracks'] : ['✨','Shiny']) : null);
  if (gone()) return;
  xPanel(`<div class="xq">${opts[pick][0]} ${opts[pick][1]}…</div>`);
  if ($('#scene.painted')){ await forkGo(pick, 1600); if (gone()) return; forkOn(false); await walk(1100); }
  else { forkOn(false); await walk(1400); }
  if (gone()) return;
  if (pick === fight){
    if (hints) run.brave = true;
  } else {
    await doFind(); if (gone()) return;
    showSpot('', '');
    xPanel(`<div class="xq">Keep walking…</div>`); await walk(1400); if (gone()) return;
  }
  showSpot(`<div class="mon-in">${monsterSVG(m)}</div>`, 'pop'); SFX.hurt(); anim($('#scene'), 'shake', 420);
  await xOk(`<div class="xq">Look out! ${m.name}!</div>${run.brave ? '<div class="xsub">💪 You followed the tracks. So brave! Win for 5 extra gold.</div>' : '<div class="xsub">A bad guy jumps out!</div>'}`, `${ICON.sword}Fight!`);
  if (gone()) return;
  run.phase = 'roll'; run.roll = null; run.input = ''; renderBattle();
}
async function doFind(){
  const pool = [['chest',30],['candy',22],['lock',20],['coins',13]];
  if (run.kingHp < maxHP()) pool.push(['spring',14]);
  if (!run.friendMet && !curMon().boss && friendPool().length) pool.push(['friend',30]);
  if ((run.minis || 0) < 2 && chapterPets(ZONES[run.zi].num).some(p => !S.pets.includes(p))) pool.push(['mini',50]);
  const k = wpick(pool);
  if (k === 'chest') return findChest();
  if (k === 'candy') return findCandy(1 + (Math.random() < .35 ? 1 : 0));
  if (k === 'lock') return findLock();
  if (k === 'coins') return findCoins();
  if (k === 'spring') return findSpring();
  if (k === 'mini') return findMini();
  return findFriend();
}
async function findChest(){
  const me = run, z = ZONES[run.zi];
  showSpot(chestSVG(false), 'pop shine bounce'); SFX.egg();
  await xOk(`<div class="xq">A treasure chest!</div><div class="xsub">What is inside?</div>`, 'Open it!'); if (run !== me) return;
  const g = 3 + z.num * 2 + rnd(4), c = Math.random() < .6 ? pickCandy() : null;
  S.gold += g; setGold(); if (c) addCandy(c); save();
  SFX.win(); showSpot(chestSVG(true), 'pop shine'); burst($('#xspot'));
  await xOk(`<div class="xbig">🪙${c ? CANDY[c].e : ''}</div><div class="xq">+${g} gold${c ? ` and a ${CANDY[c].name}!` : '!'}</div>${c ? `<div class="xsub">${candyText(c)}. It goes in your candy bag.</div>` : ''}`);
}
async function findCandy(n){
  const me = run, got = Array.from({ length:n }, pickCandy);
  showSpot(emo(CANDY[got[0]].e), 'pop shine bounce'); SFX.hatch();
  got.forEach(id => addCandy(id)); save();
  await xOk(`<div class="xbig">${got.map(id => CANDY[id].e).join('')}</div><div class="xq">Candy!</div>
    <div class="xsub">${got.map(id => `<b>${CANDY[id].name}</b>: ${candyText(id)}`).join('<br>')}<br>It goes in your candy bag.</div>`);
  if (run !== me) return;
}
async function findLock(){
  const me = run, z = ZONES[run.zi], a = 1 + rnd(10), b = z.best;
  showSpot(chestSVG(false, true), 'pop shine bounce'); SFX.egg();
  await xAsk(`<div class="xq">A locked chest!</div><div class="xsub">Solve it to open the lock.</div>`, `<span>${a}</span><span class="op">×</span><span class="pw">${b}</span>`, a * b);
  if (run !== me) return;
  noteFact(a, b, true);
  const g = 6 + z.num * 3, c = pickCandy();
  S.gold += g; setGold(); addCandy(c); save();
  SFX.fanfare(); showSpot(chestSVG(true), 'pop shine'); burst($('#xspot'));
  await xOk(`<div class="xbig">🪙💎${CANDY[c].e}</div><div class="xq">You did it! +${g} gold and a ${CANDY[c].name}!</div><div class="xsub">${candyText(c)}.</div>`);
}
/* A lost mini in a bubble: solve one problem to pop it, and the mini is yours. The rainbow mini only comes
   after every other mini in the chapter is found (pickEggPet keeps that rule). */
async function findMini(){
  const me = run, z = ZONES[run.zi], id = pickEggPet(z.num);
  if (!id) return findChest();
  const p = PETS[id], a = 1 + rnd(10), b = z.best;
  showSpot(`<div class="minibub ${p.rainbow ? 'rainbow' : ''}">${petSVG(id)}</div>`, 'pop bounce'); SFX.egg();
  await xAsk(`<div class="xq">${p.rainbow ? 'A RAINBOW mini!' : 'A lost mini!'}</div><div class="xsub">It is stuck in a bubble. Solve it to pop the bubble!</div>`,
    `<span>${a}</span><span class="op">×</span><span class="pw">${b}</span>`, a * b);
  if (run !== me) return;
  noteFact(a, b, true);
  if (!S.pets.includes(id)) S.pets.push(id);
  run.minis = (run.minis || 0) + 1; save();
  p.rainbow ? SFX.fanfare() : SFX.hatch();
  showSpot(`<div class="minifree ${p.rainbow ? 'rainbow' : ''}">${petSVG(id)}</div>`, 'pop shine'); burst($('#xspot'));
  const hi = `Pop! Thank you, King Patrick! I am ${p.name}. Can I be your mini?`;
  if (S.sound) speak(hi);
  await xOk(`<div class="xq">You freed ${p.name} the ${p.kind.toLowerCase()}!</div><div class="xsub">“${hi}”<br><b>${p.name} is your mini now!</b> ${p.type ? powerText(id) : ''}</div>`, `Yay, ${p.name}!`);
}
async function findCoins(){
  const me = run, n = 3 + rnd(7);
  showSpot(emo('🪙'), 'pop shine bounce'); SFX.egg();
  await xAsk(`<div class="xq">Coins on the path!</div><div class="xcoins" aria-label="${n} coins">${'🪙'.repeat(n)}</div><div class="xsub">Count them. How many?</div>`, `<span>🪙</span>`, n);
  if (run !== me) return;
  S.gold += n; setGold(); save();
  await xOk(`<div class="xq">Yes! ${n} coins!</div><div class="xsub">+${n} gold</div>`);
}
async function findSpring(){
  const me = run;
  showSpot(emo('⛲'), 'pop shine'); SFX.heal();
  await xOk(`<div class="xq">A magic spring!</div><div class="xsub">The water sparkles. Take a drink?</div>`, 'Drink!'); if (run !== me) return;
  const h = maxHP() - run.kingHp;
  run.kingHp = maxHP(); updateKHP(); SFX.hatch();
  if (h) floater($('#kingF'), `+${h}`, 'heal');
  await xOk(`<div class="xq">Ahh! All better!</div><div class="xsub">${h ? `+${h} health. Your health is full.` : 'Your health is full.'}</div>`);
}
async function findFriend(){
  const me = run, fid = wpick(friendPool().map(x => [x.id, x.w])), f = FRIENDS.find(x => x.id === fid);
  run.friendMet = true;
  showSpot(`<div class="friendart ${f.cls}" style="width:100%;height:100%">${friendArt(f)}</div>`, 'pop shine'); SFX.hatch();
  if (S.sound) speak(f.hi);
  const amt = f.amt * chS();
  const what = f.type === 'hit' ? `bonks bad guys for ${amt} when you get it right` : f.type === 'heal' ? `heals you ${amt} when you get it right` : `blocks ${amt} of every hit`;
  await xOk(`<div class="xq">You meet ${f.name}, a ${f.kind}!</div><div class="xsub">“${f.hi}”<br>${f.name} ${what}. ${f.name} can help for ${FRIEND_FIGHTS} fights.<br><b>⭐ ${keepGoal(f)}</b></div>`, `Yes! Come with me, ${f.name}!`);
  if (run !== me) return;
  run.friend = Object.assign({}, f, { fights:0, right:0 });
  showSpot('', '');
  const sc = $('#scene'); if (sc){ sc.insertAdjacentHTML('beforeend', buddyHTML(true)); pathFit(); }
  buffsUI(); SFX.win();
  await sleep(700);
}
/* After a right answer, the trail friend helps. */
async function buddyHelp(){
  const f = run && run.friend; if (!f) return;
  f.right = (f.right || 0) + 1; buffsUI();
  const el = $('#budF'), amt = f.amt * chS();
  if (f.type === 'hit' && run.monHp > 0){
    anim(el, 'bonk', 700); await sleep(320); if (!run) return;
    anim($('#monF'), 'hit', 460); SFX.hit(); floater($('#monF'), `${f.name} -${amt}`, 'small');
    run.monHp = Math.max(0, run.monHp - amt); updateHP(); await sleep(520);
  } else if (f.type === 'heal' && run.kingHp < maxHP()){
    anim(el, 'twirl', 900); SFX.heal(); await sleep(300); if (!run) return;
    const h = Math.min(amt, maxHP() - run.kingHp); run.kingHp += h; updateKHP(); floater($('#kingF'), `+${h} ✨`, 'heal'); await sleep(520);
  }
}
/* The friend says a personal goodbye after 3 fights, or at the end of the chapter. */
async function friendBye(force){
  const f = run && run.friend; if (!f) return;
  if (!force && f.fights < FRIEND_FIGHTS) return;
  run.friend = null;
  const n = f.fights || 1;
  let msg = f.bye.replace('{n}', `${n} bad guy${n === 1 ? '' : 's'}`);
  if (run.pet && PETS[run.pet]) msg += ` Say bye to ${PETS[run.pet].name} for me!`;
  if (f.pet && !S.pets.includes(f.pet) && canKeep(f)){
    const ask = f.keep === 'candy' ? `Can I have a candy? Then can I stay with you forever?`
      : f.keep === 'gold' ? `Can you build me a home for ${KEEP_GOLD} gold? Then can I stay with you forever?`
      : `We got ${KEEP_RIGHT} right together! Can I stay with you forever?`;
    SFX.fanfare(); if (S.sound) speak(ask);
    const yes = await choice(`<div class="friendart ${f.cls}">${friendArt(f)}</div><div class="eyebrow">${f.name} has a question</div><h2>Can I stay?</h2><p class="saybig">“${ask}”</p>`,
      [{ label: f.keep === 'candy' ? 'Yes! Have a candy! 🍬' : f.keep === 'gold' ? `Yes! Build a home (${KEEP_GOLD} gold)` : 'Yes! Stay with me!', value:1 }, { label:'Not now', value:0 }]);
    if (yes){
      const ate = payKeep(f);
      S.pets.push(f.pet); save(); SFX.win();
      const happy = `${ate ? 'Yum! ' : ''}Yay! I am your pet now, King Patrick!`;
      if (S.sound) speak(happy);
      await choice(`<div class="friendart ${f.cls}">${friendArt(f)}</div><div class="eyebrow">New pet!</div><h2>${f.name} is your pet!</h2><p class="saybig">“${happy}”</p><p>Pick ${f.name} at the castle to bring ${f.name} on a quest.</p>`,
        [{ label:'Yay! 🎉', value:1 }]);
      const b = $('#budF'); if (b) b.remove(); buffsUI();
      return;
    }
  }
  const hint = f.pet && !S.pets.includes(f.pet) ? `<p>⭐ Next time: ${keepGoal(f)}</p>` : '';
  SFX.hatch(); if (S.sound) speak(msg);
  await choice(`<div class="friendart ${f.cls}">${friendArt(f)}</div><div class="eyebrow">Time for ${f.name} to go home</div><h2>Bye bye, ${f.name}!</h2><p class="saybig">“${msg}”</p>${hint}`,
    [{ label:`Bye, ${f.name}! 👋`, value:1 }]);
  const b = $('#budF'); if (b) b.remove(); buffsUI();
}
async function trailNotice(){
  S.seenTrail = true; save(); SFX.fanfare();
  await choice(`<div class="eyebrow">New!</div><h2>Explore the trail!</h2>
    <ul class="newlist">
      <li>🗺️ Walk between fights. <b>Pick a path!</b></li>
      <li>✨ Shiny = treasure. 👣 Tracks = a bad guy.</li>
      <li>💰 Find treasure chests, coins and a magic spring.</li>
      <li>🍭 Find <b>candy</b>! Eat it in a fight from your candy bag.</li>
      <li>🐐 Meet a special friend who helps you. Do their wish, and they can stay!</li>
      <li>🫧 Find lost minis in bubbles. Pop them free!</li>
    </ul>`, [{ label:'Let’s explore!', value:1 }]);
  renderCastle();
}

/* ---------------- save ---------------- */
const SAVE_KEY = 'kingPatrick.v3';
const DEFAULT = { v:3, gold:0, weapons:['dagger'], equipped:'dagger', cleared:[], pets:[], activePet:null, egg:null,
  critSec:12, sound:true, facts:{}, right:0, crits:0, seenIntro:false, codes:[],
  armor:0, accs:[], acc:null, daily:null, castle:0, races:{}, chase:{ wins:0, best:0 }, streak:0, bestStreak:0, beaten:0, doors:0, quests:0, supers:0, seenNews:false, candy:{}, seenTrail:false, care:null, treats:{}, seenCare:false, plv:{}, mc:{}, seenMC:false, mcNudge:'', seenBook:false };
const fresh = () => JSON.parse(JSON.stringify(DEFAULT));
function normalize(s){
  try {
    if (s && s.v === 3){
      const o = Object.assign(fresh(), s);
      o.weapons = o.weapons.filter(w => WEAPONS.some(x => x.id === w));
      o.pets = o.pets.filter(p => PETS[p]);
      { const l = {}; if (o.plv && typeof o.plv === 'object' && !Array.isArray(o.plv)) Object.keys(o.plv).forEach(k => { const v = Math.floor(o.plv[k]); if (PETS[k] && v > 0) l[k] = Math.min(9999, v); }); o.plv = l; }
      o.cleared = o.cleared.filter(c => ZONES.some(z => z.id === c));
      if (!Array.isArray(o.codes)) o.codes = [];
      if (!(typeof o.armor === 'number' && o.armor >= 0)) o.armor = 0;
      o.armor = Math.min(Math.floor(o.armor), ARMOR.length);
      o.apc = o.armor < ARMOR.length && typeof o.apc === 'number' ? Math.floor(o.apc) & 15 : 0;
      if (o.apc === 15){ o.armor++; o.apc = 0; }
      o.accs = Array.isArray(o.accs) ? o.accs.filter(a => ACCS.some(x => x.id === a)) : [];
      if (o.acc && !o.accs.includes(o.acc)) o.acc = null;
      if (!o.races || typeof o.races !== 'object' || Array.isArray(o.races)) o.races = {};
      if (!o.chase || typeof o.chase !== 'object') o.chase = { wins:0, best:0 };
      ['castle','streak','bestStreak','beaten','doors','quests','supers'].forEach(k => { if (!(typeof o[k] === 'number' && o[k] >= 0)) o[k] = 0; });
      { const c = {}; if (o.candy && typeof o.candy === 'object') Object.keys(o.candy).forEach(k => { const v = Math.floor(o.candy[k]); if (CANDY[k] && v > 0) c[k] = Math.min(99, v); }); o.candy = c; }
      { const t = {}; if (o.treats && typeof o.treats === 'object') Object.keys(o.treats).forEach(k => { const v = Math.floor(o.treats[k]); if (TREATS[k] && v > 0) t[k] = Math.min(99, v); }); o.treats = t; }
      if (o.care && typeof o.care === 'object' && !Array.isArray(o.care) && PETS[o.care.pet]){
        const c = o.care, num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
        o.care = { pet:c.pet, f:Math.max(0, Math.min(100, num(c.f, 60))), c:Math.max(0, Math.min(100, num(c.c, 60))), p:Math.max(0, Math.min(100, num(c.p, 60))),
          love:Math.max(0, Math.min(9999, Math.floor(num(c.love, 0)))), t:num(c.t, Date.now()), gift:typeof c.gift === 'string' ? c.gift : '', pats:Math.max(0, Math.floor(num(c.pats, 0))), patDay:typeof c.patDay === 'string' ? c.patDay : '' };
      } else o.care = null;
      /* Dec 15: every mini has its own care record (love, today's food, bath and play, gift day, pats). */
      { const m = {}, num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d), str = v => typeof v === 'string' ? v : '';
        if (o.mc && typeof o.mc === 'object' && !Array.isArray(o.mc)) Object.keys(o.mc).forEach(k => { const r = o.mc[k];
          if (PETS[k] && r && typeof r === 'object') m[k] = { l:Math.max(0, Math.min(9999, Math.floor(num(r.l, 0)))), d:str(r.d), f:r.f ? 1 : 0, c:r.c ? 1 : 0, p:r.p ? 1 : 0, g:str(r.g), pt:Math.max(0, Math.min(3, Math.floor(num(r.pt, 0)))) }; });
        /* Older saves: the one best pet's love moves to that mini (old hearts were at 15/40/80/130/200, new at 16/40/80/128/200). */
        if (!o.mcMig && o.care && PETS[o.care.pet]){
          const old = o.care.love, oh = [0, 15, 40, 80, 130, 200].reduce((l, x, i) => old >= x ? i : l, 0), nl = Math.max(old, [0, 16, 40, 80, 128, 200][oh]);
          const r = m[o.care.pet] || (m[o.care.pet] = { l:0, d:'', f:0, c:0, p:0, g:'', pt:0 }); r.l = Math.max(r.l, nl);
        }
        o.mcMig = true; o.mc = m; }
      if (typeof o.mcNudge !== 'string') o.mcNudge = '';
      if (o.daily && !(Array.isArray(o.daily.quests) && o.daily.quests.every(q => q && QUESTS[q.k]))) o.daily = null;
      /* Older saves: chapters 2 and 3 merged, so finishing Goblin Woods now earns the Trident. */
      if (o.cleared.includes('woods') && !o.weapons.includes('trident')) o.weapons.push('trident');
      /* Chapter 3 now also gives the Clover Hammer: hand it to players who already beat it, with a one-time note. */
      if (o.cleared.includes('coast') && !o.weapons.includes('hammer')){ o.weapons.push('hammer'); o.notice = 'hammer'; }
      /* Chapter 4 now also gives the Starfish Blade, so players who beat it can start Chapter 5. */
      if (o.cleared.includes('caves') && !o.weapons.includes('starfish')){ o.weapons.push('starfish'); if (!o.notice) o.notice = 'starfish'; }
      /* Chapter 6 now also gives the Rainbow Bow, so players who beat it can start Chapter 7. */
      if (o.cleared.includes('hive') && !o.weapons.includes('bow')){ o.weapons.push('bow'); if (!o.notice) o.notice = 'bow'; }
      if (o.activePet && !PETS[o.activePet]) o.activePet = null;
      restoreMissed(o);
      return o;
    }
  } catch(e){}
  return fresh();
}
/* Every finished chapter gives its weapon and at least one pet. Saves that missed either (an early exit from the
   win screen, an older copy of the game, or a secret code) get them back, and the castle says which pets arrived. */
function restoreMissed(o){
  ZONES.forEach(z => {
    if (!o.cleared.includes(z.id)) return;
    if (z.prize && z.prize !== 'trophy' && !o.weapons.includes(z.prize)) o.weapons.push(z.prize);
    /* Jonathan, Dec 13: finished chapters no longer give a mini; minis are found on the trail. */
  });
  if (Array.isArray(o.gift)) o.gift = o.gift.filter(g => PETS[g] && o.pets.includes(g));
  return o;
}
function readLocal(){ try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch(e){ return null; } }
const load = () => normalize(readLocal());
/* Progress is kept in this artifact's own storage (db, private to each player), so it survives closing the page.
   localStorage is only a quick backup, because the artifact viewer does not keep it between visits. */
let saveDoc = null, pushT = null, writing = false, again = false, savedTo = 'browser';
function writeLocal(){ try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch(e){} }
const saveBody = () => ({ save: JSON.parse(JSON.stringify(S)), t: S.t || 0 });
async function pushRemote(){
  clearTimeout(pushT); pushT = null;
  if (!saveDoc) return;
  if (writing){ again = true; return; }
  writing = true;
  try { await saveDoc.set(saveBody()); savedTo = 'account'; }
  catch(e){
    savedTo = 'browser';
    if (e && e.code === 'unavailable'){ await sleep(800 + rnd(800)); try { await saveDoc.set(saveBody()); savedTo = 'account'; } catch(e2){} }
  }
  writing = false;
  if (again){ again = false; pushRemote(); }
}
function save(){
  S.t = Date.now();
  writeLocal();
  clearTimeout(pushT); pushT = setTimeout(pushRemote, 400);
}
let S = load();
let run = null;
const hasProgress = s => !!(s.seenIntro || s.gold || s.cleared.length || s.pets.length || s.right);
async function connectSave(){
  try {
    const c = window.claude;
    if (!c || typeof c.use !== 'function') return null;
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
    if (!db || !user) return null;
    const id = await user.id();
    if (!id) return null;
    const ref = db.collection('data/users/' + id).doc('kingPatrick');
    const snap = await ref.get();
    saveDoc = ref;
    const d = snap.exists ? snap.data() : null;
    if (d && d.save) savedTo = 'account';
    const raw = d && d.save && d.save.v === 3 ? JSON.parse(JSON.stringify(d.save)) : null;
    if (raw && (d.t || 0) > (S.t || 0)){
      S = normalize(raw); writeLocal();
      return 'remote';
    }
    if (hasProgress(S)) pushRemote();
  } catch(e){}
  return null;
}
document.addEventListener('visibilitychange', () => { if (document.hidden && pushT) pushRemote(); });
window.addEventListener('pagehide', () => { if (pushT) pushRemote(); });

const weapon = id => WEAPONS.find(w => w.id === id) || WEAPONS[0];
const critLimit = () => S.critSec || 0;
const runPet = () => (run && run.pet && PETS[run.pet]) || null;

/* ---------------- sound ---------------- */
let AC = null;
function ac(){
  if (!S.sound) return null;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch(e){ return null; }
}
function tone(f, d, type='triangle', v=.12, at=0, f2){
  const a = ac(); if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .05);
}
function noise(d, v=.2, at=0){
  const a = ac(); if (!a) return;
  const t = a.currentTime + at, len = Math.floor(a.sampleRate * d), b = a.createBuffer(1, len, a.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = a.createBufferSource(), g = a.createGain(), fl = a.createBiquadFilter();
  s.buffer = b; g.gain.value = v; fl.type = 'lowpass'; fl.frequency.value = 1800;
  s.connect(fl).connect(g).connect(a.destination); s.start(t);
}
const SFX = {
  key(){ tone(700, .05, 'square', .035); },
  roll(){ for (let i = 0; i < 9; i++) tone(320 + Math.random() * 500, .035, 'square', .045, i * .075); },
  land(){ tone(523, .14, 'triangle', .13); },
  hit(){ noise(.12, .28); tone(260, .16, 'square', .07, 0, 110); },
  crit(){ noise(.16, .32); [523,659,784,1047,1319].forEach((f,i) => tone(f, .2, 'square', .07, .05 + i * .07)); },
  glance(){ tone(300, .14, 'triangle', .08, 0, 200); },
  soft(){ tone(440, .18, 'sine', .1); tone(392, .28, 'sine', .1, .18); },
  hurt(){ tone(190, .22, 'sawtooth', .06, 0, 90); },
  heal(){ tone(660, .1, 'sine', .09); tone(880, .16, 'sine', .09, .09); },
  win(){ [392,523,659,784].forEach((f,i) => tone(f, .22, 'triangle', .12, i * .11)); },
  fanfare(){ [[523,0],[523,.15],[523,.3],[659,.45],[784,.7],[659,.9],[784,1.05],[1047,1.25]].forEach(([f,t]) => tone(f, .26, 'square', .07, t)); },
  hatch(){ [784,988,1175,1568,1976].forEach((f,i) => tone(f, .16, 'sine', .1, i * .09)); },
  egg(){ tone(880, .1, 'sine', .07); },
};

/* ---------------- icons ---------------- */
const ICON = {
  coin:`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffc93c" stroke="#c58f00" stroke-width="2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#c58f00" stroke-width="1.8"/></svg>`,
  crown:`<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M3 18 L4 7 L9 12 L12 5 L15 12 L20 7 L21 18Z" fill="#ffc93c" stroke="#c58f00" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="14" r="1.8" fill="#ff4d6d"/></svg>`,
  sound:`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
  mute:`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  sliders:`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="6" r="2.6" fill="#ffc93c"/><circle cx="15" cy="12" r="2.6" fill="#ffc93c"/><circle cx="7" cy="18" r="2.6" fill="#ffc93c"/></svg>`,
  castle:`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 21V8h3v2h2V8h3v2h2V8h3v2h2V8h3v13h-7v-5a2 2 0 00-4 0v5z" fill="currentColor"/></svg>`,
  bolt:`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M13 2L4 14h6l-1 8 9-12h-6z" fill="currentColor"/></svg>`,
  sword:`<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M20 3l-9 9 1.5 1.5 9-9V3z" fill="currentColor"/><path d="M6 13l5 5M8.5 15.5L4 20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  back:`<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M9 6h11v12H9l-6-6z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 9.5l5 5M17 9.5l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  lock:`<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3" fill="#ffc93c"/><path d="M8 10V7a4 4 0 018 0v3" stroke="#ffc93c" stroke-width="2.4" fill="none"/><circle cx="12" cy="15.5" r="1.8" fill="#8a5a00"/></svg>`,
  key:`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="8" cy="12" r="4.5" fill="none" stroke="#ffc93c" stroke-width="2.6"/><path d="M12.5 12H21M18 12v3.5M21 12v2.5" stroke="#ffc93c" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  die:`<svg viewBox="0 0 100 100" width="40" height="40" aria-hidden="true"><polygon points="50,6 94,40 50,95 6,40" fill="#ffc93c" stroke="#8a5a00" stroke-width="5" stroke-linejoin="round"/><polygon points="50,6 76,44 50,60 24,44" fill="#ffe08a"/></svg>`,
};

/* ---------------- art ---------------- */
const INK = '#231a4a';
/* ---------------- 3D look (Jonathan, Dec 13: "more 3d graphics") ----------------
   Every flat color in the art becomes a lit gradient (light from the top left), thick strokes get a tube highlight,
   and the die gets shaded faces. Only the drawing changes: no game rules, saves or codes are touched. */
const K3 = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const host = document.createElementNS(NS, 'svg');
  host.setAttribute('width', '0'); host.setAttribute('height', '0'); host.setAttribute('aria-hidden', 'true'); host.setAttribute('focusable', 'false');
  host.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;pointer-events:none';
  const defs = document.createElementNS(NS, 'defs');
  host.appendChild(defs); document.body.appendChild(host);
  return { NS, defs, made: new Set() };
})();
const k3rgb = c => { c = c.slice(1); if (c.length === 3) c = [...c].map(x => x + x).join(''); return [0,2,4].map(i => parseInt(c.substr(i, 2), 16)); };
const k3hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const k3mix = (a, b, t) => a.map((v,i) => v + (b[i] - v) * t);
function k3make(tag, id, attrs, stops){
  const g = document.createElementNS(K3.NS, tag);
  g.setAttribute('id', id);
  for (const k in attrs) g.setAttribute(k, attrs[k]);
  stops.forEach(([o, c]) => { const s = document.createElementNS(K3.NS, 'stop'); s.setAttribute('offset', o); s.setAttribute('stop-color', c); g.appendChild(s); });
  K3.defs.appendChild(g);
}
/* kind: a = round, lit from the top left; m = the same for art drawn mirrored; b = lit from above (ground, hills); c = lit from the left (castle walls) */
function k3grad(c, kind){
  const id = 'k3' + kind + c.slice(1).toLowerCase();
  if (K3.made.has(id)) return id;
  K3.made.add(id);
  const b = k3rgb(c), W = [255,255,255], D = [20,14,60], lum = (b[0] * .3 + b[1] * .59 + b[2] * .11) / 255, dark = lum < .25;
  if (kind === 'b') k3make('linearGradient', id, { x1:0, y1:0, x2:0, y2:1 }, [[0, k3hex(k3mix(b, W, .24))], [.45, c], [1, k3hex(k3mix(b, D, .3))]]);
  else if (kind === 'c') k3make('linearGradient', id, { x1:0, y1:0, x2:1, y2:0 }, [[0, k3hex(k3mix(b, W, .12))], [.28, k3hex(k3mix(b, W, .34))], [.62, c], [1, k3hex(k3mix(b, D, .32))]]);
  else k3make('radialGradient', id, { cx: kind === 'm' ? .45 : .55, cy:.58, r:.68, fx: kind === 'm' ? .66 : .34, fy:.26 },
    [[0, k3hex(k3mix(b, W, .68))], [.2, k3hex(k3mix(b, W, .28))], [.52, c], [.82, k3hex(k3mix(b, D, dark ? .12 : .3))], [1, k3hex(k3mix(b, D, dark ? .25 : .55))]]);
  return id;
}
function shade3D(svg, kind='a'){
  if (!svg) return svg;
  return svg.replace(/<(circle|ellipse|rect|path|polygon|g)\b([^>]*)>/g, (t, tag, at) => {
    if (/\sopacity=|\sfilter=|url\(/.test(at)) return t;
    let k = kind;
    if (kind === 'b' || kind === 'c'){
      if (tag === 'circle' || tag === 'ellipse') k = 'a';
      else if (kind === 'c' && (tag !== 'rect' || +((at.match(/\swidth="([\d.]+)"/) || [])[1] || 999) >= 200)) k = 'b';
    }
    let out = t.replace(/\sfill="(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})"/, (m, c) => ` fill="url(#${k3grad(c, k)})"`);
    if ((kind === 'a' || kind === 'm') && tag === 'path' && /\/>$/.test(t) && /\sfill="none"/.test(at) && !/\stransform=/.test(at)){
      const sw = +((at.match(/\sstroke-width="([\d.]+)"/) || [])[1] || 0), sc = (at.match(/\sstroke="(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})"/) || [])[1], d = (at.match(/\sd="([^"]+)"/) || [])[1];
      if (sw >= 7 && sc && d){
        const dx = (kind === 'm' ? 1 : -1) * sw * .12;
        out += `<path d="${d}" stroke="${k3hex(k3mix(k3rgb(sc), [255,255,255], .55))}" stroke-width="${(sw * .34).toFixed(1)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".55" transform="translate(${dx.toFixed(1)} ${(-sw * .16).toFixed(1)})"/>`;
      }
    }
    return out;
  });
}
/* the die's five faces */
[['k3dT',0,0,0,1,'#fff6cf','#ffd451'],['k3dA',0,0,1,1,'#ffeaa0','#ffc93c'],['k3dC',0,0,1,1,'#f3b726','#d69500'],
 ['k3dB',0,0,1,1,'#ffd35a','#eaa800'],['k3dD',0,0,1,1,'#d99a00','#9c6c00']]
  .forEach(([id,x1,y1,x2,y2,a,b]) => k3make('linearGradient', id, { x1, y1, x2, y2 }, [[0, a], [1, b]]));
function eyes(x1, x2, y, r=7){
  return `<ellipse cx="${x1}" cy="${y}" rx="${r}" ry="${r*1.25}" fill="${INK}"/><ellipse cx="${x2}" cy="${y}" rx="${r}" ry="${r*1.25}" fill="${INK}"/>`+
    `<circle cx="${x1-r*.35}" cy="${y-r*.45}" r="${r*.4}" fill="#fff"/><circle cx="${x2-r*.35}" cy="${y-r*.45}" r="${r*.4}" fill="#fff"/>`;
}
const cheeks = (x1,x2,y,r=7) => `<ellipse cx="${x1}" cy="${y}" rx="${r}" ry="${r*.55}" fill="#ff7aa8" opacity=".45"/><ellipse cx="${x2}" cy="${y}" rx="${r}" ry="${r*.55}" fill="#ff7aa8" opacity=".45"/>`;
const smile = (x,y,w=10) => `<path d="M${x-w} ${y} Q${x} ${y+w*.85} ${x+w} ${y}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const shadow = (rx=66, o=.18) => `<ellipse cx="100" cy="190" rx="${rx}" ry="9" fill="#000" opacity="${o}"/>`;

/* Points of a star (or, with inner = outer, a polygon) for SVG polygons. */
function starPts(cx, cy, R, r, n=5, rot=-90){
  const pts = [], k = R === r ? n : n * 2;
  for (let i = 0; i < k; i++){
    const rad = (rot + i * 360 / k) * Math.PI / 180, d = (R === r || i % 2 === 0) ? R : r;
    pts.push(`${(cx + Math.cos(rad) * d).toFixed(1)},${(cy + Math.sin(rad) * d).toFixed(1)}`);
  }
  return pts.join(' ');
}
/* weapons: grip at 0,0 pointing up */
const WEAPON_ART = {
  dagger: () => `
    <rect x="-4.5" y="-2" width="9" height="20" rx="3.5" fill="#8a5a2b"/><path d="M-4.5 4h9M-4.5 10h9" stroke="#6b4423" stroke-width="1.5"/>
    <circle cx="0" cy="20" r="5" fill="#c58f00"/>
    <path d="M-7 -9 L-7 -50 L0 -66 L7 -50 L7 -9Z" fill="#e6edf7" stroke="#7d8db0" stroke-width="3" stroke-linejoin="round"/>
    <path d="M0 -13 L0 -56" stroke="#b9c6dc" stroke-width="2.5"/>
    <rect x="-14" y="-10" width="28" height="8" rx="4" fill="#b0b8c8" stroke="#6b7590" stroke-width="2"/>
    <circle cx="0" cy="-6" r="2.6" fill="#5bb8ff"/>`,
  cutlass: () => `
    <rect x="-5" y="-2" width="10" height="22" rx="4" fill="#3b2a6b"/><circle cx="0" cy="23" r="5.5" fill="#ffc93c"/>
    <path d="M-15 -6 Q-22 12 -4 21" stroke="#ffc93c" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M-8 -12 Q-15 -60 6 -98 Q19 -70 10 -12Z" fill="#e6edf7" stroke="#7d8db0" stroke-width="3" stroke-linejoin="round"/>
    <path d="M0 -16 Q-5 -56 6 -86" stroke="#b9c6dc" stroke-width="2.5" fill="none"/>
    <rect x="-19" y="-13" width="38" height="10" rx="5" fill="#ffc93c" stroke="#c58f00" stroke-width="2"/>
    <circle cx="-9" cy="-8" r="3.4" fill="#ff4d6d" stroke="#a8172b" stroke-width="1"/><circle cx="9" cy="-8" r="3.4" fill="#ff4d6d" stroke="#a8172b" stroke-width="1"/>`,
  trident: () => `
    <rect x="-4.5" y="-74" width="9" height="100" rx="4" fill="#e0b13a" stroke="#a8781a" stroke-width="2.5"/>
    <rect x="-6" y="0" width="12" height="16" rx="4" fill="#3b4fb8"/>
    <path d="M-26 -66 L-26 -96 L-21 -106 L-16 -96 L-16 -74 L16 -74 L16 -96 L21 -106 L26 -96 L26 -66 Q0 -56 -26 -66Z" fill="#3fc1c9" stroke="#1f7f86" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-5 -74 L-5 -108 L0 -122 L5 -108 L5 -74Z" fill="#3fc1c9" stroke="#1f7f86" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="0" cy="-66" r="6" fill="#fff" stroke="#b9c6dc" stroke-width="2"/>`,
  hammer: () => `
    <rect x="-5" y="-78" width="10" height="100" rx="4.5" fill="#a8743a" stroke="#6b4423" stroke-width="2.5"/>
    <rect x="-7" y="4" width="14" height="18" rx="4" fill="#3b4fb8"/><circle cx="0" cy="25" r="5" fill="#ffc93c"/>
    <rect x="-34" y="-108" width="68" height="36" rx="10" fill="#6fd36b" stroke="#2f8a3a" stroke-width="3.5"/>
    <rect x="-38" y="-104" width="8" height="28" rx="3" fill="#ffc93c" stroke="#c58f00" stroke-width="2"/><rect x="30" y="-104" width="8" height="28" rx="3" fill="#ffc93c" stroke="#c58f00" stroke-width="2"/>
    <g fill="#fff" stroke="#2f8a3a" stroke-width="1.5"><circle cx="-7" cy="-97" r="6.5"/><circle cx="7" cy="-97" r="6.5"/><circle cx="-7" cy="-83" r="6.5"/><circle cx="7" cy="-83" r="6.5"/></g>
    <circle cx="0" cy="-90" r="3.5" fill="#ffc93c"/>`,
  starfish: () => `
    <rect x="-5" y="-2" width="10" height="22" rx="4" fill="#1f7f86"/><path d="M-5 5h10M-5 11h10" stroke="#16606a" stroke-width="1.5"/><circle cx="0" cy="24" r="5.5" fill="#ffc93c"/>
    <path d="M-8 -20 L-8 -98 L0 -118 L8 -98 L8 -20Z" fill="#c8f4ff" stroke="#3fa7c9" stroke-width="3" stroke-linejoin="round"/>
    <path d="M0 -26 L0 -106" stroke="#effcff" stroke-width="3"/>
    <polygon points="${starPts(0,-10,24,10)}" fill="#ff9f6b" stroke="#d9622d" stroke-width="2.5" stroke-linejoin="round"/>
    <g fill="#ffd9c2"><circle cx="0" cy="-26" r="2"/><circle cx="-15" cy="-14" r="2"/><circle cx="15" cy="-14" r="2"/><circle cx="-9" cy="4" r="2"/><circle cx="9" cy="4" r="2"/></g>
    <circle cx="0" cy="-10" r="4.5" fill="#fff" stroke="#d9622d" stroke-width="1.5"/>`,
  axe: () => `
    <rect x="-5" y="-104" width="10" height="126" rx="4.5" fill="#a8743a" stroke="#6b4423" stroke-width="2.5"/>
    <rect x="-7" y="4" width="14" height="18" rx="4" fill="#3b4fb8"/><circle cx="0" cy="25" r="5" fill="#ffc93c"/>
    <path d="M-4 -104 L-24 -88 L-4 -72Z" fill="#ffc93c" stroke="#c58f00" stroke-width="3" stroke-linejoin="round"/>
    <path d="M2 -116 Q48 -124 56 -86 Q48 -48 2 -56Z" fill="#ffc93c" stroke="#c58f00" stroke-width="3.5" stroke-linejoin="round"/>
    ${[[15,-100],[29,-100],[22,-87],[36,-87],[15,-74],[29,-74]].map(([x,y]) => `<polygon points="${starPts(x,y,7,7,6,0)}" fill="#ffe08a" stroke="#c58f00" stroke-width="1.6"/>`).join('')}
    <path d="M12 -57 Q14 -46 17 -57Z" fill="#ff9f1c"/><ellipse cx="14.5" cy="-45" rx="3" ry="4" fill="#ff9f1c"/>
    <circle cx="0" cy="-108" r="6" fill="#ff9f1c" stroke="#c58f00" stroke-width="2"/>`,
  bow: () => `
    ${RAINBOW.map((c,i) => `<path d="M${14 + (i - 2.5) * 3} 28 Q${4 + (i - 2.5) * 3} 12 ${0 + (i - 2.5) * 3} 0 Q${-22 + (i - 2.5) * 3} -64 ${14 + (i - 2.5) * 3} -118" stroke="${c}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`).join('')}
    <path d="M18 28 L18 -118" stroke="#fff6d6" stroke-width="2"/>
    <path d="M18 -44 L-46 -44" stroke="#c58f00" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M-46 -44 L-36 -51 L-36 -37Z" fill="#ffc93c" stroke="#c58f00" stroke-width="2" stroke-linejoin="round"/>
    <path d="M14 -44 L22 -50 M14 -44 L22 -38" stroke="#ff8fc8" stroke-width="4" stroke-linecap="round"/>
    <rect x="-6" y="-9" width="12" height="20" rx="4" fill="#ffc93c" stroke="#c58f00" stroke-width="2"/>
    <polygon points="${starPts(14,-118,8,3.5)}" fill="#fff3a6" stroke="#c58f00" stroke-width="1.5"/>
    <polygon points="${starPts(14,28,7,3)}" fill="#fff3a6" stroke="#c58f00" stroke-width="1.5"/>`,
  spear: () => `
    <rect x="-4.5" y="-86" width="9" height="114" rx="4" fill="#4b3a8f" stroke="#2e2163" stroke-width="2.5"/>
    <rect x="-6.5" y="2" width="13" height="18" rx="4" fill="#2fbf9a"/><circle cx="0" cy="24" r="5" fill="#ffc93c"/>
    <path d="M-12 -84 L0 -126 L12 -84 Q0 -78 -12 -84Z" fill="#7fe8d0" stroke="#1f8a72" stroke-width="3" stroke-linejoin="round"/>
    <path d="M0 -88 L0 -118" stroke="#d8fff5" stroke-width="2.5"/>
    <path d="M-4 -82 Q-22 -74 -14 -58 Q-6 -46 -18 -36 Q-30 -28 -22 -18" stroke="#2fbf9a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M4 -76 Q22 -66 14 -50 Q8 -40 20 -30" stroke="#2fbf9a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <g fill="#d8fff5"><circle cx="-16" cy="-62" r="2"/><circle cx="-17" cy="-40" r="2"/><circle cx="16" cy="-52" r="2"/><circle cx="-22" cy="-22" r="1.8"/></g>
    <circle cx="0" cy="-84" r="5" fill="#ff8fc8" stroke="#c94b8a" stroke-width="1.5"/>`,
  claws: () => `
    <rect x="-5" y="-2" width="10" height="24" rx="4" fill="#4a4266"/><circle cx="0" cy="25" r="5" fill="#ffc93c"/>
    ${[-18,0,18].map(x => `<path d="M${x - 6} -24 Q${x - 8} -78 ${x + 10} -112 Q${x + 4} -74 ${x + 6} -24Z" fill="#e6edf7" stroke="#7d8db0" stroke-width="2.5" stroke-linejoin="round"/>`).join('')}
    <ellipse cx="0" cy="-16" rx="30" ry="16" fill="#ffb36b" stroke="#c46a2a" stroke-width="3"/>
    <ellipse cx="0" cy="-12" rx="11" ry="8" fill="#ffd9e6"/>
    <g fill="#ffd9e6"><circle cx="-17" cy="-24" r="5"/><circle cx="0" cy="-28" r="5"/><circle cx="17" cy="-24" r="5"/></g>
    <circle cx="0" cy="-2" r="4" fill="#b47bff" stroke="#6a4fb8" stroke-width="1.5"/>`,
  scepter: () => `
    <rect x="-5" y="-82" width="10" height="106" rx="4.5" fill="#ffc93c" stroke="#c58f00" stroke-width="2.5"/>
    <path d="M-5 -40h10M-5 -20h10" stroke="#c58f00" stroke-width="2"/>
    <rect x="-7" y="4" width="14" height="18" rx="4" fill="#d7263d"/><circle cx="0" cy="25" r="5.5" fill="#ffc93c" stroke="#c58f00" stroke-width="2"/>
    <path d="M-14 -80 Q0 -72 14 -80 L10 -86 L-10 -86Z" fill="#ffc93c" stroke="#c58f00" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="0" cy="-100" r="16" fill="#5bb8ff" stroke="#c58f00" stroke-width="3.5"/>
    <ellipse cx="-5" cy="-106" rx="5" ry="7" fill="#fff" opacity=".6" transform="rotate(-25 -5 -106)"/>
    ${Array.from({length:10}, (_,i) => { const a = (i * 36 - 90) * Math.PI / 180; return `<circle cx="${(Math.cos(a) * 23).toFixed(1)}" cy="${(-100 + Math.sin(a) * 23).toFixed(1)}" r="4" fill="${RAINBOW[i % 6]}" stroke="#fff" stroke-width="1.3"/>`; }).join('')}`,
};
const weaponSVG = id => shade3D(`<svg viewBox="-60 -128 120 160" aria-hidden="true"><g>${WEAPON_ART[id]()}</g></svg>`);

/* Jonathan's painted King Patrick (Dec 14). Crowned picture = everyday look, split into body, two legs (they swing when walking) and a dark fill behind the legs.
   Dec 14 (later): his 12 armor pictures are all painted in one pose on his new plain picture, so every outfit is cut into the
   same 4 pieces (crown, chest, boots, cape) and pieces of different outfits fit together. OUTFIT[0] is the everyday crowned
   look, OUTFIT[1] on are the armors in ARMOR order. A piece is [picture, x, y, width, height] in the king's 220 x 240 box.
   KFRAME holds his walking pictures (stride, mid-step) and the sword-raised picture (his own sword taken out, the chosen
   weapon is drawn in his raised hand), each with the everyday crown added. */
const KP = { body:"images/body-1.webp", legL:"images/legl-1.webp", legR:"images/legr-1.webp", back:"images/back-1.webp" };
const OUTFIT = [[["images/back-2.webp",66.13,10.0,67.4,65.47],["images/pic-91.webp",56.5,75.47,97.57,113.3],[["images/pic-92.webp",67.73,159.56,33.38,62.26,51.9,10.3],["images/pic-93.webp",101.11,158.92,37.55,57.45,40.2,10.6]],["images/pic-94.webp",43.02,128.11,59.7,66.44]],[["images/pic-95.webp",66.77,14.17,67.08,61.3],["images/pic-96.webp",56.5,75.47,79.92,106.23],[["images/pic-97.webp",67.73,159.56,33.38,62.59,51.9,10.3],["images/pic-98.webp",101.11,158.92,37.55,57.45,40.2,10.6]],["images/pic-99.webp",49.12,130.68,53.6,54.24]],[["images/pic-100.webp",66.45,8.4,68.04,67.08],["images/pic-101.webp",54.25,75.47,88.26,116.83],[["images/pic-102.webp",67.09,159.56,34.02,62.59,52.8,10.3],["images/pic-103.webp",101.11,158.92,37.23,57.13,40.5,10.7]],["images/pic-104.webp",42.06,130.04,60.66,66.12]],[["images/pic-105.webp",66.77,9.68,68.04,65.79],["images/pic-106.webp",54.57,75.47,85.05,117.47],[["images/pic-107.webp",66.77,159.56,34.34,62.59,53.3,10.3],["images/pic-108.webp",101.11,158.92,37.55,57.45,40.2,10.6]],["images/pic-109.webp",39.49,130.36,63.23,67.08]],[["images/pic-110.webp",65.16,9.36,68.68,66.12],["images/pic-111.webp",54.57,75.47,87.62,121.32],[["images/pic-112.webp",66.77,159.56,34.34,62.59,53.3,10.3],["images/pic-113.webp",101.11,158.92,37.23,57.45,40.5,10.6]],["images/pic-114.webp",38.21,129.07,64.51,71.25]],[["images/pic-115.webp",65.81,14.17,69.0,61.3],["images/pic-116.webp",56.5,75.47,79.92,107.52],[["images/pic-117.webp",67.73,159.56,33.38,62.59,51.9,10.3],["images/pic-118.webp",101.11,158.92,37.55,57.45,40.2,10.6]],["images/pic-119.webp",41.74,129.07,60.98,58.73]],[["images/pic-120.webp",66.77,10.32,67.72,65.15],["images/pic-121.webp",54.89,75.47,85.69,119.07],[["images/pic-122.webp",66.77,159.56,34.34,62.59,53.3,10.3],["images/pic-123.webp",101.11,158.92,36.91,57.45,40.9,10.6]],["images/pic-124.webp",39.81,130.04,62.91,68.68]],[["images/pic-125.webp",64.84,9.36,69.33,66.12],["images/pic-126.webp",54.25,75.47,86.01,121.32],[["images/pic-127.webp",66.77,159.56,34.34,62.59,53.3,10.3],["images/pic-128.webp",101.11,158.92,36.91,57.13,40.9,10.7]],["images/pic-129.webp",42.06,130.04,61.3,71.89]],[["images/pic-130.webp",66.77,9.68,68.04,65.79],["images/pic-131.webp",56.18,75.47,82.81,117.15],[["images/pic-132.webp",66.77,159.56,34.34,62.26,53.3,10.3],["images/pic-133.webp",101.11,158.92,37.23,57.13,40.5,10.7]],["images/pic-134.webp",41.74,131.0,60.98,65.79]],[["images/pic-135.webp",66.45,9.36,68.36,66.12],["images/pic-136.webp",52.97,75.47,89.55,120.68],[["images/pic-137.webp",66.77,159.56,34.34,62.59,53.3,10.3],["images/pic-138.webp",101.11,158.92,37.23,57.45,40.5,10.6]],["images/pic-139.webp",28.9,127.79,73.82,70.61]],[["images/pic-140.webp",60.99,9.04,75.42,66.44],["images/pic-141.webp",52.65,75.47,89.55,120.68],[["images/pic-142.webp",66.77,159.56,34.34,62.59,53.3,10.3],["images/pic-143.webp",101.11,158.92,37.23,57.45,40.5,10.6]],["images/pic-144.webp",28.9,127.79,73.82,70.93]],[["images/pic-145.webp",66.45,9.04,68.36,66.44],["images/pic-146.webp",52.65,75.47,89.55,120.68],[["images/pic-147.webp",66.77,159.56,34.34,62.59,53.3,10.3],["images/pic-148.webp",101.11,158.92,37.23,57.45,40.5,10.6]],["images/pic-149.webp",28.9,127.79,73.82,70.93]]];
/* Dec 16: 'raise2' and 'swing2' are Jonathan's crowned sword-raised and mid-swing pictures (files beside the page) with his sword taken out, so the chosen weapon shows in his fist. 'hands' is his two hands from the raised picture, drawn over the weapon. */
const KFRAME = {"hands":["images/king-hands.webp",134.81,47.23,23.11,18.29],"raise2":["images/king-raise2.webp",-6.09,26.05,167.86,195.78],"swing2":["images/king-swing2.webp",-8.65,15.14,165.29,206.69],"swing":["images/swing-1.webp", -10.26, 13.85, 212.47, 207.98],"stride":["images/stride-1.webp",46.55,10.0,107.84,210.86],"mid":["images/mid-1.webp",51.36,10.0,99.82,211.83],"raise":["images/raise-1.webp",40.45,-5.41,111.37,227.88]};
const KFIST = { up:[138.02, 50.76], plain:[145.08, 122.97], armor:[131.6, 147.0] };
const pImg = ([u, x, y, w, h]) => `<image href="${u}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
/* Boots (j 2) are two legs that swing on the trail, like the everyday look. */
const pieceImg = (o, j) => j === 2 ? OUTFIT[o][2].map((p, i) => `<g class="${i ? 'legR' : 'legL'}" style="transform-origin:${p[5]}% ${p[6]}%">${pImg(p)}</g>`).join('') : pImg(OUTFIT[o][j]);
const frameImg = f => { const [u, x, y, w, h] = KFRAME[f]; return `<image href="${u}" x="${x}" y="${y}" width="${w}" height="${h}"/>`; };
const kWeapon = (wid, [x, y]) => `<g transform="translate(${x} ${y})"><g class="kslash"><path d="M-6.1 -69.7 A70 70 0 0 1 61.8 32.9 A88 88 0 0 0 -6.1 -69.7Z" fill="#fff" fill-opacity=".85" stroke="#fffbe0" stroke-opacity=".5" stroke-width="3" stroke-linejoin="round"/></g><g class="kswing"><g transform="scale(.72)">${(WEAPON_ART[wid] || WEAPON_ART.dagger)()}</g></g></g>`;
/* King Patrick wearing armor pieces: cape, then boots, chest and crown, each from the outfit that piece slot wears. */
/* Dec 16: Jonathan's attack pictures for whole armor sets (outfit number: 2 Knight, 7 Gold). Wearing every piece of that set,
   the king winds up, swings (white slash), then stands again. His sword is taken out so the chosen weapon shows. */
const ARMOR_ATK = {"2":{"raise":["images/knight-raise.webp",-6.41,26.37,168.82,195.78],"hands":["images/knight-hands.webp",135.45,47.55,26.32,21.18],"swing":["images/knight-swing.webp",-8.97,15.14,165.93,207.01]},"7":{"raise":["images/gold-raise.webp",-6.41,26.37,168.82,195.46],"hands":["images/gold-hands.webp",135.45,47.55,26.32,21.18],"swing":["images/gold-swing.webp",-8.65,15.14,164.97,206.69]}};
function kingDressed(wid, L){
  const pieces = [3, 2, 1, 0].map(j => pieceImg(L[j], j)).join('');
  const A = L.every(t => t === L[0]) && ARMOR_ATK[L[0]];
  if (A){
    const W = WEAPON_ART[wid] || WEAPON_ART.dagger;
    return `<svg viewBox="0 0 220 240" aria-hidden="true" class="kingpaint kdress kfull"><g class="kastand">${pieces}</g><g class="kraise">${pImg(A.raise)}<g transform="translate(${KFIST.up[0]} ${KFIST.up[1]}) rotate(-62) scale(.72)">${W()}</g>${pImg(A.hands)}</g><g class="kswingf"><g transform="translate(143.48 139.66) rotate(127) scale(.72)">${W()}</g>${pImg(A.swing)}</g><g transform="translate(143.48 139.66)"><g class="kslash"><path d="M-6.1 -69.7 A70 70 0 0 1 61.8 32.9 A88 88 0 0 0 -6.1 -69.7Z" fill="#fff" fill-opacity=".85" stroke="#fffbe0" stroke-opacity=".5" stroke-width="3" stroke-linejoin="round"/></g></g></svg>`;
  }
  return `<svg viewBox="0 0 220 240" aria-hidden="true" class="kingpaint kdress">${pieces}${kWeapon(wid, L[1] ? KFIST.armor : KFIST.plain)}</svg>`;
}
const outfitSVG = o => `<svg viewBox="20 0 160 232" aria-hidden="true">${[3, 2, 1, 0].map(j => pieceImg(o, j)).join('')}</svg>`;
const pieceSVG = (o, j) => { const [, x, y, w, h] = j === 2 ? (([a, b]) => [0, a[1], Math.min(a[2], b[2]), b[1] + b[3] - a[1], Math.max(a[2] + a[4], b[2] + b[4]) - Math.min(a[2], b[2])])(OUTFIT[o][2]) : OUTFIT[o][j]; return `<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true">${pieceImg(o, j)}</svg>`; };

function kingPainted(wid){
  const W = WEAPON_ART[wid] || WEAPON_ART.dagger;
  return `<svg viewBox="0 0 220 240" aria-hidden="true" class="kingpaint kp0"><g class="kstand"><image href="${KP.back}" x="71.9" y="163.41" width="57.45" height="22.47"/><g class="legL" style="transform-origin:50% 13.9%"><image href="${KP.legL}" x="67.73" y="148.01" width="30.17" height="73.82"/></g><g class="legR" style="transform-origin:50% 15.0%"><image href="${KP.legR}" x="105.93" y="148.01" width="32.74" height="68.36"/></g><image href="${KP.body}" x="43.02" y="10.0" width="111.05" height="216.0"/></g><g class="kwalk kw1">${frameImg('stride')}</g><g class="kwalk kw2">${frameImg('mid')}</g><g class="kraise">${frameImg('raise2')}<g transform="translate(${KFIST.up[0]} ${KFIST.up[1]}) rotate(-62) scale(.72)">${W()}</g>${frameImg('hands')}</g><g class="kswingf"><g transform="translate(143.48 139.66) rotate(127) scale(.72)">${W()}</g>${frameImg('swing2')}</g><g transform="translate(145.08 122.97)"><g class="kslash"><path d="M-6.1 -69.7 A70 70 0 0 1 61.8 32.9 A88 88 0 0 0 -6.1 -69.7Z" fill="#fff" fill-opacity=".85" stroke="#fffbe0" stroke-opacity=".5" stroke-width="3" stroke-linejoin="round"/></g><g class="kswing"><g transform="scale(.72)">${W()}</g></g></g></svg>`;
}
function kingSVG(wid){
  const L = (typeof S !== 'undefined' && S) ? kingLook() : [0, 0, 0, 0];
  /* Dec 14: with no armor he is the everyday painted king (walking and sword-raised pictures); with armor he wears each piece he has. */
  if (L.every(t => !t)) return kingPainted(wid);
  return kingDressed(wid, L);
}
const KCROWN = [null, null,
  ['M70 52 L73 20 L88 37 L104 11 L120 37 L135 20 L138 52Z', '#dfe6ee', '#7d8896', '#eef2f6', '#5bb8ff', '#5bb8ff', '#5bb8ff'],
  ['M68 52 L70 16 L87 35 L104 6 L121 35 L138 16 L140 52Z', '#ffc93c', '#b5741a', '#c4162f', '#ff4d6d', '#ff4d6d', '#ff4d6d'],
  ['M66 52 L66 12 L86 34 L104 0 L122 34 L142 12 L142 52Z', '#ffd95e', '#c58f00', '#fff1b8', '#a66bff', '#a66bff', '#a66bff']];
function kingHead(t){
  if (t === 1) return `<path d="M60 74 Q104 52 150 74 L150 83 Q104 62 60 83Z" fill="#c9d2dc" stroke="#7d8896" stroke-width="2.5"/>
  <path d="M104 58 L111 66 L104 74 L97 66Z" fill="#7cc4ff" stroke="#7d8896" stroke-width="2"/>`;
  const c = KCROWN[t] || ['M70 52 L73 20 L88 37 L104 11 L120 37 L135 20 L138 52Z', '#ffc93c', '#c58f00', '#ffd95e', '#ff4d6d', '#5bb8ff', '#6fd36b'];
  return `<path d="${c[0]}" fill="${c[1]}" stroke="${c[2]}" stroke-width="3.5" stroke-linejoin="round"/>
  <rect x="70" y="46" width="68" height="9" rx="3" fill="${c[3]}" stroke="${c[2]}" stroke-width="3"/>
  <circle cx="104" cy="38" r="${t === 4 ? 7 : 5.5}" fill="${c[4]}"/><circle cx="86" cy="44" r="3.5" fill="${c[5]}"/><circle cx="122" cy="44" r="3.5" fill="${c[6]}"/>`;
}
function kingFlat(wid, L = [0, 0, 0, 0]){
  const [hd, bd, lg, bk] = L;
  const LEG = ['#3b2a6b', '#5a3a1f', '#c3ccd8', '#c3ccd8', '#ffd23f'][lg], BOOT = ['#5a3a1f', '#4a2f17', '#97a3b2', '#8c1b2b', '#e0a800'][lg];
  const BODY = ['#2f5bd3', '#3d6fd8', '#c7d0db', '#c7d0db', '#ffd23f'][bd], ARM = ['#2753c2', '#8a5a33', '#b3bdc9', '#b3bdc9', '#f0c12e'][bd];
  const BELT = bd === 1 ? '#5a3a1f' : '#ffc93c';
  const CAPE = [['#d7263d', '#a8172b'], null, ['#3a63c9', '#24439a'], ['#b3122e', '#7a0c1f'], ['#7b4fd0', '#5a35a8']][bk];
  const wing = `<path d="M86 126 Q40 114 20 64 Q44 86 62 88 Q34 68 32 40 Q60 76 78 84 Q60 62 62 40 Q88 84 98 120Z" fill="#fffaf0" stroke="#e2d6b4" stroke-width="2"/>`;
  return `<svg viewBox="0 0 220 240" aria-hidden="true">
  ${bk === 4 ? `${wing}<g transform="translate(212 0) scale(-1 1)">${wing}</g>` : ''}
  ${CAPE ? `<path d="M72 122 Q60 190 46 222 L156 222 Q140 170 130 122Z" fill="${CAPE[0]}"/>
  <path d="M72 122 Q60 190 46 222 L60 222 Q72 172 82 124Z" fill="${CAPE[1]}"/>` : ''}
  <rect x="82" y="190" width="17" height="24" rx="6" fill="${LEG}"/><rect x="104" y="190" width="17" height="24" rx="6" fill="${LEG}"/>
  <ellipse cx="91" cy="218" rx="14" ry="7" fill="${BOOT}"/><ellipse cx="117" cy="218" rx="14" ry="7" fill="${BOOT}"/>
  <path d="M74 130 Q70 196 101 198 Q134 196 130 130 Q101 118 74 130Z" fill="${BODY}"/>
  ${bd === 1 ? `<path d="M78 134 Q74 168 80 192 L94 192 L94 138Z M126 134 Q130 168 124 192 L110 192 L110 138Z" fill="#8a5a33"/>` : ''}
  ${bd === 3 ? `<path d="M91 136 L111 136 L111 190 L101 198 L91 190Z" fill="#c4162f" stroke="#ffc93c" stroke-width="2"/>` : ''}
  <rect x="73" y="168" width="58" height="9" fill="${BELT}"/><rect x="95" y="165" width="13" height="15" rx="3" fill="#fff1b8" stroke="#c58f00" stroke-width="2"/>
  ${bd === 2 ? `<path d="M92 138 L110 138 L110 152 Q101 162 92 152Z" fill="#2f5bd3" stroke="#ffc93c" stroke-width="2"/>` : ''}
  ${bd === 4 ? `<path d="M101 160 Q88 148 92 140 Q97 134 101 142 Q105 134 110 140 Q114 148 101 160Z" fill="#a66bff" stroke="#fff3a6" stroke-width="2"/>` : ''}
  <ellipse cx="76" cy="154" rx="9" ry="17" fill="${ARM}"/>
  ${bk === 1 ? `<circle cx="66" cy="160" r="21" fill="#a8743a" stroke="#5a3a1f" stroke-width="4"/><circle cx="66" cy="160" r="6" fill="#c9d2dc" stroke="#7d8896" stroke-width="2"/>` : ''}
  <path d="M70 128 Q101 146 134 128 Q132 118 101 116 Q72 118 70 128Z" fill="#fff"/>
  <circle cx="86" cy="128" r="2" fill="${INK}"/><circle cx="101" cy="133" r="2" fill="${INK}"/><circle cx="117" cy="128" r="2" fill="${INK}"/>
  <circle cx="61" cy="92" r="9" fill="#ffcaa2"/>
  <circle cx="104" cy="86" r="45" fill="#ffd9b8"/>
  <path d="M60 84 Q60 42 104 40 Q148 42 150 82 Q136 62 108 64 Q80 62 60 84Z" fill="#7a4a24"/>
  <path d="M60 84 Q64 70 76 66 Q70 76 68 90Z" fill="#7a4a24"/>
  ${eyes(100,128,92,7)}
  ${cheeks(88,138,108,8)}
  ${smile(114,108,8)}
  ${kingHead(hd)}
  <g transform="translate(146 160) rotate(40)">${WEAPON_ART[wid]()}</g>
  <ellipse cx="136" cy="152" rx="10" ry="16" fill="${ARM === '#8a5a33' ? '#3d6fd8' : bd ? ARM : '#2f5bd3'}" transform="rotate(-35 136 152)"/>
  <circle cx="146" cy="161" r="8.5" fill="#ffd9b8"/>
</svg>`;
}

const MON = {
  slime(c, boss){
    return `${shadow(70)}
    ${boss ? `<path d="M72 92 L58 50 L90 80Z M128 92 L142 50 L110 80Z" fill="#fff4c2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` : ''}
    <path d="M28 186 Q20 118 68 86 Q100 64 132 86 Q180 118 172 186 Q100 196 28 186Z" fill="${c}"/>
    <path d="M30 174 Q100 190 170 174 L172 186 Q100 196 28 186Z" fill="#000" opacity=".12"/>
    <ellipse cx="66" cy="110" rx="10" ry="18" fill="#fff" opacity=".45" transform="rotate(-30 66 110)"/>
    ${eyes(80,116,136,8)}
    ${boss ? `<path d="M68 116 L92 126 M128 116 L104 126" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M80 156 Q98 176 116 156Z" fill="${INK}"/><path d="M87 157 L91 164 L95 158Z M101 158 L105 164 L109 157Z" fill="#fff"/>`
           : smile(98,158,9)}
    ${cheeks(66,130,156,8)}`;
  },
  goblin(c, boss){
    return `${shadow(60)}
    <ellipse cx="82" cy="186" rx="14" ry="7" fill="#5a3a1f"/><ellipse cx="118" cy="186" rx="14" ry="7" fill="#5a3a1f"/>
    <path d="M68 184 Q64 136 100 130 Q136 136 132 184Z" fill="#8a5a33"/>
    <rect x="66" y="160" width="68" height="8" fill="#5a3a1f"/>
    <path d="M62 96 L12 68 L60 120Z" fill="${c}"/><path d="M138 96 L188 68 L140 120Z" fill="${c}"/>
    <path d="M58 100 L28 80 L58 112Z M142 100 L172 80 L142 112Z" fill="#ff9fae" opacity=".55"/>
    <ellipse cx="100" cy="100" rx="42" ry="38" fill="${c}"/>
    <ellipse cx="84" cy="96" rx="10" ry="11" fill="#fff6a8"/><ellipse cx="114" cy="96" rx="10" ry="11" fill="#fff6a8"/>
    <circle cx="81" cy="98" r="5" fill="${INK}"/><circle cx="111" cy="98" r="5" fill="${INK}"/>
    ${boss ? `<path d="M72 82 L94 88 M126 82 L104 88" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>` : ''}
    <ellipse cx="96" cy="112" rx="7" ry="5" fill="#000" opacity=".15"/>
    <path d="M82 122 Q98 132 114 122" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M90 125 L93 132 L97 126Z" fill="#fff"/>
    ${cheeks(72,126,114,6)}
    <g transform="translate(56 158) rotate(-25)"><rect x="-5" y="-52" width="10" height="58" rx="5" fill="#8a5a2b"/><ellipse cx="0" cy="-58" rx="13" ry="18" fill="#a8743a"/><circle cx="-4" cy="-62" r="2.5" fill="#5a3a1f"/><circle cx="4" cy="-52" r="2" fill="#5a3a1f"/></g>
    <circle cx="56" cy="158" r="9" fill="${c}"/>
    ${boss ? `<path d="M62 76 Q34 62 38 30 Q52 56 72 62Z M138 76 Q166 62 162 30 Q148 56 128 62Z" fill="#fff4c2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M58 84 Q60 50 100 48 Q140 50 142 84 Q100 74 58 84Z" fill="#9aa6c4" stroke="${INK}" stroke-width="3"/><circle cx="100" cy="64" r="5" fill="#ffc93c"/>` : ''}`;
  },
  shroom(c, boss){
    return `${shadow(56)}
    <ellipse cx="62" cy="152" rx="9" ry="6" fill="#fff1d6"/><ellipse cx="138" cy="152" rx="9" ry="6" fill="#fff1d6"/>
    <path d="M70 186 Q64 132 80 118 L120 118 Q136 132 130 186 Q100 192 70 186Z" fill="#fff1d6"/>
    ${eyes(88,114,146,6)}${cheeks(78,124,160,6)}
    ${boss ? `<path d="M76 134 Q88 126 96 136 M106 136 Q114 126 126 134" stroke="#f4f0ff" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M101 162 Q86 158 76 170 Q88 176 101 166 Q114 176 126 170 Q116 158 101 162Z" fill="#f4f0ff" stroke="#c9c0e8" stroke-width="2"/>
      <path d="M104 182 L100 196 L96 182" fill="#8a5a2b"/>` : smile(101,164,8)}
    <path d="M22 124 Q26 50 100 44 Q174 50 178 124 Q100 140 22 124Z" fill="${c}"/>
    <circle cx="70" cy="80" r="12" fill="#fff"/><circle cx="118" cy="64" r="9" fill="#fff"/><circle cx="148" cy="100" r="11" fill="#fff"/><circle cx="46" cy="108" r="6" fill="#fff"/><circle cx="100" cy="102" r="7" fill="#fff"/>`;
  },
  crab(c, boss){
    const claw = (x, r) => `<g transform="translate(${x} 104) rotate(${r})"><ellipse cx="0" cy="-11" rx="17" ry="11" fill="${c}" stroke="${INK}" stroke-width="3"/><ellipse cx="0" cy="10" rx="17" ry="9" fill="${c}" stroke="${INK}" stroke-width="3"/></g>`;
    return `${shadow(70)}
    <g stroke="${c}" stroke-width="8" stroke-linecap="round" fill="none"><path d="M62 160 L36 176 L32 190"/><path d="M68 170 L50 188"/><path d="M138 160 L164 176 L168 190"/><path d="M132 170 L150 188"/></g>
    <path d="M58 140 L36 112 M142 140 L164 112" stroke="${c}" stroke-width="11" stroke-linecap="round"/>
    ${claw(32,-25)}${claw(168,25)}
    <ellipse cx="100" cy="148" rx="58" ry="36" fill="${c}"/>
    <ellipse cx="78" cy="132" rx="16" ry="8" fill="#fff" opacity=".35"/>
    <path d="M86 118 L82 88 M114 118 L118 88" stroke="${c}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="82" cy="84" r="11" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="78" cy="86" r="5" fill="${INK}"/>
    <circle cx="118" cy="84" r="11" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="114" cy="86" r="5" fill="${INK}"/>
    ${smile(98,156,10)}${cheeks(72,126,152,7)}
    ${boss ? `<path d="M62 68 Q100 18 138 68 Q100 78 62 68Z" fill="${INK}"/><path d="M92 50 L108 50 M100 42 L100 58" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M60 70 Q100 82 140 70" stroke="#ffc93c" stroke-width="4" fill="none"/>` : ''}`;
  },
  puffer(c){
    let sp = '';
    for (let a = 0; a < 360; a += 30){
      const r = a * Math.PI / 180, cx = 100, cy = 112;
      const tx = cx + Math.cos(r) * 72, ty = cy + Math.sin(r) * 72;
      const b1x = cx + Math.cos(r - .16) * 50, b1y = cy + Math.sin(r - .16) * 50, b2x = cx + Math.cos(r + .16) * 50, b2y = cy + Math.sin(r + .16) * 50;
      sp += `<path d="M${b1x.toFixed(1)} ${b1y.toFixed(1)} L${tx.toFixed(1)} ${ty.toFixed(1)} L${b2x.toFixed(1)} ${b2y.toFixed(1)}Z" fill="#f0a500" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    }
    return `${shadow(46,.12)}
    <path d="M150 112 L188 86 L180 112 L188 138Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    ${sp}
    <circle cx="100" cy="112" r="56" fill="${c}"/>
    <ellipse cx="100" cy="138" rx="40" ry="24" fill="#fff" opacity=".5"/>
    <circle cx="76" cy="98" r="14" fill="#fff"/><circle cx="72" cy="100" r="7" fill="${INK}"/><circle cx="69.5" cy="97" r="2.6" fill="#fff"/>
    <circle cx="110" cy="96" r="11" fill="#fff"/><circle cx="107" cy="98" r="5.5" fill="${INK}"/><circle cx="105" cy="96" r="2" fill="#fff"/>
    <ellipse cx="62" cy="128" rx="7" ry="6.5" fill="${INK}"/><ellipse cx="62" cy="129" rx="3.5" ry="3" fill="#ff7aa8"/>
    <ellipse cx="90" cy="122" rx="7" ry="4" fill="#ff7aa8" opacity=".5"/>
    <path d="M118 128 Q138 146 116 156Z" fill="#000" opacity=".12"/>`;
  },
  jelly(c){
    let t = '';
    [62,82,100,118,138].forEach((x,i) => { t += `<path d="M${x} 118 Q${x + (i%2?10:-10)} 140 ${x} 160 T${x} 186" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round" opacity=".85"/>`; });
    return `${shadow(50,.1)}${t}
    <path d="M38 126 Q38 46 100 44 Q162 46 162 126 Q146 134 131 126 Q116 134 100 126 Q84 134 69 126 Q54 134 38 126Z" fill="${c}"/>
    <ellipse cx="72" cy="72" rx="12" ry="18" fill="#fff" opacity=".4" transform="rotate(-25 72 72)"/>
    ${eyes(84,118,94,7)}${smile(100,110,8)}${cheeks(70,132,108,7)}`;
  },
  bat(c){
    const wing = `<path d="M74 104 Q34 58 8 86 Q26 90 26 108 Q42 100 48 118 Q58 104 72 114Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    return `${shadow(40,.1)}
    ${wing}<g transform="translate(200 0) scale(-1 1)">${wing}</g>
    <path d="M78 90 L72 54 L96 80Z M122 90 L128 54 L104 80Z" fill="${c}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M80 84 L77 64 L90 80Z M120 84 L123 64 L110 80Z" fill="#ff9fae" opacity=".6"/>
    <ellipse cx="100" cy="112" rx="34" ry="32" fill="${c}"/>
    <ellipse cx="100" cy="124" rx="20" ry="15" fill="#fff" opacity=".3"/>
    ${eyes(88,112,104,7)}
    <path d="M90 124 Q100 132 110 124" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M93 126 L96 133 L99 127Z M101 127 L104 133 L107 126Z" fill="#fff"/>
    ${cheeks(78,122,118,6)}
    <path d="M90 144 L88 152 M110 144 L112 152" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  },
  wyrm(c, boss){
    return `${shadow(76)}
    <path d="M150 172 Q196 162 190 116 Q180 150 150 150Z" fill="${c}"/>
    <path d="M186 118 L194 104 L196 122Z" fill="#bff3ff" stroke="${INK}" stroke-width="2"/>
    <path d="M118 104 Q146 38 194 44 Q170 68 178 92 Q158 84 150 112Z" fill="#e6d9ff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M150 64 L160 96 M170 56 L166 88" stroke="#b9a3ff" stroke-width="2.5"/>
    <ellipse cx="114" cy="142" rx="54" ry="42" fill="${c}"/>
    <ellipse cx="98" cy="154" rx="30" ry="26" fill="#fff" opacity=".4"/>
    <path d="M104 100 L110 76 L118 100Z M126 104 L136 82 L142 108Z M146 114 L158 96 L160 122Z" fill="#bff3ff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="92" cy="184" rx="15" ry="8" fill="${c}"/><ellipse cx="136" cy="184" rx="15" ry="8" fill="${c}"/>
    <circle cx="66" cy="96" r="36" fill="${c}"/>
    <ellipse cx="38" cy="110" rx="22" ry="15" fill="${c}"/>
    <circle cx="26" cy="106" r="2.6" fill="${INK}"/><circle cx="34" cy="104" r="2.6" fill="${INK}"/>
    <path d="M56 64 L48 30 L70 60Z M82 64 L90 32 L96 66Z" fill="#bff3ff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    ${eyes(56,82,90,7.5)}
    ${boss ? `<path d="M44 74 L64 82 M94 74 L74 82" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M28 118 Q46 132 62 118Z" fill="${INK}"/><path d="M34 120 L38 127 L42 121Z M48 121 L52 127 L56 120Z" fill="#fff"/>`
           : smile(46,118,9)}
    ${cheeks(46,96,104,7)}`;
  },
};
MON.octo = (c, boss) => {
  let legs = '';
  [46,66,86,114,134,154].forEach((x,i) => {
    const d = i < 3 ? -1 : 1;
    legs += `<path d="M${x} 128 Q${x + d*4} 166 ${x + d*18} 178 Q${x + d*32} 184 ${x + d*28} 168" stroke="${c}" stroke-width="17" fill="none" stroke-linecap="round"/>`;
    legs += `<circle cx="${x + d*2}" cy="${152}" r="3" fill="#fff" opacity=".45"/><circle cx="${x + d*10}" cy="${170}" r="2.6" fill="#fff" opacity=".45"/>`;
  });
  return `${shadow(74)}${legs}
    <path d="M38 140 Q28 40 100 36 Q172 40 162 140 Q100 154 38 140Z" fill="${c}"/>
    <ellipse cx="68" cy="70" rx="12" ry="20" fill="#fff" opacity=".35" transform="rotate(-25 68 70)"/>
    <g fill="#fff" opacity=".22"><circle cx="128" cy="62" r="9"/><circle cx="146" cy="92" r="6"/><circle cx="112" cy="48" r="5"/></g>
    ${eyes(80,120,100,9)}
    ${boss ? `<path d="M64 80 L92 90 M136 80 L108 90" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M84 122 Q100 138 116 122Z" fill="${INK}"/><path d="M90 123 L94 130 L98 124Z M102 124 L106 130 L110 123Z" fill="#fff"/>
      <path d="M70 48 L72 14 L88 32 L100 6 L112 32 L128 14 L130 48Z" fill="#ffc93c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="30" r="5" fill="#fff4dc" stroke="#e0cfa6" stroke-width="2"/>`
      : smile(100,124,9)}
    ${cheeks(64,136,122,8)}`;
};
MON.bee = (c, boss) => {
  const wing = (x, r) => `<ellipse cx="${x}" cy="62" rx="20" ry="36" fill="#e6f6ff" opacity=".9" stroke="#9cc9e6" stroke-width="2.5" transform="rotate(${r} ${x} 62)"/>`;
  return `${shadow(60,.12)}
    ${wing(108,-12)}${wing(136,22)}
    <path d="M166 124 L198 134 L166 146Z" fill="${INK}"/>
    <g stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M92 160 L84 184"/><path d="M114 166 L112 188"/><path d="M136 164 L142 186"/></g>
    <ellipse cx="126" cy="132" rx="46" ry="36" fill="${c}"/>
    <g stroke="${INK}" stroke-width="9" fill="none"><path d="M112 98 Q104 132 112 166"/><path d="M136 98 Q144 132 136 166"/></g>
    <ellipse cx="120" cy="114" rx="14" ry="8" fill="#fff" opacity=".35"/>
    <path d="M52 82 Q42 56 30 50 M78 78 Q84 52 98 46" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="30" cy="50" r="5" fill="${INK}"/><circle cx="98" cy="46" r="5" fill="${INK}"/>
    <circle cx="66" cy="118" r="38" fill="${c}"/>
    <ellipse cx="54" cy="98" rx="9" ry="13" fill="#fff" opacity=".3" transform="rotate(-25 54 98)"/>
    ${eyes(52,82,114,8)}
    ${boss ? `<path d="M38 96 L60 104 M96 96 L74 104" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M54 136 Q67 148 80 136Z" fill="${INK}"/><path d="M59 137 L62 143 L65 138Z M69 138 L72 143 L75 137Z" fill="#fff"/>
      <path d="M40 86 L42 60 L54 74 L66 52 L78 74 L90 60 L92 86Z" fill="#ffc93c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="66" cy="72" r="4" fill="#ff4d6d"/>`
      : smile(67,138,8)}
    ${cheeks(40,96,132,7)}`;
};
MON.cloud = (c, boss) => {
  const puffs = [[52,118,34],[84,94,38],[122,90,40],[152,116,32],[100,128,44],[64,140,28],[140,142,28]].map(([x,y,r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
  return `${shadow(60,.12)}
    <path d="M78 164 L66 186 L80 184 L72 200" stroke="#ffd23f" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M128 166 L118 182 L130 182 L124 196" stroke="#ffd23f" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <g fill="#7fc4ff"><path d="M100 172 q-5 9 0 12 q5 -3 0 -12z"/><path d="M150 168 q-4 8 0 10 q4 -2 0 -10z"/></g>
    ${puffs}
    <ellipse cx="80" cy="80" rx="14" ry="9" fill="#fff" opacity=".55"/>
    ${eyes(84,118,118,8)}
    ${boss ? `<path d="M70 98 L94 108 M132 98 L108 108" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M84 138 Q101 156 118 138Z" fill="${INK}"/><path d="M90 139 L94 146 L98 140Z M104 140 L108 146 L112 139Z" fill="#fff"/>
      <path d="M72 62 L74 26 L90 46 L102 18 L114 46 L130 26 L132 62Z" fill="#ffc93c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="102" cy="42" r="5" fill="#5bb8ff"/>` : smile(101,140,9)}
    ${cheeks(70,132,134,7)}`;
};
MON.ghost = (c, boss) => `${shadow(46,.1)}
    <path d="M42 178 L42 100 Q42 40 100 38 Q158 40 158 100 L158 178 Q146 192 134 178 Q122 164 110 180 Q100 192 90 180 Q78 164 66 178 Q54 192 42 178Z" fill="${c}" opacity=".95"/>
    <ellipse cx="72" cy="78" rx="12" ry="20" fill="#fff" opacity=".7" transform="rotate(-20 72 78)"/>
    <path d="M42 120 Q20 112 18 92 Q30 108 44 106Z M158 120 Q180 112 182 92 Q170 108 156 106Z" fill="${c}"/>
    ${eyes(82,118,104,8)}
    <ellipse cx="100" cy="136" rx="${boss ? 12 : 9}" ry="${boss ? 14 : 11}" fill="${INK}"/>
    ${cheeks(66,134,124,7)}
    ${boss ? `<path d="M44 62 Q100 4 156 62 Q100 74 44 62Z" fill="${INK}"/><path d="M92 40 L108 40 M100 32 L100 48" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M42 64 Q100 80 158 64" stroke="#ffc93c" stroke-width="4" fill="none"/>
      <circle cx="118" cy="104" r="14" fill="none" stroke="${INK}" stroke-width="3"/><path d="M104 96 L60 70" stroke="${INK}" stroke-width="3"/>` : ''}`;
MON.cat = (c, boss, rainbow) => {
  const stripes = rainbow ? RAINBOW.map((s,i) => `<path d="M${74 + i*9} 132 Q${78 + i*9} 156 ${74 + i*9} 182" stroke="${s}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('') : `<path d="M86 136 Q92 150 86 160 M110 136 Q116 150 110 160" stroke="#000" stroke-width="5" fill="none" opacity=".15" stroke-linecap="round"/>`;
  return `${shadow(58)}
    <path d="M150 176 Q192 172 186 130 Q184 108 168 112 Q176 130 170 148 Q164 164 140 164Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M62 186 Q52 130 100 122 Q148 130 138 186Z" fill="${c}"/>
    ${stripes}
    <ellipse cx="78" cy="186" rx="15" ry="8" fill="${c}" stroke="${INK}" stroke-width="2"/><ellipse cx="122" cy="186" rx="15" ry="8" fill="${c}" stroke="${INK}" stroke-width="2"/>
    <path d="M56 86 L54 34 L90 64Z M144 86 L146 34 L110 64Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M62 76 L61 48 L80 64Z M138 76 L139 48 L120 64Z" fill="#ff9fc0"/>
    <ellipse cx="100" cy="96" rx="50" ry="42" fill="${c}"/>
    <ellipse cx="100" cy="112" rx="22" ry="15" fill="#fff" opacity=".45"/>
    <ellipse cx="80" cy="92" rx="10" ry="12" fill="#c8f56b"/><ellipse cx="120" cy="92" rx="10" ry="12" fill="#c8f56b"/>
    <ellipse cx="80" cy="93" rx="3.5" ry="10" fill="${INK}"/><ellipse cx="120" cy="93" rx="3.5" ry="10" fill="${INK}"/>
    <circle cx="77" cy="87" r="2.4" fill="#fff"/><circle cx="117" cy="87" r="2.4" fill="#fff"/>
    <path d="M95 106 L105 106 L100 112Z" fill="#ff7aa8"/>
    <path d="M100 112 Q94 120 88 116 M100 112 Q106 120 112 116" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M68 108 L36 102 M68 114 L38 118 M132 108 L164 102 M132 114 L162 118" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".7"/>
    ${cheeks(70,130,110,6)}
    ${boss ? `<path d="M68 78 L90 86 M132 78 L110 86" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M44 66 Q100 54 156 66 Q160 74 100 76 Q40 74 44 66Z" fill="#3b2a6b" stroke="${INK}" stroke-width="3"/>
      <path d="M70 64 L112 2 Q118 -4 120 6 L132 62Z" fill="#3b2a6b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M72 58 Q100 50 130 58" stroke="#ffc93c" stroke-width="5" fill="none"/><polygon points="${starPts(104,40,8,3.5)}" fill="#ffd23f"/>` : ''}`;
};
MON.shadow = (c, boss) => `${shadow(70,.25)}
    <path d="M30 190 Q46 120 64 96 Q100 70 136 96 Q154 120 170 190 Q150 178 136 190 Q120 176 100 190 Q80 176 64 190 Q50 178 30 190Z" fill="${c}"/>
    <path d="M64 96 Q100 70 136 96 Q130 150 100 160 Q70 150 64 96Z" fill="#3e3577"/>
    <circle cx="100" cy="88" r="44" fill="${c}"/>
    <path d="M58 92 Q60 44 100 42 Q140 44 142 92 Q120 70 100 72 Q80 70 58 92Z" fill="#3e3577"/>
    <ellipse cx="84" cy="92" rx="10" ry="12" fill="#ffe35b"/><ellipse cx="116" cy="92" rx="10" ry="12" fill="#ffe35b"/>
    <circle cx="82" cy="90" r="3" fill="#fff"/><circle cx="114" cy="90" r="3" fill="#fff"/>
    <path d="M70 76 L94 84 M130 76 L106 84" stroke="#120d2e" stroke-width="5" stroke-linecap="round"/>
    <path d="M84 114 Q100 126 116 114" stroke="#ffe35b" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M64 50 L66 14 L82 34 L100 6 L118 34 L134 14 L136 50Z" fill="#6a5acd" stroke="#120d2e" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="100" cy="30" r="5" fill="#ffe35b"/><circle cx="76" cy="40" r="3" fill="#b47bff"/><circle cx="124" cy="40" r="3" fill="#b47bff"/>
    <path d="M152 186 L160 70" stroke="#6a5acd" stroke-width="7" stroke-linecap="round"/><circle cx="160" cy="64" r="11" fill="#b47bff" stroke="#120d2e" stroke-width="3"/>
    <circle cx="150" cy="140" r="10" fill="${c}"/>
    <g fill="#b47bff" opacity=".6"><circle cx="36" cy="140" r="4"/><circle cx="24" cy="110" r="3"/><circle cx="176" cy="120" r="3.5"/></g>`;
const GOB = {"tiny":{"f":1,"w":218,"h":150,"nh":150,"src":"images/tiny-1.webp"},"pothat":{"f":1,"w":182,"h":259,"nh":259,"src":"images/pothat-1.webp"},"sling":{"w":201,"h":281,"nh":281,"src":"images/sling-1.webp"},"spy":{"w":216,"h":285,"nh":285,"src":"images/spy-1.webp"},"lamp":{"w":194,"h":275,"nh":275,"src":"images/lamp-1.webp"},"bow":{"w":168,"h":246,"nh":246,"src":"images/bow-1.webp"},"frog":{"w":210,"h":263,"nh":263,"src":"images/frog-2.webp"},"barrel":{"f":1,"w":193,"h":300,"nh":346,"src":"images/barrel-1.webp"},"shield":{"f":1,"w":197,"h":231,"nh":231,"src":"images/shield-1.webp"},"sword":{"w":169,"h":300,"nh":390,"src":"images/sword-1.webp"},"magic":{"w":205,"h":300,"nh":350,"src":"images/magic-1.webp"},"chief":{"f":1,"w":165,"h":300,"nh":371,"src":"images/chief-1.webp"}};
/* Jonathan's painted bad guys (Dec 14): sea creatures, wasps, slimes, mushrooms, cats, clouds, bats, wyrms, octopuses, ghosts and the Shadow King. lift = floats above the ground. */
Object.assign(GOB, {"pt_snappy":{"w":143,"h":136,"nh":152.3,"lift":0,"src":"images/pt_snappy-1.webp"},"pt_little":{"w":124,"h":90,"nh":105.8,"lift":0,"src":"images/pt_little-1.webp"},"pt_pinch":{"w":223,"h":204,"nh":270.8,"lift":0,"src":"images/pt_pinch-1.webp"},"pt_hermit":{"w":132,"h":145,"nh":192.8,"lift":0,"src":"images/pt_hermit-1.webp"},"pt_snip":{"w":194,"h":157,"nh":270.8,"lift":0,"src":"images/pt_snip-1.webp"},"pt_barnacle":{"w":186,"h":142,"nh":222.4,"lift":0,"src":"images/pt_barnacle-1.webp"},"pt_shadowpinch":{"w":184,"h":189,"nh":324.0,"lift":0,"src":"images/pt_shadowpinch-1.webp"},"pt_puff":{"w":150,"h":117,"nh":116.6,"lift":16,"src":"images/pt_puff-1.webp"},"pt_megapuff":{"w":195,"h":172,"nh":238.0,"lift":14,"src":"images/pt_megapuff-1.webp"},"pt_spiky":{"w":182,"h":155,"nh":178.8,"lift":16,"src":"images/pt_spiky-1.webp"},"pt_pearl":{"w":193,"h":151,"nh":178.8,"lift":16,"src":"images/pt_pearl-1.webp"},"pt_hail":{"w":187,"h":184,"nh":244.4,"lift":14,"src":"images/pt_hail-1.webp"},"pt_angler":{"w":202,"h":157,"nh":207.4,"lift":16,"src":"images/pt_angler-1.webp"},"pt_wobble":{"w":137,"h":181,"nh":207.4,"lift":8,"src":"images/pt_wobble-1.webp"},"pt_pinkjelly":{"w":154,"h":200,"nh":238.0,"lift":8,"src":"images/pt_pinkjelly-1.webp"},"pt_bubble":{"w":149,"h":202,"nh":270.8,"lift":8,"src":"images/pt_bubble-1.webp"},"pt_glow":{"w":163,"h":217,"nh":288.0,"lift":8,"src":"images/pt_glow-1.webp"},"pt_lantern":{"w":153,"h":211,"nh":324.0,"lift":8,"src":"images/pt_lantern-1.webp"},"pt_bigbloop":{"w":231,"h":211,"nh":238.0,"lift":0,"src":"images/pt_bigbloop-1.webp"},"pt_gemslime":{"w":206,"h":151,"nh":139.9,"lift":0,"src":"images/pt_gemslime-1.webp"},"pt_honeyslime":{"w":211,"h":162,"nh":152.3,"lift":0,"src":"images/pt_honeyslime-1.webp"},"pt_pumpkin":{"w":186,"h":171,"nh":165.3,"lift":0,"src":"images/pt_pumpkin-1.webp"},"pt_shadowbloop":{"w":216,"h":151,"nh":165.3,"lift":0,"src":"images/pt_shadowbloop-1.webp"},"pt_spore":{"w":159,"h":180,"nh":165.3,"lift":0,"src":"images/pt_spore-1.webp"},"pt_purpleshroom":{"w":147,"h":176,"nh":178.8,"lift":0,"src":"images/pt_purpleshroom-1.webp"},"pt_grandpa":{"w":185,"h":211,"nh":335.2,"lift":0,"src":"images/pt_grandpa-1.webp"},"pt_waspscout":{"w":171,"h":185,"nh":192.8,"lift":14,"src":"images/pt_waspscout-1.webp"},"pt_buzzy":{"w":162,"h":174,"nh":173.3,"lift":14,"src":"images/pt_buzzy-1.webp"},"pt_general":{"w":221,"h":248,"nh":350.4,"lift":0,"src":"images/pt_general-1.webp"},"pt_guard":{"w":194,"h":243,"nh":298.6,"lift":0,"src":"images/pt_guard-1.webp"},"pt_queenwasp":{"w":187,"h":260,"nh":381.9,"lift":0,"src":"images/pt_queenwasp-1.webp"},"pt_shadowwasp":{"w":184,"h":260,"nh":335.2,"lift":0,"src":"images/pt_shadowwasp-1.webp"},"pt_alleycat":{"w":228,"h":260,"nh":222.4,"lift":0,"src":"images/pt_alleycat-1.webp"},"pt_bigtom":{"w":239,"h":260,"nh":342.8,"lift":0,"src":"images/pt_bigtom-1.webp"},"pt_whiskers":{"w":198,"h":260,"nh":381.9,"lift":0,"src":"images/pt_whiskers-1.webp"},"pt_fluffy":{"w":254,"h":214,"nh":165.3,"lift":14,"src":"images/pt_fluffy-1.webp"},"pt_thunderpuff":{"w":260,"h":249,"nh":373.9,"lift":0,"src":"images/pt_thunderpuff-1.webp"},"pt_shadowking":{"w":210,"h":260,"nh":385.9,"lift":0,"src":"images/pt_shadowking-1.webp"},"pt_crystalbat":{"w":260,"h":137,"nh":105.8,"lift":22,"src":"images/pt_crystalbat-1.webp"},"pt_twinklebat":{"w":260,"h":139,"nh":110.1,"lift":22,"src":"images/pt_twinklebat-1.webp"},"pt_stormbat":{"w":260,"h":144,"nh":123.4,"lift":20,"src":"images/pt_stormbat-1.webp"},"pt_glitterwyrm":{"w":212,"h":207,"nh":362.1,"lift":0,"src":"images/pt_glitterwyrm-1.webp"},"pt_thunderwyrm":{"w":240,"h":201,"nh":270.8,"lift":0,"src":"images/pt_thunderwyrm-1.webp"},"pt_shadowwyrm":{"w":235,"h":191,"nh":274.0,"lift":0,"src":"images/pt_shadowwyrm-1.webp"},"pt_inkabelle":{"w":217,"h":205,"nh":335.2,"lift":0,"src":"images/pt_inkabelle-1.webp"},"pt_kraken":{"w":229,"h":181,"nh":259.1,"lift":0,"src":"images/pt_kraken-1.webp"},"pt_shadowinka":{"w":205,"h":179,"nh":244.4,"lift":0,"src":"images/pt_shadowinka-1.webp"},"pt_ghostpirate":{"w":175,"h":174,"nh":207.4,"lift":10,"src":"images/pt_ghostpirate-1.webp"},"pt_bones":{"w":173,"h":224,"nh":350.4,"lift":0,"src":"images/pt_bones-1.webp"},"pt_spooky":{"w":167,"h":162,"nh":178.8,"lift":12,"src":"images/pt_spooky-1.webp"}});
/* Bad guys always face King Patrick, who stands on the left (Jonathan, Dec 13). GOB f:1 = picture is mirrored. */
/* Painted goblins (Jonathan's pictures, Dec 13). Picture height follows how big each goblin is, so the
   little spear goblin is small and Chief Grub is the biggest. Ground shadow and soft edge help them sit on the stage. */
let gobN = 0;
function goblinPic(m){
  const g = GOB[m.img], id = 'gobf' + (++gobN);
  let H = 192 * Math.sqrt(g.nh / 390), W = H * g.w / g.h;
  if (W > 198){ H *= 198 / W; W = 198; }
  const lift = g.lift || 0, x = (100 - W / 2).toFixed(1), y = Math.max(2, 193 - H - lift).toFixed(1);
  const tint = m.tint === 'shadow'
    ? `<feColorMatrix type="matrix" values=".30 .14 .08 0 .03  .16 .20 .08 0 .02  .34 .26 .36 0 .10  0 0 0 1 0"/><feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#9b7bff" flood-opacity=".8"/>`
    : '';
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><filter id="${id}" x="-15%" y="-10%" width="130%" height="125%" color-interpolation-filters="sRGB">${tint}<feDropShadow dx="0" dy="2" stdDeviation="1.4" flood-color="#1b1230" flood-opacity=".5"/></filter></defs>${shadow(Math.max(34, W * .4) * (lift ? .75 : 1), lift ? .16 : .26)}<image href="${g.src}" x="${x}" y="${y}" width="${W.toFixed(1)}" height="${H.toFixed(1)}" preserveAspectRatio="xMidYMax meet" filter="url(#${id})"${g.f ? ' transform="translate(200 0) scale(-1 1)"' : ''}/></svg>`;
}
const monsterSVG = m => slimePic(m) || monsterArt(m);
const monsterArt = m => (m.img && GOB[m.img]) ? goblinPic(m) : shade3D(`<svg viewBox="0 0 200 200" aria-hidden="true">${MON[m.kind](m.color, m.boss || m.big)}</svg>`);

const RAINBOW = ['#ff5a5a','#ffa53d','#ffd23f','#6fd36b','#5bb8ff','#b47bff'];
/* Baby unicorn with a puffy rainbow mane and tail; body/edge colors make look-alike variants. */
function unicornArt(body, edge, wings){
  const mane = [[57,28],[52,33],[48,39],[46,46],[47,53],[50,59]].map(([x,y],i) => `<circle cx="${x}" cy="${y}" r="6.5" fill="${RAINBOW[i]}"/>`).join('');
  const tail = [[26,62],[20,64],[15,68],[12,74],[12,80],[15,86]].map(([x,y],i) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${RAINBOW[i]}"/>`).join('');
  return `${tail}
    <rect x="30" y="74" width="8" height="18" rx="4" fill="${body}" stroke="${edge}" stroke-width="2"/><rect x="52" y="74" width="8" height="18" rx="4" fill="${body}" stroke="${edge}" stroke-width="2"/>
    <rect x="30" y="88" width="8" height="5" rx="2" fill="#c58bff"/><rect x="52" y="88" width="8" height="5" rx="2" fill="#c58bff"/>
    <ellipse cx="46" cy="68" rx="24" ry="16" fill="${body}" stroke="${edge}" stroke-width="2"/>
    ${wings ? `<path d="M38 64 Q14 40 26 18 Q34 30 40 34 Q40 22 50 16 Q52 34 56 40 Q60 52 52 64Z" fill="#f4eeff" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M30 26 Q38 40 44 54 M48 22 Q50 40 50 56" stroke="${RAINBOW[4]}" stroke-width="2" fill="none" opacity=".7"/>
      ${RAINBOW.map((c,i) => `<circle cx="${24 + i*5}" cy="${20 + (i%2)*3}" r="2.2" fill="${c}"/>`).join('')}` : ''}
    <circle cx="66" cy="46" r="17" fill="${body}" stroke="${edge}" stroke-width="2"/>
    <ellipse cx="80" cy="53" rx="8" ry="6" fill="#ffe1ec"/>
    <path d="M60 32 L56 22 L66 29Z" fill="${body}" stroke="${edge}" stroke-width="2"/>
    <path d="M66 31 L72 8 L77 31Z" fill="#ffc93c" stroke="#c58f00" stroke-width="2" stroke-linejoin="round"/>
    <path d="M68 24 L75 22 M69 17 L74 15" stroke="#fff3b0" stroke-width="2" stroke-linecap="round"/>
    ${mane}
    <ellipse cx="70" cy="44" rx="3.6" ry="4.6" fill="${INK}"/><circle cx="69" cy="42.5" r="1.4" fill="#fff"/>
    <ellipse cx="66" cy="54" rx="4.5" ry="2.6" fill="#ff7aa8" opacity=".55"/>
    <path d="M78 58 Q81 60 84 58" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
}
/* Baby lion; mane colors make the plain and rainbow versions. */
function lionArt(mane){
  const ring = Array.from({length:12}, (_,i) => { const a = i * 30 * Math.PI / 180; return `<circle cx="${(66 + Math.cos(a) * 17).toFixed(1)}" cy="${(46 + Math.sin(a) * 17).toFixed(1)}" r="8" fill="${mane[i % mane.length]}"/>`; }).join('');
  return `
    <path d="M22 64 Q6 60 8 44" stroke="#ffc46b" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="8" cy="42" r="5" fill="${mane[0]}"/>
    <rect x="28" y="72" width="10" height="16" rx="5" fill="#ffc46b"/><rect x="50" y="72" width="10" height="16" rx="5" fill="#ffc46b"/>
    <ellipse cx="42" cy="66" rx="24" ry="16" fill="#ffc46b"/>
    <ellipse cx="46" cy="72" rx="13" ry="8" fill="#fff0cf"/>
    ${ring}
    <circle cx="66" cy="46" r="17" fill="#ffd27a"/>
    <circle cx="54" cy="32" r="5" fill="#ffd27a"/><circle cx="78" cy="32" r="5" fill="#ffd27a"/>
    <ellipse cx="68" cy="54" rx="9" ry="7" fill="#fff0cf"/>
    <path d="M65 50 L71 50 L68 54Z" fill="#c4462a"/>
    <path d="M68 54 Q64 59 61 57 M68 54 Q72 59 75 57" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    ${eyes(60,74,43,3.4)}
    <ellipse cx="57" cy="52" rx="3.5" ry="2.2" fill="#ff7aa8" opacity=".6"/><ellipse cx="79" cy="52" rx="3.5" ry="2.2" fill="#ff7aa8" opacity=".6"/>`;
}
const PET_ART = {
  /* Kept trail friends: the emoji art faces left, so flip it to face right like the other pets. */
  gus:       () => `<g transform="translate(100 0) scale(-1 1)"><text x="50" y="84" font-size="76" text-anchor="middle">🐐</text></g>`,
  pepper:    () => `<g transform="translate(100 0) scale(-1 1)"><text x="50" y="86" font-size="58" text-anchor="middle">🐐</text></g>`,
  sprinkles: () => `<g transform="translate(100 0) scale(-1 1)"><text x="50" y="84" font-size="72" text-anchor="middle">🦄</text></g>`,
  ember: () => `
    <path d="M30 76 Q4 76 8 54 Q16 68 32 66Z" fill="#ff6b3d"/>
    <path d="M40 54 Q22 28 32 20 Q38 34 52 36 Q48 46 48 56Z" fill="#ffb347" stroke="#c4462a" stroke-width="2"/>
    <ellipse cx="50" cy="70" rx="22" ry="19" fill="#ff6b3d"/>
    <ellipse cx="55" cy="74" rx="12" ry="11" fill="#ffd27a"/>
    <ellipse cx="40" cy="89" rx="7" ry="4" fill="#c4462a"/><ellipse cx="62" cy="89" rx="7" ry="4" fill="#c4462a"/>
    <path d="M48 28 L45 13 L55 23Z M62 23 L67 9 L71 25Z" fill="#ffe08a" stroke="#c58f00" stroke-width="1.5"/>
    <circle cx="58" cy="40" r="18" fill="#ff6b3d"/>
    <ellipse cx="73" cy="46" rx="9" ry="7" fill="#ff8a5c"/><circle cx="76" cy="44" r="1.4" fill="${INK}"/><circle cx="72" cy="44" r="1.4" fill="${INK}"/>
    <ellipse cx="61" cy="36" rx="3.5" ry="4.5" fill="${INK}"/><ellipse cx="50" cy="36" rx="3.5" ry="4.5" fill="${INK}"/><circle cx="60" cy="34.5" r="1.4" fill="#fff"/><circle cx="49" cy="34.5" r="1.4" fill="#fff"/>
    <ellipse cx="45" cy="46" rx="4" ry="2.4" fill="#ff3d7f" opacity=".5"/>
    <path d="M60 52 Q66 56 72 52" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
  hoot: () => `
    <path d="M28 32 L22 14 L40 25Z M72 32 L78 14 L60 25Z" fill="#8a5f3a"/>
    <ellipse cx="50" cy="58" rx="28" ry="32" fill="#a87b50"/>
    <ellipse cx="24" cy="62" rx="7" ry="16" fill="#8a5f3a"/><ellipse cx="76" cy="62" rx="7" ry="16" fill="#8a5f3a"/>
    <ellipse cx="50" cy="70" rx="18" ry="19" fill="#f0d6a8"/>
    <path d="M42 66 Q46 70 50 66 Q54 70 58 66 M42 74 Q46 78 50 74 Q54 78 58 74" stroke="#d4b07a" stroke-width="2" fill="none"/>
    <circle cx="39" cy="46" r="11" fill="#fff"/><circle cx="61" cy="46" r="11" fill="#fff"/>
    <circle cx="41" cy="47" r="5" fill="${INK}"/><circle cx="63" cy="47" r="5" fill="${INK}"/><circle cx="39.5" cy="45" r="1.6" fill="#fff"/><circle cx="61.5" cy="45" r="1.6" fill="#fff"/>
    <circle cx="39" cy="46" r="12.5" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="61" cy="46" r="12.5" fill="none" stroke="${INK}" stroke-width="2"/><path d="M48 44 Q50 42 52 44" stroke="${INK}" stroke-width="2" fill="none"/>
    <path d="M46 55 L54 55 L50 63Z" fill="#ff9f1c"/>
    <ellipse cx="42" cy="90" rx="6" ry="3.5" fill="#ff9f1c"/><ellipse cx="58" cy="90" rx="6" ry="3.5" fill="#ff9f1c"/>
    <path d="M28 22 L50 12 L72 22 L50 31Z" fill="${INK}"/><rect x="39" y="22" width="22" height="9" rx="2" fill="${INK}"/>
    <path d="M70 22 L74 34" stroke="#ffc93c" stroke-width="2.5"/><circle cx="74" cy="36" r="3" fill="#ffc93c"/>`,
  bun: () => `
    <ellipse cx="38" cy="28" rx="8" ry="22" fill="#fff" stroke="#ddd5f2" stroke-width="2" transform="rotate(-12 38 28)"/><ellipse cx="38" cy="30" rx="4" ry="15" fill="#ffb3c7" transform="rotate(-12 38 30)"/>
    <ellipse cx="62" cy="28" rx="8" ry="22" fill="#fff" stroke="#ddd5f2" stroke-width="2" transform="rotate(12 62 28)"/><ellipse cx="62" cy="30" rx="4" ry="15" fill="#ffb3c7" transform="rotate(12 62 30)"/>
    <circle cx="24" cy="76" r="7" fill="#fff" stroke="#ddd5f2" stroke-width="2"/>
    <ellipse cx="50" cy="74" rx="26" ry="19" fill="#fff" stroke="#ddd5f2" stroke-width="2"/>
    <ellipse cx="40" cy="91" rx="8" ry="4" fill="#fff" stroke="#ddd5f2" stroke-width="2"/><ellipse cx="62" cy="91" rx="8" ry="4" fill="#fff" stroke="#ddd5f2" stroke-width="2"/>
    <circle cx="52" cy="52" r="21" fill="#fff" stroke="#ddd5f2" stroke-width="2"/>
    <ellipse cx="46" cy="50" rx="3.5" ry="4.5" fill="${INK}"/><ellipse cx="60" cy="50" rx="3.5" ry="4.5" fill="${INK}"/><circle cx="45" cy="48.5" r="1.4" fill="#fff"/><circle cx="59" cy="48.5" r="1.4" fill="#fff"/>
    <path d="M51 57 L57 57 L54 61Z" fill="#ff7aa8"/><path d="M54 61 Q51 65 48 63 M54 61 Q57 65 60 63" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="40" cy="59" rx="4.5" ry="2.6" fill="#ff7aa8" opacity=".5"/><ellipse cx="66" cy="59" rx="4.5" ry="2.6" fill="#ff7aa8" opacity=".5"/>`,
  dot: () => `
    <path d="M30 76 L22 88 M46 80 L44 92 M62 78 L68 90" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M80 50 Q82 36 90 32 M72 50 Q70 36 74 30" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="90" cy="32" r="3" fill="${INK}"/><circle cx="74" cy="30" r="3" fill="${INK}"/>
    <ellipse cx="44" cy="62" rx="30" ry="24" fill="#ff4d4d"/>
    <path d="M44 38 Q48 62 44 86" stroke="#c8262d" stroke-width="2.5" fill="none"/>
    <circle cx="30" cy="54" r="6" fill="${INK}"/><circle cx="54" cy="48" r="5" fill="${INK}"/><circle cx="36" cy="74" r="5" fill="${INK}"/><circle cx="58" cy="70" r="4.5" fill="${INK}"/>
    <ellipse cx="32" cy="46" rx="6" ry="3" fill="#fff" opacity=".5" transform="rotate(-30 32 46)"/>
    <circle cx="76" cy="62" r="15" fill="${INK}"/>
    <circle cx="72" cy="59" r="4.2" fill="#fff"/><circle cx="82" cy="59" r="4.2" fill="#fff"/><circle cx="73" cy="60" r="2" fill="${INK}"/><circle cx="83" cy="60" r="2" fill="${INK}"/>
    <path d="M73 67 Q78 71 83 67" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  buzz: () => `
    <ellipse cx="38" cy="34" rx="12" ry="17" fill="#e6f6ff" stroke="#9cc9e6" stroke-width="2" transform="rotate(-22 38 34)"/>
    <ellipse cx="54" cy="31" rx="10" ry="15" fill="#e6f6ff" stroke="#9cc9e6" stroke-width="2" transform="rotate(14 54 31)"/>
    <path d="M20 60 L9 62 L20 66Z" fill="${INK}"/>
    <ellipse cx="46" cy="62" rx="28" ry="22" fill="#ffd23f"/>
    <path d="M34 42 Q30 62 34 80 M48 40 Q44 62 48 84" stroke="${INK}" stroke-width="7" fill="none"/>
    <path d="M68 44 Q70 32 78 28 M74 46 Q80 36 88 36" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="78" cy="28" r="3" fill="${INK}"/><circle cx="88" cy="36" r="3" fill="${INK}"/>
    ${eyes(62,74,58,3.6)}
    <path d="M63 68 Q68 72 74 68" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="58" cy="66" rx="4" ry="2.4" fill="#ff7aa8" opacity=".6"/><ellipse cx="78" cy="66" rx="3.5" ry="2.2" fill="#ff7aa8" opacity=".6"/>`,
  glim: () => `
    <circle cx="30" cy="66" r="24" fill="#fff6a8" opacity=".45"/>
    <ellipse cx="44" cy="44" rx="11" ry="16" fill="#e6f6ff" opacity=".85" stroke="#b9c6dc" stroke-width="1.5" transform="rotate(-25 44 44)"/>
    <ellipse cx="30" cy="66" rx="15" ry="13" fill="#ffef6b" stroke="#ffc93c" stroke-width="2"/>
    <ellipse cx="52" cy="60" rx="20" ry="15" fill="#5a4a9e"/>
    <ellipse cx="58" cy="42" rx="9" ry="14" fill="#e6f6ff" opacity=".85" stroke="#b9c6dc" stroke-width="1.5" transform="rotate(18 58 42)"/>
    <circle cx="72" cy="54" r="14" fill="#5a4a9e"/>
    <path d="M70 42 Q70 30 64 26 M78 42 Q84 32 90 32" stroke="#5a4a9e" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="68" cy="52" r="4.2" fill="#fff"/><circle cx="78" cy="52" r="4.2" fill="#fff"/><circle cx="69" cy="53" r="2" fill="${INK}"/><circle cx="79" cy="53" r="2" fill="${INK}"/>
    <path d="M69 60 Q74 64 79 60" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  squeak: () => `
    <path d="M24 76 Q6 72 10 54 Q12 46 18 46" stroke="#ff9fae" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <ellipse cx="44" cy="72" rx="24" ry="17" fill="#b8b3c9"/>
    <ellipse cx="36" cy="88" rx="7" ry="4" fill="#ff9fae"/><ellipse cx="56" cy="88" rx="7" ry="4" fill="#ff9fae"/>
    <circle cx="50" cy="34" r="13" fill="#b8b3c9"/><circle cx="50" cy="34" r="8" fill="#ffb3c7"/>
    <circle cx="76" cy="36" r="12" fill="#b8b3c9"/><circle cx="76" cy="36" r="7" fill="#ffb3c7"/>
    <ellipse cx="66" cy="56" rx="19" ry="17" fill="#c9c4d8"/>
    <circle cx="84" cy="60" r="4" fill="#ff7aa8"/>
    ${eyes(62,74,52,3.6)}
    <path d="M80 64 L94 62 M80 67 L94 70" stroke="${INK}" stroke-width="1.2"/>
    <ellipse cx="60" cy="62" rx="4" ry="2.4" fill="#ff7aa8" opacity=".55"/>`,
  hop: () => `
    <ellipse cx="26" cy="82" rx="14" ry="8" fill="#4fae5c"/><ellipse cx="74" cy="82" rx="14" ry="8" fill="#4fae5c"/>
    <ellipse cx="50" cy="68" rx="28" ry="21" fill="#6fd36b"/>
    <ellipse cx="50" cy="76" rx="15" ry="10" fill="#d8f5c0"/>
    <circle cx="36" cy="46" r="12" fill="#6fd36b"/><circle cx="64" cy="46" r="12" fill="#6fd36b"/>
    <circle cx="36" cy="45" r="7.5" fill="#fff"/><circle cx="64" cy="45" r="7.5" fill="#fff"/><circle cx="37" cy="46" r="3.8" fill="${INK}"/><circle cx="65" cy="46" r="3.8" fill="${INK}"/>
    <path d="M36 62 Q50 72 64 62" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="28" cy="62" rx="5" ry="3" fill="#ff7aa8" opacity=".5"/><ellipse cx="72" cy="62" rx="5" ry="3" fill="#ff7aa8" opacity=".5"/>
    <ellipse cx="38" cy="88" rx="7" ry="3.5" fill="#4fae5c"/><ellipse cx="62" cy="88" rx="7" ry="3.5" fill="#4fae5c"/>`,
  prickle: () => `
    <path d="M18 76 L10 64 L20 60 L14 46 L28 48 L26 34 L40 40 L44 26 L54 38 L64 28 L66 42 L74 38" fill="#7a5233" stroke="#5a3a1f" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="46" cy="66" rx="30" ry="22" fill="#8a5f3a"/>
    <path d="M58 50 Q88 52 92 68 Q88 82 60 82Z" fill="#f0d6a8"/>
    <circle cx="92" cy="68" r="4" fill="${INK}"/>
    <ellipse cx="72" cy="62" rx="3.6" ry="4.5" fill="${INK}"/><circle cx="71" cy="60.5" r="1.4" fill="#fff"/>
    <path d="M76 74 Q82 77 86 74" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="68" cy="72" rx="4.5" ry="2.6" fill="#ff7aa8" opacity=".55"/>
    <ellipse cx="38" cy="88" rx="7" ry="4" fill="#5a3a1f"/><ellipse cx="60" cy="88" rx="7" ry="4" fill="#5a3a1f"/>`,
  sparkle: () => unicornArt('#ffffff', '#ddd5f2'),
  twinkle: () => unicornArt('#ffe3f1', '#f5bfdc'),
  aurora: () => unicornArt('#fffaf0', '#e8d9b8', true),
  shimmer: () => `
    <path d="M26 72 Q2 64 8 38 Q20 54 34 62Z" fill="#b9a3ff" stroke="#8a74e0" stroke-width="2"/>
    <path d="M8 38 Q10 48 16 50 Q12 42 8 38Z" fill="#fff"/>
    <rect x="30" y="76" width="8" height="16" rx="4" fill="#a48ef0"/><rect x="52" y="76" width="8" height="16" rx="4" fill="#a48ef0"/>
    <ellipse cx="46" cy="70" rx="23" ry="15" fill="#b9a3ff"/>
    <ellipse cx="50" cy="76" rx="12" ry="7" fill="#fff" opacity=".6"/>
    <path d="M58 38 L58 14 L70 32Z M84 38 L90 14 L76 32Z" fill="#b9a3ff" stroke="#8a74e0" stroke-width="2" stroke-linejoin="round"/>
    <path d="M61 34 L61 22 L67 31Z M82 34 L86 22 L79 31Z" fill="#ffb3c7"/>
    <path d="M54 54 Q56 32 72 30 Q88 32 90 54 Q82 66 72 66 Q62 66 54 54Z" fill="#b9a3ff"/>
    <ellipse cx="76" cy="58" rx="10" ry="7" fill="#fff"/><circle cx="84" cy="56" r="3" fill="${INK}"/>
    <ellipse cx="66" cy="46" rx="3.4" ry="4.4" fill="${INK}"/><ellipse cx="80" cy="46" rx="3.4" ry="4.4" fill="${INK}"/><circle cx="65" cy="44.5" r="1.3" fill="#fff"/><circle cx="79" cy="44.5" r="1.3" fill="#fff"/>
    <path d="M72 30 L76 38 L72 42 L68 38Z" fill="#5bd8ff" stroke="#fff" stroke-width="1.5"/>
    <ellipse cx="62" cy="56" rx="4" ry="2.4" fill="#ff7aa8" opacity=".55"/>`,
  prism: () => {
    let wings = '';
    RAINBOW.forEach((c,i) => {
      wings += `<ellipse cx="30" cy="40" rx="${22 - i*3.2}" ry="${17 - i*2.5}" fill="${c}" transform="rotate(-25 30 40)"/>`;
      wings += `<ellipse cx="70" cy="40" rx="${22 - i*3.2}" ry="${17 - i*2.5}" fill="${c}" transform="rotate(25 70 40)"/>`;
      wings += `<ellipse cx="34" cy="68" rx="${15 - i*2.2}" ry="${12 - i*1.8}" fill="${c}" transform="rotate(20 34 68)"/>`;
      wings += `<ellipse cx="66" cy="68" rx="${15 - i*2.2}" ry="${12 - i*1.8}" fill="${c}" transform="rotate(-20 66 68)"/>`;
    });
    return `${wings}
    <ellipse cx="50" cy="60" rx="6" ry="22" fill="${INK}"/>
    <path d="M47 32 Q42 18 36 14 M53 32 Q58 18 64 14" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="36" cy="14" r="3" fill="#ff8fc8"/><circle cx="64" cy="14" r="3" fill="#ff8fc8"/>
    <circle cx="50" cy="34" r="10" fill="${INK}"/>
    <circle cx="46" cy="33" r="3.2" fill="#fff"/><circle cx="54" cy="33" r="3.2" fill="#fff"/><circle cx="46.5" cy="33.5" r="1.5" fill="${INK}"/><circle cx="54.5" cy="33.5" r="1.5" fill="${INK}"/>
    <path d="M46 39 Q50 42 54 39" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  },
  pebble: () => `
    <ellipse cx="17" cy="64" rx="9" ry="14" fill="#8a90a6"/><ellipse cx="83" cy="64" rx="9" ry="14" fill="#8a90a6"/>
    <rect x="28" y="82" width="16" height="11" rx="4" fill="#7a8096"/><rect x="56" y="82" width="16" height="11" rx="4" fill="#7a8096"/>
    <path d="M26 86 L22 54 Q28 34 50 32 Q74 34 78 54 L74 86Z" fill="#a3a9be"/>
    <path d="M30 40 Q40 30 50 35 Q58 28 68 36" stroke="#6fd36b" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="44" cy="31" r="3" fill="#ff8fc8"/>
    <path d="M32 70 L38 74 L36 80 M66 64 L70 70" stroke="#7a8096" stroke-width="2" fill="none"/>
    <circle cx="41" cy="56" r="6" fill="#5bd8ff"/><circle cx="61" cy="56" r="6" fill="#5bd8ff"/><circle cx="42" cy="55" r="2.2" fill="#fff"/><circle cx="62" cy="55" r="2.2" fill="#fff"/>
    <path d="M44 68 Q51 74 58 68" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  finn: () => `
    <path d="M20 62 L4 44 L8 64 L2 84 Z" fill="#6f8fb8"/>
    <path d="M44 44 L54 18 L64 44Z" fill="#6f8fb8"/>
    <ellipse cx="52" cy="64" rx="36" ry="22" fill="#8fb0d8"/>
    <ellipse cx="58" cy="72" rx="26" ry="12" fill="#eef5ff"/>
    <path d="M44 78 L34 94 L54 82Z" fill="#6f8fb8"/>
    <path d="M60 58 Q58 64 60 70 M65 58 Q63 64 65 70" stroke="#6f8fb8" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${eyes(72,84,56,3.6)}
    <path d="M72 70 Q79 76 86 70" stroke="${INK}" stroke-width="2.2" fill="#fff" stroke-linecap="round"/>
    <ellipse cx="68" cy="64" rx="4" ry="2.4" fill="#ff7aa8" opacity=".55"/><ellipse cx="88" cy="64" rx="3.4" ry="2.2" fill="#ff7aa8" opacity=".55"/>`,
  starla: () => `
    <ellipse cx="50" cy="92" rx="26" ry="4" fill="#000" opacity=".12"/>
    <polygon points="${starPts(50,58,42,19)}" fill="#ff9f6b" stroke="#d9622d" stroke-width="3" stroke-linejoin="round"/>
    <g fill="#ffd9c2"><circle cx="50" cy="28" r="2.6"/><circle cx="22" cy="50" r="2.6"/><circle cx="78" cy="50" r="2.6"/><circle cx="33" cy="82" r="2.6"/><circle cx="67" cy="82" r="2.6"/></g>
    ${eyes(42,58,56,4)}
    ${smile(50,67,6)}
    <ellipse cx="36" cy="64" rx="4" ry="2.4" fill="#ff4d7a" opacity=".45"/><ellipse cx="64" cy="64" rx="4" ry="2.4" fill="#ff4d7a" opacity=".45"/>`,
  splash: () => `
    <path d="M22 62 Q8 50 4 38 Q14 44 20 50 Q14 38 18 28 Q26 44 28 58Z" fill="#a9d2f5" stroke="#7fb3e0" stroke-width="1.5"/>
    <ellipse cx="54" cy="64" rx="34" ry="22" fill="#d9ecff" stroke="#9cc9e6" stroke-width="2"/>
    <ellipse cx="60" cy="72" rx="22" ry="11" fill="#fff"/>
    ${RAINBOW.map((c,i) => `<circle cx="${32 + i*7}" cy="${48 + Math.abs(i - 2.5) * 1.6}" r="3" fill="${c}"/>`).join('')}
    <path d="M76 48 L97 9 L85 52Z" fill="#fff3b0" stroke="#c58f00" stroke-width="1.5" stroke-linejoin="round"/>
    ${RAINBOW.map((c,i) => { const t = (i + 1) / 7, x = 80.5 + 16.5 * t, y = 50 - 41 * t, w = 5 * (1 - t) + 1; return `<path d="M${(x - w).toFixed(1)} ${(y - 1).toFixed(1)} L${(x + w).toFixed(1)} ${(y + 1).toFixed(1)}" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`; }).join('')}
    <path d="M50 78 Q40 92 58 88Z" fill="#a9d2f5"/>
    ${eyes(68,80,60,3.4)}
    <path d="M74 70 Q78 73 82 70" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="64" cy="68" rx="4" ry="2.4" fill="#ff7aa8" opacity=".55"/><ellipse cx="85" cy="67" rx="3" ry="2" fill="#ff7aa8" opacity=".55"/>`,
  petal: () => `
    <path d="M26 66 L6 78 L12 66 L4 58 L24 60Z" fill="#2a9aa0"/>
    <path d="M40 56 Q28 22 52 12 Q56 34 54 54Z" fill="#b5f0f2" stroke="#2a9aa0" stroke-width="2" stroke-linejoin="round"/>
    <path d="M40 80 L38 90 M50 82 L50 92" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="46" cy="66" rx="22" ry="16" fill="#3fc1c9"/>
    <ellipse cx="50" cy="72" rx="12" ry="8" fill="#e6fffb"/>
    <circle cx="66" cy="48" r="14" fill="#3fc1c9"/>
    <path d="M78 46 L99 43 L78 51Z" fill="#5a4a3a"/>
    <ellipse cx="66" cy="59" rx="8" ry="4.5" fill="#ff4d9a"/>
    <ellipse cx="69" cy="45" rx="3.2" ry="4" fill="${INK}"/><circle cx="68" cy="43.6" r="1.3" fill="#fff"/>
    <ellipse cx="59" cy="52" rx="3.8" ry="2.2" fill="#ff7aa8" opacity=".6"/>`,
  honey: () => `
    <circle cx="30" cy="30" r="10" fill="#b07a44"/><circle cx="70" cy="30" r="10" fill="#b07a44"/><circle cx="30" cy="30" r="5" fill="#e8b98a"/><circle cx="70" cy="30" r="5" fill="#e8b98a"/>
    <ellipse cx="50" cy="74" rx="27" ry="19" fill="#b07a44"/>
    <ellipse cx="50" cy="78" rx="15" ry="11" fill="#e8b98a"/>
    <ellipse cx="37" cy="91" rx="8" ry="4" fill="#8a5a2b"/><ellipse cx="63" cy="91" rx="8" ry="4" fill="#8a5a2b"/>
    <circle cx="50" cy="46" r="22" fill="#b07a44"/>
    <ellipse cx="50" cy="55" rx="10" ry="8" fill="#f0d6a8"/><ellipse cx="50" cy="51" rx="4.5" ry="3.2" fill="${INK}"/>
    <path d="M45 58 Q50 62 55 58" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${eyes(41,59,42,3.4)}
    <ellipse cx="35" cy="52" rx="4" ry="2.4" fill="#ff7aa8" opacity=".5"/><ellipse cx="65" cy="52" rx="4" ry="2.4" fill="#ff7aa8" opacity=".5"/>
    <path d="M68 70 Q66 64 72 62 L84 62 Q90 64 88 70 L86 86 Q78 90 70 86Z" fill="#ffc93c" stroke="#c58f00" stroke-width="2"/>
    <path d="M68 66 L88 66" stroke="#c58f00" stroke-width="2"/><path d="M74 66 Q75 74 77 66" fill="#ff9f1c"/>
    <circle cx="66" cy="76" r="6" fill="#b07a44"/>`,
  blossom: () => {
    let stripes = '';
    RAINBOW.forEach((c,i) => { const x = 25 + i * 7.2, h = 22 * Math.sqrt(Math.max(0, 1 - ((x - 44) / 28) ** 2)) - 2; stripes += `<path d="M${x.toFixed(1)} ${(62 - h).toFixed(1)} L${x.toFixed(1)} ${(62 + h).toFixed(1)}" stroke="${c}" stroke-width="6.5"/>`; });
    return `
    <ellipse cx="34" cy="32" rx="12" ry="18" fill="#fff" opacity=".9" stroke="#ff8fc8" stroke-width="2" transform="rotate(-22 34 32)"/>
    <ellipse cx="52" cy="29" rx="10" ry="16" fill="#fff" opacity=".9" stroke="#5bb8ff" stroke-width="2" transform="rotate(14 52 29)"/>
    <circle cx="30" cy="26" r="2" fill="#ffd23f"/><circle cx="54" cy="22" r="2" fill="#b47bff"/>
    <path d="M16 60 L5 62 L16 66Z" fill="${INK}"/>
    <ellipse cx="44" cy="62" rx="28" ry="22" fill="#fff8e1"/>
    ${stripes}
    <circle cx="76" cy="58" r="15" fill="#fff8e1" stroke="#ffd23f" stroke-width="2"/>
    <path d="M70 44 Q68 32 62 28 M80 44 Q84 32 92 30" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="62" cy="28" r="3" fill="#ff5a5a"/><circle cx="92" cy="30" r="3" fill="#5bb8ff"/>
    ${eyes(71,82,56,3.4)}
    <path d="M72 64 Q77 68 82 64" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="67" cy="63" rx="3.5" ry="2.2" fill="#ff7aa8" opacity=".6"/><ellipse cx="86" cy="62" rx="3" ry="2" fill="#ff7aa8" opacity=".6"/>`;
  },
  comet: () => `
    <path d="M30 76 Q4 76 8 54 Q16 68 32 66Z" fill="#b9a3ff"/>
    ${RAINBOW.map((c,i) => `<circle cx="${[9,10,13,17,22,27][i]}" cy="${[56,62,67,71,73,74][i]}" r="2.6" fill="${c}"/>`).join('')}
    <path d="M40 54 Q22 28 32 20 Q38 34 52 36 Q48 46 48 56Z" fill="#fff" stroke="#b47bff" stroke-width="2"/>
    ${RAINBOW.map((c,i) => `<circle cx="${[32,34,37,41,45,48][i]}" cy="${[22,28,33,37,41,46][i]}" r="2.2" fill="${c}"/>`).join('')}
    <ellipse cx="50" cy="70" rx="22" ry="19" fill="#b9a3ff"/>
    <ellipse cx="55" cy="74" rx="12" ry="11" fill="#fff4c2"/>
    <ellipse cx="40" cy="89" rx="7" ry="4" fill="#8a74e0"/><ellipse cx="62" cy="89" rx="7" ry="4" fill="#8a74e0"/>
    <path d="M48 28 L45 13 L55 23Z" fill="${RAINBOW[0]}" stroke="#fff" stroke-width="1"/><path d="M56 24 L58 10 L63 23Z" fill="${RAINBOW[2]}" stroke="#fff" stroke-width="1"/><path d="M65 25 L71 11 L72 27Z" fill="${RAINBOW[4]}" stroke="#fff" stroke-width="1"/>
    <circle cx="58" cy="40" r="18" fill="#b9a3ff"/>
    <ellipse cx="73" cy="46" rx="9" ry="7" fill="#cbb9ff"/><circle cx="76" cy="44" r="1.4" fill="${INK}"/><circle cx="72" cy="44" r="1.4" fill="${INK}"/>
    <ellipse cx="61" cy="36" rx="3.5" ry="4.5" fill="${INK}"/><ellipse cx="50" cy="36" rx="3.5" ry="4.5" fill="${INK}"/><circle cx="60" cy="34.5" r="1.4" fill="#fff"/><circle cx="49" cy="34.5" r="1.4" fill="#fff"/>
    <ellipse cx="45" cy="46" rx="4" ry="2.4" fill="#ff3d7f" opacity=".5"/>
    <path d="M60 52 Q66 56 72 52" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
  shelly: () => `
    <ellipse cx="32" cy="84" rx="8" ry="6" fill="#7ed67b"/><ellipse cx="66" cy="84" rx="8" ry="6" fill="#7ed67b"/>
    <path d="M14 74 L6 70 L14 68Z" fill="#7ed67b"/>
    <circle cx="80" cy="60" r="13" fill="#7ed67b"/>
    <rect x="76" y="52" width="16" height="9" rx="4" fill="#bfe6ff" stroke="${INK}" stroke-width="2"/><circle cx="86" cy="56.5" r="2.6" fill="${INK}"/>
    <path d="M74 54 L68 52" stroke="${INK}" stroke-width="2"/>
    <path d="M80 67 Q85 70 89 66" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M16 74 Q18 34 50 32 Q80 34 82 74Z" fill="#3fa34d" stroke="#2a7a37" stroke-width="3"/>
    <path d="M40 48 L50 42 L60 48 L60 58 L50 64 L40 58Z" fill="#6cc75a"/>
    <path d="M24 62 L32 56 L36 64 L30 70 L22 70Z M76 62 L68 56 L64 64 L70 70 L78 70Z" fill="#6cc75a"/>
    <path d="M30 40 Q50 52 72 40" stroke="#ffc93c" stroke-width="4" fill="none" opacity=".9"/>
    <rect x="12" y="70" width="76" height="8" rx="4" fill="#a8e88a"/>`,
  fluff: () => `
    <rect x="30" y="74" width="7" height="16" rx="3" fill="#5a4a6a"/><rect x="58" y="74" width="7" height="16" rx="3" fill="#5a4a6a"/>
    ${[[30,60,12],[42,52,13],[56,52,13],[66,62,12],[48,68,16],[34,72,10],[62,74,10]].map(([x,y,r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#c8d6f0" stroke-width="1.5"/>`).join('')}
    <ellipse cx="76" cy="50" rx="12" ry="14" fill="#5a4a6a"/>
    <ellipse cx="66" cy="44" rx="7" ry="4" fill="#5a4a6a" transform="rotate(-25 66 44)"/>
    ${[[70,36,6],[78,34,6],[84,40,5]].map(([x,y,r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')}
    <ellipse cx="80" cy="48" rx="3" ry="3.8" fill="#fff"/><circle cx="80.5" cy="48.5" r="1.8" fill="${INK}"/>
    <path d="M80 58 Q83 60 86 57" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="73" cy="55" rx="3" ry="2" fill="#ff7aa8" opacity=".7"/>`,
  talon: () => `
    <path d="M24 66 L6 74 L10 64 L4 56 L22 58Z" fill="#8a5a2b"/>
    <path d="M36 58 Q20 34 40 26 Q46 44 52 54Z" fill="#a8743a" stroke="#6b4423" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="46" cy="66" rx="24" ry="20" fill="#a8743a"/>
    <ellipse cx="52" cy="72" rx="13" ry="12" fill="#f0d6a8"/>
    <path d="M40 84 L36 92 M44 85 L44 93 M56 85 L56 93 M60 84 L64 92" stroke="#ffb300" stroke-width="3" stroke-linecap="round"/>
    <circle cx="64" cy="44" r="17" fill="#fff"/>
    <path d="M48 40 Q52 30 64 28 Q58 34 60 40Z" fill="#f2f2f2"/>
    <path d="M78 42 Q94 44 86 58 Q84 50 76 50Z" fill="#ffb300" stroke="#c58f00" stroke-width="1.5"/>
    <ellipse cx="68" cy="42" rx="3.4" ry="4.3" fill="${INK}"/><circle cx="67" cy="40.5" r="1.4" fill="#fff"/>
    <path d="M62 34 L72 37" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="60" cy="52" rx="4" ry="2.4" fill="#ff7aa8" opacity=".55"/>`,
  iris: () => `
    ${RAINBOW.map((c,i) => `<path d="M34 66 Q${12 - i*2} ${70 + i*4} ${4 + i} ${84 + i*2}" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}
    ${RAINBOW.map((c,i) => `<path d="M44 56 Q${30 + i*3} ${30 - i*2} ${22 + i*6} ${16 + i*1.5}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}
    <ellipse cx="48" cy="66" rx="20" ry="17" fill="#ff7a45"/>
    <ellipse cx="53" cy="70" rx="11" ry="10" fill="#ffd23f"/>
    <path d="M44 82 L42 92 M54 83 L54 93" stroke="#c4462a" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="66" cy="46" r="14" fill="#ff7a45"/>
    <path d="M62 34 Q60 20 66 14 Q66 26 70 32 Q74 22 82 20 Q76 30 74 36Z" fill="#ffd23f" stroke="#ff7a45" stroke-width="1.5"/>
    <path d="M78 44 L92 48 L78 52Z" fill="#ffc93c" stroke="#c58f00" stroke-width="1.5" stroke-linejoin="round"/>
    <ellipse cx="70" cy="44" rx="3.2" ry="4" fill="${INK}"/><circle cx="69" cy="42.6" r="1.3" fill="#fff"/>
    <ellipse cx="62" cy="53" rx="3.8" ry="2.2" fill="#ff3d7f" opacity=".55"/>`,
  flipper: () => `
    <ellipse cx="50" cy="90" rx="34" ry="5" fill="#000" opacity=".12"/>
    <path d="M18 78 L4 70 L8 82 L2 90 L20 86Z" fill="#8fa0b8"/>
    <path d="M14 84 Q14 58 44 54 Q70 52 76 70 Q80 88 54 88Z" fill="#b8c6d8"/>
    <ellipse cx="44" cy="80" rx="20" ry="8" fill="#eef3fa"/>
    <path d="M48 84 L38 94 L58 90Z" fill="#8fa0b8"/>
    <circle cx="70" cy="50" r="20" fill="#b8c6d8"/>
    <ellipse cx="80" cy="57" rx="9" ry="7" fill="#eef3fa"/>
    <ellipse cx="82" cy="53" rx="3" ry="2.2" fill="${INK}"/>
    <path d="M76 60 L64 62 M76 62 L66 66 M88 60 L98 62 M88 62 L96 66" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>
    ${eyes(64,78,44,3.8)}
    <path d="M78 61 Q82 64 86 61" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="60" cy="54" rx="4" ry="2.4" fill="#ff7aa8" opacity=".55"/>`,
  coral: () => `
    <path d="M44 80 Q28 92 34 74 Q38 64 48 70" stroke="#ff8fc8" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M52 32 Q38 50 46 68 Q50 78 46 82" stroke="#ff8fc8" stroke-width="22" fill="none" stroke-linecap="round"/>
    <path d="M52 32 Q38 50 46 68 Q50 78 46 82" stroke="#fff4fa" stroke-width="17" fill="none" stroke-linecap="round"/>
    ${RAINBOW.map((c,i) => `<path d="M${41 + Math.abs(i - 2) * 1.5} ${40 + i*7} L${52 - Math.abs(i - 2.5)} ${39 + i*7}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`).join('')}
    <path d="M38 46 Q26 44 24 34 Q34 34 40 40Z" fill="#ffd9ec" stroke="#ff8fc8" stroke-width="1.5"/>
    <path d="M50 18 L46 8 L54 13 L58 4 L60 15Z" fill="#ffd23f" stroke="#c58f00" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M64 30 L80 30 Q84 33 80 36 L64 36Z" fill="#fff4fa" stroke="#ff8fc8" stroke-width="2"/>
    <circle cx="57" cy="28" r="12" fill="#fff4fa" stroke="#ff8fc8" stroke-width="2"/>
    <ellipse cx="59" cy="26" rx="3" ry="3.8" fill="${INK}"/><circle cx="58" cy="24.8" r="1.2" fill="#fff"/>
    <ellipse cx="55" cy="34" rx="3.2" ry="2" fill="#ff7aa8" opacity=".6"/>`,
  luna: () => `
    <path d="M48 46 Q14 14 8 40 Q10 62 46 54Z" fill="#a8f0c6" stroke="#2fbf71" stroke-width="2"/>
    <path d="M52 46 Q86 14 92 40 Q90 62 54 54Z" fill="#a8f0c6" stroke="#2fbf71" stroke-width="2"/>
    <path d="M46 58 Q22 70 26 92 Q40 86 48 64Z" fill="#a8f0c6" stroke="#2fbf71" stroke-width="2"/>
    <path d="M54 58 Q78 70 74 92 Q60 86 52 64Z" fill="#a8f0c6" stroke="#2fbf71" stroke-width="2"/>
    <circle cx="26" cy="38" r="6" fill="#fff3a6" stroke="#ffb300" stroke-width="1.5"/><circle cx="74" cy="38" r="6" fill="#fff3a6" stroke="#ffb300" stroke-width="1.5"/>
    <ellipse cx="50" cy="62" rx="8" ry="20" fill="#f4f0ff"/>
    <path d="M44 62h12M44 70h12" stroke="#d8cff0" stroke-width="2"/>
    <circle cx="50" cy="40" r="10" fill="#f4f0ff"/>
    <path d="M46 32 Q40 18 32 16 M54 32 Q60 18 68 16" stroke="#8a6a3a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M36 18 l-4 4 M64 18 l4 4" stroke="#8a6a3a" stroke-width="1.5"/>
    ${eyes(46,54,40,2.6)}
    <path d="M47 46 Q50 48 53 46" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
  nova: () => `<g transform="translate(100 0) scale(-.5 .5)">${MON.cat('#fff4fb', false, true)}</g>`,
  leo: () => lionArt(['#ffb347','#ff9f1c','#e8781a']),
  roary: () => lionArt(RAINBOW),
  tusk: () => `
    <ellipse cx="50" cy="92" rx="30" ry="4" fill="#000" opacity=".12"/>
    <rect x="28" y="72" width="11" height="18" rx="5" fill="#9aa6c4"/><rect x="52" y="72" width="11" height="18" rx="5" fill="#9aa6c4"/>
    <path d="M16 66 Q8 70 10 78" stroke="#9aa6c4" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="42" cy="64" rx="28" ry="20" fill="#b8c2dc"/>
    <ellipse cx="54" cy="44" rx="14" ry="17" fill="#ffc8dc" stroke="#9aa6c4" stroke-width="3"/>
    <circle cx="68" cy="46" r="18" fill="#b8c2dc"/>
    <path d="M78 54 Q90 58 88 72 Q86 84 94 86" stroke="#b8c2dc" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M74 60 Q78 70 86 70" stroke="#fffaf0" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="72" cy="42" rx="3.2" ry="4" fill="${INK}"/><circle cx="71" cy="40.6" r="1.3" fill="#fff"/>
    <ellipse cx="66" cy="52" rx="4" ry="2.4" fill="#ff7aa8" opacity=".55"/>
    <path d="M58 22 L60 14 L66 20 L70 12 L74 20 L80 14 L80 24Z" fill="#ffc93c" stroke="#c58f00" stroke-width="1.5" stroke-linejoin="round"/>`,
  biscuit: () => `
    <path d="M18 60 Q8 54 12 46 Q18 52 24 54Z" fill="#e8a05a"/>
    <rect x="28" y="72" width="9" height="14" rx="4" fill="#fff"/><rect x="54" y="72" width="9" height="14" rx="4" fill="#fff"/>
    <ellipse cx="42" cy="64" rx="26" ry="15" fill="#e8a05a"/>
    <ellipse cx="46" cy="70" rx="15" ry="8" fill="#fff"/>
    <path d="M28 52 Q42 46 56 54" stroke="#d7263d" stroke-width="5" fill="none"/>
    <path d="M56 26 L58 8 L68 22Z M76 24 L84 8 L86 26Z" fill="#e8a05a" stroke="#b86e2a" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="70" cy="40" r="17" fill="#e8a05a"/>
    <path d="M70 26 Q64 40 72 54 Q86 54 86 44 Q84 34 76 30Z" fill="#fff"/>
    <ellipse cx="85" cy="46" rx="4" ry="3" fill="${INK}"/>
    <ellipse cx="64" cy="38" rx="3.2" ry="4" fill="${INK}"/><circle cx="63" cy="36.6" r="1.3" fill="#fff"/>
    <ellipse cx="78" cy="38" rx="3" ry="3.8" fill="${INK}"/><circle cx="77" cy="36.6" r="1.2" fill="#fff"/>
    <path d="M76 52 Q80 56 84 52" stroke="${INK}" stroke-width="1.8" fill="#ff7aa8" stroke-linecap="round"/>
    <circle cx="44" cy="54" r="3.5" fill="#ffc93c" stroke="#c58f00" stroke-width="1"/>`,
  majesty: () => `${unicornArt('#ffe9a8', '#c58f00', true)}
    <g transform="translate(80 34) rotate(18)"><path d="M-8 4 L-7 -5 L-3 0 L0 -7 L3 0 L7 -5 L8 4Z" fill="#ffc93c" stroke="#c58f00" stroke-width="1.3" stroke-linejoin="round"/><circle cx="0" cy="1" r="1.4" fill="#ff4d6d"/></g>`,
};
const petSVG = id => PET_PAINT[id] ? paintSVG(id) : shade3D(petFlat(id), PETS[id] && PETS[id].mon ? 'm' : 'a');
const petFlat = id => {
  const p = PETS[id];
  if (p && p.mon) return `<svg viewBox="0 0 200 200" aria-hidden="true"><g transform="translate(200 0) scale(-1 1)">${MON[p.mon[0]](p.mon[1])}</g></svg>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${PET_ART[id]()}</svg>`;
};
function eggSVG(p=0){ return shade3D(eggFlat(p)); }
function eggFlat(p=0){
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
  <ellipse cx="50" cy="94" rx="24" ry="4" fill="#000" opacity=".15"/>
  <path d="M50 8 Q79 10 80 58 Q80 93 50 93 Q20 93 20 58 Q21 10 50 8Z" fill="#fff4dc" stroke="#e0cfa6" stroke-width="2.5"/>
  <circle cx="38" cy="38" r="6" fill="#8fd3ff"/><circle cx="62" cy="56" r="8" fill="#ff8fc8"/><circle cx="42" cy="72" r="5" fill="#ffc93c"/><circle cx="60" cy="28" r="4" fill="#9be07a"/><circle cx="30" cy="58" r="3.5" fill="#c58bff"/>
  ${p >= .5 ? `<path d="M22 50 L32 44 L40 52 L48 44 L56 52 L64 44 L78 50" stroke="#8a6a3a" stroke-width="2.6" fill="none" stroke-linejoin="round"/>` : ''}
  ${p >= .8 ? `<path d="M40 52 L38 62 M56 52 L58 60" stroke="#8a6a3a" stroke-width="2.2" fill="none"/>` : ''}
</svg>`;
}
function d10SVG(n){
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
  <polygon points="50,4 24,46 5,40" fill="url(#k3dA)"/><polygon points="50,4 95,40 76,46" fill="url(#k3dC)"/>
  <polygon points="5,40 24,46 50,62 50,96" fill="url(#k3dB)"/><polygon points="95,40 76,46 50,62 50,96" fill="url(#k3dD)"/>
  <polygon points="50,4 76,46 50,62 24,46" fill="url(#k3dT)"/>
  <path d="M5 40 L24 46 L50 62 L76 46 L95 40 M50 62 V96 M24 46 L50 4 L76 46" fill="none" stroke="#b07c00" stroke-width="1.8" stroke-linejoin="round"/>
  <polygon points="50,4 95,40 50,96 5,40" fill="none" stroke="#8a5a00" stroke-width="4" stroke-linejoin="round"/>
  <path d="M36 20 L46 10" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".75"/>
  <text x="50" y="47" text-anchor="middle" font-family="Lilita One, Arial Rounded MT Bold, sans-serif" font-size="${String(n).length > 1 ? 22 : 26}" fill="${INK}">${n}</text>
</svg>`;
}

function zoneBG(id){ return shade3D(zoneFlat(id), 'b'); }
function zoneFlat(id){
  if (id === 'meadow') return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="680" cy="70" r="42" fill="#fff3a6"/>
    <g fill="#fff" opacity=".9"><ellipse cx="150" cy="80" rx="62" ry="20"/><ellipse cx="185" cy="66" rx="38" ry="24"/><ellipse cx="470" cy="50" rx="50" ry="16"/><ellipse cx="495" cy="40" rx="28" ry="18"/></g>
    <path d="M0 250 Q200 170 420 240 T800 230 V400 H0Z" fill="#a6e486"/>
    <path d="M0 300 Q260 250 520 300 T800 290 V400 H0Z" fill="#74cc5e"/>
    <rect y="350" width="800" height="50" fill="#5ab34a"/>
    <g>${[60,140,260,380,540,620,720].map((x,i)=>`<circle cx="${x}" cy="${312 + (i%3)*14}" r="6" fill="${['#ff8fc8','#fff','#ffd23f'][i%3]}"/><circle cx="${x}" cy="${312 + (i%3)*14}" r="2.5" fill="#ffb300"/>`).join('')}</g>
  </svg>`;
  if (id === 'woods'){
    const tree = (x, s, c) => `<g transform="translate(${x} 340) scale(${s})"><rect x="-9" y="-22" width="18" height="32" fill="#6b4226"/><path d="M-52 -18 L0 -112 L52 -18Z" fill="${c}"/><path d="M-42 -68 L0 -152 L42 -68Z" fill="${c}"/></g>`;
    return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 260 Q200 200 400 250 T800 240 V400 H0Z" fill="#5fae7c"/>
    ${tree(60,1.2,'#2e8b57')}${tree(170,.9,'#3a9e64')}${tree(330,1.1,'#2e8b57')}${tree(480,.85,'#3a9e64')}${tree(620,1.25,'#2e8b57')}${tree(740,.95,'#3a9e64')}
    <path d="M0 330 Q300 300 560 330 T800 320 V400 H0Z" fill="#4f9a52"/>
    <rect y="362" width="800" height="38" fill="#3f8443"/>
    <g fill="#ff5a5a"><circle cx="250" cy="352" r="7"/><circle cx="560" cy="358" r="6"/></g><g fill="#fff"><circle cx="248" cy="350" r="2"/><circle cx="558" cy="356" r="2"/></g>
  </svg>`;
  }
  if (id === 'hollow'){
    const shroom = (x, s, c) => `<g transform="translate(${x} 330) scale(${s})"><rect x="-14" y="-90" width="28" height="96" rx="12" fill="#f4e9d8"/><path d="M-70 -84 Q-64 -160 0 -164 Q64 -160 70 -84 Q0 -70 -70 -84Z" fill="${c}"/><circle cx="-30" cy="-120" r="11" fill="#fff" opacity=".85"/><circle cx="22" cy="-136" r="8" fill="#fff" opacity=".85"/><circle cx="40" cy="-100" r="9" fill="#fff" opacity=".85"/></g>`;
    let spores = ''; [[90,90],[210,140],[330,70],[450,120],[560,60],[690,150],[760,90],[260,40]].forEach(([x,y],i) => spores += `<circle cx="${x}" cy="${y}" r="${4 + i%3*2}" fill="#fff" opacity=".55"/>`);
    return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${spores}
    <path d="M0 270 Q220 220 420 262 T800 250 V400 H0Z" fill="#9a84de"/>
    ${shroom(70,1.1,'#ff8fc8')}${shroom(250,.7,'#8fd3ff')}${shroom(560,.8,'#ffd23f')}${shroom(730,1.15,'#b47bff')}
    <path d="M0 330 Q300 305 560 332 T800 322 V400 H0Z" fill="#7e63c9"/>
    <rect y="362" width="800" height="38" fill="#6a52b5"/>
  </svg>`;
  }
  if (id === 'caves'){
    const drip = [[40,70],[130,110],[230,60],[330,95],[470,75],[570,115],[690,65],[770,100]].map(([x,h]) => `<path d="M${x - 22} 0 L${x} ${h} L${x + 22} 0Z" fill="#3a2a78"/>`).join('');
    const gem = (x, s, c) => `<g transform="translate(${x} 352) scale(${s})"><path d="M-18 0 L-12 -58 L0 -80 L12 -58 L18 0Z" fill="${c}" stroke="#fff" stroke-width="2" opacity=".95"/><path d="M0 -80 L0 0 M-12 -58 L12 -58" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M14 0 L24 -40 L32 0Z" fill="${c}" opacity=".75"/><path d="M-14 0 L-26 -32 L-34 0Z" fill="${c}" opacity=".75"/></g>`;
    let glints = ''; [[110,180],[260,140],[400,200],[520,150],[640,190],[740,160]].forEach(([x,y],i) => glints += `<circle cx="${x}" cy="${y}" r="4" fill="${RAINBOW[i]}" opacity=".85"/>`);
    return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${drip}${glints}
    <path d="M0 290 Q200 250 420 280 T800 270 V400 H0Z" fill="#4a3591"/>
    ${gem(70,1.1,'#5bd8ff')}${gem(200,.7,'#ff8fc8')}${gem(560,.8,'#b47bff')}${gem(720,1.15,'#6fd36b')}
    <path d="M0 340 Q300 318 560 342 T800 334 V400 H0Z" fill="#3a2a78"/>
    <rect y="366" width="800" height="34" fill="#2e2163"/>
  </svg>`;
  }
  if (id === 'reef' || id === 'deep'){
    const dark = id === 'deep';
    let bubbles = ''; [[90,80],[150,170],[300,60],[420,140],[520,40],[610,120],[700,70],[760,180]].forEach(([x,y],i) => bubbles += `<circle cx="${x}" cy="${y}" r="${5 + i%3*3}" fill="none" stroke="#fff" stroke-width="2.5" opacity="${dark ? .35 : .6}"/>`);
    const weed = (x, h, c) => `<path d="M${x} 360 Q${x - 18} ${360 - h*.33} ${x} ${360 - h*.55} T${x} ${360 - h}" stroke="${c}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
    const glow = dark ? [[120,110,'#fff36b'],[260,190,'#7fe0ff'],[470,90,'#ff8fc8'],[600,200,'#9be07a'],[720,120,'#fff36b']].map(([x,y,c]) => `<circle cx="${x}" cy="${y}" r="14" fill="${c}" opacity=".18"/><circle cx="${x}" cy="${y}" r="5" fill="${c}" opacity=".85"/>`).join('') : '';
    const rays = dark ? '' : `<g fill="#fff" opacity=".13"><path d="M120 0 L200 0 L120 330 L60 330Z"/><path d="M380 0 L440 0 L420 330 L340 330Z"/><path d="M620 0 L700 0 L760 330 L680 330Z"/></g>`;
    return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${rays}${bubbles}${glow}
    ${dark ? `<path d="M0 0 H800 V60 Q700 110 600 70 Q480 30 400 90 Q300 140 200 80 Q100 30 0 90Z" fill="#081240"/>` : ''}
    <path d="M0 290 Q200 254 420 284 T800 276 V400 H0Z" fill="${dark ? '#1b2f6e' : '#7fd0e8'}"/>
    ${weed(60,150, dark ? '#1f6b5a' : '#2fbf71')}${weed(90,100, dark ? '#24806a' : '#6fd36b')}${weed(650,130, dark ? '#1f6b5a' : '#2fbf71')}${weed(700,170, dark ? '#24806a' : '#6fd36b')}
    ${dark ? '' : `<path d="M240 350 L240 300 M240 318 L222 292 M240 310 L258 286" stroke="#ff7aa8" stroke-width="11" stroke-linecap="round"/><path d="M520 352 L520 306 M520 324 L540 298 M520 316 L502 292" stroke="#b47bff" stroke-width="11" stroke-linecap="round"/>`}
    <path d="M0 340 Q300 318 560 342 T800 334 V400 H0Z" fill="${dark ? '#142560' : '#ffe2a3'}"/>
    <rect y="366" width="800" height="34" fill="${dark ? '#0e1c4c' : '#f6d38a'}"/>
    <polygon points="${starPts(380,372,13,6)}" fill="#ff9f6b" opacity="${dark ? .5 : 1}"/><polygon points="${starPts(600,378,10,4.5)}" fill="#ffd23f" opacity="${dark ? .5 : 1}"/>
    ${dark ? '' : `<ellipse cx="300" cy="370" rx="12" ry="8" fill="#fff6e8" stroke="#e0b878" stroke-width="2"/><circle cx="300" cy="368" r="4" fill="#fff" stroke="#ffc8e6" stroke-width="2"/>`}
  </svg>`;
  }
  if (id === 'hive'){
    const flower = (x, y, c) => `<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a => `<ellipse cx="0" cy="-7" rx="5" ry="7" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="4.5" fill="#ffb300"/></g>`;
    return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="110" cy="70" r="40" fill="#fff3a6"/>
    <g fill="#fff" opacity=".9"><ellipse cx="320" cy="70" rx="56" ry="18"/><ellipse cx="350" cy="56" rx="32" ry="20"/></g>
    <path d="M0 250 Q200 180 420 240 T800 228 V400 H0Z" fill="#b5e486"/>
    <path d="M540 40 Q560 20 600 20 Q640 20 660 40" stroke="#6b4226" stroke-width="10" fill="none"/>
    <path d="M600 24 L600 46" stroke="#6b4226" stroke-width="6"/>
    <path d="M556 60 Q600 30 644 60 L654 110 Q660 160 600 196 Q540 160 546 110Z" fill="#ffc93c" stroke="#c58f00" stroke-width="4"/>
    <path d="M552 84 Q600 70 648 84 M548 112 Q600 98 652 112 M552 142 Q600 128 648 142 M564 170 Q600 158 636 170" stroke="#c58f00" stroke-width="4" fill="none"/>
    <ellipse cx="600" cy="150" rx="12" ry="14" fill="#6b4226"/>
    <path d="M0 300 Q260 256 520 300 T800 290 V400 H0Z" fill="#8fd16e"/>
    <rect y="352" width="800" height="48" fill="#74c25a"/>
    ${flower(60,330,'#ff8fc8')}${flower(160,345,'#fff')}${flower(300,322,'#b47bff')}${flower(420,340,'#ff8fc8')}${flower(700,330,'#fff')}${flower(760,350,'#5bb8ff')}
  </svg>`;
  }
  if (id === 'hivein'){
    let combs = '';
    for (let r = 0; r < 9; r++) for (let c = 0; c < 18; c++){
      const x = c * 48 + (r % 2 ? 24 : 0), y = r * 42;
      combs += `<polygon points="${starPts(x,y,26,26,6,30)}" fill="${(r * 7 + c * 3) % 5 === 0 ? '#ffb300' : '#ffd96a'}" stroke="#c58f00" stroke-width="4" opacity=".55"/>`;
    }
    return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${combs}
    <path d="M120 0 Q126 40 120 70 Q114 82 122 90 M420 0 Q424 30 420 52 Q416 62 422 70 M690 0 Q696 46 690 84 Q684 96 692 104" stroke="#e08a00" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M0 330 Q300 300 560 332 T800 322 V400 H0Z" fill="#e89a00"/>
    <rect y="362" width="800" height="38" fill="#c97f00"/>
  </svg>`;
  }
  if (id === 'sky' || id === 'storm'){
    const dark = id === 'storm';
    const cloud = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><circle cx="-40" cy="0" r="26"/><circle cx="0" cy="-14" r="34"/><circle cx="40" cy="0" r="26"/><rect x="-66" y="0" width="132" height="26" rx="13"/></g>`;
    return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${dark ? `<path d="M520 30 L496 96 L524 96 L500 160" stroke="#ffe35b" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M180 50 L166 100 L186 100 L172 140" stroke="#ffe35b" stroke-width="5" fill="none" stroke-linejoin="round" opacity=".8"/>`
      : `<g fill="none" stroke-width="12" opacity=".75">${RAINBOW.map((c,i) => `<path d="M140 290 A260 230 0 0 1 660 290" stroke="${c}" transform="translate(0 ${i * 11}) scale(1 1)" />`).join('')}</g><circle cx="690" cy="70" r="36" fill="#fff3a6"/>`}
    ${cloud(110, 90, .9, dark ? '#4a5378' : '#fff')}${cloud(430, 60, .7, dark ? '#3e466a' : '#fff')}${cloud(700, 150, .8, dark ? '#4a5378' : '#fff')}
    ${dark ? `<g transform="translate(400 230)" fill="#55607f"><rect x="-90" y="-60" width="180" height="70"/><rect x="-120" y="-100" width="40" height="110"/><rect x="80" y="-100" width="40" height="110"/><rect x="-24" y="-130" width="48" height="80"/><path d="M-124 -100 L-100 -130 L-76 -100Z M76 -100 L100 -130 L124 -100Z M-28 -130 L0 -164 L28 -130Z"/><g fill="#ffe35b"><rect x="-108" y="-80" width="14" height="18" rx="6"/><rect x="94" y="-80" width="14" height="18" rx="6"/><rect x="-8" y="-110" width="16" height="20" rx="7"/></g></g>` : ''}
    <path d="M0 330 Q60 300 120 326 Q180 296 250 324 Q320 298 390 326 Q460 296 530 324 Q600 300 670 326 Q740 298 800 322 V400 H0Z" fill="${dark ? '#6b7596' : '#fff'}"/>
    <rect y="362" width="800" height="38" fill="${dark ? '#59627f' : '#e6eefc'}"/>
  </svg>`;
  }
  if (id === 'ship'){
    let waves = ''; for (let x = 0; x < 800; x += 70) waves += `<path d="M${x} 190 q17 -10 35 0 t35 0" stroke="#bfe8ff" stroke-width="3" fill="none" opacity=".5"/>`;
    return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${waves}
    <g fill="#fff" opacity=".3"><circle cx="120" cy="120" r="6"/><circle cx="140" cy="90" r="4"/><circle cx="660" cy="110" r="7"/><circle cx="690" cy="70" r="4"/></g>
    <g transform="translate(560 250) rotate(-8)"><path d="M-170 0 L170 0 L140 70 L-140 70Z" fill="#7a4f2a"/><path d="M-170 0 L170 0" stroke="#5a3a1f" stroke-width="6"/>
      <path d="M-150 22 H150 M-145 44 H145" stroke="#5a3a1f" stroke-width="3"/><circle cx="-90" cy="34" r="10" fill="#1b3d5c"/><circle cx="-30" cy="34" r="10" fill="#1b3d5c"/><circle cx="30" cy="34" r="10" fill="#1b3d5c"/>
      <rect x="-6" y="-200" width="12" height="200" fill="#6b4423"/><path d="M6 -180 L90 -150 Q60 -120 6 -110Z" fill="#e8dcc0" opacity=".85"/><path d="M-6 -200 L-46 -190 L-6 -180Z" fill="#2b2453"/></g>
    <path d="M0 300 Q200 276 400 300 T800 292 V400 H0Z" fill="#2c6f86"/>
    <path d="M0 340 Q300 318 560 342 T800 334 V400 H0Z" fill="#e7c98a"/>
    <rect y="366" width="800" height="34" fill="#d6b474"/>
    <path d="M90 352 L90 312 M90 326 L74 304 M90 320 L106 298" stroke="#ff7aa8" stroke-width="9" stroke-linecap="round"/>
    <rect x="240" y="340" width="40" height="26" rx="4" fill="#8a5a2b" stroke="#5a3a1f" stroke-width="3"/><path d="M240 350 H280" stroke="#ffc93c" stroke-width="3"/>
  </svg>`;
  }
  if (id === 'lair'){
    const arm = (x, s, flip) => `<g transform="translate(${x} 360) scale(${flip ? -s : s} ${s})"><path d="M0 0 Q-20 -120 30 -180 Q70 -220 50 -250 Q90 -220 60 -170 Q20 -110 40 0Z" fill="#1f6b5a" opacity=".75"/>${[-40,-90,-140].map(y => `<circle cx="${y === -140 ? 34 : 22}" cy="${y}" r="5" fill="#3fb08a" opacity=".7"/>`).join('')}</g>`;
    let bubbles = ''; [[120,90],[220,160],[380,70],[500,150],[640,60],[730,170]].forEach(([x,y],i) => bubbles += `<circle cx="${x}" cy="${y}" r="${5 + i%3*3}" fill="none" stroke="#bfffe8" stroke-width="2.5" opacity=".4"/>`);
    return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${bubbles}
    ${arm(80,1,false)}${arm(740,1.1,true)}${arm(300,.7,true)}${arm(560,.75,false)}
    <path d="M0 300 Q140 250 260 290 Q380 250 520 290 Q660 250 800 286 V400 H0Z" fill="#14473f"/>
    <path d="M0 340 Q300 320 560 342 T800 334 V400 H0Z" fill="#0f3a33"/>
    <rect y="366" width="800" height="34" fill="#0b2e28"/>
    <g fill="#ffe35b" opacity=".75"><circle cx="420" cy="356" r="4"/><circle cx="180" cy="372" r="3"/><circle cx="640" cy="362" r="3.5"/></g>
  </svg>`;
  }
  if (id === 'town'){
    const house = (x, w, h, c) => `<g transform="translate(${x} 330)"><rect x="0" y="${-h}" width="${w}" height="${h}" fill="${c}"/><path d="M-8 ${-h} L${w/2} ${-h - w*.55} L${w + 8} ${-h}Z" fill="#2b2453"/><rect x="${w*.2}" y="${-h + 20}" width="${w*.22}" height="22" rx="3" fill="#ffd96a"/><rect x="${w*.58}" y="${-h + 20}" width="${w*.22}" height="22" rx="3" fill="#ffd96a" opacity=".6"/></g>`;
    let stars = ''; [[60,40],[200,90],[300,30],[460,70],[560,30],[740,60],[400,130],[140,140]].forEach(([x,y],i) => stars += `<circle cx="${x}" cy="${y}" r="${1.6 + i%3}" fill="#fff" opacity=".85"/>`);
    return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${stars}<circle cx="640" cy="90" r="46" fill="#fff6c2"/><circle cx="624" cy="80" r="8" fill="#ece0a0"/><circle cx="656" cy="104" r="6" fill="#ece0a0"/>
    <g transform="translate(700 330)"><rect x="-26" y="-230" width="52" height="230" fill="#3e3577"/><path d="M-36 -230 L0 -300 L36 -230Z" fill="#2b2453"/><rect x="-8" y="-200" width="16" height="22" rx="7" fill="#c8f56b"/></g>
    ${house(30,90,110,'#4a3f8f')}${house(150,70,80,'#5a4f9a')}${house(250,100,130,'#463b85')}${house(390,80,90,'#5a4f9a')}${house(500,90,120,'#4a3f8f')}
    <path d="M0 330 H800 V400 H0Z" fill="#2e2a5a"/>
    <rect y="362" width="800" height="38" fill="#25214a"/>
    <path d="M0 340 H800" stroke="#5a4f9a" stroke-width="4" stroke-dasharray="30 20"/>
  </svg>`;
  }
  if (id === 'tower'){
    let bricks = '';
    for (let r = 0; r < 9; r++) for (let c = 0; c < 11; c++) bricks += `<rect x="${c * 80 + (r % 2 ? 40 : 0) - 40}" y="${r * 40}" width="76" height="36" rx="4" fill="#5a4f9a" opacity="${.35 + ((r + c) % 3) * .1}"/>`;
    const candle = x => `<g transform="translate(${x} 150)"><rect x="-6" y="0" width="12" height="30" rx="3" fill="#fff6e8"/><path d="M0 -16 Q8 -4 0 0 Q-8 -4 0 -16Z" fill="#ffb300"/><circle cy="-6" r="14" fill="#ffd96a" opacity=".25"/></g>`;
    return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${bricks}
    <path d="M360 60 Q360 20 400 20 Q440 20 440 60 V170 H360Z" fill="#1d1840"/><circle cx="410" cy="60" r="20" fill="#fff6c2"/>
    ${candle(120)}${candle(260)}${candle(560)}${candle(700)}
    <path d="M0 330 Q300 316 560 334 T800 326 V400 H0Z" fill="#3b2a6b"/>
    <rect y="362" width="800" height="38" fill="#2e2163"/>
    <g transform="translate(620 350)"><path d="M-46 -40 Q-50 10 0 12 Q50 10 46 -40Z" fill="#2b2453"/><ellipse cx="0" cy="-40" rx="48" ry="10" fill="#6fd36b"/><circle cx="-14" cy="-50" r="7" fill="#9be07a"/><circle cx="12" cy="-58" r="5" fill="#9be07a"/></g>
  </svg>`;
  }
  if (id === 'shadow' || id === 'throne'){
    const inside = id === 'throne';
    if (inside){
      const pillar = x => `<g transform="translate(${x} 0)"><rect x="-22" y="40" width="44" height="300" fill="#3e3577"/><rect x="-30" y="30" width="60" height="16" fill="#4a3f8f"/><rect x="-30" y="326" width="60" height="16" fill="#4a3f8f"/></g>`;
      return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      ${pillar(80)}${pillar(240)}${pillar(560)}${pillar(720)}
      <g transform="translate(400 330)"><rect x="-56" y="-190" width="112" height="190" rx="14" fill="#5a2a6b"/><rect x="-44" y="-176" width="88" height="120" rx="10" fill="#7d3a8f"/><path d="M-56 -190 L-40 -226 L-20 -196 L0 -236 L20 -196 L40 -226 L56 -190Z" fill="#ffc93c" opacity=".7"/><rect x="-70" y="-60" width="140" height="60" rx="8" fill="#4a1f5a"/></g>
      <path d="M340 400 L370 330 L430 330 L460 400Z" fill="#a8172b" opacity=".8"/>
      <path d="M0 330 H800 V400 H0Z" fill="#2b2453"/>
      <rect y="362" width="800" height="38" fill="#221c45"/>
      <path d="M360 362 L440 362 L470 400 L330 400Z" fill="#a8172b" opacity=".85"/>
      <g fill="#b47bff" opacity=".4"><circle cx="160" cy="200" r="5"/><circle cx="640" cy="160" r="6"/><circle cx="480" cy="90" r="4"/></g>
    </svg>`;
    }
    return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="140" cy="80" r="40" fill="#c8b8ff" opacity=".8"/>
    <g fill="#3e3577" opacity=".8"><ellipse cx="300" cy="70" rx="80" ry="20"/><ellipse cx="620" cy="50" rx="90" ry="22"/></g>
    <g transform="translate(560 300)" fill="#3e3577"><rect x="-120" y="-120" width="240" height="120"/><rect x="-160" y="-170" width="60" height="170"/><rect x="100" y="-170" width="60" height="170"/><rect x="-30" y="-210" width="60" height="100"/>
      <path d="M-166 -170 L-130 -210 L-94 -170Z M94 -170 L130 -210 L166 -170Z M-36 -210 L0 -250 L36 -210Z"/>
      <path d="M-30 0 V-50 Q0 -80 30 -50 V0Z" fill="#1d1840"/>
      <g fill="#ffe35b" opacity=".85"><rect x="-140" y="-140" width="18" height="24" rx="8"/><rect x="122" y="-140" width="18" height="24" rx="8"/><rect x="-10" y="-180" width="20" height="26" rx="9"/></g></g>
    <path d="M0 320 Q200 296 420 320 T800 312 V400 H0Z" fill="#2e2a5a"/>
    <rect y="362" width="800" height="38" fill="#25214a"/>
    <g fill="#b47bff" opacity=".5"><circle cx="80" cy="250" r="5"/><circle cx="260" cy="200" r="4"/><circle cx="380" cy="260" r="6"/></g>
  </svg>`;
  }
  if (id === 'coast'){
    let waves = ''; for (let x = 0; x < 800; x += 60) waves += `<path d="M${x} 236 q15 -10 30 0 t30 0" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/>`;
    return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="640" cy="120" r="50" fill="#fff0b3"/>
    <rect y="200" width="800" height="110" fill="#3aa7e0"/><rect y="200" width="800" height="14" fill="#69c3f0"/>
    ${waves}
    <path d="M0 290 Q200 262 400 286 T800 280 V400 H0Z" fill="#ffe2a3"/>
    <rect y="360" width="800" height="40" fill="#f6d38a"/>
    <path d="M70 330 L70 272 M70 296 L50 270 M70 286 L90 258" stroke="#ff7aa8" stroke-width="11" stroke-linecap="round"/>
    <path d="M720 334 L720 284 M720 304 L740 278 M720 296 L702 270" stroke="#ff9f6b" stroke-width="11" stroke-linecap="round"/>
    <path d="M300 352 q10 -18 20 0z M520 348 q9 -16 18 0z" fill="#fff6e8" stroke="#e0b878" stroke-width="2"/>
    <circle cx="430" cy="356" r="6" fill="#ffb3c7"/>
  </svg>`;
  }
  return '';
}
function k3flag(px,ty,L,H,col,delay){
  const f = a => `M${px} ${ty} C${px+L*.35} ${ty-4*a} ${px+L*.65} ${ty+4*a} ${px+L} ${ty+a} L${px+L} ${ty+H+a} C${px+L*.65} ${ty+H+4*a} ${px+L*.35} ${ty+H-4*a} ${px} ${ty+H}Z`;
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anim = still ? '' : `<animate attributeName="d" dur="1.4s" begin="-${delay*1.4}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" values="${f(1)};${f(-1)};${f(1)}"/>`;
  return `<path d="${f(1)}" fill="${col}">${anim}</path>`;
}
/* Jonathan's painted castle for the home screen (Dec 15), 16:9 like the picture, so nothing is cut off. */
const HOME_CASTLE = 'images/motion-1.webp';
function castleSVG(){ return shade3D(castleFlat(), 'c'); }
function castleFlat(){
  let stars = ''; [[30,30],[80,60],[150,20],[230,44],[330,26],[370,70],[20,110],[300,90]].forEach(([x,y],i)=> stars += `<circle cx="${x}" cy="${y}" r="${i%2?1.6:2.4}" fill="#fff" opacity=".8"/>`);
  return `<svg viewBox="0 0 400 240" aria-hidden="true">
  ${stars}<circle cx="355" cy="34" r="16" fill="#fff3c4"/><circle cx="348" cy="30" r="14" fill="#25307f" opacity="1"/>
  <path d="M0 212 Q200 176 400 212 V240 H0Z" fill="#2f3c95"/>
  <rect x="60" y="92" width="52" height="128" fill="#bdb6ee"/><rect x="288" y="92" width="52" height="128" fill="#bdb6ee"/>
  <path d="M54 94 L86 38 L118 94Z M282 94 L314 38 L346 94Z" fill="#4b5bd6"/>
  <path d="M86 38 L86 16 M314 38 L314 16" stroke="#ffc93c" stroke-width="3"/>${k3flag(86,17,22,12,'#ff4d6d',0)}${k3flag(314,17,22,12,'#ff4d6d',.5)}
  <rect x="112" y="122" width="176" height="98" fill="#cdc7f5"/>
  <g fill="#cdc7f5">${[112,140,168,196,224,252,276].map(x=>`<rect x="${x}" y="110" width="14" height="14"/>`).join('')}</g>
  <rect x="160" y="80" width="80" height="60" fill="#bdb6ee"/>
  <path d="M152 82 L200 30 L248 82Z" fill="#4b5bd6"/><path d="M200 30 L200 6" stroke="#ffc93c" stroke-width="3"/>${k3flag(200,7,24,13,'#ffc93c',.25)}
  <path d="M176 220 L176 182 Q200 160 224 182 L224 220Z" fill="#3b2a6b"/>
  <g fill="#ffd95e"><rect x="80" y="120" width="12" height="18" rx="6"/><rect x="308" y="120" width="12" height="18" rx="6"/><rect x="192" y="96" width="16" height="22" rx="8"/><rect x="132" y="150" width="12" height="16" rx="6"/><rect x="256" y="150" width="12" height="16" rx="6"/></g>
</svg>`;
}

/* ---------------- ui helpers ---------------- */
const screen = $('#screen');
function renderTop(){
  const t = $('#top');
  const away = run || mode;
  t.innerHTML = (away
      ? `<button class="tbtn" id="toCastle">${ICON.castle}<span>Castle</span></button><div class="where">${run ? ZONES[run.zi].name : mode.title}</div>`
      : `<div class="brand">${ICON.crown}King Patrick</div>`) +
    `<div class="chip" title="Gold">${ICON.coin}<span id="goldN">${S.gold}</span></div>
     <button class="tbtn save" id="saveBtn" aria-label="Save code">💾<span>Save</span></button>
     <button class="iconbtn" id="soundBtn" aria-label="${S.sound ? 'Turn sound off' : 'Turn sound on'}">${S.sound ? ICON.sound : ICON.mute}</button>
     ${away ? '' : `<button class="iconbtn" id="codeBtn" aria-label="Secret code">${ICON.key}</button>`}
     <button class="iconbtn" id="setBtn" aria-label="Parent corner">${ICON.sliders}</button>`;
  $('#soundBtn').onclick = () => { S.sound = !S.sound; save(); renderTop(); if (S.sound) SFX.key(); };
  $('#setBtn').onclick = openSettings;
  const cb = $('#codeBtn'); if (cb) cb.onclick = openCodes;
  $('#saveBtn').onclick = () => saveCodeCard(false);
  if (away) $('#toCastle').onclick = () => { if (run) clearTimeout(run.timerT); run = null; renderCastle(); };
}
const setGold = () => { const g = $('#goldN'); if (g) g.textContent = S.gold; };

/* 3D: drifting sparkles in battles, and castle cards that tilt toward the mouse */
const k3motes = () => `<div class="motes" aria-hidden="true">${Array.from({length:7}, (_,i) => `<i style="left:${8 + i * 13 + rnd(6)}%;--s:${4 + rnd(7)}px;--d:${7 + rnd(6)}s;--l:-${rnd(9)}s;--x:${rnd(60) - 30}px"></i>`).join('')}</div>`;
let k3tilt = null;
const k3still = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){ return false; } };
screen.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || k3still()) return;
  const c = e.target && e.target.closest ? e.target.closest('.zone:not(:disabled),.act') : null;
  if (k3tilt && k3tilt !== c){ k3tilt.style.transform = ''; k3tilt = null; }
  if (!c) return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  c.style.transform = `perspective(700px) rotateY(${(x * 12).toFixed(1)}deg) rotateX(${(-y * 9).toFixed(1)}deg) translateY(-3px)`;
  k3tilt = c;
});
screen.addEventListener('pointerleave', () => { if (k3tilt){ k3tilt.style.transform = ''; k3tilt = null; } });

function openModal(html, bind){
  const m = $('#modal');
  m.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`;
  m.hidden = false;
  bind && bind(m);
  const f = m.querySelector('.btn'); f && f.focus();
}
function closeModal(){ const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }
function choice(html, buttons){
  return new Promise(res => openModal(html + `<div class="btns">${buttons.map((b,i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${b.label}</button>`).join('')}</div>`, m => {
    m.querySelectorAll('[data-i]').forEach(btn => btn.onclick = () => { closeModal(); res(buttons[+btn.dataset.i].value); });
  }));
}

/* ---------------- castle ---------------- */
function zoneState(i){
  if (S.cleared.includes(ZONES[i].id)) return 'done';
  /* Jonathan, Dec 9: every chapter is open from the start. */
  return 'open';
}
/* Each chapter always uses its own weapon, on first play and on replays. */
const zoneWeapon = zi => WEAPONS.find(w => w.mult === ZONES[zi].best).id;
const bestWeapon = () => [...WEAPONS].reverse().find(w => S.weapons.includes(w.id)).id;
const curW = () => weapon(run ? run.weapon : bestWeapon());
const petSize = id => `s${Math.min(10, PETS[id].ch + petBonus(id))}`;
const chapterPets = ch => PET_IDS.filter(p => PETS[p].ch === ch && !PETS[p].trail);
function usedIn(id){
  const cs = ZONES.filter((z,i) => zoneWeapon(i) === id).map(z => z.num);
  return cs.length > 1 ? `Chapters ${cs.join(' and ')}` : `Chapter ${cs[0]}`;
}
function renderCastle(){
  endMode(); run = null; renderTop();
  const w = weapon(bestWeapon());
  const zones = ZONES.map((z,i) => {
    const st = zoneState(i), boss = z.monsters[z.monsters.length - 1], wid = zoneWeapon(i);
    const found = chapterPets(z.num).filter(p => S.pets.includes(p)).length;
    const stat = st === 'done' ? `<div class="zone-stat done">Complete! Find more minis on the trail</div>`
      : st === 'open' ? `<div class="zone-stat">Mini-boss: ${boss.name}${z.prize && z.prize !== 'trophy' ? ' · Hidden treasure!' : ''}</div>`
      : `<div class="zone-stat">Finish Chapter ${i} to open</div>`;
    return `<button class="zone" data-z="${i}" ${st === 'locked' ? 'disabled' : ''}>
      <div class="thumb ${z.id}">${zoneBG(z.id)}<div class="thumb-mon">${st === 'locked' ? '' : monsterSVG(boss)}</div>${st === 'locked' ? `<div class="lock">${ICON.lock}</div>` : ''}</div>
      <div class="zone-body"><div class="zone-eyebrow">Chapter ${z.num} · ${z.name}</div><div class="zone-name">${z.title}</div>
        <div class="zone-tag">${S.weapons.includes(wid) ? weapon(wid).short + ' ' : 'Math power '}×${z.best}</div>${stat}
        ${st === 'locked' ? '' : `<div class="zone-stat">Pets found here: ${found} of ${chapterPets(z.num).length}</div>`}</div>
    </button>`;
  }).join('');
  const rack = WEAPONS.map(x => {
    if (!S.weapons.includes(x.id)) return `<div class="tile locked"><span class="mult">×${x.mult}</span><div class="qmark">?</div><div class="nm">${x.name}</div><div class="sub">Hidden somewhere on the quest</div></div>`;
    return `<div class="tile"><span class="mult">×${x.mult}</span><div class="art">${weaponSVG(x.id)}</div><div class="nm">${x.name}</div><div class="sub">Used in ${usedIn(x.id)}</div></div>`;
  }).join('') + FUTURE.map(([m,n]) => `<div class="tile locked"><span class="mult">×${m}</span><div class="qmark">?</div><div class="nm">${n}</div><div class="sub">Coming soon</div></div>`).join('');
  const pets = PET_IDS.map(id => {
    const p = PETS[id];
    if (!S.pets.includes(id)) return p.rainbow
      ? `<div class="tile locked rainbow-tile"><div class="qmark rainbow-text">?</div><div class="nm">Rainbow pet</div><div class="sub">Find the other Chapter ${p.ch} pets first</div></div>`
      : p.trail ? `<div class="tile locked"><div class="qmark">?</div><div class="nm">???</div><div class="sub">A trail friend. Help them and they may stay!</div></div>`
      : `<div class="tile locked"><div class="qmark">?</div><div class="nm">???</div><div class="sub">Hiding in Chapter ${p.ch}</div></div>`;
    return `<div class="tile"><div class="art ${petSize(id)} ${p.rainbow ? 'rainbow' : ''}">${petSVG(id)}</div><div class="nm">${p.name}${lvTag(id)}</div><div class="sub">${p.kind} · ${powerText(id)}</div></div>`;
  }).join('');

  screen.innerHTML = `<div class="castle">
    <section class="hero">
      <div class="hero-art painted-home"><img class="hero-bg" src="${HOME_CASTLE}" alt="King Patrick's castle"><div class="hero-king">${kingSVG(w.id)}</div>${S.activePet ? `<div class="hero-pet ${petSize(S.activePet)}">${petSVG(S.activePet)}${accHTML()}</div>` : ''}</div>
      <div><h1>King Patrick</h1><p>Roll the D10, multiply by your weapon's power, and save the kingdom from the monsters.</p>
        <div class="stats"><span class="chip">${ICON.coin}${S.gold} gold</span><span class="chip">Pets ${S.pets.length} of ${PET_IDS.length}</span><span class="chip">${w.short} ×${w.mult}</span>${S.armor ? `<span class="chip">${ARMOR[S.armor - 1].e} ${ARMOR[S.armor - 1].name}</span>` : ''}</div></div>
    </section>
    <h2 class="sec">Fun things to do</h2>
    <div class="acts">${actsHTML()}</div>
    <h2 class="sec">Quest map</h2>
    <p class="sec-sub">Each chapter ends with a mini-boss. Mini-bosses drop pet eggs, so replay chapters to find all their pets.</p>
    <div class="zones">${zones}</div>
    <h2 class="sec">Weapon rack</h2>
    <p class="sec-sub">Each chapter uses its own weapon, even when you play it again.</p>
    <div class="rack">${rack}</div>
    <h2 class="sec">Pet pals</h2>
    <p class="sec-sub">Pets from later chapters are bigger and stronger. Pick one to bring at the start of each chapter.</p>
    <div class="petgrid">${pets}</div>
  </div>`;
  screen.querySelectorAll('[data-z]').forEach(b => b.onclick = () => startZone(+b.dataset.z));
  bindActs();
  if (!S.seenIntro) intro().then(() => { if (!run && !mode && !S.seenNews) newsNotice(); });
  else if (Array.isArray(S.gift) && S.gift.length) giftNotice();
  else if (S.notice === 'hammer') hammerNotice();
  else if (S.notice === 'starfish') starfishNotice();
  else if (S.notice === 'bow') bowNotice();
  else if (!S.seenNews) newsNotice();
  else if (!S.seenTrail) trailNotice();
  else if (!S.seenCare || !S.seenMC) careNotice();
  else careDayNudge();
}
async function giftNotice(){
  const ids = S.gift.filter(id => PETS[id]);
  S.gift = []; save();
  if (!ids.length) return renderCastle();
  SFX.hatch();
  await choice(`<div class="eyebrow">Surprise!</div><h2>${ids.length > 1 ? 'New pets came to the castle!' : 'A new pet came to the castle!'}</h2>
    <p>You beat ${ids.length > 1 ? 'these chapters' : 'this chapter'} but the pet egg got lost on the way home. Here ${ids.length > 1 ? 'they are' : 'it is'}!</p>
    <div class="pickgrid">${ids.map(id => `<div class="tile"><div class="art ${petSize(id)}">${petSVG(id)}</div><div class="nm">${PETS[id].name}${lvTag(id)}</div><div class="sub">Chapter ${PETS[id].ch} · ${powerText(id)}</div></div>`).join('')}</div>`,
    [{ label:'Hooray!', value:1 }]);
  renderCastle();
}
async function bowNotice(){
  S.notice = null; save();
  SFX.fanfare();
  await choice(`<div class="art">${weaponSVG('bow')}</div><div class="eyebrow">New adventures!</div><h2>You found the Rainbow Bow!</h2>
    <p>Tucked in the Golden Honey Medal box was a shimmering bow with all seven colors of the rainbow. And high above, the thunder is rumbling…</p>
    <p><b>Seven colors in every rainbow = ×7.</b> You will use it in Chapter 7: The Thunder Castle. Chapters 8, 9 and 10 are waiting after that!</p>`,
    [{ label:'Let’s go!', value:1 }]);
  renderCastle();
}
async function starfishNotice(){
  S.notice = null; save();
  SFX.fanfare();
  await choice(`<div class="art">${weaponSVG('starfish')}</div><div class="eyebrow">New adventures!</div><h2>You found the Starfish Blade!</h2>
    <p>At the bottom of the Glitter Wyrm’s rainbow nest was a sparkly blade shaped like a starfish. One rainbow points out to sea…</p>
    <p><b>Five starfish points = ×5.</b> You will use it in Chapter 5: The Missing Pearls. Chapter 6 is waiting after that!</p>`,
    [{ label:'Let’s go!', value:1 }]);
  renderCastle();
}
async function hammerNotice(){
  S.notice = null; save();
  SFX.fanfare();
  await choice(`<div class="art">${weaponSVG('hammer')}</div><div class="eyebrow">One more treasure!</div><h2>You found the Four-Leaf Clover Hammer!</h2>
    <p>At the very bottom of Captain Pinch’s treasure chest was a hammer with a lucky four-leaf clover. And the Royal Trophy is glowing…</p>
    <p><b>Four lucky leaves = ×4.</b> You will use it in Chapter 4: The Stolen Rainbows.</p>`,
    [{ label:'Let’s go!', value:1 }]);
  renderCastle();
}
async function intro(){
  await choice(`<div class="art">${kingSVG('dagger')}</div><h2>Welcome, King Patrick!</h2>
    <p>Monsters are sneaking into the kingdom. Here is how to fight:</p>
    <p><b>1.</b> Roll the D10.<br><b>2.</b> Multiply the roll by your weapon's power.<br><b>3.</b> Type the answer and hit GO!</p>
    <div class="power">Answer within ${S.critSec || 12} seconds for a CRITICAL hit: double damage!</div>`,
    [{ label:'Let’s go!', value:1 }]);
  S.seenIntro = true; save();
}

/* ---------------- battle ---------------- */
const curMon = () => ZONES[run.zi].monsters[run.idx];
function pickPet(){
  if (!S.pets.length) return Promise.resolve(null);
  const mine = [...S.pets].sort((a,b) => PETS[a].ch - PETS[b].ch);
  return new Promise(res => openModal(`<h2>Pick a pet pal</h2><p>Who is coming on this quest?</p>
    <div class="pickgrid">${mine.map(id => `<button class="tile ${id === S.activePet ? 'on' : ''}" data-pick="${id}"><div class="art ${petSize(id)}">${petSVG(id)}</div><div class="nm">${PETS[id].name}${lvTag(id)}</div><div class="sub">${powerText(id)}</div></button>`).join('')}
      <button class="tile" data-pick=""><div class="qmark nopet">–</div><div class="nm">No pet</div><div class="sub">Just King Patrick</div></button></div>`, m => {
      m.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { closeModal(); res(b.dataset.pick || null); });
      (m.querySelector('.tile.on') || m.querySelector('[data-pick]')).focus();
    }));
}
async function startZone(zi){
  const z = ZONES[zi], wid = zoneWeapon(zi);
  const v = await choice(`<div class="art">${kingSVG(wid)}</div><div class="eyebrow">Chapter ${z.num} · ${z.name}</div><h2>${z.title}</h2>
    <div class="story">${z.intro.map(t => `<p>${t}</p>`).join('')}</div><div class="power">Weapon: ${weapon(wid).name} ×${z.best}</div>`,
    [{ label:'Start the quest!', value:'go' }, { label:'Not yet', value:'no', cls:'alt' }]);
  if (v !== 'go') return;
  const pet = await pickPet();
  if (pet){ S.activePet = pet; save(); }
  run = { zi, idx:0, weapon:wid, pet, usePet:false, kingHp:maxHP(), monHp:z.monsters[0].hp, combo:0, guarded:false, phase:'roll', input:'', roll:null, buffAtk:0, buffDef:0, friend:null, friendMet:false, brave:false };
  renderTop(); explore();
}
function renderBattle(){
  const z = ZONES[run.zi], m = curMon(), bg = m.bg || z.id;
  const pips = z.monsters.map((x,i) => `<span class="${i < run.idx ? 'done' : i === run.idx ? 'now' : ''} ${x.boss ? 'boss' : ''}"></span>`).join('');
  screen.innerHTML = `<div class="battle">
    <div class="scene ${bg} ${PAINTED[bg] ? 'painted' : ''}" id="scene">
      ${zoneBG(bg)}${paintHTML(bg)}<div class="stage3d"></div>
      ${trailwayHTML()}${passbyHTML(bg)}
      <div class="hp k"><div class="row"><b>King Patrick${S.armor ? ' ' + ARMOR[S.armor - 1].e : ''}</b><span class="num" id="khpN">${run.kingHp}/${maxHP()}</span></div><div class="bar"><i id="khp" style="width:${run.kingHp / maxHP() * 100}%"></i></div><div class="combo" id="combo">${comboInner()}</div><div class="buffs" id="buffs">${buffsInner()}</div></div>
      <div class="hp m"><div class="row"><b>${m.name}</b><span class="num" id="mhpN">${run.monHp}/${m.hp}</span></div><div class="bar"><i id="mhp" style="width:${run.monHp / m.hp * 100}%"></i></div><div class="pips" aria-label="Monster ${run.idx + 1} of ${z.monsters.length}">${pips}</div></div>
      ${m.say && !m.boss && !m.big ? `<div class="say">${m.say}</div>` : ''}
      <div class="fighter king ${run.pet && PETS[run.pet].ch >= 8 ? 'roomier' : run.pet && PETS[run.pet].ch >= 5 ? 'roomy' : ''}" id="kingF">${kingSVG(run.weapon)}</div>
      ${run.pet ? `<div class="fighter pet ${petSize(run.pet)} ${PETS[run.pet].rainbow ? 'rainbow' : ''}" id="petF">${petSVG(run.pet)}${accHTML()}</div>` : ''}
      ${buddyHTML()}
      <div class="fighter mon ${m.boss || m.big ? 'boss' : ''}" id="monF">${monsterSVG(m)}</div>
      ${k3motes()}<div id="fx"></div>
    </div>
    <div class="panel" id="panel"></div>
  </div>`;
  watchFit();
  renderPanel();
}
function updateHP(){
  const m = curMon();
  $('#khp').style.width = (run.kingHp / maxHP() * 100) + '%'; $('#khpN').textContent = `${run.kingHp}/${maxHP()}`;
  $('#mhp').style.width = (run.monHp / m.hp * 100) + '%'; $('#mhpN').textContent = `${run.monHp}/${m.hp}`;
}

function probHTML(n, ans, bonus=0){
  const w = curW(), p = runPet();
  return `<div class="probrow"><div class="die" id="die">${d10SVG(n ?? '?')}</div>
    <div class="prob ${bonus ? 'long' : ''}" aria-live="polite"><span class="pn" id="pn">${n ?? '?'}</span><span class="op">×</span><span class="pw">${w.mult}</span>${bonus ? `<span class="op">+</span><span class="pb">${bonus}</span>` : ''}<span class="op">=</span><span class="pa ${ans ? 'filled' : ''}" id="ans">${ans || '?'}</span></div></div>
    <div class="wname">${w.short} power: <b>×${w.mult}</b>${bonus ? ` · ${p.name}: <b class="fire">+${bonus}</b>` : ''}</div>`;
}
const dmgBonus = () => { const p = runPet(); return p && p.type === 'dmg' ? petAmt(p) : 0; };
const padHTML = () => `<div class="pad" id="pad">
    ${[7,8,9,4,5,6,1,2,3].map(k => `<button class="key" data-k="${k}">${k}</button>`).join('')}
    <button class="key back" data-k="back" aria-label="Erase">${ICON.back}</button>
    <button class="key" data-k="0">0</button>
    <button class="key go" data-k="go">${ICON.sword}GO!</button>
  </div>`;
function renderPanel(){
  const p = $('#panel'); if (!p) return;
  p.classList.remove('locked');
  const w = curW(), m = curMon();
  if (run.phase === 'roll' || run.phase === 'rolling'){
    const pb = dmgBonus(), pet = pb ? runPet() : null, using = pb && run.usePet;
    p.innerHTML = `<div class="left">${probHTML(null, '', using ? pb : 0)}</div>
      <div class="roller">
        ${pet ? `<button class="petcall ${using ? 'on' : ''}" id="petCall" aria-pressed="${using ? 'true' : 'false'}" ${run.phase === 'rolling' ? 'disabled' : ''}>${petSVG(run.pet)}
          <span><b>${using ? `${pet.name} is helping! +${pb}` : `Call ${pet.name}? +${pb} damage`}</b><small>${using ? 'Add ' + pb + ' to your answer. Tap to go solo.' : 'You will need to add ' + pb + ' to your answer.'}</small></span></button>` : ''}
        <button class="big" id="rollBtn" ${run.phase === 'rolling' ? 'disabled' : ''}>${ICON.die}Roll the D10!</button>
        ${run.phase === 'roll' ? candyBtnHTML() : ''}
      </div>`;
    const pf = $('#petF'); if (pf) pf.classList.toggle('ready', !!using);
    const pc = $('#petCall');
    if (pc) pc.onclick = () => { run.usePet = !run.usePet; run.usePet ? SFX.heal() : SFX.key(); renderPanel(); };
    $('#rollBtn').onclick = doRoll;
    bindCandyBtn(() => { if (run && run.phase === 'roll') renderPanel(); });
    if (run.phase === 'roll') $('#rollBtn').focus({ preventScroll:true });
  } else if (run.phase === 'answer'){
    const lim = critLimit();
    p.innerHTML = `<div class="left">${probHTML(run.roll, run.input, run.bonus)}
      ${lim ? `<div class="timer" id="timer"><span class="tlabel" id="tlabel">${ICON.bolt}Critical power</span><span class="tbar"><i id="tfill"></i></span></div>` : ''}
      ${run.pet === 'hoot' ? `<button class="hintbtn" id="hintBtn">${petSVG('hoot')}Hint from Professor Hoot</button>` : ''}
      <div id="hintBox"></div></div>${padHTML()}`;
    p.querySelectorAll('[data-k]').forEach(b => b.onclick = () => press(b.dataset.k));
    const hb = $('#hintBtn'); if (hb) hb.onclick = () => { $('#hintBox').innerHTML = dotsHTML(run.roll, w.mult, run.bonus); hb.remove(); SFX.heal(); };
  } else if (run.phase === 'ask'){
    const q = run.q;
    p.innerHTML = `<div class="left"><div class="asklead">${petSVG(run.pet)}<span>${q.lead}</span></div>
      <div class="prob long" aria-live="polite"><span>${q.a}</span><span class="op">${q.op}</span><span class="${q.op === '+' ? 'healc' : 'fire'}">${q.b}</span><span class="op">=</span><span class="pa" id="ans">?</span></div>
      <div class="wname">${q.hint}</div></div>${padHTML()}`;
    p.querySelectorAll('[data-k]').forEach(b => b.onclick = () => press(b.dataset.k));
  } else if (run.phase === 'oops'){
    const n = run.roll, b = run.bonus || 0;
    p.innerHTML = `<div class="left"><div class="note"><div class="lead">Almost! Here is the answer:</div>
      <div class="fact">${n} × ${w.mult}${b ? ` + <span class="fire">${b}</span>` : ''} = <em>${n * w.mult + b}</em></div>${dotsHTML(n, w.mult, b)}</div></div>
      <button class="big green" id="okBtn">Got it!</button>`;
    $('#okBtn').onclick = () => run.oopsDone && run.oopsDone();
    $('#okBtn').focus({ preventScroll:true });
  } else if (run.phase === 'whiff'){
    p.innerHTML = `<div class="left"><div class="note"><div class="lead">${run.whiff.lead}</div><div class="fact">${run.whiff.fact}</div></div></div>
      <button class="big green" id="okBtn">Got it!</button>`;
    $('#okBtn').onclick = () => run.oopsDone && run.oopsDone();
    $('#okBtn').focus({ preventScroll:true });
  } else if (run.phase === 'won'){
    const r = run.reward;
    p.innerHTML = `<div class="left"><div class="reward"><div class="txt">You beat ${m.boss ? '' : 'the '}${m.name}!</div>
      <div class="coins">${ICON.coin}+${r.gold} gold</div>${run.brave ? '<div class="txt">💪 Brave bonus!</div>' : ''}${r.egg ? `<div class="egg">${eggSVG(0)}Found a pet egg!</div>` : ''}</div></div>
      <button class="big" id="nextBtn">${m.boss ? 'Claim the treasure' : 'Keep exploring!'}</button>`;
    $('#nextBtn').onclick = nextMonster;
    $('#nextBtn').focus({ preventScroll:true });
  }
}
function dotsHTML(n, w, b=0){
  let rows = '';
  for (let r = 1; r <= w; r++) rows += `<div class="r">${'<i></i>'.repeat(n)}<b>${n * r}</b></div>`;
  if (b) rows += `<div class="r">${'<i class="fire"></i>'.repeat(b)}<b>+${b} = ${n * w + b}</b></div>`;
  return `<div class="dots" aria-label="${w} rows of ${n} dots${b ? ` plus ${b} pet dots` : ''}">${rows}</div>`;
}

function pickRoll(w){
  const weights = [];
  for (let n = 1; n <= 10; n++){
    const f = S.facts[`${n}x${w}`];
    const extra = f ? Math.max(0, f.w * 2 - f.r) : 0;
    weights.push(1 + Math.min(3, extra) + (n === run.lastRoll ? -0.6 : 0));
  }
  let t = weights.reduce((a,b) => a + b, 0) * Math.random();
  for (let i = 0; i < 10; i++){ t -= weights[i]; if (t <= 0) return i + 1; }
  return 10;
}
async function doRoll(){
  if (!run || run.phase !== 'roll') return;
  run.phase = 'rolling'; renderPanel();
  const w = curW().mult, n = pickRoll(w), die = $('#die');
  SFX.roll(); die.classList.add('spin');
  for (let i = 0; i < 9; i++){ die.innerHTML = d10SVG(1 + rnd(10)); await sleep(80); }
  if (!run) return;
  die.innerHTML = d10SVG(n); SFX.land();
  await sleep(220);
  if (!run) return;
  run.roll = n; run.lastRoll = n; run.input = ''; run.phase = 'answer';
  run.bonus = run.usePet ? dmgBonus() : 0;
  renderPanel();
  run.t0 = performance.now();
  startTimer();
}
function startTimer(){
  const lim = critLimit(), fill = $('#tfill');
  if (!lim || !fill) return;
  fill.style.transition = 'none'; fill.style.width = '100%';
  fill.getBoundingClientRect();
  fill.style.transition = `width ${lim}s linear`; fill.style.width = '0%';
  clearTimeout(run.timerT);
  run.timerT = setTimeout(() => {
    const t = $('#timer'); if (!t || !run || run.phase !== 'answer') return;
    t.classList.add('spent'); $('#tlabel').innerHTML = 'Normal hit (still great!)';
  }, lim * 1000);
}
function press(k){
  if (!run || (run.phase !== 'answer' && run.phase !== 'ask' && run.phase !== 'xq')) return;
  if (k === 'go') return run.phase === 'ask' ? submitAsk() : run.phase === 'xq' ? submitX() : submit();
  SFX.key();
  if (k === 'back') run.input = run.input.slice(0, -1);
  else if (run.input.length < 3) run.input = (run.input === '0' ? '' : run.input) + k;
  const a = $('#ans'); a.textContent = run.input || '?'; a.classList.toggle('filled', !!run.input);
}
/* Pet questions: heal asks health + amount, block asks hit − amount. */
function ask(q){ return new Promise(res => { run.q = q; run.input = ''; run.askRes = res; run.phase = 'ask'; renderPanel(); }); }
function submitAsk(){
  if (!run.input || !run.askRes) return;
  const ok = Number(run.input) === run.q.answer, res = run.askRes;
  run.askRes = null; run.phase = 'busy'; $('#panel').classList.add('locked');
  res(ok);
}
function whiff(lead, fact){ return new Promise(res => { run.whiff = { lead, fact }; run.oopsDone = res; run.phase = 'whiff'; renderPanel(); }); }
async function healAsk(){
  const p = runPet(); if (!p || p.type !== 'heal') return;
  const a = run.kingHp, b = petAmt(p);
  if (a + b > maxHP()) return;
  SFX.heal();
  const ok = await ask({ lead:`${p.name} wants to heal you! Add the healing to your health.`, a, op:'+', b, answer:a + b, hint:`Your health is ${a}. ${p.name} heals ${b}.` });
  if (!run) return;
  if (ok){ run.kingHp = a + b; updateHP(); SFX.heal(); anim($('#petF'), 'lunge', 560); floater($('#kingF'), `+${b}`, 'heal'); await sleep(650); }
  else { SFX.glance(); floater($('#petF'), 'Whiff!', 'small'); await whiff('Whiff! The heal missed. Here is the answer:', `${a} + ${b} = <em>${a + b}</em>`); }
  if (run){ run.phase = 'busy'; $('#panel').classList.add('locked'); }
}

function floater(target, text, cls=''){
  const sc = $('#scene'), fx = $('#fx'); if (!sc || !target) return;
  const r = target.getBoundingClientRect(), s = sc.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'float ' + cls; el.textContent = text;
  el.style.left = (r.left + r.width / 2 - s.left) + 'px';
  el.style.top = (r.top + r.height * .18 - s.top) + 'px';
  fx.appendChild(el); setTimeout(() => el.remove(), 1400);
}
function burst(target){
  const sc = $('#scene'); if (!sc) return;
  const r = target.getBoundingClientRect(), s = sc.getBoundingClientRect();
  const el = document.createElement('div'); el.className = 'burst';
  el.style.left = (r.left + r.width / 2 - s.left) + 'px'; el.style.top = (r.top + r.height / 2 - s.top) + 'px';
  $('#fx').appendChild(el); setTimeout(() => el.remove(), 800);
}
const anim = (el, cls, ms) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };

/* Combo meter (Jonathan, Dec 12): 3 right in a row = a Super Strike that does double damage. */
function comboInner(){
  const c = (run && run.combo) || 0;
  return `${[0,1,2].map(i => `<i class="${i < c ? 'on' : ''}"></i>`).join('')}<span>${c === 2 ? 'One more = SUPER STRIKE!' : '3 in a row = Super Strike'}</span>`;
}
function comboUI(){ const el = $('#combo'); if (el){ el.innerHTML = comboInner(); el.classList.toggle('hot', run.combo === 2); } }
async function kingAttack(dmg, crit, glance, sup){
  const k = $('#kingF'), mo = $('#monF');
  anim(k, 'lunge', 560); await sleep(220);
  anim(mo, 'hit', 460);
  if (sup){ burst(mo); setTimeout(() => floater(mo, 'SUPER STRIKE!', 'crit super'), crit ? 520 : 0); }
  if (crit){ SFX.crit(); burst(mo); anim($('#scene'), 'shake', 420); floater(mo, 'CRITICAL!', 'crit'); setTimeout(() => floater(mo, `-${dmg}`, 'crit'), 260); }
  else if (glance){ SFX.glance(); floater(mo, '-1', 'small'); }
  else if (sup){ SFX.crit(); anim($('#scene'), 'shake', 420); setTimeout(() => floater(mo, `-${dmg}`, 'crit'), 300); }
  else { SFX.hit(); floater(mo, `-${dmg}`); }
  run.monHp = Math.max(0, run.monHp - dmg); updateHP();
  await sleep(crit || sup ? 800 : 550);
}
/* Jonathan, Dec 8: a correct answer (not fast enough to stun) means the monster hits for less. Dec 9: lowered from half to a quarter. */
async function monsterAttack(half){
  const m = curMon(), k = $('#kingF'), p = runPet();
  const atk = half ? Math.ceil(m.atk / 4) : m.atk;
  /* Jonathan, Dec 12: when you answer right, your pet blocks the whole hit, once per monster. */
  if (half && p && !run.guarded){
    run.guarded = true;
    anim($('#monF'), 'mlunge', 520); await sleep(230);
    anim($('#petF'), 'lunge', 560); floater($('#petF'), `${p.name} blocked it!`, 'small heal'); SFX.land();
    await sleep(850); return;
  }
  let hit = atk, blocked = 0;
  if (p && p.type === 'block'){
    const b = Math.min(petAmt(p), atk);
    const ok = await ask({ lead:`${m.name} attacks for ${atk}! ${p.name} blocks ${b}. Subtract to find the hit.`, a:atk, op:'−', b, answer:atk - b, hint:`Monster hit ${atk}, minus ${p.name}’s block ${b}.` });
    if (!run) return;
    if (ok){ hit = atk - b; blocked = b; }
    else { SFX.glance(); await whiff(`Whiff! ${p.name} missed the block. Here is the answer:`, `${atk} − ${b} = <em>${atk - b}</em>`); }
    if (!run) return;
    run.phase = 'busy'; $('#panel').classList.add('locked');
  }
  const sh = Math.min(hit, (run.buffDef || 0) + buddyBlock());
  hit -= sh;
  anim($('#monF'), 'mlunge', 520); await sleep(230);
  if (blocked){ anim($('#petF'), 'lunge', 560); floater($('#petF'), `Blocked ${blocked}!`, 'small heal'); }
  if (sh){ if (buddyBlock()) anim($('#budF'), 'bonk', 700); floater(k, `🛡️ ${sh}`, 'small heal'); }
  if (hit > 0){ SFX.hurt(); anim(k, 'hurt', 460); setTimeout(() => floater(k, `-${hit}`, 'hurtc'), blocked ? 250 : 0); }
  else SFX.land();
  run.kingHp = Math.max(0, run.kingHp - hit); updateHP();
  await sleep(blocked ? 800 : 520);
}
async function submit(){
  if (!run || run.phase !== 'answer' || !run.input) return;
  run.phase = 'busy'; clearTimeout(run.timerT);
  $('#panel').classList.add('locked');
  const fill = $('#tfill'); if (fill){ const wNow = getComputedStyle(fill).width; fill.style.transition = 'none'; fill.style.width = wNow; }
  const w = curW().mult, n = run.roll, b = run.bonus || 0, correct = Number(run.input) === n * w + b;
  const elapsed = (performance.now() - run.t0) / 1000, lim = critLimit();
  const crit = correct && lim > 0 && elapsed <= lim;
  const key = `${n}x${w}`; const f = S.facts[key] || (S.facts[key] = { r:0, w:0 });
  if (correct) f.r++; else f.w++;

  if (correct){
    let dmg = n * w + b;
    if (crit) dmg *= 2;
    if (b){ const pf = $('#petF'); anim(pf, 'lunge', 560); floater(pf, `+${b}!`, 'small fire'); SFX.hit(); await sleep(250); }
    run.combo = (run.combo || 0) + 1;
    const sup = run.combo >= 3;
    if (sup){ run.combo = 0; dmg *= 2; S.supers = (S.supers || 0) + 1; }
    dmg = Math.max(1, dmg + (run.buffAtk || 0));
    if (crit) S.crits++;
    S.gold += 1; setGold(); gotRight();
    if (sup) questHook('super');
    comboUI();
    await kingAttack(dmg, crit, false, sup);
    if (run) await buddyHelp();
    if (run) await healAsk();
  } else {
    run.combo = 0; comboUI(); gotWrong();
    await kingAttack(1, false, true);
    SFX.soft();
    run.phase = 'oops'; renderPanel();
    await new Promise(r => run.oopsDone = r);
    if (!run) return;
    run.phase = 'busy';
  }
  save();
  if (!run) return;
  if (run.monHp <= 0) return monsterDefeated();
  if (crit){ floater($('#monF'), 'Stunned!', 'small'); await sleep(600); }
  else {
    await monsterAttack(correct);
    if (!run) return;
    if (run.kingHp <= 0) return nap();
  }
  if (!run) return;
  run.phase = 'roll'; run.input = ''; run.roll = null; renderPanel();
}

async function monsterDefeated(){
  const m = curMon(), z = ZONES[run.zi];
  anim($('#monF'), 'gone', 100000);
  SFX.win();
  const gold = (m.boss ? 20 + run.zi * 10 : 4 + run.zi * 3 + run.idx) + (run.brave ? 5 : 0);
  if (run.friend) run.friend.fights++;
  S.gold += gold; setGold();
  S.beaten = (S.beaten || 0) + 1; questHook('beat'); questHook('beatCh', z.num);
  const firstClear = m.boss && !S.cleared.includes(z.id);
  const left = chapterPets(z.num).filter(p => !S.pets.includes(p));
  /* Jonathan, Dec 13: minis are found on the trail now, not at the end of a chapter. */
  const egg = false;
  if (firstClear){
    S.cleared.push(z.id);
    if (z.prize && z.prize !== 'trophy' && !S.weapons.includes(z.prize)) S.weapons.push(z.prize);
  }
  const pet = egg ? pickEggPet(z.num) : null;
  if (pet) S.pets.push(pet);
  save();
  await sleep(650);
  if (!run) return;
  run.reward = { gold, egg: !!pet, pet, firstClear };
  run.phase = 'won'; renderPanel();
}
async function nextMonster(){
  const z = ZONES[run.zi], m = curMon();
  if (!m.boss){
    run.idx++; run.guarded = false; run.monHp = curMon().hp; run.phase = 'busy'; run.roll = null; run.input = '';
    run.buffAtk = 0; run.buffDef = 0; run.brave = false;
    const me = run;
    await friendBye(false);
    if (run !== me) return;
    const nm = curMon();
    if (nm.enter){
      await choice(`<div class="eyebrow">Onward!</div><h2>${ZONES[run.zi].name.split(' & ').pop()}</h2><p>${nm.enter}</p>`,
        [{ label:'Keep going!', value:1 }]);
    }
    if (run !== me) return;
    await explore();
    if (run !== me) return;
    if (nm.boss || nm.big){
      SFX.hurt();
      await choice(`<div class="art">${monsterSVG(nm)}</div><span class="miniboss">${nm.boss ? 'MINI-BOSS!' : 'BIG BADDIE!'}</span><h2>${nm.name}</h2><p>“${nm.say}”</p>`,
        [{ label:'Fight!', value:1 }]);
    }
    return;
  }
  const r = run.reward;
  await friendBye(true);
  if (!run) return;
  SFX.fanfare();
  const loot = `+${r.gold} gold${r.egg ? ' and a pet egg!' : ''}`;
  const btn = r.egg ? 'Open the egg!' : 'Back to the castle';
  const left = chapterPets(z.num).filter(p => !S.pets.includes(p)).length;
  let html = `<div class="art">${kingSVG(run.weapon)}</div><div class="eyebrow">Chapter ${z.num} complete</div><h2>${z.title}</h2><p>${z.outro}</p><div class="power">${loot}</div>`;
  if (!r.firstClear){
    const note = r.egg ? '' : left ? `<p>${left} mini${left > 1 ? 's are' : ' is'} still hiding on the trail in this chapter!</p>` : `<p>You found every pet in this chapter!</p>`;
    html = `<div class="art">${kingSVG(run.weapon)}</div><h2>${z.name} is safe again!</h2><p>You beat ${m.name} one more time.</p><div class="power">${loot}</div>${note}`;
  } else if (z.prize && z.prize !== 'trophy'){
    const w = weapon(z.prize);
    html = `<div class="art">${weaponSVG(w.id)}</div><div class="eyebrow">Chapter ${z.num} complete</div><h2>You found the ${w.name}!</h2>
      <p>${z.outro}</p><p><b>${w.why}.</b> You will use it in ${usedIn(w.id)}. Every roll is multiplied by ${w.mult}, so your hits get bigger.</p><div class="power">${loot}</div>`;
  } else if (z.prize === 'trophy'){
    html += z.num === ZONES.length ? `<p><b>You beat all ${ZONES.length} chapters and saved the whole kingdom!</b> Replay any chapter to find more minis on the trail.</p>` : `<p>Chapter ${z.num + 1} is coming soon!</p>`;
  }
  await choice(html, [{ label:btn, value:1 }]);
  if (r.pet) await hatchFrom(z.num, r.pet);
  save(); run = null;
  if (r.firstClear) await saveCodeCard(true);
  /* A mystery door after every chapter: a little story problem with treasure behind it. */
  const open = await choice(`<div class="art" style="width:110px;height:140px">${doorSVG(false)}</div><h2>A mystery door!</h2><p>Solve a little story to open it. There is treasure inside!</p>`,
    [{ label:'Open it!', value:1 }, { label:'Back to the castle', value:0, cls:'alt' }]);
  if (open) return openDoor(15);
  renderCastle();
}
async function nap(){
  clearTimeout(run.timerT);
  const v = await choice(`<div class="art">${kingSVG(run.weapon)}</div><h2>King Patrick needs a royal nap!</h2>
    <p>Your gold, weapons and pets are safe. Rest up and try this monster again.</p>`,
    [{ label:'Try again', value:'retry' }, { label:'Back to the castle', value:'castle', cls:'alt' }]);
  if (v === 'retry'){ run.kingHp = maxHP(); run.buffAtk = 0; run.buffDef = 0; run.guarded = false; run.combo = 0; run.monHp = curMon().hp; run.phase = 'roll'; run.roll = null; renderBattle(); }
  else { run = null; renderCastle(); }
}
/* The rainbow pet only hatches once every other pet in the chapter is found. */
function pickEggPet(ch){
  const left = chapterPets(ch).filter(p => !S.pets.includes(p));
  if (!left.length) return null;
  const normal = left.filter(p => !PETS[p].rainbow), pool = normal.length ? normal : left;
  return pool[rnd(pool.length)];
}
/* The pet is already in the save when this runs; this only shows it hatching. */
async function hatchFrom(ch, id){
  if (!id || !PETS[id]) return;
  if (!S.pets.includes(id)){ S.pets.push(id); save(); }
  const p = PETS[id], wm = ZONES[ch - 1].best;
  openModal(`<div class="art hatching">${eggSVG(1)}</div><h2>${p.rainbow ? 'A RAINBOW egg is hatching!' : 'Your egg is hatching!'}</h2>`);
  SFX.egg(); await sleep(1500);
  closeModal(); p.rainbow ? SFX.fanfare() : SFX.hatch();
  if (p.rainbow){
    await choice(`<div class="art rainbow ${petSize(id)}" style="animation:hop 1.2s ease-in-out infinite">${petSVG(id)}</div>
      <div class="eyebrow rainbow-text">The rainbow pet!</div><h2>Meet ${p.name}!</h2><p>You found every regular pet in Chapter ${ch}, so the rare ${p.kind.toLowerCase()} came out to play!</p>
      <div class="power">${powerText(id)}</div><p>You can pick ${p.name} at the start of any chapter.</p>`,
      [{ label:`Welcome, ${p.name}!`, value:1 }]);
    return;
  }
  const ex = p.type === 'dmg' ? `Example: 7 × ${wm} + ${p.amt} = ${7 * wm + p.amt}`
    : p.type === 'heal' ? `Example: your health is 52, so 52 + ${p.amt} = ${52 + p.amt}`
    : p.type === 'block' ? `Example: a monster hits for ${p.amt + 2}, so ${p.amt + 2} − ${p.amt} = 2` : '';
  await choice(`<div class="art ${petSize(id)}" style="animation:hop 1.2s ease-in-out infinite">${petSVG(id)}</div>
    <div class="eyebrow">New pet · Chapter ${ch}</div><h2>Meet ${p.name}!</h2><p>A ${ch === 1 ? 'teeny-tiny' : ch >= 6 ? 'huge, mighty' : ch >= 4 ? 'big, brave' : 'little'} ${p.kind.toLowerCase()} just hatched.</p>
    <div class="power">${powerText(id)}</div>${ex ? `<p>${ex}</p>` : ''}<p>You can pick ${p.name} at the start of any chapter.</p>`,
    [{ label:`Welcome, ${p.name}!`, value:1 }]);
}

/* ---------------- secret codes ---------------- */
/* Codes a grown-up hands out to win back progress. Only scrambled forms are kept here, so the codes can't be read from the page. Each code works once. */
function codeHash(s){ let h = 2166136261; for (const ch of 'kp:' + s){ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }
const CODES = {
  '11vv7j8': { clear:['meadow'] },
  '15tohoi': { clear:['meadow','woods'] },
  '1rvv5w':  { clear:['meadow','woods','coast'] },
  '1trift2': { pets:['dot','buzz','glim'] },
  'dmhwg9':  { pets:['squeak','hop','prickle'] },
  'yhscob':  { pets:['ember','shelly'] },
  'kftctk':  { gold:100 },
  'x1ljbq':  { clear:['meadow','woods','coast','caves','reef'] },
};
/* Easy mini (pet) codes, Jonathan Dec 9: "Give lvl 3 1" gives one Chapter 3 pet, "Give lvl 3 all" gives all of them.
   Very forgiving for a young speller: capitals, spaces and the words before the number don't matter
   ("give level 3 1", "gve lv3 1", "3 all" all work), and "all" can be spelled al, awl, alll and so on.
   These codes can be used again and again. */
function parseMiniCode(raw){
  const t = String(raw || '').toLowerCase().match(/[a-z]+|[0-9]+/g);
  if (!t) return null;
  const ni = t.findIndex(x => /^[0-9]/.test(x));
  if (ni < 0) return null;
  let ch = +t[ni], rest = t.slice(ni + 1), count = null, all = false;
  const max = ZONES.length;
  const WORDS = { one:1, won:1, two:2, too:2, to:2, three:3, tree:3, four:4, for:4, five:5 };
  rest.forEach(x => {
    if (/^[0-9]/.test(x)){ if (count === null) count = +x; }
    else if (count === null && WORDS[x]) count = WORDS[x];
  });
  t.forEach((x, i) => { if (i !== ni && /^(a[a-z]*l|al|aw|ev)/.test(x)) all = true; });
  /* "lvl31" or "lvl 101": the chapter and the number ran together. */
  if ((ch < 1 || ch > max) && count === null && !all && t[ni].length > 1){
    const d = t[ni];
    for (const k of [2, 1]){
      const a = +d.slice(0, k), b = d.slice(k);
      if (b && a >= 1 && a <= max && +b >= 1){ ch = a; count = +b; break; }
    }
  }
  return { ch, count: all ? Infinity : (count === null ? 1 : count) };
}
function redeemMini(m){
  const max = ZONES.length;
  if (!(m.ch >= 1 && m.ch <= max)) return { msg:`There are ${max} chapters. Try a chapter number from 1 to ${max}, like give lvl 3 1.` };
  if (!(m.count >= 1)) return { msg:'Try a number of minis like 1, or the word all.' };
  const pets = [];
  while (pets.length < m.count){
    const id = pickEggPet(m.ch);
    if (!id) break;
    S.pets.push(id); pets.push(id);
  }
  if (!pets.length) return { ok:true, got:[], pets, ch:m.ch, full:true };
  S.seenIntro = true; save();
  return { ok:true, got: pets.map(id => `${PETS[id].name} the ${PETS[id].kind.toLowerCase()}`), pets, ch:m.ch };
}
/* Mini name codes (Jonathan, Dec 22: "Yes, add name codes"). "give gus", "Gus", "give prism" or "gve prizm" gives that
   one mini, trail friends too. A kind works as well: "give mushroom" gives the first mushroom mini not owned yet
   (Nub, then Cap, then Spot), "give owl" an owl, and so on. Capitals, spaces and small misspellings don't matter.
   Only used when the code has no numbers, so save codes and "give lvl 3 1" codes work as before. Can be used again and again. */
const NAME_FILLER = new Set(['give','giv','gve','giev','gimme','gib','geve','me','the','a','an','my','mini','minis','mimi','meeni',
  'pet','pets','please','pls','plz','pleas','i','want','wanna','get','can','have','unlock','code','new','and','called','named']);
function editDist(a, b){
  const d = Array.from({ length:a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++){
    const c = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
const nameTol = w => w.length <= 2 ? 0 : w.length <= 5 ? 1 : 2;
const nameKey = s => s.toLowerCase().replace(/[^a-z]/g, '');
const nameWords = id => (PETS[id].name + ' ' + PETS[id].kind).toLowerCase().split(/[^a-z]+/).filter(Boolean);
/* Returns null when it isn't a name code, or { ids, exact } with the minis it could mean, best first. */
function parseNameCode(raw){
  const r = String(raw || '').toLowerCase();
  if (/[0-9]/.test(r)) return null;
  const w = (r.match(/[a-z]+/g) || []).filter(x => !NAME_FILLER.has(x));
  if (!w.length || w.join('').length > 30) return null;
  const q = w.join('');
  /* 1. The mini's own name ("professor hoot", "hoot", "bun bun"). */
  const nameHits = tol => PET_IDS.filter(id => {
    const keys = [nameKey(PETS[id].name), ...PETS[id].name.toLowerCase().split(/[^a-z]+/).filter(x => x.length > 2)];
    return keys.some(k => editDist(q, k) <= tol);
  });
  const exact = nameHits(0);
  if (exact.length) return { ids: exact, exact:true };
  /* 2. Every word matches the mini's name or kind ("mushroom", "baby goat", "gus the goat"). */
  const wordHits = fuzzy => PET_IDS.filter(id => { const nw = nameWords(id);
    return w.every(x => nw.some(y => fuzzy ? editDist(x, y) <= nameTol(x) : (x === y || x === y + 's'))); });
  const kinds = wordHits(false);
  if (kinds.length) return { ids: kinds };
  /* 3. A small misspelling of a name ("prizm", "guss"). */
  const near = nameHits(nameTol(q));
  if (near.length){
    const best = Math.min(...near.map(id => editDist(q, nameKey(PETS[id].name))));
    const top = near.filter(id => editDist(q, nameKey(PETS[id].name)) === best);
    return { ids: top, exact: top.length === 1, ask: top.length > 1 };
  }
  const fk = wordHits(true);
  if (fk.length) return { ids: fk };
  return null;
}
const nameList = ids => { const n = ids.map(id => PETS[id].name); return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; };
function redeemName(m){
  const ids = m.ids;
  if (m.ask) return { msg:`Did you mean ${m.ids.map(id => PETS[id].name).join(' or ')}? Type give and the name.` };
  const left = ids.filter(id => !S.pets.includes(id));
  if (!left.length){
    return { msg: ids.length === 1 ? `You already have ${PETS[ids[0]].name}! Visit ${PETS[ids[0]].name} in Mini Care.` : `You already have ${nameList(ids)}!` };
  }
  const id = left[0];
  S.pets.push(id); S.seenIntro = true; save();
  const others = left.slice(1);
  const note = others.length && others.length <= 6
    ? `More like this: ${nameList(others)}. Type give ${PETS[others[0]].name.toLowerCase()} to get ${PETS[others[0]].name}.` : '';
  return { ok:true, got:[`${PETS[id].name} the ${PETS[id].kind.toLowerCase()}`], pets:[id], ch:PETS[id].ch, note };
}
function redeem(raw){
  const code = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!code) return { msg:'Type a code first.' };
  const sv = unpackSave(raw);
  if (sv.ok) return { ok:true, got: applySave(sv.d) };
  const h = codeHash(code), c = CODES[h];
  if (!c){
    const m = parseMiniCode(raw);
    if (m) return redeemMini(m);
    const nm = parseNameCode(raw);
    if (nm) return redeemName(nm);
    return { msg:'Hmm, that code isn’t right. Try again.' };
  }
  if (S.codes.includes(h)) return { msg:'You already used that code!' };
  const got = [];
  (c.clear || []).forEach(id => {
    const z = ZONES.find(x => x.id === id); if (!z) return;
    if (!S.cleared.includes(id)){ S.cleared.push(id); got.push(`Chapter ${z.num}: ${z.title} is complete`); }
    if (z.prize && z.prize !== 'trophy' && !S.weapons.includes(z.prize)){ S.weapons.push(z.prize); got.push(`The ${weapon(z.prize).name}`); }
  });
  (c.pets || []).forEach(id => { if (PETS[id] && !S.pets.includes(id)){ S.pets.push(id); got.push(`${PETS[id].name} the ${PETS[id].kind.toLowerCase()}`); } });
  if (c.gold){ S.gold += c.gold; got.push(`${c.gold} gold`); }
  const before = S.pets.length; restoreMissed(S);
  S.pets.slice(before).forEach(id => got.push(`${PETS[id].name} the ${PETS[id].kind.toLowerCase()}`));
  S.gift = [];
  S.codes.push(h); S.seenIntro = true; save();
  return { ok:true, got };
}
function openCodes(){
  openModal(`<div class="art" style="width:90px;height:90px">${ICON.key}</div><h2>Secret code</h2><p>Got a code from the royal advisor? Type it here.</p><p style="font-size:15px">Want a mini? Type give and its name, like give gus.</p>
    <input class="codein" id="codeIn" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Secret code">
    <div class="codemsg" id="codeMsg" aria-live="polite"></div>
    <div class="btns"><button class="btn" id="codeGo">Use code</button><button class="btn alt" id="codeClose">Close</button></div>`, () => {
    const inp = $('#codeIn'), msg = $('#codeMsg');
    const go = () => {
      const r = redeem(inp.value);
      if (!r.ok){ msg.textContent = r.msg; SFX.soft(); inp.focus(); inp.select(); return; }
      SFX.fanfare();
      const petTiles = ids => `<div class="pickgrid">${ids.map(id => `<div class="tile"><div class="art ${petSize(id)} ${PETS[id].rainbow ? 'rainbow' : ''}">${petSVG(id)}</div><div class="nm">${PETS[id].name}${lvTag(id)}</div><div class="sub">Chapter ${PETS[id].ch} · ${powerText(id)}</div></div>`).join('')}</div>`;
      const body = r.pets
        ? (r.pets.length
            ? `<h2>${r.pets.length > 1 ? `${r.pets.length} new minis!` : 'A new mini!'}</h2>${petTiles(r.pets)}${r.note ? `<p>${r.note}</p>` : ''}`
            : `<h2>You have them all!</h2><p>You already have every Chapter ${r.ch} mini.</p>`)
        : `<h2>${r.got.length ? 'You got:' : 'Nothing new this time'}</h2>
        ${r.got.length ? `<ul class="tricky">${r.got.map(g => `<li>${g}</li>`).join('')}</ul>` : '<p>You already had everything in that code.</p>'}`;
      choice(`<div class="eyebrow">Code accepted!</div>${body}`,
        [{ label:'Hooray!', value:1 }]).then(() => { if (!run) renderCastle(); });
    };
    $('#codeGo').onclick = go;
    $('#codeClose').onclick = closeModal;
    inp.onkeydown = e => { if (e.key === 'Enter'){ e.preventDefault(); go(); } };
    setTimeout(() => inp.focus(), 0);
  });
}

/* ---------------- parent corner ---------------- */
function openSettings(){
  const tricky = Object.entries(S.facts).filter(([,f]) => f.w > 0).sort((a,b) => (b[1].w - b[1].r / 3) - (a[1].w - a[1].r / 3)).slice(0, 6);
  const opts = [8, 12, 15, 20, 0];
  openModal(`<h2>Parent corner</h2>
    <div class="set">
      <div><h3>Critical hit window</h3><div class="seg" id="critSeg">${opts.map(o => `<button data-c="${o}" class="${S.critSec === o ? 'on' : ''}">${o ? o + ' sec' : 'Off'}</button>`).join('')}</div></div>
      <div><h3>Saving</h3><p style="font-size:15px">${savedTo === 'account' ? 'Progress is saved to this Claude account.' : 'Progress is saved in this browser on this computer. Clearing the browser or switching computers can lose it, so make a save code now and then.'}</p></div>
      <div><h3>Save code</h3><p style="font-size:15px">If progress resets, type this in with the 💾 Save button to get it back. It keeps chapters, minis, pet levels, kept trail friends, candy (up to 7 of each), every mini's hearts, pet treats (up to 31 of each), gold, armor, pet hats, castle parts and best streak. It gets longer as pets grow, so copy and paste it.</p><div class="savecode" id="pcCode" style="font-size:20px">${fmtCode(packSave())}</div><button class="btn alt" id="pcCopy" style="margin-top:8px">📋 Copy the code</button> <span class="codemsg" id="pcMsg" aria-live="polite"></span></div>
      <div><h3>Progress</h3><div class="statline"><div><b>${S.right}</b>right answers</div><div><b>${S.crits}</b>critical hits</div><div><b>${S.pets.length}/${PET_IDS.length}</b>pets</div></div></div>
      <div><h3>Facts to practice</h3>${tricky.length ? `<ul class="tricky">${tricky.map(([k,f]) => { const [a,b] = k.split('x'); return `<li>${a} × ${b} = ${a*b}<span>missed ${f.w}, right ${f.r}</span></li>`; }).join('')}</ul>` : `<p style="font-size:15px">No missed facts yet. Missed facts show up here and get rolled more often in battle.</p>`}</div>
    </div>
    <div class="btns"><button class="btn" id="closeSet">Done</button><button class="btn danger" id="resetBtn">Reset all progress</button></div>`, m => {
      m.querySelector('#pcCopy').onclick = async () => {
        const code = m.querySelector('#pcCode').textContent; let ok = false;
        try { await navigator.clipboard.writeText(code); ok = true; } catch(e){}
        if (!ok){ try { const r = document.createRange(); r.selectNodeContents(m.querySelector('#pcCode')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); ok = document.execCommand('copy'); } catch(e){} }
        m.querySelector('#pcMsg').textContent = ok ? 'Copied!' : 'Press and hold the code to copy it.';
      };
      m.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { S.critSec = +b.dataset.c; save(); m.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); });
      $('#closeSet').onclick = () => { closeModal(); if (!run) renderCastle(); };
      const rb = $('#resetBtn'); let armed = false;
      rb.onclick = () => {
        if (!armed){ armed = true; rb.textContent = 'Tap again to erase everything'; return; }
        S = fresh(); save(); closeModal(); run = null; renderCastle();
      };
    });
}

/* ================= New activities (Jonathan, Dec 12) ================= */
const maxHP = () => MAXHP + armorHP();
const accHTML = () => { const a = ACCS.find(x => x.id === S.acc); return a ? `<span class="accw"><svg viewBox="0 0 100 100" aria-hidden="true"><text x="50" y="82" font-size="80" text-anchor="middle">${a.e}</text></svg></span>` : ''; };
const secs = ms => (ms / 1000).toFixed(1);
function toast(t){
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = t;
  document.body.appendChild(el); setTimeout(() => el.remove(), 2800);
}
function speak(t){
  try { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = .85; speechSynthesis.speak(u); } catch(e){}
}
function noteFact(a, b, ok){ const k = `${a}x${b}`, f = S.facts[k] || (S.facts[k] = { r:0, w:0 }); ok ? f.r++ : f.w++; }
/* Streak and right answers count in every mode. */
function gotRight(){ if (run && run.pet) petGrow(1, run.pet); S.right++; S.streak = (S.streak || 0) + 1; if (S.streak > (S.bestStreak || 0)) S.bestStreak = S.streak; questHook('right'); }
function gotWrong(){ S.streak = 0; }

/* ---------------- daily quests ---------------- */
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function seeded(str){
  let h = 2166136261; for (const c of str){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
function ensureDaily(){
  const k = dayKey();
  if (S.daily && S.daily.day === k) return S.daily;
  const r = seeded('kp-day-' + k), ch = 2 + Math.floor(r() * 9);
  const pool = ['beat','right','super','build','race','chase','door'], picks = [];
  while (picks.length < 2){ const x = pool[Math.floor(r() * pool.length)]; if (!picks.includes(x)) picks.push(x); }
  S.daily = { day:k, claimed:false, quests:[{ k:'beatCh', ch, have:0, done:false }, ...picks.map(x => ({ k:x, have:0, done:false }))] };
  save();
  return S.daily;
}
const questNeed = q => QUESTS[q.k].need;
const questsDone = d => d.quests.every(q => q.done);
function questHook(k, ch){
  const d = ensureDaily();
  d.quests.forEach(q => {
    if (q.done || q.k !== k || (k === 'beatCh' && q.ch !== ch)) return;
    q.have++;
    if (q.have >= questNeed(q)){
      q.done = true; S.gold += 10; setGold(); toast('📜 Quest done! +10 gold');
      if (questsDone(d) && !d.claimed) setTimeout(() => toast('🌈 All 3 quests done! Get your rare mini at the castle.'), 2000);
    }
  });
  save();
}
const rarePet = () => PET_IDS.filter(id => PETS[id].rainbow && !S.pets.includes(id)).sort((a,b) => PETS[a].ch - PETS[b].ch)[0] || null;
async function openQuests(){
  const d = ensureDaily(), all = questsDone(d);
  const rows = d.quests.map(q => `<li class="qrow ${q.done ? 'done' : ''}"><span class="qe">${q.done ? '✅' : QUESTS[q.k].e}</span><span class="qt">${QUESTS[q.k].txt(q)}</span><span class="qn">${Math.min(q.have, questNeed(q))}/${questNeed(q)}</span></li>`).join('');
  const v = await choice(`<div class="eyebrow">Today</div><h2>Daily quests</h2><p>Do all 3 quests to win a rare mini! New quests come every day.</p>
    <ul class="quests">${rows}</ul>${d.claimed ? '<div class="power">You got today’s rare mini! Come back tomorrow.</div>' : ''}`,
    all && !d.claimed ? [{ label:'Get my rare mini!', value:'claim' }, { label:'Later', value:0, cls:'alt' }] : [{ label:'OK', value:0 }]);
  if (v === 'claim'){
    d.claimed = true; S.quests = (S.quests || 0) + 1;
    const id = rarePet();
    if (id){
      S.pets.push(id); S.seenIntro = true; save(); SFX.fanfare();
      await choice(`<div class="art rainbow ${petSize(id)}" style="animation:hop 1.2s ease-in-out infinite">${petSVG(id)}</div>
        <div class="eyebrow rainbow-text">Rare mini!</div><h2>Meet ${PETS[id].name}!</h2><p>The ${PETS[id].kind.toLowerCase()} came to the castle!</p>
        <div class="power">${powerText(id)}</div>`, [{ label:`Welcome, ${PETS[id].name}!`, value:1 }]);
    } else {
      S.gold += 50; setGold(); save(); SFX.fanfare();
      await choice(`<h2>You have every rare mini!</h2><p>Here is 50 gold instead.</p>`, [{ label:'Hooray!', value:1 }]);
    }
  }
  renderCastle();
}

/* ---------------- shared bits for the new modes ---------------- */
let mode = null;
function endMode(){ if (mode){ clearInterval(mode.iv); clearTimeout(mode.t); mode.dead = true; } mode = null; try { window.speechSynthesis && speechSynthesis.cancel(); } catch(e){} }
function modePress(k){
  if (!mode || !mode.onGo) return;
  if (k === 'go'){ if (mode.input) mode.onGo(Number(mode.input)); return; }
  SFX.key();
  if (k === 'back') mode.input = mode.input.slice(0, -1);
  else if (mode.input.length < 3) mode.input = (mode.input === '0' ? '' : mode.input) + k;
  const a = $('#mans'); if (a){ a.textContent = mode.input || '?'; a.classList.toggle('filled', !!mode.input); }
}
function bindPad(){ screen.querySelectorAll('[data-k]').forEach(b => b.onclick = () => modePress(b.dataset.k)); }
function padLock(on){ const p = $('#mplay'); if (p) p.classList.toggle('locked', on); }
const ansHTML = () => `<span class="pa" id="mans">?</span>`;
function goMode(m){ endMode(); run = null; mode = Object.assign({ input:'', onGo:null }, m); closeModal(); renderTop(); }

/* ---------------- shop ---------------- */
/* Dec 16: pick what King Patrick wears: all his armor, no armor, or one whole set he has. */
const wearHTML = () => {
  const n = Math.min(S.armor, ARMOR.length); if (!n && !S.apc) return '';
  const w = S.wear, cur = w === 0 ? 0 : (w >= 1 && w <= n) ? w : Array.isArray(S.look) ? null : -1;
  const opts = [[-1, 'All my armor'], [0, 'No armor'], ...Array.from({ length:n }, (_, i) => [i + 1, ARMOR_SHORT[i]])];
  return `<p class="sec-sub">What should King Patrick wear?</p><div class="wearpick">${opts.map(([v, t]) => `<button class="wearb ${v === cur ? 'on' : ''}" data-wear="${v}">${t}</button>`).join('')}</div>`;
};
function openShop(){ goMode({ kind:'shop', title:'Shop' }); renderShop(); }
function renderShop(msg){
  const k = Math.min(S.armor, ARMOR.length);
  const ar = `<div class="asets"><div class="aset you"><div class="asetart">${kingSVG(bestWeapon())}</div><div class="nm">You now</div><div class="sub">${maxHP()} health</div></div>` +
    /* Dec 14 (Jonathan: "only make available one of them at a time"): only the set he is working on shows. */
    (k < ARMOR.length ? `<div class="aset next"><div class="asetart">${armorImg(k)}</div><div class="nm">${ARMOR[k].name}</div>
      <div class="sub">${apcN()} of 4 pieces</div></div>` : '') + '</div>' +
    (k < ARMOR.length ? `<p class="mtext">Get all 4 pieces. Then a new armor comes!</p>` : '') +
    (k < ARMOR.length ? `<div class="rack">${ARMOR_PARTS[k].map((p, j) => {
      const own = ((S.apc || 0) >> j) & 1;
      return `<button class="tile shopt ${own ? 'on' : ''}" data-apart="${j}"><div class="semo apic">${pieceSVG(k + 1, j)}</div><div class="nm">${ARMOR_SHORT[k]} ${p}</div>
        <div class="sub">King Patrick wears it. More health!</div><div class="price">${own ? 'You have it!' : `${ICON.coin}${partCost(k, j)}`}</div></button>`;
    }).join('')}</div>` : '<p class="mtext">You have every armor piece. Wow!</p>');
  const hats = ACCS.map(a => {
    const own = S.accs.includes(a.id), on = S.acc === a.id;
    return `<button class="tile shopt ${on ? 'on' : ''}" data-acc="${a.id}"><div class="semo">${a.e}</div><div class="nm">${a.name}</div>
      <div class="price">${on ? 'Wearing it! Tap to take off' : own ? 'Tap to wear' : `${ICON.coin}${a.cost}`}</div></button>`;
  }).join('');
  const sweets = SHOP_CANDY.filter(([id]) => CANDY[id]).map(([id, cost]) => {
    const c = CANDY[id], n = (S.candy && S.candy[id]) || 0;
    return `<button class="tile shopt" data-candy="${id}"><div class="semo">${c.e}</div><div class="nm">${c.name}</div><div class="sub">${candyText(id, 1)}</div>
      <div class="price">${ICON.coin}${cost}</div><div class="have">${n ? `You have ${n}` : ''}</div></button>`;
  }).join('');
  const treats = TREAT_IDS.map(id => {
    const t = TREATS[id], n = (S.treats && S.treats[id]) || 0;
    return `<button class="tile shopt" data-treat="${id}"><div class="semo">${t.e}</div><div class="nm">${t.name}</div><div class="sub">${treatText(t)}</div>
      <div class="price">${ICON.coin}${t.cost}</div><div class="have">${n ? `You have ${n}` : ''}</div></button>`;
  }).join('');
  const pet = S.activePet && PETS[S.activePet] ? S.activePet : null;
  screen.innerHTML = `<div class="mode">
    <div class="mbox shoptop"><div><div class="eyebrow">Royal shop</div><h2 class="mh">Spend your gold!</h2>
      <p class="mtext">You get gold for every right answer and every monster you beat.</p>
      <div class="shopmsg" id="shopMsg" aria-live="polite">${msg || ''}</div></div>
      <div class="shoppet">${pet ? `<div class="hero-pet ${petSize(pet)} shoppetart">${petSVG(pet)}${accHTML()}</div>` : '<p class="mtext">Pick a pet in a chapter to show off a hat!</p>'}</div></div>
    <h2 class="sec">Armor</h2><p class="sec-sub">Buy armor one piece at a time. King Patrick wears each piece. Get all 4 pieces for the whole look!</p>${ar}${wearHTML()}
    <h2 class="sec">Pet hats</h2><p class="sec-sub">Your pet wears its hat in every fight.</p><div class="rack">${hats}</div>
    <h2 class="sec">Candy for you</h2><p class="sec-sub">It goes in your candy bag. Eat it in a fight! Candy is stronger in big chapters.</p><div class="rack">${sweets}</div>
    <h2 class="sec">Treats for pets</h2><p class="sec-sub">Feed them to your minis in Mini Care. Love grows faster!</p><div class="rack">${treats}</div>
  </div>`;
  const keep = screen.querySelector('.mode'), y = mode && mode.shopY;
  if (keep && typeof y === 'number'){ keep.scrollTop = y; mode.shopY = null; }
  const buy = (cost, name, done) => {
    if (S.gold < cost){ SFX.soft(); const t = `You need ${cost - S.gold} more gold for the ${name}.`; toast(t); return renderShop(t); }
    S.gold -= cost; done(); setGold(); save(); SFX.win();
  };
  screen.querySelectorAll('[data-candy]').forEach(b => b.onclick = () => {
    const id = b.dataset.candy, c = CANDY[id], cost = SHOP_CANDY.find(x => x[0] === id)[1];
    if (mode) mode.shopY = keep ? keep.scrollTop : 0;
    if (((S.candy && S.candy[id]) || 0) >= 99){ toast('Your bag is full of that candy!'); return renderShop('Your bag is full of that candy!'); }
    buy(cost, c.name, () => { addCandy(id); const t = `${c.e} You got a ${c.name}! It is in your candy bag.`; toast(t); renderShop(t); });
  });
  screen.querySelectorAll('[data-treat]').forEach(b => b.onclick = () => {
    const id = b.dataset.treat, t = TREATS[id];
    if (mode) mode.shopY = keep ? keep.scrollTop : 0;
    if (((S.treats && S.treats[id]) || 0) >= 99){ toast('You have lots of those!'); return renderShop('You have lots of those!'); }
    buy(t.cost, t.name, () => { addTreat(id); const m = `${t.e} You got a ${t.name}! Feed it to a mini in Mini Care.`; toast(m); renderShop(m); });
  });
  screen.querySelectorAll('[data-apart]').forEach(b => b.onclick = () => {
    const j = +b.dataset.apart, k = S.armor; if (k >= ARMOR.length) return;
    if (mode) mode.shopY = keep ? keep.scrollTop : 0;
    if (((S.apc || 0) >> j) & 1) return renderShop('You already have it!');
    const cost = partCost(k, j), nm = `${ARMOR_SHORT[k]} ${ARMOR_PARTS[k][j]}`;
    if (S.gold < cost){ SFX.soft(); return renderShop(`You need ${cost - S.gold} more gold.`); }
    S.gold -= cost; S.apc = (S.apc || 0) | (1 << j); delete S.wear; delete S.look;
    let m = `You got the ${nm}! King Patrick is wearing it.`;
    if (S.apc === 15){ S.armor = k + 1; S.apc = 0; m = `You have all of the ${ARMOR[k].name}! Look at King Patrick!`; }
    setGold(); save(); SFX.fanfare(); toast(m); renderShop(m);
  });
  screen.querySelectorAll('[data-wear]').forEach(b => b.onclick = () => {
    if (mode) mode.shopY = keep ? keep.scrollTop : 0;
    const v = +b.dataset.wear; delete S.look; if (v < 0) delete S.wear; else S.wear = v;
    save(); const m = v === 0 ? 'King Patrick took off his armor.' : 'Looking good, King Patrick!'; toast(m); renderShop(m);
  });
  screen.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => {
    const a = ACCS.find(x => x.id === b.dataset.acc);
    if (S.accs.includes(a.id)){ S.acc = S.acc === a.id ? null : a.id; save(); SFX.key(); return renderShop(S.acc ? `Your pet is wearing the ${a.name}!` : 'Hat off!'); }
    if (S.gold < a.cost){ SFX.soft(); return renderShop(`You need ${a.cost - S.gold} more gold.`); }
    S.gold -= a.cost; S.accs.push(a.id); S.acc = a.id; setGold(); save(); SFX.win();
    renderShop(`You got the ${a.name}! Your pet is wearing it.`);
  });
}

/* ---------------- achievements (Jonathan, Dec 21; was the Hall of Fame card) ----------------
   "call it achievements and separate it into Hall of Fame, best streaks, armor displays, mini display".
   Armor: see every armor he has and wear any of it, whole sets or mixed pieces. Wearing is look only, so he keeps all his health. */
const ACH_TABS = [['fame','🏆','Hall of Fame'], ['streak','🔥','Best streaks'], ['armor','🛡️','Armor'], ['minis','🐾','Minis']];
function openFame(tab){ goMode({ kind:'ach', title:'Achievements', tab:tab || 'fame' }); renderAch(); }
function renderAch(msg){
  if (!mode || mode.kind !== 'ach') return;
  const tab = mode.tab, keep0 = screen.querySelector('.mode'), y = keep0 && mode.lastTab === tab ? keep0.scrollTop : 0;
  mode.lastTab = tab;
  const tabs = `<div class="achtabs">${ACH_TABS.map(([id, e, t]) => `<button class="achtab ${id === tab ? 'on' : ''}" data-tab="${id}"><span>${e}</span>${t}</button>`).join('')}</div>`;
  const body = tab === 'streak' ? achStreaks() : tab === 'armor' ? achArmor() : tab === 'minis' ? achMinis() : achFame();
  screen.innerHTML = `<div class="mode">
    <div class="mbox achhead"><div class="eyebrow">King Patrick</div><h2 class="mh">🏆 Achievements</h2>${tabs}
      <div class="shopmsg" aria-live="polite">${msg || ''}</div></div>
    ${body}</div>`;
  const keep = screen.querySelector('.mode'); if (keep && y) keep.scrollTop = y;
  screen.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { SFX.key(); mode.tab = b.dataset.tab; renderAch(); });
  const wearMsg = m => { save(); SFX.key(); toast(m); renderAch(m); };
  screen.querySelectorAll('[data-aset]').forEach(b => b.onclick = () => {
    const v = +b.dataset.aset; delete S.look;
    if (v < 0) delete S.wear; else S.wear = v;
    wearMsg(v === 0 ? 'King Patrick took off his armor.' : v < 0 ? 'King Patrick has on his best armor!' : `King Patrick has on the ${ARMOR[v - 1].name}!`);
  });
  screen.querySelectorAll('[data-apiece]').forEach(b => b.onclick = () => {
    const [o, j] = b.dataset.apiece.split(',').map(Number); if (!ownsPiece(o, j)) return;
    const L = kingLook().slice(); L[j] = o; delete S.wear; S.look = L;
    wearMsg(o ? `King Patrick has on the ${ARMOR_SHORT[o - 1]} ${ARMOR_PARTS[o - 1][j]}!` : 'Looking good, King Patrick!');
  });
  screen.querySelectorAll('[data-amini]').forEach(b => b.onclick = () => achMiniCard(b.dataset.amini));
}
function achFame(){
  const rows = [
    ['✅','Right answers', S.right],
    ['⚔️','Monsters beaten', S.beaten || 0],
    ['💥','Critical hits', S.crits],
    ['⚡','Super Strikes', S.supers || 0],
    ['🐾','Minis found', `${minis().length} of ${PET_IDS.length}`],
    ['🛡️','Armor sets', `${Math.min(S.armor, ARMOR.length)} of ${ARMOR.length}`],
    ['🏰','Castle parts', `${Math.min(S.castle, PIECES.length)} of ${PIECES.length}`],
    ['🚪','Doors opened', S.doors || 0],
    ['🐉','Dragon escapes', S.chase.wins || 0],
    ['📜','Rare minis from quests', S.quests || 0],
  ];
  return `<div class="mbox"><h3 class="bkh">🏆 Hall of Fame</h3>
    <ul class="tricky fame">${rows.map(([e,n,v]) => `<li><span class="fn">${e} ${n}</span><b>${v}</b></li>`).join('')}</ul></div>`;
}
function achStreaks(){
  const rb = raceBest();
  const rows = [
    ['🔥','Best streak', `${S.bestStreak || 0} in a row`],
    ['➡️','Streak now', `${S.streak || 0} in a row`],
    ['🐉','Best Dragon Chase', `${(S.chase && S.chase.best) || 0} right`],
    ['👻','Best Ghost Race', rb ? `${secs(rb)} seconds` : 'Not yet'],
  ];
  return `<div class="mbox achcenter"><div class="streakbig">🔥 ${S.bestStreak || 0}<small>best streak</small></div>
    <p class="mtext">Get them right in a row to make it bigger!</p>
    <ul class="tricky fame">${rows.map(([e,n,v]) => `<li><span class="fn">${e} ${n}</span><b>${v}</b></li>`).join('')}</ul></div>`;
}
function achArmor(){
  const k = Math.min(S.armor, ARMOR.length), L = kingLook(), w = S.wear;
  const best = !Array.isArray(S.look) && !(w >= 0 && w <= k);
  const sets = ARMOR.map((a, i) => {
    const o = i + 1;
    if (o <= k){ const on = w === o || (best && L.every(t => t === o));
      return `<button class="bkc aset2 ${on ? 'on' : ''}" data-aset="${o}"><div class="art">${armorImg(i)}</div><div class="nm">${ARMOR_SHORT[i]}</div><div class="tag">${on ? 'Wearing it!' : 'Wear it'}</div></button>`; }
    if (o === k + 1) return `<div class="bkc aset2 part"><div class="art">${armorImg(i)}</div><div class="nm">${ARMOR_SHORT[i]}</div><div class="tag">${apcN()} of 4 pieces</div></div>`;
    return `<div class="bkc aset2 shadow"><div class="art">${armorImg(i)}</div><div class="nm">?</div><div class="tag">In the shop later</div></div>`;
  }).join('');
  const parts = ['👑 Crown', '🛡️ Chest', '👢 Boots', '🦸 Cape'].map((t, j) => {
    const own = [0, ...ARMOR.map((_, i) => i + 1).filter(o => ownsPiece(o, j))];
    return `<h3 class="bkh achph">${t}</h3><div class="bkgrid">${own.map(o => `<button class="bkc apc2 ${L[j] === o ? 'on' : ''}" data-apiece="${o},${j}">
      <div class="art">${pieceSVG(o, j)}</div><div class="nm">${o ? ARMOR_SHORT[o - 1] : 'Royal'}</div></button>`).join('')}</div>`;
  }).join('');
  return `<div class="mbox achking"><div class="achnow">${kingSVG(bestWeapon())}</div>
      <div><h3 class="bkh">King Patrick now</h3><p class="mtext">❤️ ${maxHP()} health</p>
      <p class="mtext">Wear any armor you have. You keep <b>all</b> your health!</p>
      <div class="wearpick"><button class="wearb ${best ? 'on' : ''}" data-aset="-1">⭐ Best armor</button><button class="wearb ${w === 0 ? 'on' : ''}" data-aset="0">No armor</button></div></div></div>
    <div class="mbox"><h3 class="bkh">🛡️ My armor<span>${k} of ${ARMOR.length}</span></h3><p class="mtext">Tap a set to wear it.</p><div class="bkgrid">${sets}</div></div>
    <div class="mbox"><h3 class="bkh">🎨 Mix and match</h3><p class="mtext">Tap a piece to put it on.</p>${parts}</div>`;
}
function achMinis(){
  const own = minis().slice().sort((a, b) => heartsOf(b) - heartsOf(a) || PETS[a].ch - PETS[b].ch);
  if (!own.length) return `<div class="mbox"><h3 class="bkh">🐾 My minis</h3><p class="mtext">No minis yet. Find them in the chapters!</p></div>`;
  return `<div class="mbox"><h3 class="bkh">🐾 My minis<span>${own.length} of ${PET_IDS.length}</span></h3><p class="mtext">Tap a mini to visit it.</p>
    <div class="bkgrid">${own.map(id => `<button class="bkc got ${PETS[id].rainbow ? 'rb' : ''}" data-amini="${id}"><div class="art">${petSVG(id)}</div>
      <div class="nm">${PETS[id].name}</div>${heartRow(heartsOf(id), 'sm')}</button>`).join('')}</div></div>`;
}
async function achMiniCard(id){
  const p = PETS[id]; if (!p) return;
  const v = await choice(`<div class="art ${petSize(id)} ${p.rainbow ? 'rainbow' : ''}">${petSVG(id)}</div><h2>${p.name}</h2><p>${p.kind}</p>${heartRow(heartsOf(id))}`,
    [{ label:'🐾 Visit', value:'visit' }, { label:'Close', value:0, cls:'alt' }]);
  if (!mode || mode.kind !== 'ach') return;
  if (v === 'visit'){ openCare(); renderRoom(id); }
}

/* Dec 15: Jonathan's painted ghost King Patrick races as the ghost. Same box as the king token, facing right like the race. */
const GHOST_PIC = ["images/race-1.webp", 43.02, 10.0, 102.06, 211.83];
const ghostArt = () => `<svg viewBox="0 0 220 240" aria-hidden="true" class="ghostpic"><image href="${GHOST_PIC[0]}" x="${GHOST_PIC[1]}" y="${GHOST_PIC[2]}" width="${GHOST_PIC[3]}" height="${GHOST_PIC[4]}"/></svg>`;
const kingTok = () => `<svg viewBox="0 0 220 240" aria-hidden="true">${kingSVG(bestWeapon()).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
function placeTok(id, pos, steps){ const el = $('#' + id); if (el) el.style.left = `calc((100% - 120px) * ${Math.max(0, Math.min(1, pos / steps))})`; }
/* No t (Dragon Chase, Dec 21): both numbers random from 1-10, never the same question twice in a row. */
function multQ(t){
  let a, b; do { a = 1 + rnd(10); b = t || 1 + rnd(10); } while (t ? a === mode.lastA : `${a}x${b}` === mode.lastQ);
  mode.lastA = a; mode.lastQ = `${a}x${b}`; mode.q = { a, b, ans:a * b }; mode.input = '';
  $('#mq').innerHTML = `<div class="prob"><span>${a}</span><span class="op">×</span><span class="pw">${b}</span><span class="op">=</span>${ansHTML()}</div><div class="mhint" id="mhint"></div>`;
}
function startButton(label, go){
  $('#mq').innerHTML = `<button class="big" id="goBtn">${label}</button>`;
  mode.enter = () => { mode.enter = null; go(); };
  $('#goBtn').onclick = () => mode.enter && mode.enter();
  $('#goBtn').focus({ preventScroll:true });
}

/* ---------------- ghost race ---------------- */
/* Dec 21 (Jonathan's ask): no times-table pick; random 1-10 questions and one overall best time in S.races.mix.
   Older saves kept a time per table; the fastest of those becomes the first ghost so nothing is lost. */
const RACE_N = 10;
function raceBest(){
  if (S.races.mix > 0) return S.races.mix;
  const old = Object.keys(S.races).filter(k => /^\d+$/.test(k) && S.races[k] > 0).map(k => S.races[k]);
  return old.length ? Math.min(...old) : 0;
}
function startRace(){
  const t = 0;
  goMode({ kind:'race', title:'Ghost Race', t, step:0, best:raceBest() });
  screen.innerHTML = `<div class="mode"><div class="mbox"><div class="eyebrow">Ghost Race · Mixed ×</div>
      <p class="mtext">${mode.best ? `Beat your ghost! Its time is ${secs(mode.best)} seconds.` : 'Get 10 right to finish. Your time will make a ghost!'}</p>
      <div class="track">${mode.best ? `<div class="lane ghostl"><div class="goal">🏁</div><div class="tok ghost" id="tokG">${ghostArt()}</div></div>` : ''}
        <div class="lane"><div class="goal">🏁</div><div class="tok" id="tokK">${kingTok()}</div></div></div>
      <div class="clock" id="clock">0.0 seconds · ${mode.step} of ${RACE_N}</div></div>
    <div class="mbox mplay" id="mplay"><div class="left" id="mq"></div>${padHTML()}</div></div>`;
  bindPad();
  startButton('Ready? GO!', () => {
    mode.t0 = performance.now();
    const me = mode;
    mode.iv = setInterval(() => {
      if (mode !== me || me.over) return;
      const el = performance.now() - me.t0;
      const c = $('#clock'); if (c) c.textContent = `${secs(el)} seconds · ${me.step} of ${RACE_N}`;
      if (me.best) placeTok('tokG', el / me.best * RACE_N, RACE_N);
    }, 100);
    multQ(t);
    mode.onGo = v => {
      const q = mode.q, ok = v === q.ans;
      if (!mode.missed) noteFact(q.a, q.b, ok);
      if (!ok){
        gotWrong(); SFX.soft(); mode.missed = true; mode.input = ''; $('#mans').textContent = '?'; $('#mans').classList.remove('filled');
        $('#mhint').innerHTML = `${q.a} × ${q.b} = <b>${q.ans}</b>. Type ${q.ans}!`; return;
      }
      mode.missed = false; gotRight(); SFX.land(); mode.step++; placeTok('tokK', mode.step, RACE_N);
      if (mode.step >= RACE_N) return endRace();
      multQ(t);
    };
  });
}
async function endRace(){
  const me = mode; me.over = true; me.onGo = null; clearInterval(me.iv); padLock(true);
  const ms = Math.round(performance.now() - me.t0);
  const first = !me.best, beat = me.best && ms < me.best;
  if (first || beat) S.races.mix = ms;
  const gold = beat ? 15 : 5; S.gold += gold; setGold();
  questHook('race'); save();
  beat || first ? SFX.fanfare() : SFX.win();
  const v = await choice(`<div class="art" style="font-size:80px;align-items:center">${beat ? '🏆' : first ? '⏱️' : '👻'}</div>
    <h2>${beat ? 'You beat your ghost!' : first ? 'You finished!' : 'The ghost won this time!'}</h2>
    <p>Your time: <b>${secs(ms)} seconds</b>.${beat ? ` Your old time was ${secs(me.best)} seconds.` : first ? ' Now your ghost will race you next time.' : ` The ghost’s time is ${secs(me.best)} seconds. Try again!`}</p>
    <div class="power">${ICON.coin} +${gold} gold</div>`,
    [{ label:'Race again', value:'again' }, { label:'Back to the castle', value:0, cls:'alt' }]);
  if (mode !== me) return;
  v === 'again' ? startRace() : renderCastle();
}

/* ---------------- dragon chase ---------------- */
/* Forgiving on purpose: King Patrick starts 4 steps ahead, the baby dragon takes a step every 8 seconds, and it waits while you fix a miss.
   Dec 21 (Jonathan's ask): no times-table pick; every question is a random mix from the 1-10 tables. */
const CHASE_END = 14, CHASE_START = 4, DRAGON_MS = 8000;
function startChase(){
  goMode({ kind:'chase', title:'Dragon Chase', t:0, king:CHASE_START, dragon:0, acc:0, rights:0, paused:true });
  screen.innerHTML = `<div class="mode"><div class="mbox"><div class="eyebrow">Dragon Chase · Mixed ×</div>
      <p class="mtext">Each right answer = one step. Get to the castle before the baby dragon tags you!</p>
      <div class="track"><div class="lane chasel"><div class="goal">🏰</div><div class="tok drag" id="tokD">${petSVG('ember')}</div><div class="tok" id="tokK">${kingTok()}</div></div></div>
      <div class="clock" id="clock">The dragon is ${CHASE_START} steps behind you.</div></div>
    <div class="mbox mplay" id="mplay"><div class="left" id="mq"></div>${padHTML()}</div></div>`;
  bindPad(); placeTok('tokK', CHASE_START, CHASE_END); placeTok('tokD', 0, CHASE_END);
  startButton('Ready? RUN!', () => {
    const me = mode; me.paused = false; me.last = performance.now();
    me.iv = setInterval(() => {
      if (mode !== me || me.over) return;
      const now = performance.now(), dt = now - me.last; me.last = now;
      if (me.paused) return;
      me.acc += dt;
      if (me.acc >= DRAGON_MS){ me.acc -= DRAGON_MS; me.dragon++; tone(150, .25, 'sawtooth', .05, 0, 110); }
      placeTok('tokD', me.dragon + me.acc / DRAGON_MS, CHASE_END);
      chaseText();
      if (me.dragon >= me.king) endChase(false);
    }, 100);
    multQ(me.t);
    me.onGo = v => {
      const q = me.q, ok = v === q.ans;
      if (!me.missed) noteFact(q.a, q.b, ok);
      if (!ok){
        gotWrong(); SFX.soft(); me.missed = true; me.paused = true; me.input = ''; $('#mans').textContent = '?'; $('#mans').classList.remove('filled');
        $('#mhint').innerHTML = `${q.a} × ${q.b} = <b>${q.ans}</b>. Type ${q.ans}! (The dragon waits.)`; return;
      }
      me.missed = false; me.paused = false; me.last = performance.now(); gotRight(); SFX.land(); me.rights++; me.king++;
      placeTok('tokK', me.king, CHASE_END); chaseText();
      if (me.king >= CHASE_END) return endChase(true);
      multQ(me.t);
    };
  });
}
function chaseText(){
  const c = $('#clock'); if (!c || !mode) return;
  const gap = mode.king - mode.dragon, left = CHASE_END - mode.king;
  c.textContent = `${left} steps to the castle. The dragon is ${gap} step${gap === 1 ? '' : 's'} behind you.`;
}
async function endChase(safe){
  const me = mode; if (me.over) return;
  me.over = true; me.onGo = null; clearInterval(me.iv); padLock(true);
  const gold = me.rights + (safe ? 10 : 0); S.gold += gold; setGold();
  if (safe) S.chase.wins = (S.chase.wins || 0) + 1;
  S.chase.best = Math.max(S.chase.best || 0, me.rights);
  questHook('chase'); save();
  safe ? SFX.fanfare() : SFX.soft();
  const v = await choice(`<div class="art" style="width:120px;height:120px">${petSVG('ember')}</div>
    <h2>${safe ? 'You made it to the castle!' : 'Tag! The dragon got you!'}</h2>
    <p>${safe ? 'The baby dragon just wanted to play. Great running!' : 'It only wanted a hug. Try again!'}</p>
    <p>You got ${me.rights} right.</p><div class="power">${ICON.coin} +${gold} gold</div>`,
    [{ label:'Play again', value:'again' }, { label:'Back to the castle', value:0, cls:'alt' }]);
  if (mode !== me) return;
  v === 'again' ? startChase() : renderCastle();
}

/* ---------------- build your castle (area and perimeter) ---------------- */
function castleBuildSVG(n){ return shade3D(castleBuildFlat(n), 'c'); }
function castleBuildFlat(n){
  const has = i => n > i;
  let s = `<rect width="320" height="190" fill="#bfe6ff"/><circle cx="285" cy="30" r="16" fill="#ffe27a"/><rect y="150" width="320" height="40" fill="#8fd36b"/>`;
  if (has(6)) s += `<rect x="0" y="160" width="320" height="16" fill="#4aa8ff"/><path d="M10 168h20M60 166h18M230 169h22M280 166h18" stroke="#bfe6ff" stroke-width="2"/>`;
  if (has(5)) s += `<g><circle cx="22" cy="146" r="12" fill="#3fae5a"/><circle cx="40" cy="148" r="10" fill="#4cc26a"/><circle cx="20" cy="140" r="3" fill="#ff8fc8"/><circle cx="38" cy="143" r="3" fill="#ffd23f"/><circle cx="28" cy="150" r="3" fill="#ff5a5a"/></g>`;
  if (has(8)) s += `<rect x="140" y="30" width="40" height="80" fill="#b8b3d6" stroke="#8f88b8" stroke-width="2"/><polygon points="134,32 160,2 186,32" fill="#ff4d6d" stroke="#b8243f" stroke-width="2"/><rect x="154" y="50" width="12" height="16" rx="6" fill="#2f3fb0"/>`;
  [[2,40],[3,240]].forEach(([i,x]) => { if (has(i)) s += `<rect x="${x}" y="62" width="40" height="88" fill="#cfcaea" stroke="#8f88b8" stroke-width="2"/><polygon points="${x - 6},64 ${x + 20},26 ${x + 46},64" fill="#2f3fb0" stroke="#1b2575" stroke-width="2"/><rect x="${x + 14}" y="84" width="12" height="16" rx="6" fill="#231a4a"/>`; });
  if (has(0)){
    s += `<rect x="70" y="88" width="180" height="62" fill="#d9d5ef" stroke="#8f88b8" stroke-width="2"/>`;
    for (let x = 72; x < 248; x += 20) s += `<rect x="${x}" y="78" width="12" height="12" fill="#d9d5ef" stroke="#8f88b8" stroke-width="2"/>`;
  }
  if (has(1)) s += `<path d="M140 150 V122 A20 20 0 0 1 180 122 V150Z" fill="#8a5a2b" stroke="#5a3a18" stroke-width="2"/><path d="M160 104 V150" stroke="#5a3a18" stroke-width="2"/>`;
  if (has(4)) [[60,26],[260,26]].concat(has(8) ? [[160,2]] : []).forEach(([x,y],i) => { s += `<path d="M${x} ${y} V${y - 18}" stroke="#5a3a18" stroke-width="2"/><polygon points="${x},${y - 18} ${x + 18},${y - 13} ${x},${y - 8}" fill="${['#ff4d6d','#ffc93c','#2fbf71'][i]}"/>`; });
  if (has(7)) s += `<rect x="262" y="122" width="48" height="28" fill="#c9844a" stroke="#7a4a1e" stroke-width="2"/><polygon points="258,124 286,104 314,124" fill="#a0522d"/><rect x="278" y="132" width="16" height="18" fill="#5a3a18"/>`;
  if (has(9)) ['#ff5a5a','#ffa53d','#ffd23f','#6fd36b','#5bb8ff','#b47bff'].forEach((c,i) => { s += `<rect x="138" y="${150 + i * 4}" width="44" height="4" fill="${c}"/>`; });
  if (!n) s += `<text x="160" y="110" text-anchor="middle" font-size="18" font-family="Nunito,sans-serif" font-weight="900" fill="#2f3fb0">Your castle goes here!</text>`;
  return `<svg class="buildart" viewBox="0 0 320 190" aria-hidden="true">${s}</svg>`;
}
function gridSVG(w, h, per, reveal){ return shade3D(gridFlat(w, h, per, reveal)); }
function gridFlat(w, h, per, reveal){
  const u = 40, p = 30, W = w * u + p * 2, H = h * u + p * 2;
  let s = '', k = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
    k++;
    s += `<rect x="${p + x * u}" y="${p + y * u}" width="${u}" height="${u}" fill="${per ? '#eef2ff' : '#ffe08a'}" stroke="${per ? '#d6dbff' : '#c58f00'}" stroke-width="2"/>`;
    if (reveal && !per) s += `<text x="${p + x * u + u / 2}" y="${p + y * u + u / 2 + 7}" text-anchor="middle" font-size="20" font-weight="900" fill="#231a4a">${k}</text>`;
  }
  if (per){
    s += `<rect x="${p}" y="${p}" width="${w * u}" height="${h * u}" fill="none" stroke="#2f3fb0" stroke-width="5" stroke-linejoin="round"/>`;
    const dots = [];
    for (let x = 0; x < w; x++) dots.push([p + x * u + u / 2, p, 0, -1]);
    for (let y = 0; y < h; y++) dots.push([p + w * u, p + y * u + u / 2, 1, 0]);
    for (let x = w - 1; x >= 0; x--) dots.push([p + x * u + u / 2, p + h * u, 0, 1]);
    for (let y = h - 1; y >= 0; y--) dots.push([p, p + y * u + u / 2, -1, 0]);
    dots.forEach(([cx,cy,dx,dy],i) => {
      s += `<circle cx="${cx}" cy="${cy}" r="7" fill="#ff4d6d" stroke="#fff" stroke-width="2"/>`;
      if (reveal) s += `<text x="${cx + dx * 19}" y="${cy + dy * 19 + 6}" text-anchor="middle" font-size="16" font-weight="900" fill="#231a4a">${i + 1}</text>`;
    });
  }
  return `<svg class="grid" viewBox="0 0 ${W} ${H}" style="width:min(100%,${Math.round(W * 1.15)}px)" aria-label="${w} by ${h} grid">${s}</svg>`;
}
function openBuild(){ goMode({ kind:'build', title:'Build a Castle' }); buildQ(); }
function buildTop(){
  const n = Math.min(S.castle, PIECES.length);
  return `<div class="mbox buildtop">${castleBuildSVG(n)}<div><div class="eyebrow">My castle</div>
    <h2 class="mh">${n} of ${PIECES.length} parts built</h2>
    <p class="mtext">${n < PIECES.length ? `Next: <b>${PIECES[n]}</b>. Solve it to build it!` : 'Your castle is done! Keep solving to add new rooms.'}</p></div></div>`;
}
function buildQ(){
  const per = S.castle % 2 === 1;
  let w, h;
  do { w = per ? 1 + rnd(4) : 2 + rnd(4); h = per ? 1 + rnd(3) : 1 + rnd(4); } while (per && w * h === 1);
  mode.q = { per, w, h, ans: per ? 2 * (w + h) : w * h }; mode.input = ''; mode.missed = false; mode.enter = null;
  renderBuild(false);
}
function renderBuild(reveal){
  const q = mode.q;
  const lead = q.per
    ? `<div class="eyebrow">Perimeter: the edge all around</div><div class="mtext big2">Count the red dots around the edge. How many?</div>`
    : `<div class="eyebrow">Area: the squares inside</div><div class="mtext big2">Count the squares. How many?</div>${q.h > 1 ? `<div class="mtip">Tip: ${q.h} rows of ${q.w} is ${q.h} × ${q.w}.</div>` : ''}`;
  screen.innerHTML = `<div class="mode">${buildTop()}
    <div class="mbox mplay" id="mplay"><div class="left" id="mq">${lead}${gridSVG(q.w, q.h, q.per, reveal)}
      <div class="prob small">${q.per ? 'Dots' : 'Squares'} <span class="op">=</span>${ansHTML()}</div><div class="mhint" id="mhint">${reveal ? `Let’s count together! It is <b>${q.ans}</b>. Type ${q.ans}.` : ''}</div></div>${padHTML()}</div></div>`;
  bindPad();
  mode.onGo = v => {
    if (v !== q.ans){
      gotWrong(); SFX.soft(); mode.missed = true; mode.input = '';
      return renderBuild(true);
    }
    gotRight(); buildDone();
  };
}
function buildDone(){
  mode.onGo = null; padLock(true);
  const n = S.castle, piece = n < PIECES.length ? PIECES[n] : null, gold = piece ? 3 : 2;
  S.castle = n + 1; S.gold += gold; setGold(); questHook('build'); save();
  piece ? SFX.fanfare() : SFX.win();
  screen.innerHTML = `<div class="mode">${buildTop()}
    <div class="mbox mplay locked" id="mplay"><div class="left"><div class="reward"><div class="txt">${piece ? `You built the ${piece}!` : 'You added a new room!'}</div>
      <div class="coins">${ICON.coin}+${gold} gold</div></div>${S.castle === PIECES.length ? '<p class="mtext">🎉 Your whole castle is done! What a builder!</p>' : ''}</div>
      <button class="big green" id="nextB">Build more!</button></div></div>`;
  mode.enter = buildQ;
  $('#nextB').onclick = buildQ; $('#nextB').focus({ preventScroll:true });
}

/* ---------------- mystery door (word problems) ---------------- */
const ITEMS = [{ w:'gems', one:'gem', e:'💎' }, { w:'apples', one:'apple', e:'🍎' }, { w:'cookies', one:'cookie', e:'🍪' }, { w:'stars', one:'star', e:'⭐' }];
/* Dec 17 (Jonathan picked "word problems about his minis"): story problems that star Patrick's own minis, by name and
   picture. Patrick reads at about a first-grade level, so: short sentences, numbers up to 10, add and take away. */
const MINI_ITEMS = [{ w:'berries', one:'berry', e:'🫐', eat:1 }, { w:'apples', one:'apple', e:'🍎', eat:1 }, { w:'cookies', one:'cookie', e:'🍪', eat:1 },
  { w:'balls', one:'ball', e:'⚽' }, { w:'stars', one:'star', e:'⭐' }, { w:'gems', one:'gem', e:'💎' }];
const miniIc = id => `<span class="dmini">${petSVG(id)}</span>`;
function miniDoorQ(id){
  const own = minis(); if (!own.length) return null;
  const a = id && own.includes(id) ? id : own[rnd(own.length)], na = PETS[a].name;
  const it = MINI_ITEMS[rnd(MINI_ITEMS.length)], w = n => n === 1 ? it.one : it.w, others = own.filter(x => x !== a), r = Math.random();
  if (others.length && r < .3){
    const b = others[rnd(others.length)], x = 1 + rnd(5), y = 1 + rnd(5);
    return { mini:a, text:`${na} has ${x} ${w(x)}. ${PETS[b].name} has ${y} ${w(y)}. How many ${it.w} in all?`, ans:x + y,
      pic:`<span class="emrow dm">${miniIc(a)}${it.e.repeat(x)}</span><span class="emrow dm">${miniIc(b)}${it.e.repeat(y)}</span>`, show:'' };
  }
  if (r < .65){
    const x = 1 + rnd(6), y = 1 + rnd(Math.min(4, 10 - x));
    return { mini:a, text:`${na} has ${x} ${w(x)}. ${na} finds ${y} more. How many ${it.w} now?`, ans:x + y,
      pic:`<span class="emrow dm">${miniIc(a)}${it.e.repeat(x)} ➕ ${it.e.repeat(y)}</span>`, show:'' };
  }
  const x = 3 + rnd(7), y = 1 + rnd(x - 1);
  return { mini:a, text:`${na} has ${x} ${w(x)}. ${na} ${it.eat ? `eats ${y}` : `gives ${y} to King Patrick`}. How many are left?`, ans:x - y,
    pic:`<span class="emrow dm">${miniIc(a)}${it.e.repeat(x - y)}<span class="gone">${it.e.repeat(y)}</span></span>`, show:'' };
}
/* Dec 21 (Jonathan, after Patrick played for an hour): the doors were a little too easy and Patrick stays on them for
   gold, so every kind of math in the game now shows up behind a door: dice × weapon, a pet's extra damage, healing
   (add), blocking (take away), castle area and perimeter, coins in tens, groups (times tables), sharing, add and
   take away. About half are harder ones. Words stay first-grade short. */
let lastDoorKind = '';
const pickOf = a => a[rnd(a.length)];
const dotRows = (n, rows, extra = 0) => `<div class="dots">${Array.from({ length:rows }, () => `<div class="r">${'<i></i>'.repeat(n)}</div>`).join('')}${extra ? `<div class="r">${'<i class="fire"></i>'.repeat(extra)}</div>` : ''}</div>`;
/* One of Patrick's minis for a story, best one of the right helper type (heal, block, dmg). */
function doorPal(type, id){
  const own = minis();
  if (id && own.includes(id)) return id;
  const pool = own.filter(x => PETS[x].type === type);
  return pool.length ? pickOf(pool) : null;
}
const PAL_NAME = { heal:'A fairy', block:'A turtle', dmg:'A baby dragon' };
/* Dec 21 (Jonathan): Patrick loves his minis in the stories, so most doors name one or more of them. */
const anyPal = () => { const own = minis(); return own.length ? pickOf(own) : null; };
function somePals(n){
  const own = minis().slice(), out = [];
  while (out.length < n && own.length) out.push(own.splice(rnd(own.length), 1)[0]);
  return out.length === n ? out : null;
}
const andList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const palName = (type, id) => id ? PETS[id].name : PAL_NAME[type];
/* A weapon Patrick has, so the story uses its power. */
function doorWeapon(hard){
  const own = WEAPONS.filter(w => S.weapons.includes(w.id) && (!hard || w.mult > 1));
  return own.length ? pickOf(own) : WEAPONS[1];
}
const DOOR_KINDS = {
  /* easy */
  mini:   { w:4, hard:0, ok:() => minis().length > 0, q:() => miniDoorQ() },
  share:  { w:1.5, hard:0, q:() => shareQ(2 + rnd(2), 1 + rnd(4)) },
  groups: { w:1.5, hard:0, q:() => groupsQ(2 + rnd(2), 1 + rnd(4)) },
  cats:   { w:1, hard:0, q:() => {
    const a = 2 + rnd(6), b = 1 + rnd(5), pal = anyPal();
    return { mini:pal, text:`${pal ? `${PETS[pal].name} sees ${a} cats` : `${a} cats`}. ${b === 1 ? '1 more cat comes' : `${b} more cats come`}. How many cats now?`, ans:a + b,
      pic:`<span class="emrow dm">${pal ? miniIc(pal) : ''}${'🐱'.repeat(a)}</span><span class="emrow">➕ ${'🐱'.repeat(b)}</span>`, show:'' };
  } },
  dragons:{ w:1, hard:0, q:() => {
    const a = 4 + rnd(6), b = 1 + rnd(a - 2), pal = anyPal();
    return { mini:pal, text:`${pal ? `${PETS[pal].name} sees ${a} dragons` : `${a} dragons`}. ${b === 1 ? '1 flies away' : `${b} fly away`}. How many are left?`, ans:a - b,
      pic:`<span class="emrow dm">${pal ? miniIc(pal) : ''}${'🐉'.repeat(a - b)}<span class="gone">${'🐉'.repeat(b)}</span></span>`, show:'' };
  } },
  /* harder */
  share2: { w:1, hard:1, q:() => shareQ(3 + rnd(3), 2 + rnd(4)) },
  groups2:{ w:1, hard:1, q:() => groupsQ(3 + rnd(4), 2 + rnd(9)) },
  roll:   { w:1.2, hard:1, q:() => {
    const wp = doorWeapon(true), n = 2 + rnd(9), m = wp.mult, pal = anyPal();
    return { mini:pal, text:`${pal ? `${PETS[pal].name} cheers for King Patrick. He` : 'King Patrick'} rolls a ${n}. His ${wp.short} is ×${m}. How much damage?`, ans:n * m,
      pic:`<span class="emrow dm">${pal ? miniIc(pal) : ''}🎲 ${n} × ${m}</span>${dotRows(n, m)}`, show:'' };
  } },
  bonus:  { w:1, hard:1, q:(id) => {
    const pal = doorPal('dmg', id), wp = doorWeapon(true), m = Math.min(wp.mult, 5), w2 = m === wp.mult ? wp : WEAPONS[m - 1];
    const n = 1 + rnd(6), b = 1 + rnd(5), nm = palName('dmg', pal);
    return { mini:pal, text:`King Patrick rolls a ${n}. His ${w2.short} is ×${m}. ${nm} adds ${b} more. How much damage?`, ans:n * m + b,
      pic:`<span class="emrow dm">${pal ? miniIc(pal) : ''}🎲 ${n} × ${m} ➕ ${b}</span>${dotRows(n, m, b)}`, show:'' };
  } },
  heal:   { w:1, hard:1, q:(id) => {
    const pal = doorPal('heal', id), a = 6 + rnd(10), b = 2 + rnd(8), nm = palName('heal', pal);
    return { mini:pal, text:`King Patrick has ${a} health. ${nm} heals ${b}. How much health now?`, ans:a + b,
      pic:`<span class="emrow dm">${'❤️'.repeat(a)}</span><span class="emrow dm">${pal ? miniIc(pal) : ''}➕ ${'💚'.repeat(b)}</span>`, show:'' };
  } },
  block:  { w:1, hard:1, q:(id) => {
    const pal = doorPal('block', id), a = 6 + rnd(10), b = 1 + rnd(Math.min(8, a - 2)), nm = palName('block', pal);
    return { mini:pal, text:`A goblin hits for ${a}. ${nm} blocks ${b}. How big is the hit now?`, ans:a - b,
      pic:`<span class="emrow dm">${pal ? miniIc(pal) : ''}${'💥'.repeat(a - b)}<span class="gone">${'💥'.repeat(b)}</span></span>`, show:'' };
  } },
  area:   { w:1, hard:1, q:() => {
    const w = 2 + rnd(4), h = 2 + rnd(3), pal = anyPal();
    return { mini:pal, text:`${pal ? `${PETS[pal].name} builds a castle room. It` : 'A castle room'} has ${h} rows of tiles. Each row has ${w} tiles. How many tiles?`, ans:w * h, pic:gridSVG(w, h, false, false), show:'' };
  } },
  perim:  { w:1, hard:1, q:() => {
    let w, h; do { w = 1 + rnd(4); h = 1 + rnd(3); } while (w * h === 1);
    const pal = anyPal();
    return { mini:pal, text:`A garden is ${w} ${w === 1 ? 'step' : 'steps'} long and ${h} ${h === 1 ? 'step' : 'steps'} wide. ${pal ? PETS[pal].name : 'King Patrick'} walks all the way around it. How many steps?`,
      ans:2 * (w + h), pic:gridSVG(w, h, true, false), show:'' };
  } },
  tens:   { w:1, hard:1, q:() => {
    const t = 1 + rnd(5), e = rnd(10), pal = anyPal(), who = pal ? PETS[pal].name : 'King Patrick';
    return { mini:pal, text:`${who} finds ${t} ${t === 1 ? 'bag' : 'bags'} of gold. Each bag has 10 coins.${e ? ` ${who} finds ${e} more ${e === 1 ? 'coin' : 'coins'}.` : ''} How many coins?`,
      ans:t * 10 + e, pic:`<span class="emrow">${'💰'.repeat(t)}${e ? ' ' + '🪙'.repeat(e) : ''}</span><span class="mtip">Each 💰 has 10 coins.</span>`, show:'' };
  } },
};
function shareQ(g, each){
  const it = ITEMS[rnd(ITEMS.length)], total = g * each, row = (e, n) => `<span class="emrow">${e.repeat(n)}</span>`, pals = somePals(g);
  if (pals) return { mini:pals[0], g, text:`${andList(pals.map(x => PETS[x].name))} share ${total} ${it.w}. Each one gets the same. How many ${it.w} for each?`, ans:each,
    pic:`${row(it.e, total)}<span class="emrow dm">${pals.map(miniIc).join('')}</span>`,
    show:pals.map(x => `<span class="emrow dm">${miniIc(x)}${it.e.repeat(each)}</span>`).join('') };
  return { g, text:`${total} ${it.w}. ${g} knights. Each knight gets the same. How many ${it.w} for each knight?`, ans:each,
    pic:`${row(it.e, total)}${row('🛡️', g)}`,
    show:Array.from({ length:g }, () => `<span class="emrow">🛡️ ${it.e.repeat(each)}</span>`).join('') };
}
function groupsQ(g, each){
  const it = ITEMS[rnd(ITEMS.length)], pals = somePals(g), nm = each === 1 ? it.one : it.w;
  if (pals) return { mini:pals[0], g, text:`${andList(pals.map(x => PETS[x].name))} each have ${each} ${nm}. How many ${it.w} in all?`, ans:g * each,
    pic:pals.map(x => `<span class="emrow dm">${miniIc(x)}${it.e.repeat(each)}</span>`).join(''), show:'' };
  return { g, text:`${g} knights. Each knight has ${each} ${nm}. How many ${it.w} in all?`, ans:g * each,
    pic:Array.from({ length:g }, () => `<span class="emrow">🛡️ ${it.e.repeat(each)}</span>`).join(''), show:'' };
}
function doorQ(){
  const kinds = Object.keys(DOOR_KINDS).filter(k => !DOOR_KINDS[k].ok || DOOR_KINDS[k].ok());
  let k = wpick(kinds.map(x => [x, DOOR_KINDS[x].w]));
  for (let i = 0; i < 6 && k === lastDoorKind; i++) k = wpick(kinds.map(x => [x, DOOR_KINDS[x].w]));
  lastDoorKind = k;
  const q = DOOR_KINDS[k].q();
  q.kind = k; q.hard = !!DOOR_KINDS[k].hard;
  return q;
}
/* Mini Book "Story with X": half the time a little story, half the time a harder one that fits what X does. */
function miniStoryQ(id){
  const p = PETS[id], k = { heal:'heal', block:'block', dmg:'bonus' }[p && p.type];
  if (k && Math.random() < .5){ const q = DOOR_KINDS[k].q(id); q.kind = k; q.hard = true; q.mini = id; return q; }
  return miniDoorQ(id);
}
function doorSVG(open){ return shade3D(doorFlat(open)); }
function doorFlat(open){
  return `<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M10 150 V60 A50 50 0 0 1 110 60 V150Z" fill="#6b4a2b" stroke="#3a2614" stroke-width="4"/>
    ${open ? `<path d="M20 146 V62 A40 40 0 0 1 100 62 V146Z" fill="#ffe27a"/><circle cx="60" cy="110" r="22" fill="#ffc93c" stroke="#c58f00" stroke-width="4"/><text x="60" y="118" text-anchor="middle" font-size="24">💰</text>`
      : `<path d="M20 146 V62 A40 40 0 0 1 100 62 V146Z" fill="#a0683a" stroke="#5a3a18" stroke-width="3"/><circle cx="86" cy="104" r="5" fill="#ffc93c"/><text x="60" y="98" text-anchor="middle" font-size="44" font-family="Lilita One,sans-serif" fill="#ffc93c">?</text>`}</svg>`;
}
function openDoor(gold, mini){ goMode({ kind:'door', title:'Mystery Door', gold:gold || 5, from:mini || null }); mode.q = (mini && miniStoryQ(mini)) || doorQ(); mode.prize = doorPrize(); mode.peek = !mode.prize; renderDoor(false); }
/* Dec 21 (Jonathan): the picture starts hidden. Solve it without the picture for a bonus, and the bonus changes from
   door to door so it stays fun: a small, cheap candy, some extra gold, or now and then no bonus (then the picture
   just shows). */
function doorPrize(){
  const r = Math.random();
  if (r < .45) return { candy:wpick([['lolly', 6], ['berry', 2], ['cookie', 2]]) };
  if (r < .8) return { gold:2 + rnd(5) };
  return null;
}
const prizeTxt = z => z.candy ? `a ${CANDY[z.candy].e} ${CANDY[z.candy].name}` : `${z.gold} more gold 🪙`;
function doorPicHTML(q, reveal){
  if (reveal || mode.peek) return `<div class="pic">${reveal && q.show ? q.show : q.pic}</div>`;
  return `<button class="picbtn" id="picB">🖼️ Show the picture</button><div class="nopic">No picture? Get ${prizeTxt(mode.prize)}!</div>`;
}
function renderDoor(reveal){
  const q = mode.q; mode.input = ''; mode.enter = null;
  if (reveal) mode.peek = true;
  screen.innerHTML = `<div class="mode"><div class="mbox doortop"><div class="doorart">${doorSVG(false)}</div><div>
      <div class="eyebrow">${q.hard ? '⭐ Tricky door' : 'Mystery door'}</div><p class="story1">${q.text}</p>
      <button class="readbtn" id="readB">🔊 Read it to me</button></div></div>
    <div class="mbox mplay" id="mplay"><div class="left" id="mq"><div id="dpic">${doorPicHTML(q, reveal)}</div>
      <div class="prob small">Answer <span class="op">=</span>${ansHTML()}</div><div class="mhint" id="mhint">${reveal ? `It is <b>${q.ans}</b>. Type ${q.ans} to open the door.` : ''}</div></div>${padHTML()}</div></div>`;
  bindPad();
  $('#readB').onclick = () => speak(q.text.replace(/×/g, ' times '));
  const pb = $('#picB');
  if (pb) pb.onclick = () => { mode.peek = true; SFX.key(); $('#dpic').innerHTML = doorPicHTML(q, false); };
  mode.onGo = v => {
    if (v !== q.ans){ gotWrong(); SFX.soft(); return renderDoor(true); }
    gotRight(); doorOpen();
  };
}
function doorOpen(){
  const me = mode; me.onGo = null;
  S.doors = (S.doors || 0) + 1; S.gold += me.gold; setGold(); questHook('door');
  const prize = !me.peek && me.prize; if (prize){ if (prize.candy) addCandy(prize.candy); else { S.gold += prize.gold; setGold(); } }
  /* A mini story: that mini is happy Patrick helped, and gets a little love. */
  const mi = me.q && me.q.mini && S.pets.includes(me.q.mini) ? me.q.mini : null, newHeart = mi ? addLove(mi, 2) : 0;
  save(); SFX.fanfare();
  screen.innerHTML = `<div class="mode"><div class="mbox doortop"><div class="doorart open">${doorSVG(true)}</div><div>
      <div class="eyebrow">The door opened!</div><h2 class="mh">Treasure!</h2><div class="reward"><div class="coins">${ICON.coin}+${me.gold} gold</div>${prize ? `<div class="dlove">${prize.candy ? `${CANDY[prize.candy].e} +1 ${CANDY[prize.candy].name}` : `🪙 +${prize.gold} more gold`}! No picture needed!</div>` : ''}${mi ? `<div class="dlove">${miniIc(mi)} ${PETS[mi].name} +2 love ❤️</div>` : ''}</div></div></div>
    <div class="mbox mplay locked" id="mplay"><div class="left"><p class="mtext">Want to open another door?</p></div>
      <div class="roller"><button class="big green" id="againB">Another door!</button>${me.from ? `<button class="btn alt" id="bookB">📖 Mini Book</button>` : ''}<button class="btn alt" id="homeB">Back to the castle</button></div></div></div>`;
  mode.enter = () => openDoor(5, me.from);
  $('#againB').onclick = () => openDoor(5, me.from); $('#homeB').onclick = renderCastle; $('#againB').focus({ preventScroll:true });
  const bb = $('#bookB'); if (bb) bb.onclick = openBook;
  if (newHeart) heartUps([[mi, newHeart]]);
}

/* ---------------- Mini Book (Jonathan, Dec 17) ----------------
   Every mini in the game, chapter by chapter. Minis Patrick has show in color; the rest are shadows, so he can see
   what is left to find. Tap a shadow for a clue. Tap a mini for a story problem with it, or to visit it. */
function openBook(){
  goMode({ kind:'book', title:'Mini Book' });
  if (!S.seenBook){ S.seenBook = true; save(); }
  renderBook();
}
function bookHint(id){
  const p = PETS[id];
  if (p.trail) return 'Help me on the trail. Then I may stay!';
  if (p.rainbow) return `Find all the other Chapter ${p.ch} minis first!`;
  return `Find me in Chapter ${p.ch}!`;
}
function renderBook(){
  if (!mode || mode.kind !== 'book') return;
  const own = new Set(minis()), total = PET_IDS.length, n = PET_IDS.filter(id => own.has(id)).length;
  const groups = ZONES.map(z => [`Chapter ${z.num} · ${z.name}`, chapterPets(z.num)]).concat([['Trail friends', PET_IDS.filter(id => PETS[id].trail)]]);
  const cell = id => {
    const p = PETS[id], have = own.has(id);
    return `<button class="bkc ${have ? 'got' : 'shadow'} ${p.rainbow ? 'rb' : ''}" data-bk="${id}" aria-label="${have ? p.name : 'A mini to find'}">
      <div class="art">${petSVG(id)}</div><div class="nm">${have ? p.name : '?'}</div>${have ? heartRow(heartsOf(id), 'sm') : ''}</button>`;
  };
  screen.innerHTML = `<div class="mode">
    <div class="mbox bkhead"><div class="eyebrow">Mini Book</div><h2 class="mh">📖 ${n} of ${total} minis found</h2>
      <p class="mtext">${n >= total ? 'You found them all! 🎉' : `${total - n} more to find! Tap a shadow for a clue.`}</p>
      <div class="bkbar"><i style="width:${Math.round(n / total * 100)}%"></i></div></div>
    ${groups.map(([t, ids]) => `<div class="mbox bkpage"><h3 class="bkh">${t}<span>${ids.filter(id => own.has(id)).length} of ${ids.length}</span></h3>
      <div class="bkgrid">${ids.map(cell).join('')}</div></div>`).join('')}
  </div>`;
  screen.querySelectorAll('[data-bk]').forEach(b => b.onclick = () => bookCard(b.dataset.bk));
}
async function bookCard(id){
  const p = PETS[id];
  if (!S.pets.includes(id)){
    if (S.sound) speak(bookHint(id));
    await choice(`<div class="art bkbig shadow ${p.rainbow ? 'rb' : ''}">${petSVG(id)}</div><h2>Who is it?</h2><p class="bkclue">${bookHint(id)}</p>`, [{ label:'OK', value:0 }]);
    return;
  }
  const v = await choice(`<div class="art ${petSize(id)} ${p.rainbow ? 'rainbow' : ''}">${petSVG(id)}</div><h2>${p.name}</h2><p>${p.kind}</p>${heartRow(heartsOf(id))}`,
    [{ label:`🚪 Story with ${p.name}`, value:'story' }, { label:'🐾 Visit', value:'visit', cls:'alt' }, { label:'Close', value:0, cls:'alt' }]);
  if (!mode || mode.kind !== 'book') return;
  if (v === 'story') openDoor(5, id);
  else if (v === 'visit'){ openCare(); renderRoom(id); }
}

/* ---------------- save code ---------------- */
/* A save code holds chapters, minis (and kept trail friends), candy, gold, armor, pet hats, castle parts, best streak and dragon escapes.
   It is read back in a fixed order, so ZONES, PET_IDS and ACCS must only ever grow at the end. No look-alike
   letters: no I, O, 0 or 1. Typing the code adds what it holds to what this browser already has, so an old
   code never takes anything away. */
const CODE_ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
/* Version 3 (Dec 13, Jonathan: "yes to longer save code, we will just have to copy paste") adds the painted minis,
   each pet's level, the Pet Care best pet and hearts, and pet treats. Its length depends on how many pets have grown,
   so it is read in order: fixed fields, then one mark per owned pet (and its level when above 1), then the check. */
const CODE_V = 6;
/* Version 6 (Dec 15): after the pet levels, each owned mini's love (1 mark, then love/4 in 6 bits). Older codes still load. */
/* Version 5 (Dec 14): 11 armor outfits need a 4th armor bit ('ahi'). Version 4 codes still load. */
/* Version 4 (Dec 13): armor pieces and Jonathan's spare painted friends. The 2-bit version slot was full, so a
   version 4 code writes 0 there and its real version in 'sub'. A later version only needs a bigger 'sub'. */
const CODE4_PETS = ['daisy', 'pixie', 'acorn', 'hoo', 'gem', 'hazel', 'scoop', 'apple', 'leaf', 'shine', 'grin'];
const CODE3_PETS = ['kit', 'mew', 'nub', 'cap', 'nutty', 'star', 'spot', 'bo', 'red', 'zoom', 'flap', 'fern', 'moss', 'mane', 'glow', 'sunny'];
const codeFields = (v = CODE_V) => [
  ['ver', 2], ...ZONES.slice(0, 10).map(z => ['z:' + z.id, 1]), ...PET_IDS.slice(0, 53).map(id => ['p:' + id, 1]),
  ['gold', 14], ['armor', 3], ...ACCS.slice(0, 7).map(a => ['a:' + a.id, 1]), ['acc', 3], ['castle', 6], ['streak', 7], ['wins', 5],
  /* Version 2 adds the kept trail friends and up to 7 of each candy. */
  ...(v >= 2 ? [...['gus', 'pepper', 'sprinkles'].map(id => ['p:' + id, 1]), ...CANDY_IDS.slice(0, 7).map(id => ['c:' + id, 3])] : []),
  /* Version 3 adds the painted minis, the Pet Care best pet and its love, and up to 31 of each pet treat. */
  ...(v >= 3 ? [...CODE3_PETS.map(id => ['p:' + id, 1]), ['cp', 7], ['love', 8], ...TREAT_IDS.slice(0, 3).map(id => ['t:' + id, 5])] : []),
  ...(v >= 4 ? [['sub', 4], ...CODE4_PETS.map(id => ['p:' + id, 1]), ['apc', 4]] : []),
  ...(v >= 5 ? [['ahi', 1]] : []),
];
/* The pets whose level goes in a version 3 code, in a fixed order. */
const CODE3_LV = () => PET_IDS.slice(0, 53).concat(['gus', 'pepper', 'sprinkles'], CODE3_PETS);
const CODE_LV = v => v >= 4 ? CODE3_LV().concat(CODE4_PETS) : CODE3_LV();
const CODE_BITS = (v = CODE_V) => codeFields(v).reduce((t, f) => t + f[1], 0);
const CODE_LEN = (v = CODE_V) => Math.ceil((CODE_BITS(v) + 10) / 5);
function chk(n){ let h = 2166136261; for (const c of 'kp-save:' + n.toString(32)){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return BigInt(h & 1023); }
function packSave(){
  const cp = S.care && PETS[S.care.pet] ? PET_IDS.indexOf(S.care.pet) + 1 : 0;
  const val = {
    ver:CODE_V >= 4 ? 0 : CODE_V, sub:CODE_V, apc:S.armor < ARMOR.length ? (S.apc || 0) & 15 : 0, gold:S.gold, armor:S.armor & 7, ahi:S.armor >> 3, acc:S.acc ? ACCS.findIndex(a => a.id === S.acc) + 1 : 0,
    castle:S.castle, streak:S.bestStreak || 0, wins:(S.chase && S.chase.wins) || 0,
    cp: cp > 0 && cp < 128 ? cp : 0, love: S.care && S.mc && S.mc[S.care.pet] ? S.mc[S.care.pet].l : 0,
  };
  let n = 0n, sh = 0n;
  const put = (v, w) => { v = Math.max(0, Math.min(Math.floor(v) || 0, 2 ** w - 1)); n |= BigInt(v) << sh; sh += BigInt(w); };
  codeFields().forEach(([k, w]) => {
    const v = k.startsWith('c:') ? ((S.candy || {})[k.slice(2)] || 0) : k.startsWith('t:') ? ((S.treats || {})[k.slice(2)] || 0) : k.startsWith('z:') ? +S.cleared.includes(k.slice(2)) : k.startsWith('p:') ? +S.pets.includes(k.slice(2)) : k.startsWith('a:') ? +S.accs.includes(k.slice(2)) : (val[k] || 0);
    put(v, w);
  });
  CODE_LV(CODE_V).forEach(id => {
    if (!S.pets.includes(id)) return;
    const lv = petLv(id);
    if (lv > 1){ put(1, 1); put(lv - 1, 4); } else put(0, 1);
  });
  if (CODE_V >= 6) CODE_LV(CODE_V).forEach(id => {
    if (!S.pets.includes(id)) return;
    const l = Math.min(63, Math.floor(((S.mc && S.mc[id] && S.mc[id].l) || 0) / 4));
    if (l){ put(1, 1); put(l, 6); } else put(0, 1);
  });
  n |= chk(n) << sh;
  const L = Math.ceil((Number(sh) + 10) / 5); let s = '';
  for (let i = L - 1; i >= 0; i--) s += CODE_ABC[Number((n >> BigInt(5 * i)) & 31n)];
  return s;
}
const fmtCode = s => 'KING ' + s.match(/.{1,4}/g).join(' ');
function unpackSave(raw){
  /* Pasted codes can have spaces, dashes, line breaks or extra words around them: keep only the code's letters. */
  let t = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const at = t.indexOf('KING'); if (at >= 0) t = t.slice(at + 4);
  let n = 0n;
  for (const c of t){ const i = CODE_ABC.indexOf(c); if (i < 0) return { msg:`Save codes never have ${/[0-9]/.test(c) ? 'the number' : 'the letter'} ${c}. Check that one.` }; n = (n << 5n) | BigInt(i); }
  const vb = Number(n & 3n);
  let v = t.length === CODE_LEN(1) ? 1 : t.length === CODE_LEN(2) ? 2 : vb === 3 ? 3 : 4;
  if (v === 4){
    /* Versions 4 and up share every field up to 'sub', so read 'sub' first to know the layout. */
    const f4 = codeFields(4), at = f4.findIndex(f => f[0] === 'sub'), off = f4.slice(0, at).reduce((t2, f) => t2 + f[1], 0);
    const sub = Number((n >> BigInt(off)) & 15n);
    if (sub > CODE_V && vb === 0) return { msg:'This code is from a newer King Patrick game. Open the newest game and try it there.' };
    if (sub >= 5) v = sub;
  }
  if (v >= 3 && t.length < CODE_LEN(v)) return { msg:`That code is too short. You have ${t.length} letters and numbers after KING. Try copying it again.` };
  if (v >= 4 && vb !== 0) return { msg:'One letter looks wrong. Check the code again, or copy it again.' };
  const d = { cleared:[], pets:[], accs:[], candy:{}, treats:{}, lv:{}, ml:{} }; let sh = 0n;
  const take = w => { const x = Number((n >> sh) & ((1n << BigInt(w)) - 1n)); sh += BigInt(w); return x; };
  codeFields(v).forEach(([k, w]) => {
    const x = take(w);
    if (k.startsWith('z:')){ if (x) d.cleared.push(k.slice(2)); }
    else if (k.startsWith('p:')){ if (x) d.pets.push(k.slice(2)); }
    else if (k.startsWith('a:')){ if (x) d.accs.push(k.slice(2)); }
    else if (k.startsWith('c:')){ if (x) d.candy[k.slice(2)] = x; }
    else if (k.startsWith('t:')){ if (x) d.treats[k.slice(2)] = x; }
    else d[k] = x;
  });
  if (v >= 4 && d.sub !== v) return { msg: d.sub > CODE_V ? 'This code is from a newer King Patrick game. Open the newest game and try it there.' : 'One letter looks wrong. Check the code again, or copy it again.' };
  if (v >= 5) d.armor = (d.armor || 0) + 8 * (d.ahi || 0);
  if (v >= 3) CODE_LV(v).forEach(id => {
    if (!d.pets.includes(id) || sh >= BigInt(5 * t.length)) return;
    if (take(1)) d.lv[id] = take(4) + 1;
  });
  if (v >= 6) CODE_LV(v).forEach(id => {
    if (!d.pets.includes(id) || sh >= BigInt(5 * t.length)) return;
    if (take(1)) d.ml[id] = take(6) * 4;
  });
  const used = Number(sh);
  if ((v >= 3 && Math.ceil((used + 10) / 5) !== t.length) || (v < 3 && used !== CODE_BITS(v)))
    return { msg: v >= 3 ? 'Part of the code is missing or extra. Try copying it again.' : 'One letter looks wrong. Check the code again.' };
  const data = n & ((1n << sh) - 1n), ck = (n >> sh) & 1023n, extra = n >> (sh + 10n);
  if (ck !== chk(data) || extra) return { msg:'One letter looks wrong. Check the code again, or copy it again.' };
  return { ok:true, d };
}
function applySave(d){
  d.cleared.forEach(id => { if (!S.cleared.includes(id)) S.cleared.push(id); });
  d.pets.forEach(id => { if (PETS[id] && !S.pets.includes(id)) S.pets.push(id); });
  d.accs.forEach(id => { if (!S.accs.includes(id)) S.accs.push(id); });
  S.gold = Math.max(S.gold, d.gold);
  { const oldA = S.armor, dA = Math.min(d.armor, ARMOR.length), dP = (d.apc || 0) & 15, sP = (S.apc || 0) & 15;
    S.armor = Math.max(oldA, dA);
    S.apc = S.armor >= ARMOR.length ? 0 : dA === oldA ? (dP | sP) : dA > oldA ? dP : sP;
    if (S.apc === 15){ S.armor++; S.apc = 0; } }
  if (d.acc && ACCS[d.acc - 1] && S.accs.includes(ACCS[d.acc - 1].id)) S.acc = ACCS[d.acc - 1].id;
  S.castle = Math.max(S.castle, d.castle); S.bestStreak = Math.max(S.bestStreak || 0, d.streak);
  S.chase.wins = Math.max(S.chase.wins || 0, d.wins);
  if (!S.candy) S.candy = {};
  Object.keys(d.candy || {}).forEach(id => { if (CANDY[id]) S.candy[id] = Math.max(S.candy[id] || 0, d.candy[id]); });
  /* Version 3: pet levels, Pet Care and treats. Like everything else, a code only adds: it never lowers what this browser has. */
  if (!S.treats || typeof S.treats !== 'object') S.treats = {};
  Object.keys(d.treats || {}).forEach(id => { if (TREATS[id]) S.treats[id] = Math.min(99, Math.max(S.treats[id] || 0, d.treats[id])); });
  if (!S.plv || typeof S.plv !== 'object') S.plv = {};
  const grown = Object.keys(d.lv || {}).filter(id => PETS[id] && S.pets.includes(id));
  grown.forEach(id => { S.plv[id] = Math.max(petXP(id), LV_AT[Math.min(10, d.lv[id]) - 1] || 0); });
  const cpet = d.cp ? PET_IDS[d.cp - 1] : null;
  if (cpet && PETS[cpet] && S.pets.includes(cpet)){
    if (!S.care) S.care = { pet:cpet, f:70, c:80, p:60, love:d.love || 0, t:Date.now(), gift:'', pats:0, patDay:'' };
    else S.care.love = Math.max(S.care.love || 0, d.love || 0);
    /* Older codes kept one best pet's love (old hearts at 15 and 130 are now at 16 and 128). */
    const old = d.love || 0, oh = [0, 15, 40, 80, 130, 200].reduce((l, x, i) => old >= x ? i : l, 0);
    mc(cpet).l = Math.max(mc(cpet).l, old, [0, 16, 40, 80, 128, 200][oh]);
  }
  Object.keys(d.ml || {}).forEach(id => { if (PETS[id] && S.pets.includes(id)) mc(id).l = Math.max(mc(id).l, d.ml[id]); });
  S.seenIntro = true; restoreMissed(S); S.gift = []; save();
  const nTreat = Object.values(d.treats || {}).reduce((t, x) => t + x, 0), nLove = Object.keys(d.ml || {}).filter(id => loveLvN(d.ml[id]) > 0).length;
  return [`${d.cleared.length} chapter${d.cleared.length === 1 ? '' : 's'} done`, `${d.pets.length} mini${d.pets.length === 1 ? '' : 's'}`, `${d.gold} gold`]
    .concat(d.armor ? [ARMOR[Math.min(d.armor, ARMOR.length) - 1].name] : [], d.apc ? ['armor pieces'] : [], d.accs.length ? [`${d.accs.length} pet hat${d.accs.length === 1 ? '' : 's'}`] : [], d.castle ? [`${Math.min(d.castle, PIECES.length)} castle parts`] : [], (() => { const n = Object.values(d.candy || {}).reduce((t, x) => t + x, 0); return n ? [`${n} cand${n === 1 ? 'y' : 'ies'}`] : []; })(),
      grown.length ? [`${grown.length} pet${grown.length === 1 ? '' : 's'} with levels`] : [], nLove ? [`${nLove} mini${nLove === 1 ? '' : 's'} with hearts`] : cpet && PETS[cpet] && loveLvN(d.love || 0) ? [`${PETS[cpet].name} with hearts`] : [], nTreat ? [`${nTreat} pet treat${nTreat === 1 ? '' : 's'}`] : []);
}
function saveCodeCard(after){
  save();
  const code = fmtCode(packSave());
  return new Promise(res => openModal(`<div class="eyebrow">${after ? 'Chapter done!' : 'Keep your stuff safe'}</div><h2>Your save code</h2>
    <p>${after ? 'Here is your new save code. ' : ''}Copy it and keep it somewhere safe. If the game ever forgets your stuff, paste it in with the 💾 button.</p>
    <div class="savecode" id="saveCode">${code}</div><div class="codemsg" id="scMsg" aria-live="polite"></div>
    <div class="btns"><button class="btn" id="scCopy">📋 Copy the code</button><button class="btn alt" id="scOk">Got it!</button><button class="btn alt" id="scLoad">Paste a save code</button></div>`, () => {
    $('#scOk').onclick = () => { closeModal(); res(); };
    $('#scCopy').onclick = async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(code); ok = true; } catch(e){}
      if (!ok){ try { const r = document.createRange(); r.selectNodeContents($('#saveCode')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); ok = document.execCommand('copy'); } catch(e){} }
      $('#scMsg').textContent = ok ? 'Copied!' : 'Press and hold the code to copy it.';
      $('#scMsg').style.color = ok ? 'var(--leaf)' : '';
    };
    $('#scLoad').onclick = () => { closeModal(); openLoad().then(res); };
  }));
}
function openLoad(){
  return new Promise(res => openModal(`<div class="art" style="width:80px;height:80px;font-size:60px;align-items:center">💾</div><h2>Paste your save code</h2>
    <p>It starts with KING. Spaces and big or small letters are fine.</p>
    <textarea class="codein" id="loadIn" rows="3" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Save code" style="resize:none;font-size:22px"></textarea>
    <div class="codemsg" id="loadMsg" aria-live="polite"></div>
    <div class="btns"><button class="btn" id="loadGo">Load my stuff</button><button class="btn alt" id="loadPaste">📋 Paste</button><button class="btn alt" id="loadX">Close</button></div>`, () => {
    const inp = $('#loadIn'), msg = $('#loadMsg');
    const go = () => {
      const r = unpackSave(inp.value);
      if (!r.ok){ msg.textContent = r.msg; SFX.soft(); inp.focus(); return; }
      const got = applySave(r.d); SFX.fanfare();
      choice(`<div class="eyebrow">Save code loaded!</div><h2>Your stuff is back!</h2><ul class="tricky">${got.map(g => `<li>${g}</li>`).join('')}</ul>`,
        [{ label:'Hooray!', value:1 }]).then(() => { if (!run && !mode) renderCastle(); else if (mode && mode.kind === 'shop') renderShop(); res(); });
    };
    $('#loadGo').onclick = go; $('#loadX').onclick = () => { closeModal(); res(); };
    $('#loadPaste').onclick = async () => {
      let txt = '';
      try { txt = await navigator.clipboard.readText(); } catch(e){}
      if (txt){ inp.value = txt.trim(); msg.textContent = ''; go(); }
      else { msg.textContent = 'Press and hold in the box, then tap Paste.'; inp.focus(); }
    };
    inp.onkeydown = e => { if (e.key === 'Enter'){ e.preventDefault(); go(); } };
    setTimeout(() => inp.focus(), 0);
  }));
}

/* ---------------- what's new ---------------- */
async function newsNotice(){
  S.seenNews = true; S.seenCare = true; S.seenMC = true; save(); SFX.fanfare();
  await choice(`<div class="eyebrow">New in the castle!</div><h2>Lots of new fun!</h2>
    <ul class="newlist">
      <li>🛒 <b>Shop:</b> buy armor, pet hats and candy.</li>
      <li>🐾 <b>Mini Care:</b> feed, wash and play with your minis. Get gifts!</li>
      <li>🏡 <b>Mini Yard:</b> watch your minis play.</li>
      <li>🪙 You get 1 gold for every right answer.</li>
      <li>⚡ Get 3 right in a row for a <b>Super Strike!</b></li>
      <li>🐾 When you get it right, your pet blocks a hit.</li>
      <li>📜 Do <b>daily quests</b> to win a rare mini.</li>
      <li>🏰 Build a castle. 👻 Race your ghost. 🐉 Run from a dragon. 🚪 Open mystery doors.</li>
      <li>🏆 See your armor, minis and best streak in <b>Achievements</b>.</li>
      <li>💾 Tap <b>Save</b> to get a save code. Type it in to get your stuff back.</li>
    </ul>`, [{ label:'Let’s play!', value:1 }]);
  renderCastle();
}
function actsHTML(){
  const d = ensureDaily(), qd = d.quests.filter(q => q.done).length, prize = questsDone(d) && !d.claimed;
  const acts = [
    ['shop','🛒','Shop','Armor, hats and candy'],
    ['care','🐾','Mini Care', careSub(), careBadge()],
    ['yard','🏡','Mini Yard','Your minis play here'],
    ['book','📖','Mini Book', `${minis().length} of ${PET_IDS.length} found`, S.seenBook ? '' : 'New!'],
    ['quests','📜','Daily Quests', d.claimed ? 'All done today!' : `${qd} of 3 done`, prize ? 'Prize!' : ''],
    ['build','🏰','Build a Castle', `${Math.min(S.castle, PIECES.length)} of ${PIECES.length} parts`],
    ['race','👻','Ghost Race','Race your best time'],
    ['chase','🐉','Dragon Chase','Run to the castle!'],
    ['door','🚪','Mystery Door','A story to solve'],
    ['candy','🍬','Candy Bag', `${candyTotal()} cand${candyTotal() === 1 ? 'y' : 'ies'}`],
    ['fame','🏆','Achievements', 'Armor, minis and more'],
    ['save','💾','Save Code','Keep your stuff safe'],
  ];
  return acts.map(([id,e,n,sub,b]) => `<button class="act" data-act="${id}"><span class="em">${e}</span><span class="nm">${n}</span><span class="sub">${sub}</span>${b ? `<span class="badge">${b}</span>` : ''}</button>`).join('');
}
function bindActs(){
  const go = { shop:openShop, quests:openQuests, build:openBuild, race:() => startRace(), chase:() => startChase(), door:() => openDoor(5), fame:() => openFame(), care:openCare, yard:openYard, book:openBook, candy:() => openCandy(), save:() => saveCodeCard(false) };
  screen.querySelectorAll('[data-act]').forEach(b => b.onclick = () => go[b.dataset.act]());
}

/* ================= Mini Care (Jonathan, Dec 15; was Pet Care for one best pet, Dec 13) =================
   Jonathan: "on log in lets allow them all to be fed, cleaned and need fun. so he can earn gifts from each one for
   taking care of them. give each mini it's own heart score." Then he picked: favorite foods, tricks, a mini playground.
   Every mini Patrick has is hungry, dirty and bored at the start of each new day. Feed, wash and play with one mini
   in its room, or with all of them at once. Each mini has its own love and up to 5 hearts. A mini that got all three
   today gives a gift (more hearts = bigger gift). Each mini loves one food (love x2), learns a trick at 3 hearts and
   a dance at 5 hearts. The Mini Yard is a meadow where minis walk, play and sleep.
   Love is kept in S.mc and in the save code (version 6). Today's needs and gifts are not in the code.
   Minis never get sick or run away: a mini that waits only stays hungry, dirty or bored. */
const SHOP_CANDY = [['lolly', 5], ['berry', 10], ['gummy', 15], ['cookie', 10], ['donut', 18], ['choco', 20]];
/* TREATS and TREAT_IDS are defined next to CANDY, because the save loader needs them early. */
const BOWL = { e:'🥣', name:'Pet Food', love:2, say:'Yum, yum!' };
const treatText = t => `Love +${t.love}`;
function addTreat(id, n = 1){ if (!S.treats || typeof S.treats !== 'object') S.treats = {}; S.treats[id] = Math.min(99, (S.treats[id] || 0) + n); }
/* Love needed for 1 to 5 hearts. All are steps of 4, because the save code keeps love in steps of 4. */
const LOVE_AT = [0, 16, 40, 80, 128, 200];
const loveLvN = n => LOVE_AT.reduce((l, x, i) => n >= x ? i : l, 0);
/* Favorite foods: one per mini, picked from its name, so it never changes. King candy from the candy bag counts too. */
const FAVS = ['lolly', 'berry', 'cookie', 'donut', 'choco', 'gummy', 'pcandy', 'cake', 'bone'];
const CANDY_FOOD = { love:6, say:'So sweet! Thank you!' };
function hashId(id, salt){ let h = 7 + salt * 101; for (const ch of id) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; h ^= h >>> 13; h = Math.imul(h, 2654435761) >>> 0; return h >>> 3; }
const favOf = id => FAVS[hashId(id, 1) % FAVS.length];
function foodOf(k){
  if (k === 'bowl') return BOWL;
  if (TREATS[k]) return TREATS[k];
  if (CANDY[k]) return { e:CANDY[k].e, name:CANDY[k].name, love:CANDY_FOOD.love, say:CANDY_FOOD.say };
  return null;
}
const foodHave = k => k === 'bowl' ? Infinity : TREATS[k] ? ((S.treats && S.treats[k]) || 0) : ((S.candy && S.candy[k]) || 0);
function foodUse(k){ if (TREATS[k]) S.treats[k]--; else if (CANDY[k]) S.candy[k]--; }
/* Tricks (3 hearts) and dances (5 hearts): one of each per mini, picked from its name. */
const TRICKS = [{ n:'Spin', e:'🌀', c:'tspin' }, { n:'Big Jump', e:'⬆️', c:'tjump' }, { n:'Flip', e:'🤸', c:'tflip' }, { n:'Roll', e:'🔄', c:'troll' }, { n:'Bow', e:'🙇', c:'tbow' }, { n:'Wiggle', e:'〰️', c:'twave' }];
const DANCES = [{ n:'Wiggle Dance', c:'dwig' }, { n:'Hop Dance', c:'dhop' }, { n:'Twirl Dance', c:'dtwirl' }, { n:'Slide Dance', c:'dslide' }];
const trickOf = id => TRICKS[hashId(id, 2) % TRICKS.length];
const danceOf = id => DANCES[hashId(id, 3) % DANCES.length];
/* One mini's care record. A new day makes it hungry, dirty and bored again. */
function mc(id){
  if (!S.mc || typeof S.mc !== 'object' || Array.isArray(S.mc)) S.mc = {};
  let m = S.mc[id];
  if (!m || typeof m !== 'object') m = S.mc[id] = { l:0, d:'', f:0, c:0, p:0, g:'', pt:0 };
  const day = dayKey();
  if (m.d !== day){ m.d = day; m.f = 0; m.c = 0; m.p = 0; m.pt = 0; }
  return m;
}
const minis = () => S.pets.filter(p => PETS[p]);
const heartsOf = id => loveLvN(mc(id).l);
const allDone = m => !!(m.f && m.c && m.p);
const giftOK = id => { const m = mc(id); return allDone(m) && m.g !== dayKey(); };
const needOf = id => { const m = mc(id); return (m.f ? 0 : 1) + (m.c ? 0 : 1) + (m.p ? 0 : 1); };
const heartRow = (n, cls = '') => `<span class="mhearts ${cls}" aria-label="${n} of 5 hearts">${'❤️'.repeat(n)}${'🤍'.repeat(5 - n)}</span>`;
function moodOf(id){
  const m = mc(id);
  if (!m.f) return ['😋', 'I am hungry!'];
  if (!m.c) return ['🫧', 'I am dirty! Bath, please!'];
  if (!m.p) return ['⚽', 'I want to play!'];
  if (giftOK(id)) return ['🎁', 'I have a gift for you!'];
  return ['😊', 'I am so happy!'];
}
SFX.pop = () => { tone(900 + rnd(400), .06, 'sine', .08, 0, 1600); };
SFX.munch = () => { [0, .12, .24].forEach(t => noise(.05, .12, t)); };
SFX.love = () => { [659, 784, 988].forEach((f, i) => tone(f, .14, 'sine', .08, i * .08)); };
SFX.dance = () => { [523, 659, 784, 659, 523, 659, 784, 1047].forEach((f, i) => tone(f, .12, 'triangle', .07, i * .14)); };

/* Love for one mini: returns the new heart count when a new heart is earned. */
function addLove(id, n){
  const m = mc(id);
  petGrow(Math.max(1, Math.round(n / 2)), id);
  const before = loveLvN(m.l);
  m.l = Math.min(9999, m.l + n);
  const after = loveLvN(m.l);
  return after > before ? after : 0;
}
const heartPrize = lv => ({ g:lv * 5, tr:lv >= 4 ? 'cake' : lv >= 2 ? 'pcandy' : 'bone' });
const learnLine = (id, lv) => lv === 3 ? `${PETS[id].name} learned a trick: ${trickOf(id).n}!` : lv === 5 ? `${PETS[id].name} learned a dance: ${danceOf(id).n}!` : '';
/* New hearts: one card, even when many minis got a heart at once. */
async function heartUps(list){
  list = list.filter(([, lv]) => lv);
  if (!list.length) return;
  let gold = 0; const tr = {};
  list.forEach(([, lv]) => { const z = heartPrize(lv); gold += z.g; tr[z.tr] = (tr[z.tr] || 0) + 1; });
  S.gold += gold; Object.keys(tr).forEach(k => addTreat(k, tr[k])); setGold(); save(); SFX.fanfare();
  const prize = `<div class="reward"><div class="coins">${ICON.coin}+${gold} gold</div>${Object.keys(tr).map(k => `<div>${TREATS[k].e} +${tr[k]} ${TREATS[k].name}</div>`).join('')}</div>`;
  if (list.length === 1){
    const [id, lv] = list[0], p = PETS[id], learn = learnLine(id, lv);
    const say = lv >= 5 ? `${p.name} loves you SO much!` : `${p.name} loves you more!`;
    if (S.sound) speak(say + (learn ? ' ' + learn : ''));
    const cls = lv === 5 ? danceOf(id).c : lv === 3 ? trickOf(id).c : '';
    await choice(`<div class="hearts">${'❤️'.repeat(lv)}${'🤍'.repeat(5 - lv)}</div><div class="art ${petSize(id)} ${cls ? 'trickloop ' + cls : ''}" style="width:110px;height:110px">${petSVG(id)}</div>
      <h2>${lv} heart${lv === 1 ? '' : 's'}!</h2><p>${say}</p>${learn ? `<p class="mtip">${lv === 5 ? '💃' : trickOf(id).e} ${learn}</p>` : ''}${prize}`, [{ label:'Yay!', value:1 }]);
    return;
  }
  const rows = list.slice(0, 12).map(([id, lv]) => `<li><span class="mini-ic">${petSVG(id)}</span><b>${PETS[id].name}</b>${heartRow(lv)}${lv === 3 || lv === 5 ? `<em>${lv === 3 ? trickOf(id).e + ' new trick!' : '💃 new dance!'}</em>` : ''}</li>`).join('');
  if (S.sound) speak(`${list.length} minis got a new heart!`);
  await choice(`<div class="hearts">❤️</div><h2>${list.length} minis got a new heart!</h2><ul class="mclist">${rows}</ul>${list.length > 12 ? `<p>And ${list.length - 12} more!</p>` : ''}${prize}`, [{ label:'Yay!', value:1 }]);
}

/* ---------- Mini Care home: every mini in one place ---------- */
function openCare(){
  if (!minis().length){
    choice(`<div class="art" style="width:80px;height:80px;font-size:60px;align-items:center">🐾</div><h2>No minis yet</h2><p>Find minis on the trail. Then come back here!</p>`, [{ label:'OK', value:0 }]);
    return;
  }
  goMode({ kind:'care', title:'Mini Care', busy:false });
  renderCareHome();
}
function careCounts(){
  const ids = minis();
  return { ids, f:ids.filter(id => !mc(id).f), c:ids.filter(id => !mc(id).c), p:ids.filter(id => !mc(id).p), g:ids.filter(giftOK), need:ids.filter(id => needOf(id) > 0) };
}
function renderCareHome(msg){
  if (!mode || mode.kind !== 'care') return;
  mode.busy = false; mode.view = 'home'; mode.mini = null;
  const k = careCounts();
  const tiles = k.ids.map(id => {
    const m = mc(id), h = loveLvN(m.l), g = giftOK(id), fav = foodOf(favOf(id));
    return `<button class="tile mct ${g ? 'gift' : needOf(id) ? '' : 'happy'}" data-mini="${id}" aria-label="${PETS[id].name}">
      ${g ? '<span class="mbadge">🎁</span>' : ''}<div class="art ${petSize(id)} ${PETS[id].rainbow ? 'rainbow' : ''}">${petSVG(id)}</div>
      <div class="nm">${PETS[id].name}</div>${heartRow(h, 'sm')}
      <div class="mneed"><span class="${m.f ? 'ok' : ''}">🍎</span><span class="${m.c ? 'ok' : ''}">🛁</span><span class="${m.p ? 'ok' : ''}">⚽</span></div>
      <div class="mfav">💕 ${fav.e}</div></button>`;
  }).join('');
  screen.innerHTML = `<div class="mode">
    <div class="mbox mchead">
      <div><div class="eyebrow">Mini Care</div><h2 class="mh">🐾 Your minis</h2>
        <p class="mtext">${k.need.length ? `${k.need.length} mini${k.need.length === 1 ? '' : 's'} need${k.need.length === 1 ? 's' : ''} you!` : k.g.length ? 'Your minis have gifts!' : 'All your minis are happy!'}</p></div>
      <button class="cswap" id="toYard">🏡 Mini Yard</button>
    </div>
    <div class="shopmsg" id="careMsg" aria-live="polite">${msg || (k.g.length ? 'Tap a 🎁 mini to open its gift!' : 'Tap a mini to take care of it.')}</div>
    <div class="petgrid mcgrid">${tiles}</div>
  </div>`;
  $('#toYard').onclick = () => openYard();
  screen.querySelectorAll('[data-mini]').forEach(b => b.onclick = () => { if (!mode.busy) renderRoom(b.dataset.mini); });
  /* Dec 20 (Jonathan): "patrick will want to play with each one separately", so no Feed all, Wash all, Play all or open-all-gifts buttons. */
}
const careMsg = t => { const m = $('#careMsg'); if (m) m.textContent = t; };
const careSay = t => { const s = $('#csay'); if (s) s.textContent = t; };
function heartsFx(n = 3, ch = '❤️', el){
  const fx = $('#cfx'), pet = el || $('#cpet'), room = $('#room'); if (!fx || !pet || !room) return;
  const r = pet.getBoundingClientRect(), s = room.getBoundingClientRect();
  for (let i = 0; i < n; i++){
    const h = document.createElement('div'); h.className = 'heart'; h.textContent = ch;
    h.style.left = (r.left - s.left + r.width * (.25 + Math.random() * .5)) + 'px';
    h.style.top = (r.top - s.top + r.height * (.1 + Math.random() * .3)) + 'px';
    h.style.animationDelay = (i * .15) + 's';
    fx.appendChild(h); setTimeout(() => h.remove(), 1600 + i * 150);
  }
}
/* A quick tap game in the room: N things to tap (bubbles all at once, or one bowl or ball that moves). */
function tapGame(room, kind, N, say, done){
  const game = document.createElement('div'); game.className = 'cgame'; room.appendChild(game);
  const cnt = document.createElement('div'); cnt.className = 'ccount'; room.appendChild(cnt);
  let left = N;
  const show = () => { cnt.textContent = kind === 'bath' ? `🫧 ${left}` : `⭐ ${N - left} of ${N}`; };
  show(); careSay(say);
  const end = async () => { if (!mode || mode.kind !== 'care') return; game.remove(); cnt.remove(); done(); };
  if (kind === 'bath'){
    for (let i = 0; i < N; i++){
      const b = document.createElement('button'); b.className = 'bub'; b.textContent = '🫧'; b.setAttribute('aria-label', 'Bubble');
      b.style.left = (14 + Math.random() * 72) + '%'; b.style.top = (30 + Math.random() * 50) + '%'; b.style.animationDelay = (i * .06) + 's';
      b.onclick = () => { if (b.classList.contains('gone')) return; b.classList.add('gone'); SFX.pop(); left--; show(); if (!left) end(); };
      game.appendChild(b);
    }
    return;
  }
  const things = kind === 'feed' ? ['🥣', '🍎', '🥕', '🍌', '🥣'] : ['🎾', '⚽', '🏀', '🥏', '🎈'];
  const place = () => {
    game.innerHTML = '';
    const i = N - left, b = document.createElement('button'); b.className = 'ball'; b.textContent = things[i % things.length];
    b.setAttribute('aria-label', kind === 'feed' ? 'Food' : 'Ball');
    b.style.left = (i % 2 ? 14 + Math.random() * 24 : 62 + Math.random() * 24) + '%'; b.style.top = (24 + Math.random() * 40) + '%';
    b.onclick = async () => {
      if (b.disabled) return; b.disabled = true; b.classList.add('gone'); SFX.pop(); left--; show();
      careSay(left ? (kind === 'feed' ? ['😋 Yum!', '😋 More!', '😋 Nom nom!', '😋 One more!'] : ['🐾 Got it!', '😄 Again!', '🐾 Wheee!', '😄 One more!'])[(N - left - 1) % 4] : (kind === 'feed' ? '😋 So full!' : '🏆 That was fun!'));
      if (left){ await sleep(420); if (mode && mode.kind === 'care') place(); } else end();
    };
    game.appendChild(b);
  };
  place();
}

/* ---------- Care for all minis at once ---------- */
const GROUP = {
  feed: { k:'f', e:'🍎', n:5, love:2, title:'Feed all', say:'😋 Tap the food!', did:'ate' },
  bath: { k:'c', e:'🛁', n:10, love:3, title:'Wash all', say:'🫧 Pop the bubbles!', did:'are clean' },
  play: { k:'p', e:'⚽', n:5, love:3, title:'Play all', say:'⚽ Tap the ball!', did:'had fun' },
};
function groupCare(kind){
  const G = GROUP[kind], ids = minis().filter(id => !mc(id)[G.k]);
  if (!ids.length) return renderCareHome();
  mode.busy = true; mode.view = 'group';
  const shown = ids.slice(0, 14);
  const crowd = shown.map((id, i) => {
    const x = shown.length === 1 ? 50 : 8 + i * (84 / (shown.length - 1)), y = i % 2 ? 4 : 13;
    return `<div class="cm ${!mc(id).c ? 'dirty' : ''}" data-cm="${id}" style="left:${x.toFixed(1)}%;bottom:${y}%;z-index:${y > 10 ? 2 : 3}">${petSVG(id)}</div>`;
  }).join('');
  screen.innerHTML = `<div class="mode">
    <div class="mbox"><div class="eyebrow">Mini Care</div><h2 class="mh">${G.e} ${G.title}</h2>
      <p class="mtext">${ids.length} mini${ids.length === 1 ? '' : 's'}${ids.length > shown.length ? ` (${shown.length} here, the rest are waiting)` : ''}</p></div>
    <div class="mbox"><div class="careroom crowdroom ${kind}" id="room"><div class="cwin"></div><div class="cboards"></div><div class="crug"></div>${crowd}
      <button class="csay" id="csay">${G.say}</button><div class="cfx" id="cfx"></div></div></div>
    <div class="mbox"><button class="btn alt" id="gBack">Back</button></div>
  </div>`;
  $('#gBack').onclick = () => renderCareHome();
  tapGame($('#room'), kind, G.n, G.say, async () => {
    const ups = [];
    ids.forEach(id => { mc(id)[G.k] = 1; ups.push([id, addLove(id, G.love)]); });
    save();
    kind === 'feed' ? SFX.munch() : SFX.win();
    screen.querySelectorAll('.cm').forEach((el, i) => { if (kind === 'bath') el.classList.remove('dirty'); setTimeout(() => { anim(el, kind === 'feed' ? 'munch' : 'hopnow', 700); heartsFx(1, kind === 'bath' ? '✨' : '❤️', el); }, i * 70); });
    careSay(kind === 'feed' ? '😋 Thank you!' : kind === 'bath' ? '✨ Squeaky clean!' : '🏆 That was fun!');
    await sleep(1500);
    await heartUps(ups);
    if (mode && mode.kind === 'care') renderCareHome(`${ids.length} mini${ids.length === 1 ? '' : 's'} ${G.did}. Love +${G.love} each!`);
  });
}
const giftOf = id => { const h = heartsOf(id); return { g:1 + h, tr:h >= 5 ? 'bone' : null }; };
async function takeAllGifts(){
  const ids = minis().filter(giftOK); if (!ids.length) return renderCareHome();
  mode.busy = true;
  let gold = 0, bones = 0;
  ids.forEach(id => { const z = giftOf(id); gold += z.g; if (z.tr) bones++; mc(id).g = dayKey(); });
  S.gold += gold; if (bones) addTreat('bone', bones); setGold(); save(); SFX.hatch();
  const say = ids.length === 1 ? `${PETS[ids[0]].name} found a gift for you!` : `${ids.length} minis found gifts for you!`;
  if (S.sound) speak(say);
  const rows = ids.slice(0, 12).map(id => `<li><span class="mini-ic">${petSVG(id)}</span><b>${PETS[id].name}</b><span class="coins">${ICON.coin}+${giftOf(id).g}</span></li>`).join('');
  await choice(`<div class="art" style="width:80px;height:80px;font-size:60px;align-items:center">🎁</div><h2>${ids.length === 1 ? 'A gift!' : 'Gifts!'}</h2><p>${say}</p>
    <ul class="mclist">${rows}</ul>${ids.length > 12 ? `<p>And ${ids.length - 12} more!</p>` : ''}
    <div class="reward"><div class="coins">${ICON.coin}+${gold} gold</div>${bones ? `<div>${TREATS.bone.e} +${bones} ${TREATS.bone.name}</div>` : ''}</div>
    <p style="font-size:15px">More hearts = bigger gifts. Come back tomorrow!</p>`, [{ label:'Thank you!', value:1 }]);
  if (mode && mode.kind === 'care') renderCareHome();
}

/* ---------- One mini's room ---------- */
function careDirt(m){
  if (m.c) return '';
  const spots = [[22,48],[60,40],[40,66],[70,68],[30,30]];
  return `<div class="dirt" style="opacity:.85">${spots.map(([x, y]) => `<i style="left:${x}%;top:${y}%"></i>`).join('')}</div>`;
}
function renderRoom(id, msg){
  if (!mode || mode.kind !== 'care' || !PETS[id] || !S.pets.includes(id)) return renderCareHome();
  mode.busy = false; mode.view = 'room'; mode.mini = id;
  const m = mc(id), p = PETS[id], lv = loveLvN(m.l), [me, line] = moodOf(id), nextAt = LOVE_AT[lv + 1];
  const loveTxt = nextAt ? `${nextAt - m.l} more love for a new heart!` : 'Best friends forever! 5 hearts!';
  const lovePct = nextAt ? Math.round((m.l - LOVE_AT[lv]) / (nextAt - LOVE_AT[lv]) * 100) : 100;
  const needs = [['f','🍎','Food','Yum!','Hungry'], ['c','🛁','Bath','Clean!','Dirty'], ['p','⚽','Play','Happy!','Bored']].map(([k, e, n, yes, no]) =>
    `<div class="cneed ${m[k] ? 'ok' : ''}"><span class="ce">${e}</span><b>${n}</b><i>${m[k] ? '✅ ' + yes : no}</i></div>`).join('');
  const gift = giftOK(id), fk = favOf(id), fav = foodOf(fk), t = trickOf(id), d = danceOf(id);
  const tricks = `${lv >= 3 ? `<button class="cact trick" data-do="trick">${t.e}<span>${t.n}</span></button>` : ''}${lv >= 5 ? `<button class="cact trick" data-do="dance">💃<span>Dance</span></button>` : ''}`;
  const tip = lv < 3 ? `🌀 At 3 hearts, ${p.name} learns a trick!` : lv < 5 ? `💃 At 5 hearts, ${p.name} learns a dance!` : `💃 ${p.name} knows ${t.n} and ${d.n}!`;
  screen.innerHTML = `<div class="mode">
    <div class="mbox"><button class="cswap" id="toAll">← All minis</button></div>
    <div class="mbox caretop">
      <div class="careroom" id="room"><div class="cwin"></div><div class="cboards"></div><div class="crug"></div><div class="cbed">🛏️</div>
        <div class="cpet ${!m.f ? 'sad' : ''}" id="cpet" style="--h:${Math.min(58, 40 + p.ch * 2)}%" role="button" aria-label="Pet ${p.name}">${petSVG(id)}${id === S.activePet ? accHTML() : ''}${careDirt(m)}</div>
        <button class="csay" id="csay">${me} ${line}</button><div class="cfx" id="cfx"></div></div>
      <div>
        <div class="cname"><div><div class="eyebrow">${p.kind}</div><h2 class="mh">${p.name}${lvTag(id)}</h2></div></div>
        <div class="hearts" aria-label="${lv} of 5 hearts">${[1, 2, 3, 4, 5].map(i => `<span class="${i <= lv ? 'on' : ''}">${i <= lv ? '❤️' : '🤍'}</span>`).join('')}</div>
        <div class="lovebar"><div class="bar"><i style="width:${lovePct}%"></i></div>${loveTxt}</div>
        ${needs}
        <div class="mfavline">💕 Loves ${fav.e} ${fav.name}</div>
        <div class="shopmsg" id="careMsg" aria-live="polite">${msg || ''}</div>
      </div>
    </div>
    <div class="mbox careacts ${['', 'four', 'many', 'many'][(gift ? 1 : 0) + (lv >= 3 ? 1 : 0) + (lv >= 5 ? 1 : 0)]}">
      <button class="cact ${m.f ? 'did' : ''}" data-do="feed">🍎<span>Feed</span></button>
      <button class="cact ${m.c ? 'did' : ''}" data-do="bath">🛁<span>Bath</span></button>
      <button class="cact ${m.p ? 'did' : ''}" data-do="play">⚽<span>Play</span></button>
      ${gift ? `<button class="cact gift" data-do="gift">🎁<span>Gift!</span></button>` : ''}${tricks}
    </div>
    <div class="mbox"><p class="mtip">${allDone(m) ? (m.g === dayKey() ? '🎁 Gift done today. Come back tomorrow!' : '') : `🎁 Feed, bath and play = a gift!`}</p><p class="mtip">${tip}</p><p class="mtext">Tap ${p.name} to pet. Buy treats in the shop!</p></div>
    <div class="mbox" id="careTray" hidden></div>
  </div>`;
  $('#toAll').onclick = () => { if (!mode.busy) renderCareHome(); };
  $('#csay').onclick = () => { if (S.sound) speak(line); };
  $('#cpet').onclick = () => patPet(id);
  screen.querySelectorAll('[data-do]').forEach(b => b.onclick = () => {
    if (mode.busy) return;
    ({ feed:() => openFeed(id), bath:() => startBath(id), play:() => startPlay(id), gift:() => takeGift(id), trick:() => doTrick(id, false), dance:() => doTrick(id, true) })[b.dataset.do]();
  });
}
async function afterCare(id, lv, msg){
  if (lv) await heartUps([[id, lv]]);
  if (mode && mode.kind === 'care') renderRoom(id, msg);
}
/* Petting: 3 love a day for each mini (also from the yard). */
function patLove(id){
  const m = mc(id);
  if (m.pt >= 3) return -1;
  m.pt++; const lv = addLove(id, 1); save(); return lv;
}
async function patPet(id){
  if (!mode || mode.busy) return;
  const p = PETS[id], pet = $('#cpet');
  anim(pet, 'hopnow', 520); heartsFx(2); SFX.love();
  const lv = patLove(id);
  if (lv >= 0){
    careSay(`💕 ${p.name} loves pets!`);
    if (lv){ mode.busy = true; await sleep(700); afterCare(id, lv, `${p.name} got a new heart!`); }
  } else careSay(`💕 ${p.name} is happy you are here.`);
}
function openFeed(id){
  const tray = $('#careTray'); if (!tray) return;
  const fk = favOf(id), keys = ['bowl'].concat(TREAT_IDS, CANDY[fk] ? [fk] : []);
  const tiles = keys.map(k => {
    const t = foodOf(k), n = foodHave(k), fav = k === fk;
    return `<button class="tile ${n ? '' : 'empty'} ${fav ? 'fav' : ''}" data-food="${k}">${n === Infinity ? '' : `<span class="cnt">${n}</span>`}${fav ? '<span class="favtag">💕</span>' : ''}<div class="ce">${t.e}</div><div class="nm">${t.name}</div>
      <div class="sub">${fav ? `Favorite! Love +${t.love * 2}` : k === 'bowl' ? `Free! Love +${t.love}` : n ? treatText(t) : 'Buy in the shop'}</div></button>`;
  }).join('');
  tray.innerHTML = `<h2 class="mh" style="font-size:22px">What should ${PETS[id].name} eat?</h2><div class="ctray">${tiles}</div>`;
  tray.hidden = false; tray.scrollIntoView({ behavior:'smooth', block:'nearest' });
  tray.querySelectorAll('[data-food]').forEach(b => b.onclick = () => feedPet(id, b.dataset.food));
}
async function feedPet(id, k){
  if (!mode || mode.busy) return;
  const m = mc(id), p = PETS[id], t = foodOf(k); if (!t) return;
  if (k !== 'bowl' && !(foodHave(k) > 0)){ SFX.soft(); return careMsg(`You have no ${t.name}. You can buy it in the shop!`); }
  if (m.f){ SFX.soft(); careSay(`😊 I am full! Thank you!`); return careMsg(`${p.name} ate today. Try a bath or play!`); }
  mode.busy = true;
  if (k !== 'bowl') foodUse(k);
  const fav = k === favOf(id), love = t.love * (fav ? 2 : 1);
  m.f = 1;
  const lv = addLove(id, love); save();
  const fx = $('#cfx'), pet = $('#cpet'), room = $('#room');
  if (fx && pet && room){
    const r = pet.getBoundingClientRect(), s = room.getBoundingClientRect();
    const el = document.createElement('div'); el.className = 'food'; el.textContent = t.e;
    el.style.left = (r.left - s.left + r.width / 2) + 'px'; el.style.top = (r.top - s.top + r.height * .55) + 'px';
    fx.appendChild(el); setTimeout(() => el.remove(), 1000);
  }
  SFX.munch(); careSay(fav ? '💕 My favorite! Yum!' : `😋 ${t.say}`);
  await sleep(450); anim($('#cpet'), 'munch', 800); heartsFx(fav ? 5 : k === 'bowl' ? 1 : 3, fav ? '💕' : '❤️');
  if (fav && S.sound) speak(`${p.name} loves ${t.name}!`);
  await sleep(1000);
  afterCare(id, lv, `${p.name} ate the ${t.name}. Love +${love}!${fav ? ' Favorite!' : ''}`);
}
function startBath(id){
  const m = mc(id), p = PETS[id];
  if (m.c){ SFX.soft(); careSay('✨ I am clean already!'); return careMsg(`${p.name} is clean. Try food or play!`); }
  mode.busy = true; SFX.key();
  tapGame($('#room'), 'bath', 8, '🫧 Pop the bubbles!', async () => {
    m.c = 1; const lv = addLove(id, 4); save();
    const d = $('#cpet .dirt'); if (d) d.style.opacity = 0;
    careSay('✨ Squeaky clean!'); SFX.hatch(); heartsFx(3, '✨'); anim($('#cpet'), 'hopnow', 520);
    await sleep(1300);
    afterCare(id, lv, `${p.name} is all clean. Love +4!`);
  });
}
function startPlay(id){
  const m = mc(id), p = PETS[id];
  if (m.p){ SFX.soft(); careSay('😴 I am tired. Let us play tomorrow!'); return careMsg(`${p.name} played today. Try food or a bath!`); }
  mode.busy = true;
  tapGame($('#room'), 'play', 5, '⚽ Tap the ball!', async () => {
    m.p = 1; const lv = addLove(id, 5); save();
    SFX.win(); heartsFx(3); anim($('#cpet'), 'hopnow', 520);
    await sleep(1100);
    afterCare(id, lv, `${p.name} had fun! Love +5!`);
  });
}
async function takeGift(id){
  if (!giftOK(id)) return renderRoom(id);
  mode.busy = true;
  const p = PETS[id], z = giftOf(id);
  mc(id).g = dayKey(); S.gold += z.g; if (z.tr) addTreat(z.tr); setGold(); save(); SFX.hatch();
  const say = `${p.name} found a gift for you!`;
  if (S.sound) speak(say);
  await choice(`<div class="art" style="width:80px;height:80px;font-size:60px;align-items:center">🎁</div><h2>A gift!</h2><p>${say}</p>
    <div class="reward"><div class="coins">${ICON.coin}+${z.g} gold</div>${z.tr ? `<div>${TREATS[z.tr].e} +1 ${TREATS[z.tr].name}</div>` : ''}</div>
    <p style="font-size:15px">More hearts = bigger gifts. Come back tomorrow!</p>`, [{ label:'Thank you!', value:1 }]);
  if (mode && mode.kind === 'care') renderRoom(id);
}
/* Tricks and dances: the mini shows off. Nothing to win, just fun. */
async function doTrick(id, dance){
  const el = $('#cpet'); if (!el) return;
  mode.busy = true;
  const t = dance ? danceOf(id) : trickOf(id), ms = dance ? 2600 : 1300;
  careSay(dance ? `💃 ${t.n}!` : `${t.e} ${t.n}!`);
  if (S.sound) speak(dance ? `${PETS[id].name} does the ${t.n}!` : `${t.n}!`);
  dance ? SFX.dance() : SFX.love();
  anim(el, t.c, ms);
  if (dance){ const fx = setInterval(() => heartsFx(1, ['🎵', '🎶', '✨'][rnd(3)]), 420); setTimeout(() => clearInterval(fx), ms - 300); }
  else setTimeout(() => heartsFx(2, '⭐'), ms * .6);
  await sleep(ms + 150);
  if (mode && mode.kind === 'care' && mode.mini === id){ mode.busy = false; careSay('😄 Ta-da!'); }
}

/* ---------- Mini Yard: minis walk, play and sleep in the meadow ---------- */
const YARD_MAX = 16;
function openYard(){
  if (!minis().length) return openCare();
  goMode({ kind:'yard', title:'Mini Yard', busy:false, group:0 });
  renderYard();
}
function yardNight(){ const h = new Date().getHours(); return h >= 20 || h < 7; }
function renderYard(){
  if (!mode || mode.kind !== 'yard') return;
  clearInterval(mode.iv);
  const all = minis(), groups = Math.ceil(all.length / YARD_MAX), gi = mode.group % groups;
  const ids = all.slice(gi * YARD_MAX, gi * YARD_MAX + YARD_MAX);
  const night = yardNight();
  screen.innerHTML = `<div class="mode">
    <div class="mbox yardbox"><div class="yard ${night ? 'night' : ''}" id="yard"><img class="ybg" src="${TRAIL_ART.walk}" alt="">
      <div class="yball" id="yball" hidden>⚽</div><div class="ysay" id="ysay" hidden></div></div>
      <div class="ybar"><span class="mtext" id="ytxt">${night ? '🌙 Night time. Most minis are sleeping.' : 'Tap a mini! Tap the grass to throw a ball.'}</span>
        <span class="ybtns">${groups > 1 ? `<button class="cswap" id="yNext">🔄 More minis</button>` : ''}<button class="cswap" id="yCare">🐾 Mini Care</button></span></div></div>
  </div>`;
  const yard = $('#yard');
  mode.ym = ids.map((id, i) => {
    const el = document.createElement('div'); el.className = 'ym'; el.dataset.ym = id;
    el.innerHTML = `<div class="ymf"><div class="ymb">${petSVG(id)}</div></div><span class="yneed"></span><span class="yzz">💤</span>`;
    el.setAttribute('role', 'button'); el.setAttribute('aria-label', PETS[id].name);
    yard.appendChild(el);
    const o = { id, el, x:8 + Math.random() * 84, y:58 + Math.random() * 36, next:0, st:'' };
    yardPlace(o, 0); yardSet(o, night && Math.random() < .75 ? 'sleep' : 'idle');
    o.next = Date.now() + 300 + i * 180;
    el.onclick = e => { e.stopPropagation(); yardTap(o); };
    return o;
  });
  yard.onclick = e => {
    if (e.target.closest('.ysay')) return;
    const r = yard.getBoundingClientRect(); if (!r.width || !r.height) return;
    const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
    if (y < 52) return;
    yardBall(Math.max(6, Math.min(94, x)), Math.max(58, Math.min(95, y)));
  };
  const nx = $('#yNext'); if (nx) nx.onclick = () => { mode.group++; renderYard(); };
  $('#yCare').onclick = () => openCare();
  mode.iv = setInterval(yardTick, 500);
}
/* Feet at (x, y) in percent of the yard. Farther away (higher up) = smaller. */
function yardPlace(o, ms){
  const depth = .62 + .62 * (o.y - 55) / 40, h = Math.min(30, (11 + Math.min(10, PETS[o.id].ch + petBonus(o.id)) * 1.3)) * depth;
  o.el.style.transition = ms ? `left ${ms}ms linear, top ${ms}ms linear, height ${ms}ms linear` : 'none';
  o.el.style.left = o.x.toFixed(1) + '%'; o.el.style.top = o.y.toFixed(1) + '%'; o.el.style.height = h.toFixed(1) + '%';
  o.el.style.zIndex = Math.round(o.y);
}
function yardSet(o, st){
  o.st = st;
  o.el.classList.toggle('sleep', st === 'sleep'); o.el.classList.toggle('walk', st === 'walk'); o.el.classList.toggle('play', st === 'play');
  const n = o.el.querySelector('.yneed'), m = mc(o.id);
  n.textContent = st === 'sleep' ? '' : !m.f ? '🍎' : !m.c ? '🫧' : !m.p ? '⚽' : giftOK(o.id) ? '🎁' : '';
}
function yardFace(o, left){ o.el.classList.toggle('left', !!left); }
function yardWalk(o, x, y, run){
  const dx = x - o.x, dy = y - o.y, dist = Math.hypot(dx, dy * 1.6);
  if (Math.abs(dx) > 1) yardFace(o, dx < 0);
  const ms = Math.max(400, dist * (run ? 45 : 95));
  o.el.classList.toggle('run', !!run);
  o.x = x; o.y = y; yardSet(o, 'walk'); yardPlace(o, ms);
  o.next = Date.now() + ms; o.after = run ? 'play' : 'idle';
}
function yardTick(){
  if (!mode || mode.kind !== 'yard' || !mode.ym) return;
  const now = Date.now(), night = yardNight();
  mode.ym.forEach(o => {
    if (o.busy || now < o.next) return;
    if (o.after){ const a = o.after; o.after = null; yardSet(o, a); o.next = now + 1500 + rnd(2500); return; }
    const r = Math.random();
    if (o.st === 'sleep'){
      if (night ? r < .1 : r < .45){ yardSet(o, 'idle'); o.next = now + 1200; }
      else o.next = now + 4000 + rnd(4000);
      return;
    }
    if (night ? r < .6 : r < .12){ yardSet(o, 'sleep'); o.next = now + 5000 + rnd(6000); return; }
    if (r < .72){
      const x = Math.max(5, Math.min(95, o.x + (Math.random() - .5) * 46)), y = Math.max(57, Math.min(95, o.y + (Math.random() - .5) * 22));
      yardWalk(o, x, y, false); return;
    }
    if (r < .88){ yardSet(o, 'play'); o.next = now + 1800 + rnd(1800); o.after = 'idle'; return; }
    yardSet(o, 'idle'); if (Math.random() < .4) yardFace(o, !o.el.classList.contains('left')); o.next = now + 1500 + rnd(2500);
  });
}
function yardBall(x, y){
  const b = $('#yball'); if (!b) return;
  b.hidden = false; b.style.left = x + '%'; b.style.top = y + '%'; anim(b, 'drop', 600); SFX.pop();
  const awake = mode.ym.filter(o => o.st !== 'sleep' && !o.busy).sort((a, c) => Math.hypot(a.x - x, a.y - y) - Math.hypot(c.x - x, c.y - y)).slice(0, 3);
  awake.forEach((o, i) => yardWalk(o, Math.max(5, Math.min(95, x + (i - 1) * 7)), Math.max(57, Math.min(95, y + (i % 2 ? 3 : -3))), true));
  $('#ytxt').textContent = awake.length ? `${awake.map(o => PETS[o.id].name).join(', ')} ran to the ball!` : 'Shh! Everyone is sleeping.';
  clearTimeout(mode.t); mode.t = setTimeout(() => { const bb = $('#yball'); if (bb) bb.hidden = true; }, 4000);
}
async function yardTap(o){
  if (!mode || mode.kind !== 'yard' || o.busy) return;
  o.busy = true;
  const id = o.id, p = PETS[id], m = mc(id), h = loveLvN(m.l), woke = o.st === 'sleep';
  yardSet(o, 'idle'); o.el.style.transition = 'none'; const cs = getComputedStyle(o.el); o.el.style.left = cs.left; o.el.style.top = cs.top;
  const r = o.el.getBoundingClientRect(), yr = $('#yard').getBoundingClientRect();
  o.x = (r.left + r.width / 2 - yr.left) / yr.width * 100; o.y = (r.bottom - yr.top) / yr.height * 100;
  if (!isFinite(o.x)) o.x = 50; if (!isFinite(o.y)) o.y = 80;
  const lv = patLove(id);
  const say = $('#ysay'); const need = !m.f ? `${p.name} is hungry!` : !m.c ? `${p.name} needs a bath!` : !m.p ? `${p.name} wants to play!` : giftOK(id) ? `${p.name} has a gift!` : `${p.name} is happy!`;
  say.innerHTML = `<b>${p.name}</b> ${heartRow(lv > 0 ? lv : h, 'sm')}<span>${woke ? '😴 Yawn! ' : ''}${need}</span><button class="cswap" id="ysCare">🐾 Visit</button>`;
  say.hidden = false; say.style.left = Math.max(18, Math.min(82, o.x)) + '%'; say.style.top = Math.max(4, o.y - 40) + '%';
  $('#ysCare').onclick = e => { e.stopPropagation(); goMode({ kind:'care', title:'Mini Care', busy:false }); renderRoom(id); };
  SFX.love();
  const b = o.el.querySelector('.ymb');
  if (!woke && h >= 5 && Math.random() < .5){ const d = danceOf(id); SFX.dance(); anim(b, d.c, 2600); $('#ytxt').textContent = `💃 ${p.name} does the ${d.n}!`; await sleep(2700); }
  else if (!woke && h >= 3){ const t = trickOf(id); anim(b, t.c, 1300); $('#ytxt').textContent = `${t.e} ${p.name} does a ${t.n}!`; await sleep(1400); }
  else { anim(b, 'hopnow', 520); $('#ytxt').textContent = woke ? `${p.name} woke up!` : h < 3 ? `${p.name} learns a trick at 3 hearts.` : `${p.name} says hi!`; await sleep(700); }
  if (lv > 0){ o.busy = false; await heartUps([[id, lv]]); if (mode && mode.kind === 'yard') renderYard(); return; }
  o.busy = false; o.next = Date.now() + 1500;
  clearTimeout(o.hide); o.hide = setTimeout(() => { const s = $('#ysay'); if (s) s.hidden = true; }, 3500);
}

/* ---------- castle tile ---------- */
function careSub(){
  const ids = minis();
  if (!ids.length) return 'Find minis first';
  const g = ids.filter(giftOK).length, n = ids.filter(id => needOf(id) > 0).length;
  if (n) return `${n} mini${n === 1 ? '' : 's'} need${n === 1 ? 's' : ''} you`;
  if (g) return `${g} gift${g === 1 ? '' : 's'} ready!`;
  return 'All happy today!';
}
const careBadge = () => { const ids = minis(); return !ids.length ? '' : ids.some(giftOK) ? 'Gift!' : ids.some(id => needOf(id) > 0) ? '!' : ''; };
async function careNotice(){
  S.seenCare = true; S.seenMC = true; save(); SFX.fanfare();
  await choice(`<div class="eyebrow">New!</div><h2>Mini Care!</h2>
    <ul class="newlist">
      <li>🍎 🛁 ⚽ Every day your minis are hungry, dirty and bored.</li>
      <li>❤️ Each mini gets its own hearts.</li>
      <li>🎁 Feed, wash and play = a gift!</li>
      <li>💕 Each mini has a favorite food. Love x2!</li>
      <li>🌀 3 hearts = a trick. 💃 5 hearts = a dance!</li>
      <li>🏡 Visit the Mini Yard!</li>
    </ul>`, [{ label:'Let’s go!', value:1 }]);
  renderCastle();
}
/* Once a day, a small reminder on the castle that the minis need care. */
function careDayNudge(){
  if (!minis().length || S.mcNudge === dayKey()) return;
  S.mcNudge = dayKey(); save();
  const n = minis().filter(id => needOf(id) > 0).length;
  if (n) toast(`🐾 ${n} mini${n === 1 ? ' is' : 's are'} hungry! Go to Mini Care.`);
}

/* ---------------- keyboard ---------------- */
document.addEventListener('keydown', e => {
  if (!$('#modal').hidden) return;
  if (!run){
    if (!mode) return;
    if (mode.onGo){
      if (/^[0-9]$/.test(e.key)) modePress(e.key);
      else if (e.key === 'Backspace'){ e.preventDefault(); modePress('back'); }
      else if (e.key === 'Enter'){ e.preventDefault(); modePress('go'); }
    } else if (mode.enter && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); mode.enter(); }
    return;
  }
  if (run.phase === 'roll' && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); doRoll(); }
  else if (run.phase === 'xok' && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); run.xok && run.xok(); }
  else if (run.phase === 'answer' || run.phase === 'ask' || run.phase === 'xq'){
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace'){ e.preventDefault(); press('back'); }
    else if (e.key === 'Enter'){ e.preventDefault(); press('go'); }
  } else if ((run.phase === 'oops' || run.phase === 'whiff') && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); run.oopsDone && run.oopsDone(); }
  else if (run.phase === 'won' && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); nextMonster(); }
});

/* Wait briefly for the saved game before showing the castle, so the welcome card doesn't pop up for a returning player. */
screen.innerHTML = `<div class="castle" style="align-items:center;justify-content:center;color:#dcd8ff;font-size:18px">Opening the castle…</div>`;
let shown = false;
const linked = connectSave();
Promise.race([linked, sleep(5000)]).then(() => { shown = true; renderCastle(); });
linked.then(r => { if (r === 'remote' && shown){ if (run) renderTop(); else { closeModal(); renderCastle(); } } });
})();
