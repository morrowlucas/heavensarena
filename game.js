"use strict";
const $ = (s) => document.querySelector(s);
const ABILITY_DATA = {
  gon: [
    {name:"Jajanken: Rock",category:"ENHANCEMENT",description:"A charged, close-range punch. Powerful, but punishable.",cost:30,startup:1.1,range:105,damage:31,cooldown:3.2,stunBonus:0,duration:0},
    {name:"Jajanken: Scissors",category:"TRANSMUTATION",description:"An aura blade for a little more reach.",cost:24,startup:.65,range:180,damage:20,cooldown:2.8,stunBonus:0,duration:0},
    {name:"Jajanken: Paper",category:"EMISSION",description:"A ranged aura shot. Trade raw power for distance.",cost:22,startup:.7,range:650,damage:16,cooldown:2.4,stunBonus:0,duration:0}
  ],
  killua: [
    {name:"Lightning Palm",category:"TRANSMUTATION",description:"A close-range critical hit with a brief stun. Dodge the windup.",cost:24,startup:.26,range:110,damage:20,cooldown:2.2,stunBonus:.72,duration:0},
    {name:"Thunderbolt",category:"TRANSMUTATION",description:"An electrical strike at medium range.",cost:30,startup:.55,range:310,damage:21,cooldown:3.5,stunBonus:.72,duration:0},
    {name:"Godspeed",category:"TRANSMUTATION",description:"Six seconds of boosted movement and faster strikes.",cost:42,startup:.1,range:0,damage:0,cooldown:11,stunBonus:0,duration:6}
  ],
  hisoka: [
    {name:"Bungee Gum",category:"TRANSMUTATION",description:"Attach elastic aura and pull your rival toward you.",cost:25,startup:.45,range:380,damage:12,cooldown:3.2,stunBonus:.52,duration:0},
    {name:"Shu: Playing Card",category:"AURA APPLICATION",description:"An aura-reinforced card sent across the arena.",cost:18,startup:.2,range:650,damage:15,cooldown:1.8,stunBonus:0,duration:0},
    {name:"Elastic Recoil",category:"GAME ADAPTATION",description:"Use elastic aura to surge forward with a strike.",cost:32,startup:.3,range:240,damage:24,cooldown:4.5,stunBonus:0,duration:0}
  ]
};
function abilityMoveTuple(id,index){
  const a=ABILITY_DATA[id][index];
  return [a.name,a.category,a.description,a.cost,a.startup,a.range,a.damage,a.cooldown];
}
const FIGHTERS = {
  gon: {
    name: "Gon Freecss",
    type: "Enhancement",
    title: "THE UNBREAKABLE SPIRIT",
    color: "#d9f486",
    cloth: "#e54d2e",
    hair: "#343044",
    speed: 230,
    description:
      "Commit to the charge. Jajanken turns a risky opening into a devastating finish.",
    heading: "Simple moves. Extraordinary power.",
    moves: ABILITY_DATA.gon.map((_,i)=>abilityMoveTuple("gon",i)),
  },
  killua: {
    name: "Killua Zoldyck",
    type: "Transmutation",
    title: "LIGHTNING IN HUMAN FORM",
    color: "#9de1ef",
    cloth: "#297bc2",
    hair: "#193251",
    speed: 270,
    description:
      "Control the tempo with electricity. Stun your rival, then strike before they recover.",
    heading: "One spark. A thousand possibilities.",
    moves: ABILITY_DATA.killua.map((_,i)=>abilityMoveTuple("killua",i)),
  },
  hisoka: {
    name: "Hisoka Morow",
    type: "Transmutation",
    title: "THE UNPREDICTABLE MAGICIAN",
    color: "#ecaccd",
    cloth: "#8e52ab",
    hair: "#441c42",
    speed: 235,
    description:
      "Aura with the properties of rubber and gum. Close the distance on your own terms.",
    heading: "Every fight is a sleight of hand.",
    moves: ABILITY_DATA.hisoka.map((_,i)=>abilityMoveTuple("hisoka",i)),
  },
};
function portrait(id) {
  return '<canvas class="portrait" width="220" height="200"></canvas>';
}
let selected = "gon",
  practice = false,
  round = 1,
  wins = 0,
  runWins = 0;
try {
  wins = Number(localStorage.getItem("nen-wins") || 0) || 0;
} catch {}
let canvas = $("#game"),
  ctx = canvas.getContext("2d");
let mode = "ready",
  time = 90,
  player,
  enemy,
  particles = [],
  projectiles = [],
  effects = [],
  keys = new Set(), heldInputs = new Map(),
  last = 0,
  clock = 0,
  toastTime = 0,
  shake = 0,
  aiTimer = 0.8;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Each tier has its own roster. A clean run through the 200s never repeats a rival.
function towerRival(name, style, color, cut, build = 1) {
  return { name, style, color, cut, build };
}
const TOWER_VENUES = [
  {
    name: "Registration Hall",
    motif: "industrial",
    sky: "#2a3840",
    wall: "#465059",
    rim: "#ecad68",
    floor: ["#4d5c61", "#859298"],
    rivals: [
      towerRival("Mara Flint", "boxer", "#bd7e45", "wraps", 1.05),
      towerRival("Pax Mercer", "runner", "#dd6248", "visor", 0.9),
    ],
  },
  {
    name: "Foundry Gym",
    motif: "gym",
    sky: "#352720",
    wall: "#694439",
    rim: "#ebc285",
    floor: ["#76513b", "#c29668"],
    rivals: [
      towerRival("Iona Pike", "runner", "#50aea8", "ponytail", 0.89),
      towerRival("Bram Slate", "guard", "#8da4c7", "helmet", 1.18),
      towerRival("Soren Dusk", "boxer", "#da8d66", "hood", 1.03),
    ],
  },
  {
    name: "Sun Court",
    motif: "courtyard",
    sky: "#753d35",
    wall: "#a86549",
    rim: "#fce1a0",
    floor: ["#8d563e", "#d7ac7a"],
    rivals: [
      towerRival("Tala Keene", "counter", "#d76884", "wraps"),
      towerRival("Vale Iri", "runner", "#586cb0", "ponytail", 0.87),
      towerRival("Neri Ash", "boxer", "#e5a646", "mask", 1.08),
      towerRival("Oren Tarn", "guard", "#498579", "hood", 1.17),
      towerRival("Sable Wren", "counter", "#9669af", "visor", 0.96),
    ],
  },
  {
    name: "Skyline Gallery",
    motif: "skyline",
    sky: "#204875",
    wall: "#182e54",
    rim: "#79e8fc",
    floor: ["#31566f", "#6e95ad"],
    rivals: [
      towerRival("Cato Lune", "emitter", "#63d6ff", "visor"),
      towerRival("Nyra Sol", "lancer", "#f5ad61", "ponytail", 0.92),
      towerRival("Kestrel Moss", "breaker", "#8ad58a", "hood", 1.14),
      towerRival("Asha Rook", "counter", "#ea78bf", "mask", 0.94),
      towerRival("Dara Holt", "guard", "#a0aee8", "helmet", 1.15),
    ],
  },
  {
    name: "Prism Ring",
    motif: "prism",
    sky: "#21183a",
    wall: "#35244a",
    rim: "#de85ff",
    floor: ["#443257", "#8561a2"],
    rivals: [
      towerRival("Vesper Quill", "lancer", "#bf77e9", "mask"),
      towerRival("Ivo Brass", "breaker", "#ebaa55", "helmet", 1.2),
      towerRival("Lio Rift", "emitter", "#4ed3ce", "visor", 0.88),
      towerRival("Sena Crow", "counter", "#ff627e", "ponytail", 0.94),
      towerRival("Ossa Vale", "runner", "#acd957", "wraps", 0.86),
    ],
  },
  {
    name: "Nen Observatory",
    motif: "observatory",
    sky: "#101c41",
    wall: "#262e64",
    rim: "#a9baff",
    floor: ["#36345d", "#6b72ad"],
    rivals: [
      towerRival("Risa Gale", "lancer", "#f5ac63", "visor", 0.92),
      towerRival("Thane Glass", "emitter", "#93e8ff", "mask"),
      towerRival("Juno Crest", "guard", "#f9d67e", "helmet", 1.13),
      towerRival("Nox Venn", "counter", "#df88ff", "hood"),
      towerRival("Miko Dawn", "runner", "#6cedc0", "ponytail", 0.87),
      towerRival("Rook Fen", "breaker", "#ff8476", "wraps", 1.19),
      towerRival("Lyra Shard", "emitter", "#f69fcf", "visor", 0.94),
      towerRival("Sol Basin", "lancer", "#89aaff", "mask", 1.04),
      towerRival("Veda Roan", "counter", "#e6b372", "wraps", 0.92),
      towerRival("Arlo Meridian", "breaker", "#81d2ab", "hood", 1.09),
      towerRival("Nessa Coil", "emitter", "#d9df88", "ponytail", 0.9),
      towerRival("Cass Umber", "guard", "#a8acff", "helmet", 1.21),
      towerRival("Teo Silt", "lancer", "#ff957f", "mask", 1.07),
    ],
  },
  {
    name: "Crown Chamber",
    motif: "crown",
    sky: "#4c343f",
    wall: "#684450",
    rim: "#ffdc93",
    floor: ["#684a54", "#bc8b71"],
    rivals: [
      towerRival("Master Astra Vale", "master", "#ffdc85", "crown", 1.13),
    ],
  },
];
const RIVAL_STYLE = {
  boxer: {
    label: "Boxer",
    speed: 1,
    range: 104,
    windup: 0.42,
    rest: 2.1,
    damage: 8,
  },
  guard: {
    label: "Defensive",
    speed: 0.78,
    range: 91,
    windup: 0.57,
    rest: 2.4,
    damage: 12,
  },
  runner: {
    label: "Footwork",
    speed: 1.26,
    range: 87,
    windup: 0.37,
    rest: 1.85,
    damage: 7,
  },
  counter: {
    label: "Counterfighter",
    speed: 0.94,
    range: 118,
    windup: 0.49,
    rest: 1.9,
    damage: 10,
  },
  emitter: {
    label: "Emission",
    speed: 0.89,
    range: 92,
    windup: 0.47,
    rest: 2.2,
    damage: 8,
  },
  breaker: {
    label: "Enhancement",
    speed: 0.88,
    range: 107,
    windup: 0.55,
    rest: 2.3,
    damage: 12,
  },
  lancer: {
    label: "Transmutation",
    speed: 1.16,
    range: 108,
    windup: 0.4,
    rest: 1.9,
    damage: 9,
  },
  master: {
    label: "Floor Master",
    speed: 1.1,
    range: 110,
    windup: 0.46,
    rest: 1.7,
    damage: 10,
  },
};
// Each attack pairs a delivery pattern with a separate on-contact condition.
const FORMS = {
  drive: ["ENHANCEMENT", "Shoulder rush", 25, .73, 285, 21, 4.6],
  step: ["ENHANCEMENT", "Quick advancing kick", 19, .46, 220, 15, 3.7],
  sweep: ["TRANSMUTATION", "Low sweep · jump clear", 21, .58, 265, 18, 4],
  blast: ["EMISSION", "Close radial burst", 24, .68, 195, 20, 4.4],
  hook: ["MANIPULATION", "Hook and reel", 22, .55, 235, 17, 4.2],
  thorn: ["TRANSMUTATION", "Long aura thrust", 25, .62, 310, 20, 4.3],
  dart: ["EMISSION", "Fast needle", 22, .66, 650, 16, 4],
  wave: ["EMISSION", "Ground wave · jump clear", 24, .7, 600, 19, 4.5],
  orbit: ["EMISSION", "Rising and falling shot", 23, .69, 600, 18, 4.3],
};
const CONDITIONS = {
  launch: "launches you",
  bind: "extends hit stun",
  vault: "rival springs back",
  slow: "slows movement for 1.5s",
  push: "extra knockback",
  break: "drains 8 aura",
};
function signature(name, form, condition) {
  const move = [name, ...FORMS[form]];
  move[2] += " · " + CONDITIONS[condition];
  return { form, condition, move };
}
const SIGNATURES = {
  "Mara Flint": signature("Kiln Hammer", "drive", "launch"),
  "Pax Mercer": signature("Slipstream", "step", "bind"),
  "Iona Pike": signature("Tidal Step", "sweep", "vault"),
  "Bram Slate": signature("Stonewall", "blast", "slow"),
  "Soren Dusk": signature("Dusk Hook", "hook", "push"),
  "Tala Keene": signature("Rose Snare", "hook", "break"),
  "Vale Iri": signature("Blue Shift", "step", "vault"),
  "Neri Ash": signature("Cinder Fist", "drive", "bind"),
  "Oren Tarn": signature("Anchor Drop", "blast", "push"),
  "Sable Wren": signature("Violet Reversal", "sweep", "slow"),
  "Cato Lune": signature("Lunar Needle", "dart", "launch"),
  "Nyra Sol": signature("Solar Thread", "thorn", "break"),
  "Kestrel Moss": signature("Briar Rush", "drive", "vault"),
  "Asha Rook": signature("Mirror Fang", "hook", "launch"),
  "Dara Holt": signature("Winter Bastion", "blast", "break"),
  "Vesper Quill": signature("Night Quill", "thorn", "launch"),
  "Ivo Brass": signature("Brass Avalanche", "drive", "slow"),
  "Lio Rift": signature("Rift Pulse", "wave", "bind"),
  "Sena Crow": signature("Crimson Sweep", "sweep", "push"),
  "Ossa Vale": signature("Grasshopper", "step", "slow"),
  "Risa Gale": signature("Sun Dial", "thorn", "bind"),
  "Thane Glass": signature("Glass Orbit", "orbit", "vault"),
  "Juno Crest": signature("Golden Gate", "blast", "launch"),
  "Nox Venn": signature("Midnight Toll", "hook", "bind"),
  "Miko Dawn": signature("Dawn Skipper", "step", "push"),
  "Rook Fen": signature("Fault Line", "drive", "push"),
  "Lyra Shard": signature("Shard Rain", "wave", "vault"),
  "Sol Basin": signature("Deep Current", "thorn", "vault"),
  "Veda Roan": signature("Sand Veil", "sweep", "break"),
  "Arlo Meridian": signature("Meridian Split", "drive", "break"),
  "Nessa Coil": signature("Coil Trap", "orbit", "slow"),
  "Cass Umber": signature("Iron Eclipse", "blast", "bind"),
  "Teo Silt": signature("Clay Spire", "thorn", "slow"),
  "Astra Vale": signature("Astral Verdict", "step", "break"),
  "Edda Rune": signature("Rune Break", "step", "launch"),
  "Iris Thorn": signature("Thorn Crown", "sweep", "launch"),
  "Rhett Sable": signature("Black Tide", "sweep", "bind"),
  "Nima Cross": signature("Crosswind", "blast", "vault"),
  "Galen Holt": signature("Granite Law", "hook", "vault"),
  "Ora Voss": signature("Hollow Star", "hook", "slow"),
  "Ilya Fen": signature("Fen Lantern", "thorn", "push"),
  "Sera Linn": signature("Silk Guillotine", "dart", "bind"),
  "Dax Flint": signature("Flintlock", "dart", "vault"),
  "Kira Morrow": signature("Borrowed Moon", "dart", "slow"),
  "Fen Ember": signature("Ember Wheel", "dart", "push"),
  "Arden Reed": signature("Reed Cutter", "dart", "break"),
  "Mira Venn": signature("Velvet Gravity", "wave", "slow"),
  "Rian Snow": signature("Snow Blind", "wave", "push"),
  "Tova Kel": signature("Twin Bells", "wave", "break"),
  "Perrin Dusk": signature("Dusk Compass", "wave", "launch"),
  "Nell Wren": signature("Wren Dive", "orbit", "push"),
  "Dorian Pike": signature("Pike Storm", "orbit", "break"),
  "Yuna Garth": signature("Garden of Light", "orbit", "launch"),
  "Lys Calder": signature("Final Measure", "orbit", "bind"),
};
function rivalSkill(rival) {
  return SIGNATURES[rival.name.replace(/^Master /, "")];
}
function tierPressure(bout) {
  if (!bout) return 0;
  if (bout.challenge) return .16 + (bout.seat - 230) * .001;
  if (bout.floor === 200) return .12 + (bout.arenaFloor - 200) * .001;
  return .025 + bout.floor * .00045;
}
function rivalMoves(rival) {
  const primary = rivalSkill(rival);
  if (rival.style !== "master") return [primary];
  const support = ["dart","drive","thorn"].filter(form => form !== primary.form);
  return [primary, ...support.slice(0,2).map(form => signature(
    { dart: "Comet Shot", drive: "Iron Drive", thorn: "Prism Lance" }[form], form, "push"
  ))];
}
// Every canon Floor Master seat is available. The occupants are original rivals.
const MASTER_NAMES = [
  "Astra Vale",
  "Edda Rune",
  "Iris Thorn",
  "Rhett Sable",
  "Nima Cross",
  "Galen Holt",
  "Ora Voss",
  "Ilya Fen",
  "Sera Linn",
  "Dax Flint",
  "Kira Morrow",
  "Fen Ember",
  "Arden Reed",
  "Mira Venn",
  "Rian Snow",
  "Tova Kel",
  "Perrin Dusk",
  "Nell Wren",
  "Dorian Pike",
  "Yuna Garth",
  "Lys Calder",
];
const FLOOR_MASTERS = MASTER_NAMES.map((name, i) =>
  towerRival(
    name,
    "master",
    ["#ffdc85", "#e79ade", "#adbcff", "#8edcca", "#ffa58e"][i % 5],
    "crown",
    1.05 + 0.012 * (i % 10),
  ),
);

function towerBout(profile, seat = 230) {
  const { floor } = profile;
  const challenge = profile.wins === 10 && !profile.master;
  const venue =
    TOWER_VENUES[
      challenge
        ? 6
        : floor === 200
          ? 5
          : floor >= 150
            ? 4
            : floor >= 100
              ? 3
              : floor >= 50
                ? 2
                : floor >= 10
                  ? 1
                  : 0
    ];
  const slot =
    floor === 200 && !challenge && !profile.master
      ? profile.wins + profile.losses
      : profile.bouts;
  return {
    floor,
    challenge,
    venue,
    seat: challenge ? seat : null,
    arenaFloor: challenge
      ? seat
      : profile.master
        ? profile.masterFloor
        : floor === 200
          ? 200 + ((25 + slot * 7) % 30)
          : floor,
    rival: challenge
      ? FLOOR_MASTERS[seat - 230]
      : venue.rivals[slot % venue.rivals.length],
  };
}
function movesFor(fighter) {
  if (!fighter.rival) return ABILITY_DATA[fighter.id].map((_,i)=>effectiveAbility(fighter,i).tuple);
  return rivalMoves(fighter.rival).map(skill => skill.move);
}
function auraColor(fighter) {
  return (
    fighter.auraColor || fighter.rival?.color || FIGHTERS[fighter.id].color
  );
}

const CAREER_KEY = "nen-arena-careers-v1";
const CAREER_LOBBY_KEY = "nen-arena-lobby-v1";
const NEN_FLOOR = 100;
const SHOP_ITEMS = {
  rose: { name: "Rose quartz", slot: "color", color: "#ff6194", price: 12000 },
  cobalt: { name: "Deep cobalt", slot: "color", color: "#547aff", price: 35000 },
  pearl: { name: "Moon pearl", slot: "color", color: "#fffaf0", price: 85000 },
  plasma: { name: "Plasma", slot: "color", color: "#d4ff38", price: 160000 },
  rings: { name: "Echo rings", slot: "trail", color: "#55f6df", price: 9000 },
  lightning: { name: "Chain lightning", slot: "trail", color: "#88baff", price: 48000 },
  orbit: { name: "Solar eclipse", slot: "trail", color: "#ffbd47", price: 120000 },
  frost: { name: "Snow crystals", slot: "trail", color: "#c7faff", price: 200000 },
  glacier: { name: "Glacier", slot: "color", color: "#84e5ff", price: 1000 },
  ember: { name: "Ember", slot: "color", color: "#ffad70", price: 1000 },
  wisteria: { name: "Wisteria", slot: "color", color: "#cbb1ff", price: 1800 },
  jade: { name: "Jade", slot: "color", color: "#7df4ba", price: 2200 },
  sunburst: { name: "Sunburst", slot: "color", color: "#ffcf60", price: 4500 },
  breeze: { name: "Wind ribbons", slot: "trail", color: "#baf5ff", price: 800 },
  sparks: {
    name: "Amber sparks",
    slot: "trail",
    color: "#ffcd76",
    price: 1500,
  },
  petals: { name: "Petal drift", slot: "trail", color: "#ff99c5", price: 2400 },
  starlight: {
    name: "Starlight",
    slot: "trail",
    color: "#bfa1ff",
    price: 5000,
    prestige: 3,
  },
};
const SHOP_CONTROLS = [
  {
    slot: "color",
    select: "#career-color",
    button: "#career-buy",
    free: "original",
    label: "Default aura",
  },
  {
    slot: "trail",
    select: "#career-trail",
    button: "#career-buy-trail",
    free: "none",
    label: "No trail",
  },
];
const SKILLS = {
  training: { id: "lesson", floors:[100,120,160], name: "Aura efficiency", effect: "−2 aura per technique", costs: [50000, 120000, 220000] },
  footwork: { id: "footwork", floors:[100,120], name: "Footwork", effect: "−2 aura per dodge", costs: [25000, 95000] },
  flow: { id: "flow", floors:[140], name: "Steady Ten", effect: "+1 aura/sec in Ten", costs: [135000], requires: { training: 2 } },
  breath: { id: "breath", floors:[140], name: "Quiet breath", effect: "+4 aura/sec in Zetsu", costs: [110000], requires: { footwork: 2 } },
  mastery: { id: "mastery", floors:[190], name: "Ren mastery", effect: "Ren drains 1 less aura/sec", costs: [300000], requires: { flow: 1, breath: 1 } },
};
// Each hunter learns two independent paths that meet at a final skill.
// Keys are local to a hunter profile, never shared between saves.
const specialties={
  gon:[
    ["Rock timing","Rock charges 0.18s faster."],
    ["Long scissors","Scissors reaches 35 units farther."],
    ["False start","Dodge during Rock to recover 12 aura and halve its remaining cooldown."],
    ["Heavy paper","Paper deals 4 more base damage."],
    ["Second wind","Connecting with Rock restores 10 aura."]
  ],
  killua:[
    ["Static palm","Lightning Palm stuns for an extra 0.18s."],
    ["Flash step","Dodge 34 units farther."],
    ["Storm reach","Thunderbolt reaches 50 units farther."],
    ["Speed of lightning","Godspeed lasts 1.5s longer."],
    ["Whirlwind","A timed En dodge refreshes Lightning Palm."]
  ],
  hisoka:[
    ["Long thread","Bungee Gum reaches 60 units farther."],
    ["Elastic stride","Recoil reaches and travels 40 units farther."],
    ["Snap back","After a pull, strike 0.2s sooner."],
    ["Card control","Playing Card recovers 0.45s faster. Weapons unlock at 200."],
    ["Sticky snare","Recoil leaves a gum trap for 4s. Crossing it slows the rival for 1.5s."]
  ]
};
const paths=[[],[],[0],[1],[2,3]];
// Unlocks follow the highest class reached, even after a demotion.
const lessonFloors=[100,100,130,150,180];
const tuition=[40000,40000,90000,90000,160000];
function learned(f,n){return f.nen && !f.rival && !!(f.lessons & (1<<n));}
function effectiveAbility(f,index){
  if(f.rival) {
    const m=rivalMoves(f.rival)[index]?.move;
    return m ? {name:m[0],category:m[1],description:m[2],cost:m[3],startup:m[4],range:m[5],damage:m[6],cooldown:m[7],duration:0,stunBonus:0,unlockFloor:100,weaponFloor:null,upgrades:[],tuple:[...m]} :
      null;
  }
  const base={...ABILITY_DATA[f.id][index]};
  const effective={...base};
  effective.unlockFloor=NEN_FLOOR;
  effective.weaponFloor=f.id==="hisoka"&&index===1?200:null;
  effective.upgrades=[];
  effective.cost=Math.max(0,effective.cost-(f.discount||0));
  if(f.id==="gon"){
    if(index===0&&learned(f,0)){effective.startup-=.18;effective.upgrades.push("Rock timing");}
    if(index===1&&learned(f,1)){effective.range+=35;effective.upgrades.push("Long scissors");}
    if(index===2&&learned(f,3)){effective.damage+=4;effective.upgrades.push("Heavy paper");}
    if(index===0&&learned(f,2))effective.upgrades.push("False start");
    if(index===0&&learned(f,4))effective.upgrades.push("Second wind");
  }else if(f.id==="killua"){
    if(index===1&&learned(f,2)){effective.range+=50;effective.upgrades.push("Storm reach");}
    if(index===0&&learned(f,0)){effective.stunBonus+=.18;effective.upgrades.push("Static palm");}
    if(index===2&&learned(f,3)){effective.duration+=1.5;effective.upgrades.push("Speed of lightning");}
    if(index===1&&learned(f,1))effective.upgrades.push("Flash step");
    if(index===0&&learned(f,4))effective.upgrades.push("Whirlwind");
  }else if(f.id==="hisoka"){
    if(index===0&&learned(f,0)){effective.range+=60;effective.upgrades.push("Long thread");}
    if(index===2&&learned(f,1)){effective.range+=40;effective.upgrades.push("Elastic stride");}
    if(index===1&&learned(f,3)){effective.cooldown-=.45;effective.upgrades.push("Card control");}
    if(index===0&&learned(f,2))effective.upgrades.push("Snap back");
    if(index===2&&learned(f,4))effective.upgrades.push("Sticky snare");
  }
  effective.tuple=[effective.name,effective.category,effective.description,effective.cost,effective.startup,effective.range,effective.damage,effective.cooldown];
  return effective;
}
function abilityAvailability(f,index){
  const ability=effectiveAbility(f,index);
  if(!ability)return {locked:true,reason:"Unknown ability",cost:0,cooldown:0};
  if(!f.nen)return {locked:true,reason:"Requires Nen · Floor 100",cost:ability.cost,cooldown:ability.cooldown};
  if(f.id==="hisoka"&&!f.rival&&!f.weapons&&index===1)
    return {locked:true,reason:"Weapon · Floor 200",cost:ability.cost,cooldown:ability.cooldown};
  if(f.stance===2)return {locked:true,reason:"Sealed in Zetsu",cost:ability.cost,cooldown:ability.cooldown};
  if((f.cool?.[index]||0)>0)return {locked:true,reason:f.cool[index].toFixed(1)+"s",cost:ability.cost,cooldown:ability.cooldown};
  if((f.aura||0)<ability.cost)return {locked:true,reason:"Insufficient aura",cost:ability.cost,cooldown:ability.cooldown};
  return {locked:false,reason:"Ready",cost:ability.cost,cooldown:ability.cooldown};
}
function eligible(profile,n){
  return profile.nen && profile.peak>=lessonFloors[n] && !(profile.lessons & (1<<n)) &&
    paths[n].every(i=>profile.lessons & (1<<i));
}
function showSpecialties(profile){
  const tree=specialties[selected];
  $("#path-title").textContent=FIGHTERS[selected].name+" · Specialist training";
  $("#path-grid").innerHTML=tree.map(([title,detail],n)=>{
    const known=profile.lessons & (1<<n);
    const missing=paths[n].filter(i=>!(profile.lessons & (1<<i))).map(i=>tree[i][0]);
    const price=tuition[n];
    const status=known?"Learned":!profile.nen?"Requires Nen":profile.peak<lessonFloors[n]?
      "Floor "+lessonFloors[n]+" · "+price.toLocaleString()+" Jenny":missing.length?
      "Requires "+missing.join(" + "):price.toLocaleString()+" Jenny";
    const enabled=eligible(profile,n)&&profile.jenny>=price;
    return '<button type="button" data-lesson="'+n+'" class="'+(known?"learned":enabled?"":"locked")+'" '+(enabled?"":"disabled")+'><strong>'+
      (n>=2?"↓ ":"")+title+'</strong><span>'+detail+'</span><span>'+status+'</span></button>';
  }).join("");
}
function study(n){
  if(!betweenBouts()||!careerMode||practice||!Number.isInteger(n)||!paths[n])return;
  const profile=careerFor(selected);
  if(!eligible(profile,n)||profile.jenny<tuition[n])return;
  profile.jenny-=tuition[n];
  profile.lessons|=1<<n;
  saveCareer(profile);
  refreshCareer();
  $("#career-message").textContent=specialties[selected][n][0]+" learned for ranked fights and training.";
}
$("#path-grid").onclick=e=>{
  const button=e.target.closest("[data-lesson]");
  if(button)study(Number(button.dataset.lesson));
};

const disciplines={
  g:{name:"Gyo",cost:10,duration:5,rest:8,zone:"Eyes",hint:"Read their reach and windup. Strike during a tell for +25%."},
  h:{name:"Ko",cost:22,duration:2.5,rest:6,zone:"Fist",hint:"Next J has 23 base damage. You take 50% more until release."},
  b:{name:"Ken",cost:20,duration:3,rest:8,zone:"Full body",hint:"Halve incoming damage. You move slower and lose attack power."},
  n:{name:"En",cost:16,duration:5,rest:9,zone:"Field",hint:"Dodge a nearby windup in its last 0.35s to recover aura and counter."}
};
function effectiveDiscipline(f,key){
  const base=disciplines[key];
  return base ? {...base,key,unlockFloor:NEN_FLOOR,restriction:"Zetsu and active action states seal channeling"} : null;
}
function disciplineAvailability(f,key){
  const technique=effectiveDiscipline(f,key);
  if(!technique)return {locked:true,reason:"Unknown Nen technique",cost:0,duration:0,rest:0};
  if(!f.nen)return {locked:true,reason:"Requires Nen · Floor 100",cost:technique.cost,duration:technique.duration,rest:technique.rest};
  if(f.stance===2)return {locked:true,reason:"Sealed in Zetsu",cost:technique.cost,duration:technique.duration,rest:technique.rest};
  if((f.rests?.[key]||0)>0)return {locked:true,reason:technique.rest+"s recovery",cost:technique.cost,duration:technique.duration,rest:technique.rest};
  if((f.aura||0)<technique.cost)return {locked:true,reason:"Insufficient aura",cost:technique.cost,duration:technique.duration,rest:technique.rest};
  if(f.attack||f.stun>0||f.dodge>0)return {locked:true,reason:"Finish your action first",cost:technique.cost,duration:technique.duration,rest:technique.rest};
  return {locked:false,reason:"Ready",cost:technique.cost,duration:technique.duration,rest:technique.rest};
}
function attackShare(f){
  return f.artKey==="h"?100:f.artKey==="b"?20:splits[f.focus];
}
function auraRate(f){
  return [4+(f.flow||0),-7+(f.mastery||0),19+4*(f.breath||0)][f.stance];
}
function clearDiscipline(f){f.artKey="";f.artTime=0;}
function channel(key){
  const move=disciplines[key];
  if(player.stance===2)return toast("Leave Zetsu to channel aura.");
  if(player.attack||player.stun>0||player.dodge>0)return toast("Finish your action first.");
  if(player.rests[key]>0)return toast(move.name+" is recovering.");
  if(player.aura<move.cost)return toast("Need "+move.cost+" aura.");
  if(practice)lessonHint="";
  player.aura-=move.cost;
  countTechnique(player,key);
  player.artKey=key;
  player.artTime=move.duration;
  player.rests[key]=move.rest;
  toast(move.name+" · "+move.hint);
}
// Subtracting 1/120 repeatedly can leave a few extra trillionths at the boundary.
function counterPrompt(attack){
  if(attack.feint && !enWindow(attack))return "WAIT";
  return enWindow(attack)?"DODGE NOW":"GUARDED";
}
function enWindow(attack){return !!attack && attack.t<=.35+1e-9;}
function senses(f,other){
  return f.artKey==="n" && Math.hypot(f.x-other.x,f.y-other.y)<=205;
}
function auraHint(){
  const k=player.artKey,a=enemy.attack;
  if(!player.nen)return "";
  if(k==="g" && a)return (a.kind==="strike"?"Strike":movesFor(enemy)[a.i][0])+" · "+a.t.toFixed(1)+"s · "+
    (Math.abs(enemy.x-player.x)<=a.range?"In reach · interrupt or dodge":"Outside reach");
  if(senses(player,enemy)&&a)return enWindow(a)?"En · Dodge now → J to counter":"En · Incoming in "+a.t.toFixed(1)+"s";
  if(k)return disciplines[k].name+" · "+player.artTime.toFixed(1)+"s · "+disciplines[k].hint;
  if(player.stance===2)return "Zetsu · Concealed beyond 245 units. Guard down. Q restores Ten.";
  if(player.guardWindow>0 && !player.stance)return "Ten · Timed guard ready · +5 aura on contact";
  if(player.stance===1)return "Ren · +25% power · "+(player.aura/-auraRate(player)).toFixed(1)+"s until exhaustion";
  return "Ten · Shift F to guard just before impact for +5 aura.";
}
function drawDiscipline(f){
  if(!f.artKey)return;
  const x=f.x,y=470-f.y,c=auraColor(f);
  ctx.save();
  if(f.artKey==="g"){
    glow(x+f.face*9,y-(f.id==="hisoka"?155:132),23,"#ffce5c");
    if(enemy.attack){
      const reach=Math.min(1200,enemy.attack.range);
      line(enemy.x,467,enemy.x+enemy.face*reach,467,"#ffba52bd",6);
      ring(enemy.x,370-enemy.y,58,104,"#ffe281",2);
    }
  }else if(f.artKey==="h"){
    glow(x+f.face*45,y-100,46,"#ff9f32");
    ring(x+f.face*45,y-100,23,23,"#ffe4a6",3);
  }else if(f.artKey==="b"){
    ring(x,y-98,74,111,"#94dbffcc",5);
    ring(x,y-98,83,121,"#94dbff70",2);
  }else{
    ring(x,y-98,205,177,c+"77",2);
    ring(x,y,205,32,senses(f,enemy)?"#ffce5c":c,3);
  }
  ctx.restore();
}

const PRIZE_TIERS = [
  [10, 8000],
  [50, 50000],
  [100, 85000],
  [150, 145000],
  [190, 220000],
];
let careerMode = true;
let careerMatch = null;
let activeVenue = null;
let hitPause = 0;
const DODGE_TIME = 0.19;
let boutRound = 1;
let intermission = 0;
let boutElapsed = 0;
let masterSeat = 230;
const PREP_DAYS = 90;
const ROUND_SECONDS = 180;
// The shared v1 collection remains readable by existing installations.
// Stored snapshots are immutable. Pending snapshots replace earlier retries,
// so retrying never calls a reward, lesson or purchase handler twice.
const RECOVERY_KEY = CAREER_KEY + "-recovery-";
const saveLimits = {
  floor:200, peak:200, jenny:Number.MAX_SAFE_INTEGER, prestige:Number.MAX_SAFE_INTEGER,
  bouts:Number.MAX_SAFE_INTEGER, wins:10, losses:3, lessons:31, training:3,
  footwork:2, flow:1, breath:1, mastery:1, masterFloor:250, prepDay:89
};
const temporary = "Career unsaved. Keep this tab open and retry.";
const malformed = "Unreadable career data. Original protected. Playing temporarily.";
const noLock = "Saving unavailable. Use a current browser on localhost. Keep this tab open.";
const sameRecord = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const isRecord = value => value && typeof value==="object" && !Array.isArray(value);
function supportedVersion(data){
  return ["version","schemaVersion"].every(key=>!Object.hasOwn(data,key) || data[key]===1);
}
// Ranked results live in the same snapshot as the payout. Never derive career
// wins from floor-200 qualification, or lifetime earnings from wallet balance.
const recordKeys=["k","l","i","g","h","b","n"];
const recordMethods=["Forfeit","Time expired","Knockout","Technical knockout","Health decision","Points decision"];
function recordTotal(r){return r.wins+r.losses+r.draws;}
function validRankedRecord(r,bouts){
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  const tally=t=>isRecord(t)&&["wins","losses","draws"].every(k=>count(t[k]));
  const name=s=>typeof s==="string"&&s.length>0&&s.length<=100;
  if(!tally(r)||r.version!==1||!count(r.through)||recordTotal(r)>r.through||r.through>bouts||
     !["ko","tko","streak","best","earned"].every(k=>count(r[k]))||
     r.streak>r.best||r.best>r.wins||r.ko+r.tko>r.wins||
     !isRecord(r.uses)||!recordKeys.every(k=>count(r.uses[k])))return false;
  if(!Array.isArray(r.rivals)||r.rivals.length>128||
     !r.rivals.every(t=>tally(t)&&name(t.name))||
     r.rivals.reduce((sum,t)=>sum+recordTotal(t),0)!==recordTotal(r))return false;
  return Array.isArray(r.recent)&&r.recent.length<=8&&r.recent.every(b=>
    isRecord(b)&&name(b.name)&&count(b.floor)&&b.floor>=1&&b.floor<=250&&
    ["Win","Loss","Draw"].includes(b.outcome)&&recordMethods.includes(b.method));
}
function validCareer(p) {
  if (!isRecord(p) || !supportedVersion(p)) return false;
  for (const [k,max] of Object.entries(saveLimits)) {
    if (!Object.hasOwn(p,k)) continue;
    const value=p[k];
    if (!Number.isSafeInteger(value) || value<0 || value>max) return false;
    if ((k==="floor" || k==="peak") && value!==1 && (!value || value%10)) return false;
  }
  if (Object.hasOwn(p,"rankedRecord") && !validRankedRecord(p.rankedRecord,p.bouts??0))return false;
  if (p.master && !(p.masterFloor>=230)) return false;
  for (const k of ["registered","master","nen"])
    if (Object.hasOwn(p,k) && typeof p[k]!=="boolean") return false;
  for (const k of ["lastReport","color","trail"])
    if (Object.hasOwn(p,k) && typeof p[k]!=="string") return false;
  return !Object.hasOwn(p,"owned") || (Array.isArray(p.owned) && p.owned.every(i=>typeof i==="string"));
}
function readCareers(){
  const raw=localStorage.getItem(CAREER_KEY);
  if(raw===null)return {};
  const data=JSON.parse(raw);
  if(!isRecord(data) || !supportedVersion(data) ||
    (Object.keys(data).length && !Object.keys(FIGHTERS).some(id=>Object.hasOwn(data,id))))
    throw new SyntaxError();
  for(const id of Object.keys(FIGHTERS))
    if(Object.hasOwn(data,id) && !validCareer(data[id]))throw new SyntaxError();
  return data;
}
let profiles={}, baseline={}, saveError="", writing=false, loaded=false;
const pending=new Set(), conflicts=new Map(), preferenceWrites=new Map();
function saveStatus(){
  const id=conflicts.keys().next().value;
  const message=saveError || (id ? FIGHTERS[id].name+" · Two career versions. Review before leaving." :
    preferenceWrites.size ? "Settings or exhibition record unsaved. Retry before leaving." :
    pending.size ? "Saving career…" : "");
  $("#save-warning").hidden=!message;
  $("#save-note").textContent=message;
  $("#save-review").hidden=!id;
  $("#save-review").disabled=writing;
  $("#save-retry").hidden=writing || (!saveError && !preferenceWrites.size);
  $("#save-export").hidden=!saveError && !id;
}
function savePreference(key,value){
  preferenceWrites.set(key,value);
  try {
    localStorage.setItem(key,value);
    preferenceWrites.delete(key);
  } catch {} // Pending preference writes remain visible and retryable.
  saveStatus();
}
function saveLobby(){
  savePreference(CAREER_LOBBY_KEY,JSON.stringify({fighter:selected}));
}
function loadCareers(){
  const disk=readCareers();
  for(const id of Object.keys(FIGHTERS)){
    if(pending.has(id))continue;
    const copy=localStorage.getItem(RECOVERY_KEY+id);
    const prior=copy===null ? undefined : JSON.parse(copy);
    if(copy!==null && !validCareer(prior))throw new SyntaxError();
    baseline[id]=disk[id];
    profiles[id]=disk[id];
    // Older builds do not update the checkpoint when they rewrite v1.
    if(prior && !sameRecord(prior,disk[id])){
      profiles[id]=prior;
      pending.add(id);
      conflicts.set(id,disk[id]);
    }
  }
}
function saveFailure(e){
  saveError=e instanceof SyntaxError ? malformed : temporary;
  saveStatus();
}
try { loadCareers(); loaded=true; } catch(e) { saveFailure(e); }
try {
  const lobby=JSON.parse(localStorage.getItem(CAREER_LOBBY_KEY)||"null");
  if(lobby && Object.hasOwn(FIGHTERS,lobby.fighter))selected=lobby.fighter;
} catch {}
function saveCareer(profile){
  const old=profiles[selected]||{};
  const next={...old,...profile,peak:Math.max(profile.peak||1,profile.floor)};
  // Preserve future fields and unrecognized cosmetic IDs from older saves.
  if(old.owned)next.owned=[...new Set([...old.owned,...(next.owned||[])])];
  profiles[selected]=next;
  pending.add(selected);
  flushCareers();
}
function archiveVersions(id,disk,local,checkpoint){
  const key=RECOVERY_KEY+"choice-"+crypto.randomUUID();
  localStorage.setItem(key,JSON.stringify({id,disk,local,checkpoint}));
}
function commitPending(choice){
  const disk=readCareers();
  for(const id of [...pending]){
    const local=profiles[id], stored=disk[id];
    const backupKey=RECOVERY_KEY+id;
    const raw=localStorage.getItem(backupKey);
    const backup=raw===null ? undefined : JSON.parse(raw);
    if(!validCareer(local) || (raw!==null && !validCareer(backup)))throw new SyntaxError();
    const deciding=choice?.id===id && betweenBouts() && sameRecord(choice.disk,stored) && sameRecord(choice.local,local);
    if(!sameRecord(stored,local) && (conflicts.has(id) || !sameRecord(baseline[id],stored) ||
        (backup && !sameRecord(backup,stored) && !sameRecord(backup,local)))){
      if(!deciding){
        conflicts.set(id,stored);
        continue;
      }
      archiveVersions(id,stored,local,backup);
    }
    const keepDisk=deciding && choice.useDisk;
    const next=keepDisk ? stored : local;
    if(!keepDisk && !sameRecord(stored,next)){
      // Preserve the exact pre-upgrade bytes before extending legacy records.
      const originalKey=RECOVERY_KEY+"original";
      if(raw===null && localStorage.getItem(CAREER_KEY)!==null && localStorage.getItem(originalKey)===null)
        localStorage.setItem(originalKey,localStorage.getItem(CAREER_KEY));
      disk[id]=next;
      localStorage.setItem(CAREER_KEY,JSON.stringify(disk));
    }
    if(next) localStorage.setItem(backupKey,JSON.stringify(next));
    else localStorage.removeItem(backupKey);
    profiles[id]=baseline[id]=next;
    pending.delete(id);
    conflicts.delete(id);
  }
  if(choice && !conflicts.has(choice.id) && selected===choice.id){
    refreshCareer();
    if(choice.useDisk && careerMode && betweenBouts()){
      $("#career-message").textContent="";
      returnToLobby();
    }
  }
}
function flushCareers(choice){
  if(writing)return;
  writing=true;
  saveStatus();
  function done(error){
    writing=false;
    if(error)saveFailure(error);
    else {saveError="";saveStatus();}
  }
  try{
    if(!navigator.locks?.request){
      writing=false;
      saveError=noLock;
      saveStatus();
      return;
    }
    // Only synchronous storage calls inside the exclusive lock.
    navigator.locks.request(CAREER_KEY,()=>{
      if(!loaded){
        // Recover other hunters after a denied startup read without replacing
        // any temporary progress made while storage was inaccessible.
        loadCareers();
        loaded=true;
        refreshCareer();
      }
      if(pending.size)commitPending(choice);
      done();
    }).catch(done);
  } catch(e){done(e);}
}
$("#save-retry").onclick=()=>{
  for(const [key,value] of [...preferenceWrites])savePreference(key,value);
  if(saveError || pending.size)flushCareers();
};
function describeVersion(p,id){
  if(!p)return "No career on disk";
  const lessons=(specialties[id]||[]).filter((_,i)=>p.lessons & (1<<i)).map(item=>item[0]);
  const skills=Object.keys(SKILLS).filter(k=>p[k]).map(k=>SKILLS[k].name+" "+p[k]);
  return "Floor "+(p.masterFloor||p.floor||1)+" · "+(p.bouts||0)+(p.bouts===1?" bout":" bouts")+" · "+
    (p.jenny||0).toLocaleString()+" Jenny · "+(p.prestige||0)+" prestige · "+
    (p.rankedRecord ? recordTotal(p.rankedRecord)+" tracked · "+p.rankedRecord.wins+" wins · " : "")+
    (p.lastReport||"No report")+" · "+(p.color||"original")+" / "+(p.trail||"none")+
    " · "+(p.owned?.length||0)+" items · "+([...skills,...lessons].join(", ")||"No skills learned")+
    (p.floor===200?" · "+(p.wins||0)+" wins / "+(p.losses||0)+" losses":"");
}
$("#save-review").onclick=()=>{
  const id=conflicts.keys().next().value;
  if(!id || writing)return;
  const disk=conflicts.get(id), local=profiles[id];
  const dialog=$("#save-dialog");
  $("#review-name").textContent=FIGHTERS[id].name;
  $("#review-local").textContent=describeVersion(local,id);
  $("#review-disk").textContent=describeVersion(disk,id);
  $("#keep-disk").disabled=!disk || !betweenBouts();
  $("#keep-local").disabled=!betweenBouts();
  $("#review-help").textContent=betweenBouts()
    ? "Choose one career. Both versions will be archived on this device first."
    : "Finish the bout before choosing a version.";
  const choose=useDisk=>{
    dialog.close();
    if(betweenBouts())flushCareers({id,disk,local,useDisk});
  };
  $("#keep-disk").onclick=()=>choose(true);
  $("#keep-local").onclick=()=>choose(false);
  $("#review-close").onclick=()=>dialog.close();
  dialog.showModal();
};
$("#save-export").onclick=()=>{
  let original;
  try{original=localStorage.getItem(CAREER_KEY);}catch{}
  const file=new Blob([JSON.stringify({original,profiles,selected,conflicts:Object.fromEntries(conflicts)},null,2)],{type:"application/json"});
  const link=document.createElement("a");
  link.href=URL.createObjectURL(file);
  link.download="arena-career-recovery.json";
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
addEventListener("beforeunload",e=>{
  if(!pending.size)return;
  e.preventDefault();
  e.returnValue=true;
});
saveStatus();
function careerFor(id) {
  const saved = profiles[id] || {};
  const number = (key, min, max) =>
    Number.isSafeInteger(saved[key])
      ? Math.max(min, Math.min(max, saved[key]))
      : min;
  const owned = Array.isArray(saved.owned)
    ? saved.owned.filter((item) => Object.hasOwn(SHOP_ITEMS, item))
    : [];
  return {
    floor: number("floor", 1, 200),
    peak: Math.max(number("peak",1,200),number("floor",1,200),saved.nen===true?100:1),
    nen: saved.nen === true || number("floor", 1, 200) >= NEN_FLOOR,
    jenny: number("jenny", 0, Number.MAX_SAFE_INTEGER),
    prestige: number("prestige", 0, Number.MAX_SAFE_INTEGER),
    wins: number("wins", 0, 10),
    losses: number("losses", 0, 3),
    lastReport: typeof saved.lastReport==="string" ? saved.lastReport.slice(0,180) : "",
    bouts: number("bouts", 0, Number.MAX_SAFE_INTEGER),
    lessons: number("lessons",0,31),
    training: number("training", 0, 3),
    footwork: number("footwork", 0, 2),
    flow: number("flow", 0, 1),
    breath: number("breath", 0, 1),
    mastery: number("mastery", 0, 1),
    master: saved.master === true,
    masterFloor: saved.master === true ? number("masterFloor", 230, 250) : 0,
    registered:
      saved.registered === true ||
      number("wins", 0, 10) > 0 ||
      number("losses", 0, 3) > 0 ||
      saved.master === true,
    prepDay: number("prepDay", 0, PREP_DAYS - 1),
    owned,
    color:
      owned.includes(saved.color) && SHOP_ITEMS[saved.color]?.slot === "color"
        ? saved.color
        : "original",
    trail:
      owned.includes(saved.trail) && SHOP_ITEMS[saved.trail]?.slot === "trail"
        ? saved.trail
        : "none",
  };
}
function prizeFor(floor) {
  if (floor >= 200) return 0;
  const upper = PRIZE_TIERS.findIndex(([level]) => level >= floor);
  if (upper < 1) return PRIZE_TIERS[0][1];
  const [from, low] = PRIZE_TIERS[upper - 1],
    [to, high] = PRIZE_TIERS[upper];
  return (
    Math.round(
      (low * Math.pow(high / low, (floor - from) / (to - from))) / 100,
    ) * 100
  );
}
function disqualify(profile) {
  return {
    ...profile,
    floor: 1,
    wins: 0,
    losses: 0,
    registered: false,
    prepDay: 0,
  };
}

function advancePreparation(profile, days) {
  const limit = profile.registered ? PREP_DAYS : 1;
  const nextDay = profile.prepDay + days;
  return nextDay >= limit
    ? {
        next: disqualify(profile),
        message:
          "Day 90 deadline missed. Disqualified; restart on floor 1. Nen, Jenny, prestige, gear and training are retained.",
      }
    : {
        next: { ...profile, prepDay: nextDay },
        message: `Rested ${days} in-game days.`,
      };
}

function careerResult(profile, match, result, stats) {
  const next = { ...profile, bouts: profile.bouts + 1 };
  let message = "";
  if (match.floor === 200) next.prepDay = 0;
  if (result === "draw") {
    if (match.floor === 1) next.jenny += 152;
    return {
      next,
      message:
        match.floor === 1
          ? "Placement time expired. Received 152 Jenny."
          : "Draw. Your floor and record stay the same.",
    };
  }
  const win = result === "win";
  if (match.floor === 1) {
    if (win) {
      next.floor =
        stats.seconds <= 20 && stats.health >= 80
          ? 50
          : stats.health >= 50
            ? 30
            : 10;
    }
    if(!stats.forfeit)next.jenny += 152;
    message = stats.forfeit ? "Retry placement on floor 1. No prize for forfeiting." : win
      ? `Placed on floor ${next.floor} (${stats.seconds <= 20 && stats.health >= 80 ? "fast finish, 80+ HP" : stats.health >= 50 ? "50+ HP" : "under 50 HP"}). Received 152 Jenny.`
      : "Retry placement on floor 1. Received 152 Jenny.";
  } else if (match.floor < 200) {
    const prize = win ? prizeFor(match.floor) : 0;
    next.jenny += prize;
    next.floor = win ? match.floor + 10 : Math.max(1, match.floor - 10);
    message = win
      ? `Promoted to floor ${next.floor}. Earned ${prize.toLocaleString()} Jenny.`
      : `Demoted to floor ${next.floor}.`;
    if (next.floor >= NEN_FLOOR && !next.nen) {
      next.nen = true;
      message += " Nen unlocked. You keep it if you drop a floor.";
    }
    if (next.floor === 200) {
      next.registered = false;
      next.prepDay = 0;
      message += " Register before the end of the in-game day.";
    }
  } else if (win) {
    const prestige = match.challenge ? 5 : 1;
    next.prestige += prestige;
    if (match.challenge) {
      next.master = true;
      next.masterFloor = match.seat;
    } else next.wins = Math.min(10, next.wins + 1);
    message =
      `+${prestige} prestige. ` +
      (match.challenge
        ? `You claimed floor ${match.seat} and qualified for Battle Olympia.`
        : next.master
          ? "Floor Master title defended."
          : next.wins === 10
            ? "Floor Master challenge unlocked."
            : `${next.wins}/10 qualifying wins.`);
  } else if (match.challenge || next.master) {
    message = match.challenge
      ? "The Floor Master held their title. You can challenge them again."
      : "You retain your Floor Master title.";
  } else {
    next.losses++;
    if (next.losses === 4) {
      Object.assign(next, disqualify(next));
      message =
        "Fourth loss: disqualified; restart on floor 1. Nen, Jenny, prestige, gear and training are retained.";
    } else
      message = `${next.losses}/4 losses in this qualifying run. Win 10 before the fourth loss to challenge a Floor Master.`;
  }
  return { next, message };
}
function recordBout(previous,match,outcome,method,prize,uses,boutNumber){
  const old=previous||{version:1,wins:0,losses:0,draws:0,ko:0,tko:0,
    streak:0,best:0,earned:0,uses:{},rivals:[],recent:[]};
  const name=match.rival.name;
  const key={Win:"wins",Loss:"losses",Draw:"draws"}[outcome];
  const win=outcome==="Win";
  // An older client can add untracked bouts. Never bridge that gap with a streak.
  const streak=win?(old.through===boutNumber-1 ? old.streak : 0)+1:0;
  const opponent=old.rivals.find(t=>t.name===name)||{name,wins:0,losses:0,draws:0};
  const counts={...old.uses};
  for(const k of recordKeys)counts[k]=(counts[k]||0)+(uses[k]||0);
  return {...old,through:boutNumber,[key]:old[key]+1,streak,best:Math.max(old.best,streak),
    ko:old.ko+Number(win&&method==="Knockout"),
    tko:old.tko+Number(win&&method==="Technical knockout"),
    earned:old.earned+prize,uses:counts,
    rivals:[{...opponent,[key]:opponent[key]+1},...old.rivals.filter(t=>t!==opponent)],
    recent:[{name,floor:match.arenaFloor,outcome,method},...old.recent.slice(0,7)]};
}
function showRankedRecord(profile){
  const r=profiles[selected]?.rankedRecord;
  const tracked=r?recordTotal(r):0;
  const earlier=profile.bouts-tracked;
  const tally=t=>t.wins+" W · "+t.losses+" L · "+t.draws+" D";
  $("#record-name").textContent=FIGHTERS[selected].name+" · Ranked career";
  $("#record-peak").textContent="Highest floor "+Math.max(profile.peak,profile.masterFloor);
  $("#record-count").textContent=profile.bouts+(profile.bouts===1?" ranked bout":" ranked bouts");
  $("#record-scope").textContent=earlier
    ? "Detailed totals exclude "+earlier+(earlier===1?" earlier bout.":" earlier bouts.")
    : "Only ranked results count. Training and exhibitions are excluded.";
  $("#record-history").open=false;
  $("#record-results").hidden=!tracked;
  $("#record-empty").hidden=!!tracked;
  if(!tracked)return;
  $("#record-wld").textContent=tally(r);
  $("#record-finishes").textContent=r.ko+" KO · "+r.tko+" TKO";
  $("#record-streak").textContent=(r.through===profile.bouts?r.streak+" now":"Unknown now")+" · "+r.best+" best";
  $("#record-earned").textContent=r.earned.toLocaleString()+" Jenny";
  const moves=recordKeys.filter(k=>r.uses[k]).sort((a,b)=>r.uses[b]-r.uses[a]);
  $("#record-uses").textContent=moves.map(k=>{
    const index="kli".indexOf(k);
    const name=index<0?disciplines[k].name:ABILITY_DATA[selected][index].name;
    return name+" × "+r.uses[k].toLocaleString();
  }).join("  ·  ")||"No Nen techniques used in tracked bouts.";
  $("#record-recent").textContent=r.recent.map(b=>
    b.outcome+" · F"+b.floor+" · "+b.name+" · "+b.method).join("\n");
  $("#record-rivals").textContent=r.rivals.map(t=>t.name+"  ·  "+tally(t)).join("\n");
}
function careerGuidance(profile) {
  const next = towerBout(profile, masterSeat);
  let objective, milestone;
  if (next.challenge) {
    objective = `Choose a Floor Master seat from 230 to 250 and challenge ${next.rival.name}.`;
    milestone = "Ten wins complete · win a seat for the title, 5 prestige and Olympia qualification.";
  } else if (profile.master) {
    objective = `Defend your Floor ${profile.masterFloor} title; a loss does not remove it.`;
    milestone = "Floor Master · eligible for Battle Olympia (not playable yet).";
  } else if (profile.floor === 1) {
    objective =
      profile.bouts === 0
        ? `Take your first knockout placement bout against ${next.rival.name}.`
        : `Retry your knockout placement bout against ${next.rival.name}.`;
    milestone =
      "Placement: finish within 20s with 80+ HP for floor 50; keep 50+ HP for 30; otherwise 10.";
  } else if (profile.floor < 200) {
    objective = `Face ${next.rival.name} on floor ${next.floor}. Win to climb 10; losses drop 10, with floor 1 as the minimum.`;
    milestone = profile.nen
      ? `Nen persists on demotion · floor ${profile.floor}/200 to registration and weapons.`
      : `Nen unlocks at floor 100 · floor ${profile.floor}/100.`;
  } else if (!profile.registered) {
    objective = "Register for the 200s qualifying run, or enter a bout to register automatically.";
    milestone = "Weapons legal · 1 prestige per win, no Jenny · each bout resets a 90-day clock.";
  } else {
    const daysLeft = PREP_DAYS - profile.prepDay;
    objective =
      `Win 10 qualifying bouts before your fourth loss` +
      (daysLeft === PREP_DAYS
        ? "; fight within 90 in-game days."
        : `; fight within ${daysLeft} in-game day${daysLeft === 1 ? "" : "s"}.`);
    milestone =
      `${profile.wins}/10 ${profile.wins===1?"win":"wins"} · ${profile.losses}/4 ${profile.losses===1?"loss":"losses"} · weapons legal, +1 prestige and no Jenny per win; bouts reset the 90-day clock.`;
  }
  return { objective, milestone };
}
function pointLimit() {
  return careerMatch?.floor === 1 ? Infinity : 10;
}
function techniqueCost(f, index) {
  return effectiveAbility(f,index)?.cost ?? 0;
}
const rooms = {desk:"Fight reception", dojo:"Training hall", clinic:"Medical center",
  suite:"My room", store:"Outfitter", board:"Floor Masters"};
let destination = "desk";

// The lobby has its own movement state. Combat and career data stay untouched.
const hall = $("#walkway");
const traveler = {room:null,x:600,y:437,face:1,step:0,target:null,held:new Set(),talk:null};
const doors = Object.keys(rooms).map((room,i)=>({
  room,x:[102,263,411,789,938,1100][i],y:308,
  label:["Reception","Training","Medical","My room","Outfitter","Rankings"][i]
}));
const hosts = ["Rin","Taro","Dr. Sora","Kei","Mika","Ren"];
let atrium, residentSheet;
const guides = [
  {name:"Aya",row:0,x:135,y:365},{name:"Bo",row:1,x:525,y:383},
  {name:"Nao",row:2,x:692,y:420},{name:"Jun",row:3,x:1105,y:443}
];
const attendants=hosts.map((name,i)=>({name,row:[0,3,2,1,0,1][i],x:650,y:337}));
const exchanges=[
  [["Did you get a bout?","I’m up next!"],["How was training?","My legs are jelly."]],
  [["Keep your guard up.","Yes, doc!"],["Ten points, right?","Or a knockout."]]
];
const meetings=[
  {pair:guides.slice(0,2),time:0,round:0,stops:[[298,401],[460,385],[145,413],[382,398]]},
  {pair:guides.slice(2),time:0,round:0,stops:[[917,436],[737,409],[1024,432],[823,456]]}
];
function walkResident(p,x,y,dt){
  const d=Math.hypot(x-p.x,y-p.y),step=Math.min(d,dt*94);
  p.moving=d>1;
  if(!p.moving)return true;
  p.face=Math.sign(x-p.x)||p.face;
  p.x+=(x-p.x)*step/d;p.y+=(y-p.y)*step/d;
  p.stride=(p.stride||0)+step;
  return false;
}
function socialStep(dt){
  const chosen=traveler.talk||traveler.target?.obj;
  for(const p of people()){
    p.line=null;p.gesture=0;p.moving=false;
    p.engaged=p===chosen;
    if(p.engaged){p.face=traveler.x<p.x?-1:1;p.gesture=4;}
  }
  if(traveler.room){
    const host=people()[0];
    if(!host.engaged){
      if(!reduced && !traveler.target && Math.abs(traveler.x-host.x)>120){
        if(walkResident(host,host.left?540:745,337,dt)){
          host.wait=(host.wait||0)+dt;
          if(host.wait>3){host.left=!host.left;host.wait=0;}
        }
      }
      if(!host.moving)host.face=traveler.x<host.x?-1:1;
    }
    return;
  }
  meetings.forEach((m,i)=>{
    const [a,b]=m.pair;
    if(m.pair.includes(chosen)||reduced)return;
    const [x,y]=m.stops[m.round%m.stops.length];
    const readyA=walkResident(a,x-54,y,dt);
    const readyB=walkResident(b,x+54,y+7,dt);
    if(readyA)a.face=1;
    if(readyB)b.face=-1;
    if(!readyA||!readyB)return;
    m.time+=dt;
    const turn=m.time<2.35?0:1;
    const speaker=m.pair[turn];
    speaker.gesture=m.time<.55?5:4;
    speaker.line=exchanges[i][m.round%2][turn];
    if(m.time>5){m.time=0;m.round++;}
  });
}
function drawResident(g,p){
  ellipse(0,0,44,9,"#25192755");
  if(!residentSheet)return;
  const pose=p.moving?[1,2,3,2][Math.floor(p.stride/13)%4]:p.gesture||0;
  const center=[199,487,761,1032,1301,1565][pose];
  const top=[0,226,449,668][p.row],height=[222,218,215,219][p.row];
  g.scale(p.face||1,1);
  const bob=reduced?0:p.moving?Math.abs(Math.sin(p.stride*Math.PI/26))*5:Math.sin(clock*3+p.row)*1.6;
  g.drawImage(residentSheet,center-91,top,182,height,-83,-200-bob,166,200+bob);
}
function sayLine(g,p){
  const x=Math.min(1090,Math.max(110,p.x)),y=Math.max(205,p.y-181);
  g.font="bold 16px sans-serif";g.textAlign="center";
  const w=g.measureText(p.line).width/2+13;
  g.fillStyle="#fff7df";g.strokeStyle="#432536";g.lineWidth=2;
  g.beginPath();g.roundRect(x-w,y-19,w*2,33,10);g.fill();g.stroke();
  path([[x-6,y+13],[x,y+22],[x+5,y+13]],"#fff7df",null);
  g.fillStyle="#352437";g.fillText(p.line,x,y+3);
}
let panelOpen = "", inRing = false, panelReturnFocus = null, onboardingDismissed = false;
function showPanel(name=""){
  stopWalking();
  dismissTalk();
  if(name&&!panelOpen)panelReturnFocus=document.activeElement;
  panelOpen=name;
  $("#services").hidden=name!=="service";
  $("#fighter-sheet").hidden=name!=="fighters";
  $(".concierge").inert=!!name;
  $(".game-shell").inert=!!name;
  if(name){
    const body=name==="service"?$(".service-body"):$(".fighter-body");
    body.scrollTop=0;
    $(name==="service"?"#close-service":"#close-fighters").focus?.({preventScroll:true});
  }else if(!inRing){
    const target=panelReturnFocus;
    panelReturnFocus=null;
    if(target?.isConnected&&!target.hidden&&!target.disabled)target.focus?.({preventScroll:true});
    else hall.focus?.({preventScroll:true});
  }
}
function setScene(ring){
  inRing=ring;
  $("#career").hidden=ring;
  $(".game-shell").hidden=!ring;
  $("#hunters").disabled=$("#career-toggle").disabled=!betweenBouts();
  $("#practice").hidden=careerMode;
  showPanel();
}
$("#close-service").onclick=$("#close-fighters").onclick=()=>showPanel();
$("#hunters").onclick=()=>{
  if(!betweenBouts())return;
  if($("#arena-view").hidden)$(".nav[data-view=arena]").onclick();
  roster();
  showPanel(panelOpen==="fighters"?"":"fighters");
};
$("#fight-now").onclick=()=>{
  if(!walkable())return;
  changeScene("desk");
  openService();
};
function shopTab(id){
  for(const key of ["gear","shared","unique"])$("#shop-"+key).hidden=key!==id;
  document.querySelectorAll("[data-shop]").forEach(b=>b.setAttribute("aria-pressed",String(id===b.dataset.shop)));
  $("#career-message").textContent="";
  $("#trial-box").hidden=id==="gear";
  if(id==="gear")restoreLook();
  else listTrials(id);
}
document.querySelectorAll("[data-shop]").forEach(b=>b.onclick=()=>shopTab(b.dataset.shop));
const choices=new Map();
function fillPicker(selector,items,value){
  choices.set(selector,items);
  $(selector).value=String(value);
  $(selector+"-label").textContent=items.find(([id])=>id===String(value))?.[1]||"";
}
function cycleChoice(selector,step){
  const items=choices.get(selector),field=$(selector);
  const index=items.findIndex(([id])=>id===field.value);
  const [value]=items[(index+step+items.length)%items.length];
  fillPicker(selector,items,value);
  field.onchange();
}
document.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>cycleChoice("#"+b.dataset.pick,Number(b.dataset.step)));

const walkable = () => !inRing && !panelOpen && careerMode && !practice && betweenBouts() &&
  !$("#arena-view").hidden && !$("#help-dialog").open;
function people() {
  if (!traveler.room) return guides;
  return [attendants[Object.keys(rooms).indexOf(traveler.room)]];
}
function lobbyTargets() {
  return [...people(),...(traveler.room ? [{exit:true,label:"Lobby",x:exitCenters[traveler.room],y:330}] : doors)];
}
function nearby() {
  let best, distance=102;
  for(const obj of lobbyTargets()){
    const d=Math.hypot(obj.x-traveler.x,obj.y-traveler.y);
    if(d<distance){best=obj;distance=d;}
  }
  return best;
}
function stopWalking(){
  traveler.held.clear();
  traveler.target=null;
}
// A rollback can add bouts without adding records. Never guess the missing opponent.
const knownRivals=new Map([...TOWER_VENUES.flatMap(v=>v.rivals||[]),...FLOOR_MASTERS]
  .map(r=>[r.name,r]));
function lastEncounter(){
  const p=profiles[selected], record=p?.rankedRecord;
  if(!record || record.through!==p.bouts)return null;
  const entry=record.recent[0], rival=knownRivals.get(entry?.name);
  return rival ? {entry,rival} : null;
}
function reaction(room){
  const event=lastEncounter()?.entry.event;
  const lines={
    up:{desk:"Your promotion cleared. New bracket, new faces.",dojo:"You moved up. Test their reach before committing.",board:"The gallery’s talking about your climb!"},
    down:{desk:"I’ve moved your card down. You can fight your way back.",dojo:"One floor at a time. Try the rematch at Medical.",board:"They remember your last fight. Give them a comeback."},
    title:{desk:"Your first title is official, Floor Master.",dojo:"You won the seat. Now train to defend it.",board:"The gallery’s on its feet for the new Floor Master!"}
  };
  return Object.hasOwn(lines,event)?lines[event][room]||"":"";
}
function showNotebook(){
  const last=lastEncounter();
  $("#notebook").hidden=!last;
  $("#rival-title").textContent=last?"Rival notebook · "+last.rival.name:"";
  let note="";
  if(last){
    note="Signature unconfirmed. Watch for it in a ranked fight.";
    if(last.entry.sawPrimary===true){
      const {move,form}=rivalSkill(last.rival);
      const physical=last.entry.floor<NEN_FLOOR;
      const counter=form==="sweep"||(!physical && form==="wave")?"Jump as the attack comes out.":
        !physical && form==="blast"?"Back out of the burst during windup.":
        "Dodge just as the windup ends.";
      note=move[0]+" · "+(physical?"Longer strike windup":move[2].split(" · ")[0])+" — "+counter;
    }
  }
  $("#rival-note").textContent=note;
}
$("#rematch").onclick=()=>{
  const last=lastEncounter();
  if(!last||!careerMode||practice||!betweenBouts()||$("#spar").disabled||$("#start").disabled)return;
  $("#spar").onclick();
  if(!practice||mode!=="playing"||careerMatch)return;
  enemy.rival=last.rival;
  enemy.rematch=true;
  enemy.nen=last.entry.floor>=NEN_FLOOR;
  enemy.aura=enemy.nen?100:0;
  enemy.pressure=tierPressure({floor:Math.min(200,last.entry.floor),arenaFloor:last.entry.floor,
    challenge:last.rival.style==="master",seat:last.entry.floor});
  $("#leave-dojo").textContent="End rematch";
  lessonHint="Free rematch · Both fighters recover after a knockout";
  toast("REMATCH · "+last.rival.name);
  hud();
};
function speak(person) {
  stopWalking();
  traveler.talk=person;
  const progress=careerFor(selected);
  const lines={
    desk:"I’ve got your bout card. "+$("#scouting").textContent,
    dojo:"Try a strike, then dodge away. Press R when you want one incoming strike.",
    clinic:$("#recovery").textContent+" You’re clear for your next fight.",
    suite:$("#suite-info").textContent,
    store:"You have "+progress.jenny.toLocaleString()+" Jenny. Pick a trail or aura here. Your skill tree is here too.",
    board:"These are the 21 title holders. Ten wins in the 200s earn you a challenge."
  };
  $("#speech").textContent=person.name+"  /  "+(reaction(traveler.room)|| (person.name==="Aya" && reaction("board")) || lines[traveler.room] ||
    (person.name==="Nao" ? "The clinic is just left of the big window. Stop by after your bout for a checkup." :
    person.name==="Jun" ? "I’m practicing my footwork. Try dodging just before your opponent finishes winding up." :
    person.name==="Aya" ? "Looking for your next fight? Reception is the first door on the left. Training is right next door." :
      progress.floor<100 ? "Reach floor 100 to unlock Nen and your private room. The outfitter is second from the right." :
      "In the 200s you fight for prestige. Visit Rankings on the far right to scout the Floor Masters."));
  $("#speech").hidden=false;
  $("#interact").textContent=traveler.room?"Use services ↓":"Dismiss conversation";
}
function dismissTalk(){
  traveler.talk=null;
  $("#speech").hidden=true;
}
function changeScene(room){
  stopWalking();
  dismissTalk();
  const old=traveler.room;
  traveler.room=room;
  if(room && typeof Image!=="undefined")loadInterior(room);
  $("#career-message").textContent="";
  $("#room-action").hidden=!room;
  $("#room-action").textContent=["Bout card","Practice","Recovery report","Career records","Browse gear","Rankings"][Object.keys(rooms).indexOf(room)]||"";
  traveler.x=room?245:doors.find(d=>d.room===old)?.x??600;
  traveler.y=room?402:365;
  traveler.face=traveler.x>600?-1:1;
  visit(room||"desk");
  $("#exit-room").hidden=!room;
  $(".career-shop").hidden=true;
  $(".career-progress").hidden=true;
  hall.focus?.({preventScroll:true});
}
function interact(obj=nearby()){
  if(!walkable())return;
  if(traveler.talk){
    dismissTalk();
    if(traveler.room)openService();
  } else if(obj?.name) speak(obj);
  else if(obj?.exit) changeScene(null);
  else if(obj?.room) changeScene(obj.room);
}
function openService(){
  if(!walkable()||!traveler.room)return;
  stopWalking();
  dismissTalk();
  $(".career-shop").hidden=false;
  $(".career-progress").hidden=traveler.room!=="desk";
  $("#service-name").textContent=rooms[traveler.room];
  if(traveler.room==="store")shopTab("gear");
  showPanel("service");
}
$("#career-guide-dismiss").onclick=()=>{
  onboardingDismissed=true;
  $("#career-guide").hidden=true;
};
$("#room-action").onclick=openService;
function approach(obj){
  dismissTalk();
  stopWalking();
  traveler.target={x:obj.x+(obj.name?(traveler.x<obj.x?-66:66):0),y:obj.y+12,obj};
  hall.focus?.({preventScroll:true});
}
hall.onpointerdown=e=>{
  if(!walkable())return;
  const box=hall.getBoundingClientRect();
  const x=(e.clientX-box.left)*1200/box.width,y=(e.clientY-box.top)*510/box.height;
  const obj=(!traveler.room && y>=140 && y<=181 && doors.find(d=>Math.abs(x-d.x)<68)) || lobbyTargets().find(o=>Math.abs(x-o.x)<(o.name?49:80)&&y>(o.name?o.y-150:38)&&y<o.y+28);
  if(obj){approach(obj);return;}
  dismissTalk();
  hall.focus({preventScroll:true});
  traveler.target={x:Math.max(45,Math.min(1155,x)),y:Math.max(303,Math.min(476,y))};
};
$("#interact").onclick=()=>interact();
$("#exit-room").onclick=()=>changeScene(null);
hall.onblur=()=>traveler.held.clear();

const walkKeys={arrowup:"w",arrowdown:"s",arrowleft:"a",arrowright:"d",w:"w",a:"a",s:"s",d:"d"};
function walkKey(e){
  if(!walkable()||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.("select,input,textarea,dialog"))return false;
  const k=e.key.toLowerCase();
  if(!walkKeys[k]&&k!=="e"&&k!=="escape")return false;
  e.preventDefault();
  if(e.repeat)return true;
  if(k==="escape"){
    if(traveler.talk)dismissTalk();
    else if(traveler.room)changeScene(null);
    else stopWalking();
  }else if(k==="e")interact();
  else {
    hall.focus?.({preventScroll:true});
    dismissTalk();
    traveler.target=null;
    traveler.held.add(walkKeys[k]);
  }
  return true;
}
addEventListener("keyup",e=>traveler.held.delete(walkKeys[e.key.toLowerCase()]));
function stroll(dt){
  const t=traveler,h=t.held;
  let dx=Number(h.has("d"))-Number(h.has("a")),dy=Number(h.has("s"))-Number(h.has("w"));
  if(t.target){dx=t.target.x-t.x;dy=t.target.y-t.y;}
  const dist=Math.hypot(dx,dy),speed=dt*285;
  if(t.target&&dist<=speed){
    const goal=t.target;
    t.x=goal.x;t.y=goal.y;t.target=null;
    if(goal.obj?.name)t.face=goal.obj.x>t.x?1:-1;
    if(goal.obj)interact(goal.obj);
    return false;
  }
  if(!dist)return false;
  if(dx)t.face=Math.sign(dx);
  t.x=Math.max(45,Math.min(1155,t.x+speed*dx/dist));
  t.y=Math.max(303,Math.min(476,t.y+speed*dy/dist));
  t.step+=dt*12;
  return true;
}
const interiorArt = {};
const roomSheets = [
  ["assets/images/rooms-east.png","desk","dojo"],
  ["assets/images/rooms-west.png","clinic","suite"],
  ["assets/images/rooms-north.png","store","board"]
];
const loadingRooms=new Map();
function loadInterior(room){
  if(interiorArt[room])return;
  const sheet=roomSheets.find(([,top,bottom])=>room===top||room===bottom);
  if(!sheet)return;
  const [url,top,bottom]=sheet;
  if(!loadingRooms.has(url)){
    loadingRooms.set(url,readArtwork(url).then(image=>{
      interiorArt[top]={image,bottom:false};
      interiorArt[bottom]={image,bottom:true};
      if(traveler.room===top||traveler.room===bottom)lobbyPlate=null;
    }).catch(()=>{/* Draw the fallback until the next visit. */})
      .finally(()=>loadingRooms.delete(url)));
  }
  return loadingRooms.get(url);
}
const exitCenters={desk:112,dojo:114,clinic:129,suite:129,store:106,board:106};
const emblems={
  desk:"M-9 5H9M-7 2A7 7 0 0 1 7 2ZM0 -5V-8M-2 -8H2",
  dojo:"M-9 -4V4M-6 -7V7M6 -7V7M9 -4V4M-6 0H6",
  clinic:"M-3 -8H3V-3H8V3H3V8H-3V3H-8V-3H-3Z",
  suite:"M-9 6V-6M-9 2H9V6M-6 -2H-3M0 2V-3H7L9 2",
  store:"M-7 -3H7L8 8H-8ZM-3 0V-5A3 3 0 0 1 3 -5V0",
  board:"M-5 -7H5V-2Q5 4 0 4Q-5 4 -5 -2ZM-5 -5H-9Q-9 1 -4 1M5 -5H9Q9 1 4 1M0 4V8M-4 8H4",
  exit:"M8 0H-8L-2 -6M-8 0L-2 6"
};
function plaque(g,x,y,label,key){
  g.save();
  g.translate(x,y);
  const metal=g.createLinearGradient(0,-20,0,21);
  ["#fff5be","#c48534","#ffe799","#865122","#efc46e"].forEach((c,i)=>metal.addColorStop(i/4,c));
  const enamel=g.createLinearGradient(0,-16,0,16);
  enamel.addColorStop(0,"#225057");enamel.addColorStop(1,"#081c28");
  const bevel=(w,h)=>[[-w+7,-h],[w-7,-h],[w,-h+7],[w,h-7],[w-7,h],[7,h],[0,h+5],[-7,h],[-w+7,h],[-w,h-7],[-w,-h+7]];
  g.shadowColor="#251411ac";g.shadowBlur=4;g.shadowOffsetY=3;
  path(bevel(71,19),metal,"#47230e",1.5);
  g.shadowColor="transparent";
  path(bevel(67,15),enamel,"#52321e",1);
  g.fillStyle="#fff1c5";g.font="bold 18px Georgia, serif";g.textAlign="center";
  g.fillText(label,12,6,96);
  g.translate(-50,0);g.lineWidth=1.9;g.lineJoin="round";g.strokeStyle="#ffda84";
  g.stroke(new Path2D(emblems[key]));
  g.restore();
}

function lobbyArt(g,room){
  const panel=interiorArt[room];
  g.fillStyle="#10252d";g.fillRect(0,0,1200,510);
  if(panel){
    const {image,bottom}=panel;
    const half=Math.floor(image.height/2);
    g.drawImage(image,0,bottom?half+2:1,image.width,half-3,0,0,1200,510);
  }else if(atrium)g.drawImage(atrium,0,0,1200,510);
  if(room)plaque(g,exitCenters[room],room==="clinic"||room==="suite"?65:93,"Lobby","exit");
  else for(const d of doors)plaque(g,d.x,155,d.label,d.room);
}
let lobbyPlate,plateRoom,avatar;
// Keep the action in view on narrow screens without changing world coordinates.
function frameScene(surface,center,span){
  const box=surface.parentElement;
  if(!box || window.innerWidth>window.innerHeight)return;
  const available=box.clientWidth;
  const width=Math.min(box.clientHeight*1200/(surface===canvas?560:surface.height),available*1200/span);
  const left=Math.max(available-width,Math.min(0,available/2-center*width/1200));
  // Stationary portrait scenes otherwise rewrite two inline properties every frame.
  const style=surface.style;
  if(style.getPropertyValue?.("--frame-width")!==width+"px")style.setProperty("--frame-width",width+"px");
  if(style.getPropertyValue?.("--frame-left")!==left+"px")style.setProperty("--frame-left",left+"px");
}
function renderLobby(dt){
  if(!walkable()){stopWalking();return;}
  socialStep(dt);
  const t=traveler,moving=stroll(dt);
  frameScene(hall,t.x,480);
  const g=hall.getContext("2d"),main=ctx;
  try{
    if(!lobbyPlate||plateRoom!==t.room){
      lobbyPlate=document.createElement("canvas");lobbyPlate.width=1200;lobbyPlate.height=510;
      ctx=lobbyPlate.getContext("2d");lobbyArt(ctx,t.room);plateRoom=t.room;
    }
    ctx=g;
    g.drawImage(lobbyPlate,0,0);
    const near=nearby();
    if(t.target)ring(t.target.x,t.target.y,22,9,"#fffdd8",2);
    for(const obj of [...people(),t].sort((a,b)=>a.y-b.y)){
      const me=obj===t,x=obj.x,y=obj.y;
      const scale=.51+(y-300)*.00067;
      g.save();g.translate(x,y);g.scale(scale,scale);
      if(me){
        ring(0,0,70,19,"#342437",7);ring(0,0,70,19,"#defe85",4);
        if(!avatar||avatar.id!==selected)avatar={...fighter(selected,0,0),nen:false};
        Object.assign(avatar,{face:t.face,walk:t.step,runBlend:moving ? .85 : 0,runDirection:t.face});
        g.translate(0,-470);drawFighter(avatar);
      }else{
        drawResident(g,obj);
      }
      g.restore();
      g.fillStyle=me?"#dbff81":"#fff2bf";g.font="bold 18px sans-serif";g.textAlign="center";
      g.lineWidth=4;g.strokeStyle="#14202b";
      const name=me?"▼":obj.name;
      g.strokeText(name,x,y-scale*220);g.fillText(name,x,y-scale*220);
    }
    for(const p of people())if(p.line)sayLine(g,p);
    if(!t.talk){
      const prompt=near
        ? near.name
          ? "Talk to "+near.name
          : near.exit
            ? "Return to lobby"
            : "Enter "+near.label
        : "Move closer";
      if($("#interact").textContent!==prompt)$("#interact").textContent=prompt;
      $("#interact").disabled=!near;
    }else $("#interact").disabled=false;
  }finally{ctx=main;}
}

function visit(room) {
  destination = room;
  for (const key of Object.keys(rooms)) $("#room-" + key).hidden = key !== room;
  document.querySelectorAll("[data-room]").forEach(button =>
    button.setAttribute("aria-pressed", String(button.dataset.room === room)));
  $("#room-name").textContent = rooms[traveler.room] || "Grand concourse";
}
document.querySelectorAll("[data-room]").forEach(button =>
  button.onclick = () => { if (walkable()) changeScene(button.dataset.room); });
function returnToLobby() {
  if(player?.trial)return leaveTrial();
  if(rehearsal)return restoreResult();
  if (!betweenBouts() && !practice) return;
  if (practice && !betweenBouts()) $("#reset").onclick();
  if (practice) $("#practice").onclick();
  else $("#reset").onclick();
  changeScene(null);
  setScene(false);
}
$("#leave-dojo").onclick = $("#back-lobby").onclick = returnToLobby;
$("#to-ring").onclick = () => {
  if (practice && betweenBouts()) $("#practice").onclick();
  if(betweenBouts()&&!$("#start").disabled)$("#start").onclick();
};
$("#spar").onclick = () => {
  if($("#spar").disabled)return;
  if (!betweenBouts()) return;
  if (!practice) $("#practice").onclick();
  if (!$("#start").disabled) $("#start").onclick();
  else setScene(true);
};
function refreshCareer() {
  const progress = careerFor(selected);
  $("#career").hidden = inRing || !careerMode;
  fillPicker("#master-floor",FLOOR_MASTERS.map((m,i)=>[String(230+i),(230+i)+" · "+m.name]),masterSeat);
  $("#to-ring").textContent=progress.wins===10&&!progress.master?"Challenge Floor Master ↗":
    progress.floor===200&&!progress.registered?"Register & fight ↗":"Start ranked bout ↗";
  $("#career-toggle").textContent = careerMode
    ? "Exhibition"
    : "Tower career";
  $("#career-fighter").textContent = FIGHTERS[selected].name;
  $("#career-floor").textContent = progress.master
    ? `Floor Master · ${progress.masterFloor}`
    : `Floor ${progress.floor}`;
  $("#career-jenny").textContent = `${progress.jenny.toLocaleString()} Jenny`;
  $("#wallet").textContent = $("#career-jenny").textContent;
  $("#career-prestige").textContent = `${progress.prestige} prestige`;
  $("#career-detail").textContent =
    progress.floor === 1
      ? "Win your placement bout. A clean, fast win can send you straight to floor 50."
      : progress.floor < 200
        ? `Win to climb 10 floors and earn ${prizeFor(progress.floor).toLocaleString()} Jenny. A loss drops you one class.`
        : progress.master
          ? `Floor Master of floor ${progress.masterFloor} · Eligible for Battle Olympia.`
          : progress.wins === 10
            ? "You qualify to challenge a Floor Master."
              : `${progress.wins}/10 qualifying ${progress.wins===1?"win":"wins"} · ${progress.losses}/4 ${progress.losses===1?"loss":"losses"} · Wins earn prestige.`;
  const next = towerBout(progress, masterSeat);
  const guidance = careerGuidance(progress);
  $("#career-objective").textContent = guidance.objective;
  $("#career-milestone").textContent = guidance.milestone;
  const firstTime = progress.floor === 1 && progress.bouts === 0;
  $("#career-guide").hidden = !firstTime || onboardingDismissed;
  $("#career-brief").hidden = progress.bouts === 0;
  if (progress.bouts > 0) {
    const recent = progress.lastReport.split(" · ")[0] || "No ranked result recorded.";
    $("#career-brief").textContent = `Last: ${recent} · Next: ${guidance.objective}`;
    $("#career-brief").title =
      `${progress.lastReport || "No ranked result recorded."} · Next: ${guidance.objective}`;
  }
  const tier = progress.master ? 4 : progress.floor >= 200 ? 3 :
    progress.floor >= 150 ? 2 : progress.floor >= 100 ? 1 : 0;
  $(".vista").style.backgroundImage = 'linear-gradient(95deg,#0b1719 4%,#111e26ac 46%,transparent),url("' +
    ART_URLS[["gym","courtyard","skyline","observatory","crown"][tier]] + '")';
  $("#room-status").textContent = FIGHTERS[selected].name + "  /  " +
    $("#career-floor").textContent + "  /  " + progress.bouts + (progress.bouts===1?" bout":" bouts");
  $("#suite-tier").textContent = ["Shared quarters","Private room","Sky suite","Penthouse","Master’s residence"][tier];
  $("#suite-info").textContent = ["A private room opens on floor 100.",
    "Private training available. Reach 150 for a sky suite.", "Reach 200 for a penthouse.",
    "Win a title for a Master’s residence.", "You hold a Floor Master title."][tier];
  showNotebook();
  $("#recovery").textContent = progress.lastReport || "No ranked bouts recorded yet.";
  $("#store-funds").textContent=progress.jenny.toLocaleString()+" Jenny · "+progress.prestige+" prestige";
  $("#ranking-status").textContent=progress.master ? "You hold floor "+progress.masterFloor :
    next.challenge ? "Select a title to challenge at reception." :
    progress.floor<200 ? "Reach floor 200 to begin qualifying." : progress.wins+" / 10 qualifying "+(progress.wins===1?"win":"wins")+" toward a title challenge";
  $("#scouting").textContent = next.rival.name + " · " + (next.floor === 1 ?
    "Win by knockout. Keep your health high for better placement." :
    "Watch for " + rivalSkill(next.rival).move[0] + ". Win by knockout or reach ten points.");
  $("#ladder").innerHTML = FLOOR_MASTERS.map((m,i) => {
    const mine = progress.master && progress.masterFloor === 230+i;
    return '<div><b>' + (230+i) + '</b> ' + (mine ? FIGHTERS[selected].name + " · YOU" :
      m.name + ' <small>' + rivalSkill(m).move[0] + '</small>') +
      (next.challenge ? ' <button data-seat="'+(230+i)+'">Challenge</button>' : '') + '</div>';
  }).reverse().join("");
  visit(destination);

  showRankedRecord(progress);
  $("#private-room").hidden = progress.floor < 100;
  $("#master-select").hidden = !next.challenge;
  $("#prep-controls").hidden =
    progress.floor !== 200 || progress.wins === 10 || progress.master;
  $("#prep-status").textContent = progress.registered
    ? `${PREP_DAYS - progress.prepDay} in-game day${PREP_DAYS-progress.prepDay===1?"":"s"} to fight`
    : "Register today to enter the 200s";
  $("#prep-register").hidden = progress.registered;
  $("#prep-days-label").hidden = !progress.registered;
  $("#prep-wait").textContent = progress.registered
    ? "Advance days"
    : "Skip registration and withdraw";
  $("#career-venue").textContent =
    progress.floor === 200
      ? `${next.venue.name} · Floor ${next.arenaFloor}`
      : next.venue.name;
  $("#career-rival").textContent =
    next.rival.name + " · " + RIVAL_STYLE[next.rival.style].label +
    " · " + rivalSkill(next.rival).move[0] + " · " +
    (progress.floor < NEN_FLOOR
      ? "Physical · " + (rivalSkill(next.rival).condition === "break" && !progress.nen
        ? "Guard stagger" : CONDITIONS[rivalSkill(next.rival).condition])
      : rivalSkill(next.rival).move[2]);
  $("#career-track").value = progress.floor;
  $("#career-unlock").textContent = progress.nen
    ? "Nen unlocked"
    : `Nen unlocks on floor ${NEN_FLOOR}`;
  $("#skill-root").textContent = progress.nen ? "Nen awakened" : "Unlock Nen on floor 100";
  for (const [key, skill] of Object.entries(SKILLS)) {
    const button = $("#career-" + skill.id);
    const rank = progress[key];
    const price = skill.costs[rank];
    const lock = skillLock(key, progress);
    const status = !price ? "Mastered" : lock || price.toLocaleString() + " Jenny";
    button.innerHTML = `<strong>${skill.name} · ${rank}/${skill.costs.length}</strong><span>${skill.effect}</span><span>${status}</span>`;
    button.className = !price ? "learned" : lock ? "locked" : "";
    button.disabled = !price || !!lock || progress.jenny < price;
  }
  refreshCodex();
  showSpecialties(progress);
  for (const control of SHOP_CONTROLS) populateShop(control, progress);
  if(panelOpen==="service" && traveler.room==="store"){
    if($("#trial-box").hidden)paintFitting();
    else listTrials($("#trial-skill").dataset.tab);
  }
}
function skillLock(key, profile) {
  if (!profile.nen) return "Requires Nen";
  const skill = SKILLS[key];
  const required = skill.floors[profile[key]];
  if(profile.peak<required)return "Reach floor "+required;
  const missing = Object.entries(skill.requires || {})
    .filter(([key, rank]) => profile[key] < rank)
    .map(([key, rank]) => SKILLS[key].name + " " + rank);
  return missing.length ? "Requires " + missing.join(" + ") : "";
}
const betweenBouts = () => mode === "ready" || mode === "over";
function careerLobby() {
  setScene(!careerMode||practice);
  const profile = careerFor(selected);
  if (careerMode && !practice) {
    showOverlay(
      profile.floor === 1
        ? "Placement bout"
        : `Heaven’s Arena · Floor ${profile.floor}`,
      $("#career-detail").textContent,
      profile.wins === 10 && !profile.master
        ? "CHALLENGE FLOOR MASTER"
        : profile.floor === 200 && !profile.registered
          ? "REGISTER & FIGHT"
          : "START RANKED BOUT",
    );
  } else {
    showOverlay(
      practice ? "Find your rhythm." : "Welcome to the 200th floor.",
      practice
        ? "Practice any Nen technique. Training does not affect your career."
        : "Choose your Hunter below, then enter the arena.",
      "ENTER THE ARENA",
    );
  }
}

function fighter(id, x, team) {
  return {
    id,
    x,
    y: 0,
    vy: 0,
    team,
    face: team === 0 ? 1 : -1,
    rankedUses: {},
    hp: 100,
    maxHp: 100,
    nen: true,
    discount: 0,
    weapons: true,
    knockdown: 0,
    shove: null,
    impact: 0,
    impactDirection: 1,
    lunge: 0,
    lungeDistance: 0,
    auraColor: null,
    footwork: 0,
    trail: null,
    aura: 100,
    score: 0,
    reply:0,replyRest:0,chain:0,comboTime:0,
    stance: 0, guardWindow:0, lessons:0,artKey:"",artTime:0,rests:{g:0,h:0,b:0,n:0},snare:null,
    focus: 0,
    lastMove: -1,
    release: 0,
    cool: [0, 0, 0],
    attackCool: 0,
    attack: null,
    pose: 0,
    stun: 0,
    inv: 0, evading:0,
    dodge: 0,
    velocityX: 0,
    trailClock: 0,
    god: 0,
    walk: 0,
    runBlend: 0,
    runDirection: 0,
    landing: 0,
    punch: 0,
    windup: 0,
    retreat: 0,
    ghosts: [],
    pull: null,
  };
}
const CROWD_SOUNDS = { hit: "assets/audio/crowd-hit.wav", finish: "assets/audio/crowd-ko.wav" };
const CROWD_SIZES = [0.19, 0.27, 0.38, 0.49, 0.62, 0.79, 1];
let crowdReaction = null;
let crowdAudio;
let crowdSource;
let crowdMuted = false;
const crowdBuffers = {};
let sfxMuted = false;
try {sfxMuted=localStorage.getItem("nen-sfx-muted")==="true";}catch{}
function showSfxSetting(){
  $("#sfx-volume").textContent=sfxMuted?"Attack sounds · Off":"Attack sounds · On";
  $("#sfx-volume").setAttribute?.("aria-pressed",String(!sfxMuted));
}
$("#sfx-volume").onclick=()=>{
  sfxMuted=!sfxMuted;
  savePreference("nen-sfx-muted",String(sfxMuted));
  showSfxSetting();
  if(!sfxMuted)prepareCrowdSound();
  audioStatus();
};
showSfxSetting();
try {
  crowdMuted = localStorage.getItem("nen-crowd-muted") === "true";
} catch {}

function crowdTier() {
  return activeVenue ? Math.max(0, TOWER_VENUES.indexOf(activeVenue)) : 5;
}
function stopCrowdSound() {
  if (!crowdSource) return;
  crowdSource.stop();
  crowdSource = null;
}
let crowdLoading=null;
function audioStatus(message){
  $("#audio-status").textContent=message || (
    crowdMuted && sfxMuted ? "Both sound controls are off." :
    crowdAudio?.state!=="running" ? "Use Test sound to start audio." :
    !crowdMuted && !crowdLoading && (!crowdBuffers.hit || !crowdBuffers.finish)
      ? "Crowd clips unavailable. Test sound to retry." :
      "Audio active · Crowd "+(crowdMuted?"off":"on")+" · Attacks "+(sfxMuted?"off":"on"));
}
function loadCrowdClips(ctx){
  if(crowdLoading)return crowdLoading;
  const clips=Object.entries(CROWD_SOUNDS).filter(([cue])=>!crowdBuffers[cue]);
  if(!clips.length)return;
  crowdLoading=Promise.allSettled(clips.map(async ([cue,url])=>{
    const response=await fetch(url);
    if(!response.ok)throw Error("Missing crowd clip");
    crowdBuffers[cue]=await ctx.decodeAudioData(await response.arrayBuffer());
  })).then(()=>{crowdLoading=null;audioStatus();});
  return crowdLoading;
}
async function prepareCrowdSound(){
  if(crowdMuted && sfxMuted)return false;
  try{
    const Context=window.AudioContext || window.webkitAudioContext;
    if(!Context){audioStatus("Web Audio unavailable in this browser.");return false;}
    if(!crowdAudio || crowdAudio.state==="closed"){
      crowdAudio=new Context();
      crowdAudio.onstatechange=()=>audioStatus();
    }
    // Start resume during the gesture, before any network or decoding work.
    const ctx=crowdAudio;
    const pending=ctx.state==="running"?null:ctx.resume();
    if(!crowdMuted)loadCrowdClips(ctx);
    if(pending)await pending;
    audioStatus();
    return ctx===crowdAudio && ctx.state==="running";
  }catch{
    audioStatus("Audio paused. Use Test sound to retry.");
    return false;
  }
}
function recoverSound(){
  if(mode==="playing" && crowdAudio?.state!=="running" && (!sfxMuted || !crowdMuted))
    prepareCrowdSound();
}
let previewRequest=0;
function cancelPreview(){
  previewRequest++;
  stopCrowdSound();
}
$("#help-dialog").addEventListener("close",cancelPreview);
$("#test-audio").onclick=async()=>{
  const request=++previewRequest;
  const active=()=>request===previewRequest && $("#help-dialog").open && !document.hidden;
  if(sfxMuted && crowdMuted)return audioStatus();
  audioStatus("Starting audio…");
  if(!await prepareCrowdSound() || !active())return;
  if(!sfxMuted)playSfx("heavy");
  if(!crowdMuted){
    await crowdLoading;
    if(active())playCrowd("hit",5);
  }
  audioStatus();
};
// Start and release envelopes are deliberately separate. Interrupted casts
// never play a release or impact. Frequencies describe short sound effects.
const abilityCues={
  gon:["rock","scissors","paper"],killua:["palm","bolt","godspeed"],hisoka:["gum","card","recoil"]
};
const soundShapes={
  rock:["triangle",55,170,.52],scissors:["sawtooth",1150,340,.13],paper:["sine",280,770,.2],
  palm:["square",370,85,.09],bolt:["sawtooth",1480,95,.24],godspeed:["sawtooth",380,1650,.32],
  gum:["sine",185,630,.29],card:["triangle",1780,660,.08],recoil:["triangle",620,112,.21],
  punch:["triangle",160,38,.115],heavy:["triangle",230,30,.23],block:["square",350,140,.07]
};
function playSfx(name,phase="impact"){
  if(sfxMuted || crowdAudio?.state!=="running")return;
  const [type,start,end,duration]=soundShapes[name];
  const release=phase==="release";
  const length=release?Math.min(.15,duration):duration;
  const now=crowdAudio.currentTime;
  const gain=crowdAudio.createGain(),osc=crowdAudio.createOscillator();
  osc.type=type;
  osc.frequency.setValueAtTime(release?end:start,now);
  osc.frequency.exponentialRampToValueAtTime(release?start:end,now+length);
  gain.gain.setValueAtTime(.0001,now);
  const peak=phase==="impact" ? .23 : phase==="cast" ? .075 : .12;
  gain.gain.exponentialRampToValueAtTime(peak*(type==="triangle"||type==="sine"?1:.38),now+.006);
  gain.gain.exponentialRampToValueAtTime(.0001,now+length);
  osc.connect(gain).connect(crowdAudio.destination);
  osc.start(now);osc.stop(now+length+.01);
}
function reactCrowd(cue, label) {
  if (practice) return;
  const finish = cue === "finish";
  if (!finish && crowdReaction?.age < 0.85) return;
  const tier = crowdTier();
  crowdReaction = { finish, age: 0, duration: finish ? 3.5 : 1.6, tier };
  const banner = $("#crowd-reaction");
  banner.textContent = label;
  banner.hidden = false;
  playCrowd(cue,tier);
}
function playCrowd(cue,tier){
  const finish=cue==="finish";
  if (!crowdMuted && crowdAudio?.state === "running" && crowdBuffers[cue]) {
    stopCrowdSound();
    const source = crowdAudio.createBufferSource();
    const gain = crowdAudio.createGain();
    gain.gain.value = CROWD_SIZES[tier] * (finish ? 0.82 : 0.58);
    source.buffer = crowdBuffers[cue];
    source.connect(gain).connect(crowdAudio.destination);
    source.onended = () => {
      if (crowdSource === source) crowdSource = null;
    };
    crowdSource = source;
    source.start();
  }
}
function updateCrowd(dt) {
  if (!crowdReaction) return;
  crowdReaction.age += dt;
  if (crowdReaction.age >= crowdReaction.duration) {
    crowdReaction = null;
    $("#crowd-reaction").hidden = true;
  }
}
$("#crowd-volume").textContent = crowdMuted ? "Crowd: muted" : "Crowd: on";
$("#crowd-volume").onclick = () => {
  crowdMuted = !crowdMuted;
  if (crowdMuted) stopCrowdSound();
  else prepareCrowdSound();
  $("#crowd-volume").textContent = crowdMuted ? "Crowd: muted" : "Crowd: on";
  savePreference("nen-crowd-muted",String(crowdMuted));
  audioStatus();
};

let intro = 0, impactShot = null, finale = null, cracks = [];
let lessonHint="", lastMiss=null, rehearsal=null;
const coaching={
  BLOCKED:["Guarded counter blocked you. Dodge late, then strike.","t"],
  DODGED:["Rival dodged. Delay your next strike until they land.","r"],
  PROTECTED:["Rival was protected. Wait for protection to expire.","r"],
  INTERRUPTED:["Hit during charge. Dodge first, then charge in recovery.","r"],
  RANGE:["Out of reach. Close the gap before releasing.","k"],
  EVADED:["Missed at a different height. Strike after landing.","k"]
};
function noteMiss(reason){
  if(careerMatch && !practice && mode==="playing")lastMiss=reason;
}
function rehearse(){
  if(mode!=="over"||!careerMatch||!lastMiss||$("#spar").disabled||$("#start").disabled)return;
  const key=coaching[lastMiss][1];
  rehearsal={player,enemy,careerMatch,round,time,boutRound,boutElapsed,lastMiss,
    title:$("#overlay h2").textContent,summary:$("#overlay p").textContent,
    start:$("#start").innerHTML,followup:$("#career-followup").textContent};
  if(key==="k")startLesson(key);
  else {
    $("#spar").onclick();
    action(key);
  }
  $("#leave-dojo").textContent="Back to result";
  $("#pause").textContent="Ⅱ Pause · P";
  if(key==="k")lessonHint="Step into range · K to release";
  else if(key==="r")lessonHint="Dodge the strike, then attack · R to repeat";
  hud();
}
function restoreResult(){
  const saved=rehearsal;
  rehearsal=null;
  practice=false;
  mode="over";
  careerMatch=saved.careerMatch;
  round=saved.round;
  reset();
  ({player,enemy,time,boutRound,boutElapsed,lastMiss}=saved);
  $("#practice").textContent="Training: OFF";
  $("#leave-dojo").textContent="Leave training";
  $("#pause").textContent="Ⅱ Pause · P";
  $("#career-followup").textContent=saved.followup;
  showOverlay(saved.title,saved.summary,"");
  $("#start").innerHTML=saved.start;
  hud();
  $("#rehearse").focus?.();
}
$("#rehearse").onclick=rehearse;
function reset() {
  lastMiss=null;
  lessonHint="";
  intro = shake = 0;
  impactShot = finale = null;
  cracks = [];
  $("#walk-zone").hidden = practice;
  if(practice){
    $(".career-shop").hidden=true;
    $(".career-progress").hidden=true;
  }
  stopWalking();
  dismissTalk();
  $("#leave-dojo").hidden = !practice || !careerMode;
  if(!rehearsal)$("#leave-dojo").textContent="Leave training";
  stopCrowdSound();
  crowdReaction = null;
  $("#crowd-reaction").hidden = true;
  player = fighter(selected, 340, 0);
  enemy = fighter(
    ["hisoka", "killua", "gon"].filter((x) => x !== selected)[(round - 1) % 2],
    860,
    1,
  );
  const profile = careerMode && !practice ? careerFor(selected) : null;
  if(careerMode){
    const loadout=careerFor(selected);
    player.lessons=loadout.lessons;
    if(practice){
      applyTraining(player,loadout);
      player.auraColor=SHOP_ITEMS[loadout.color]?.color||null;
      player.trail=loadout.trail;
    }
  }
  const bout = careerMatch || (profile ? towerBout(profile,masterSeat) : null);
  activeVenue = bout?.venue || null;
  $(".stage").style.setProperty?.("--wings", "url("+ART_URLS[activeVenue?.motif || "observatory"]+")");
  if (bout) {
    enemy.rival = bout.rival;
    enemy.pressure = tierPressure(bout);
    if (bout.floor < 200) {
      enemy.hp = enemy.maxHp =
        bout.floor === 1 ? 46 : 58 + Math.round(bout.floor / 7);
    }
    player.weapons = enemy.weapons = bout.floor === 200;
    player.nen = profile.nen;
    enemy.nen = bout.floor >= NEN_FLOOR;
    player.aura = player.nen ? 100 : 0;
    enemy.aura = enemy.nen ? 100 : 0;
    if (bout.challenge) enemy.hp = enemy.maxHp = 135;
    player.discount = profile.training * 2;
    player.auraColor = SHOP_ITEMS[profile.color]?.color || null;
    player.trail = profile.trail;
    player.footwork = profile.footwork;
    player.flow = profile.flow;
    player.breath = profile.breath;
    player.mastery = profile.mastery;
  }
  time = careerMatch ? ROUND_SECONDS : 90;
  boutRound = 1;
  boutElapsed = 0;
  intermission = 0;
  hitPause = 0;
  particles = [];
  projectiles = [];
  effects = [];
  aiTimer = 2.85;
  releaseControls();
  hud();
}
function roster() {
  $("#roster").innerHTML = Object.entries(FIGHTERS)
    .map(
      ([id, f], i) =>
        `<button class="hunter ${id === selected ? "selected" : ""}" data-fighter="${id}" aria-pressed="${id === selected}"><span class="num">HUNTER / 0${i + 1}</span><strong>${f.name.toUpperCase()}</strong><span class="type">${f.type.toUpperCase()}</span>${portrait(id)}<span class="selected-mark">${id === selected ? "● SELECTED" : "↗"}</span></button>`,
    )
    .join("");
  document.querySelectorAll(".portrait").forEach((el, i) => {
    paintPortrait(el, Object.keys(FIGHTERS)[i]);
  });
  $("#fighter-description").textContent = FIGHTERS[selected].description;
  $("#ability-heading").textContent = FIGHTERS[selected].heading;
  $("#abilities").innerHTML = moveEntries(careerFor(selected)).map(([name,category,details,key])=>
    `<article class="ability"><kbd>${key.toUpperCase()}</kbd><h3>${name}</h3><small>${category}</small><p>${details}</p>${lessonButton(key,name)}</article>`
  ).join("");
  refreshCodex();
}
$("#roster").addEventListener("click", (e) => {
  const b = e.target.closest("[data-fighter]");
  if (!b) return;
  if (mode === "playing" || mode === "paused") {
    toast("Finish your match before switching Hunters.");
    return;
  }
  selected = b.dataset.fighter;
  saveLobby();
  $("#career-message").textContent = "";
  careerMatch = null;
  round = 1;
  runWins = 0;
  mode = "ready";
  roster();
  reset();
  refreshCareer();
  careerLobby();
});
function toast(text) {
  $("#toast").textContent = text;
  toastTime = 2.2;
}
function showOverlay(title, sub, button) {
  $("#overlay").classList[
    mode === "over" && effects.some((e) => e.kind === "hit") ? "add" : "remove"
  ]("after-impact");
  $("#back-lobby").hidden = !careerMode || mode !== "over";
  $("#hunters").disabled=$("#career-toggle").disabled=!betweenBouts();
  $("#overlay").hidden = !!finale;
  $("#coach").hidden=mode!=="over"||!careerMatch||!lastMiss;
  $("#coach-tip").textContent=lastMiss?"Last miss · "+coaching[lastMiss][0]:"";
  $("#bout-details").hidden=mode!=="over";
  $("#career-followup").hidden=mode!=="over"||!careerMode;
  $("#overlay .eyebrow").hidden=mode==="over";
  $("#overlay .eyebrow").textContent=mode==="paused"?"MATCH PAUSED":"YOUR NEXT CHALLENGE AWAITS";
  $("#overlay h2").textContent = title;
  $("#overlay p").textContent = sub;
  $("#start").innerHTML = button + " <span>↗</span>";
}
$("#start").onclick = () => {
  if($("#start").disabled)return;
  prepareCrowdSound();
  if (mode === "paused") {
    togglePause();
    return;
  }
  if (mode === "over" && !careerMode) {
    if (
      player.score >= 10 ||
      enemy.hp <= 0 ||
      (time <= 0 &&
        (player.score > enemy.score ||
          (player.score === enemy.score && player.hp > enemy.hp)))
    ) {
      round = runWins >= 3 ? 1 : round + 1;
      if (runWins >= 3) runWins = 0;
    } else {
      round = 1;
      runWins = 0;
    }
  }
  careerMatch = null;
  if (careerMode && !practice) {
    const profile = careerFor(selected);
    if (profile.floor === 200 && !profile.registered) {
      profile.registered = true;
      profile.prepDay = 0;
      saveCareer(profile);
      refreshCareer();
    }
    careerMatch = towerBout(profile, masterSeat);
    round =
      profile.floor < 100
        ? 1
        : profile.floor < 200
          ? 2
          : careerMatch.challenge
            ? 4
            : 3;
  }
  reset();
  intro = reduced || practice ? 0 : 1.13;
  mode = "playing";
  $("#overlay").hidden = true;
  setScene(true);
  hud();
  toast(
    practice
      ? "TRAINING · R requests one incoming strike"
      : careerMatch
        ? `FLOOR ${careerMatch.arenaFloor} · FIGHT`
        : "ROUND " + round + " · FIGHT",
  );
};
function togglePause() {
  if (mode === "playing") {
    mode = "paused";
    releaseControls();
    showOverlay("Take a breath.", "Your match is paused.", "RESUME MATCH");
  } else if (mode === "paused") {
    mode = "playing";
    recoverSound();
    $("#overlay").hidden = true;
    last = performance.now();
  }
  $("#pause").textContent = mode === "paused" ? "▶ Resume · P" : "Ⅱ Pause · P";
}
$("#pause").onclick = togglePause;
$("#reset").onclick = () => {
  if(player?.trial)return leaveTrial();
  if(rehearsal){restoreResult();return rehearse();}
  if (!betweenBouts() && careerMatch) {
    finish("loss");
    $("#pause").textContent = "Ⅱ Pause · P";
    return;
  }
  mode = "ready";
  careerMatch = null;
  round = 1;
  runWins = 0;
  reset();
  $("#pause").textContent = "Ⅱ Pause · P";
  careerLobby();
};
$("#practice").onclick = () => {
  if (!betweenBouts()) {
    toast("Change training mode between matches.");
    return;
  }
  mode = "ready";
  careerMatch = null;
  practice = !practice;
  $("#practice").textContent = "Training: " + (practice ? "ON" : "OFF");
  reset();
  careerLobby();
};
$("#career-toggle").onclick = () => {
  if (!betweenBouts()) return;
  if($("#arena-view").hidden)$(".nav[data-view=arena]").onclick();
  careerMode = !careerMode;
  saveLobby();
  careerMatch = null;
  mode = "ready";
  practice = false;
  round = 1;
  runWins = 0;
  $("#practice").textContent = "Training: OFF";
  refreshCareer();
  reset();
  careerLobby();
};
$("#ladder").onclick = e => {
  const seat=e.target.dataset.seat;
  if(!seat||!betweenBouts()||inRing||!towerBout(careerFor(selected)).challenge)return;
  showPanel();
  $("#master-floor").value=seat;
  $("#master-floor").onchange();
  changeScene("desk");
  openService();
};
$("#master-floor").onchange = () => {
  if (!betweenBouts()) return;
  const chosen = Number($("#master-floor").value);
  if (!Number.isInteger(chosen) || chosen < 230 || chosen > 250) return;
  masterSeat = chosen;
  if (mode === "over") {
    careerMatch = null;
    mode = "ready";
  }
  reset();
  refreshCareer();
  careerLobby();
  if(traveler.room==="desk") openService();
};
$("#prep-register").onclick = () => {
  if (!betweenBouts() || !careerMode) return;
  const profile = careerFor(selected);
  if (profile.floor !== 200 || profile.registered) return;
  saveCareer({ ...profile, registered: true, prepDay: 0 });
  refreshCareer();
  careerLobby();
  if(traveler.room==="desk") openService();
  $("#career-message").textContent =
    "Registered for the 200s. You have 90 in-game days to fight.";
};
$("#prep-wait").onclick = () => {
  if (!betweenBouts() || !careerMode) return;
  const profile = careerFor(selected);
  if (profile.floor !== 200 || profile.wins === 10 || profile.master) return;
  const days = profile.registered ? Number($("#prep-days").value) : 1;
  if (!Number.isInteger(days) || days < 1 || days > PREP_DAYS) {
    $("#career-message").textContent = "Choose between 1 and 90 in-game days.";
    return;
  }
  const { next, message } = advancePreparation(profile, days);
  saveCareer(next);
  careerMatch = null;
  mode = "ready";
  reset();
  refreshCareer();
  careerLobby();
  if(traveler.room==="desk") openService();
  $("#career-message").textContent = message;
};
$("#private-training").onclick = () => {
  if(careerFor(selected).floor>=100)$("#spar").onclick();
};
for (const [key, skill] of Object.entries(SKILLS)) {
  $("#career-" + skill.id).onclick = () => {
    if (!betweenBouts()) return;
    const profile = careerFor(selected);
    const price = skill.costs[profile[key]];
    if (!price || skillLock(key, profile) || profile.jenny < price) return;
    profile.jenny -= price;
    profile[key]++;
    saveCareer(profile);
    refreshCareer();
    $("#career-message").textContent = skill.name + " learned. " + skill.effect + " in ranked bouts.";
  };
}
// Preview the next legal rank even when the wallet cannot cover it yet.
function trialOptions(tab,p){
  if(tab==="shared")return Object.entries(SKILLS).flatMap(([key,skill])=>{
    const price=skill.costs[p[key]];
    if(!price||skillLock(key,p))return [];
    return [{key,title:skill.name,price,loadout:{...p,[key]:p[key]+1}}];
  });
  if(tab!=="unique")return [];
  return specialties[selected].flatMap(([title,detail],n)=>eligible(p,n)
    ? [{key:"lesson"+n,title,detail,price:tuition[n],loadout:{...p,lessons:p.lessons|(1<<n)}}]
    : []);
}
function trialComparison(p,option){
  // Use the same values as the combat engine for both sides of a comparison.
  function stats(row){
    const f={...row,id:selected,discount:row.training*2};
    const values={
      "Dodge cost":dodgeCost(f)+" aura",
      "Ten / sec":auraRate({...f,stance:0}),
      "Ren / sec":auraRate({...f,stance:1}),
      "Zetsu / sec":auraRate({...f,stance:2})
    };
    for(let i=0;i<3;i++){
      const m=effectiveAbility(f,i);
      for(const field of ["cost","range","startup","damage","duration","cooldown","stunBonus"]){
        const unit=field==="cost"?" aura":["startup","cooldown","duration","stunBonus"].includes(field)?"s":"";
        values[m.name+" · "+(field==="stunBonus"?"extra stun":field)]=Number(m[field].toFixed(2))+unit;
      }
    }
    if(selected==="killua")values["Dodge distance"]=learned(f,1)?180:146;
    if(selected==="hisoka")values["After pull"]=learned(f,2)?"0.28s":"0.48s";
    return values;
  }
  const from=stats(p),to=stats(option.loadout);
  const changes=Object.keys(from).filter(k=>from[k]!==to[k])
    .map(k=>k+"   "+from[k]+" → "+to[k]);
  return changes.length?changes.join("\n"):"Inactive → "+option.detail;
}
function listTrials(tab){
  const field=$("#trial-skill"),old=field.value;
  field.dataset.tab=tab;
  const options=trialOptions(tab,careerFor(selected));
  field.innerHTML=options.map(o=>'<option value="'+o.key+'">'+o.title+'</option>').join("");
  field.value=options.find(o=>o.key===old)?.key||options[0]?.key||"";
  field.hidden=!options.length;
  describeTrial();
}
function selectedTrial(){
  const field=$("#trial-skill");
  return trialOptions(field.dataset.tab,careerFor(selected)).find(o=>o.key===field.value);
}
function describeTrial(){
  const p=careerFor(selected),option=selectedTrial();
  $("#try-skill").disabled=!option||$("#spar").disabled;
  $("#trial-delta").textContent=option?trialComparison(p,option):
    !p.nen?"Reach floor 100 to try Nen skills.":"No eligible upgrades. Check the tree below for requirements.";
  $("#trial-cost").textContent=option?("Purchase · "+option.price.toLocaleString()+" Jenny  ·  "+
    (p.jenny>=option.price?(p.jenny-option.price).toLocaleString()+" left":"Short by "+(option.price-p.jenny).toLocaleString())):"";
}
function applyTraining(f,loadout){
  f.lessons=loadout.lessons;
  f.discount=loadout.training*2;
  for(const stat of ["footwork","flow","breath","mastery"])f[stat]=loadout[stat];
}
$("#trial-skill").onchange=describeTrial;
$("#try-skill").onclick=()=>{
  if(!careerMode||practice||!betweenBouts()||$("#spar").disabled||$("#start").disabled)return;
  const option=selectedTrial();
  if(!option)return;
  const tab=$("#trial-skill").dataset.tab;
  $("#spar").onclick();
  if(!practice||mode!=="playing"||careerMatch)return;
  applyTraining(player,option.loadout);
  player.trial={tab,title:option.title};
  $("#leave-dojo").textContent="End trial";
  enemy.x=player.x+86;
  lessonHint="Trial · "+option.title+" · R for an incoming strike";
  toast("TRIAL · "+option.title);
  hud();
};
function leaveTrial(){
  const {tab}=player.trial;
  delete player.trial;
  returnToLobby();
  changeScene("store");
  openService();
  shopTab(tab);
  $("#career-message").textContent="Trial ended. Your skills and Jenny are unchanged.";
  $("#try-skill").focus?.();
}
function restoreLook(){
  const p=careerFor(selected);
  for(const control of SHOP_CONTROLS)populateShop(control,p);
  paintFitting();
}
$("#cancel-look").onclick=restoreLook;
// Count only a clean ascent, without repeat wins or a future disqualification.
function trainingMargin(p){
  let funds=p.jenny;
  // Initial placement is unknown. Use the shortest paying route from floor 50.
  if(p.floor===1)funds+=152;
  for(let floor=p.floor===1?50:p.floor;floor<200;floor+=10)funds+=prizeFor(floor);
  for(const [key,skill] of Object.entries(SKILLS))
    for(const cost of skill.costs.slice(p[key]))funds-=cost;
  tuition.forEach((cost,n)=>{if(!(p.lessons & (1<<n)))funds-=cost;});
  return funds;
}
function spendingNote(p,ids){
  const margin=trainingMargin(p);
  const risk=ids.filter(id=>{
    const item=SHOP_ITEMS[id];
    return item && !p.owned.includes(id) && (item.prestige||0)<=p.prestige &&
      item.price<=p.jenny && item.price>margin;
  });
  if(!risk.length)return "";
  const basis=p.floor===200?"Floor 200 pays no Jenny.":p.floor===1?
    "Assuming placement at 50 and a clean climb.":"Assuming a clean climb to floor 200.";
  return basis+" "+risk.map(id=>{
    const item=SHOP_ITEMS[id];
    return item.name+" alone would leave you "+(item.price-margin).toLocaleString()+
      " Jenny short of all remaining training.";
  }).join(" ");
}
function paintFitting(){
  const surface=$("#fitting");
  const p=careerFor(selected);
  const color=$("#career-color").value,trail=$("#career-trail").value;
  const aura=SHOP_ITEMS[color]?.color||FIGHTERS[selected].color;
  const changed=color!==p.color||trail!==p.trail;
  $("#cancel-look").disabled=!changed;
  const warning=spendingNote(p,[color,trail]);
  $("#look-budget").textContent=warning;
  $("#look-budget").hidden=!warning;
  const label=(SHOP_ITEMS[color]?.name||"Default aura")+" · "+(SHOP_ITEMS[trail]?.name||"No trail");
  $("#look-label").textContent=(changed?"Preview · ":"Equipped · ")+label;
  if(!document.createElement||!art[selected])return;
  // A static fitting uses a separate canvas and fighter. No game ticks or random draws.
  const main=ctx;
  ctx=surface.getContext("2d");
  ctx.save();
  try{
    const model=fighter(selected,315,0);
    model.auraColor=aura;
    model.stance=1;
    model.runBlend=.65;
    model.runDirection=1;
    for(const offset of [0,500]){
      ctx.save();
      ctx.translate(offset,0);
      ctx.beginPath();ctx.rect(0,0,500,260);ctx.clip();
      ctx.translate(0,-230);
      if(SHOP_ITEMS[trail]){
        for(let n=0;n<8;n++)drawTrailParticle({x:266-n*28,y:448-n*4,life:.36-n*.034,trail,color:SHOP_ITEMS[trail].color});
      }
      drawFighter(model);
      ctx.restore();
    }
  }finally{ctx.restore();ctx=main;}
}
function shopButton(control, profile) {
  const id = $(control.select).value;
  const item = SHOP_ITEMS[id];
  const button = $(control.button);
  if(id===profile[control.slot]){
    button.textContent="Equipped";
  } else if (!item || profile.owned.includes(id)) {
    button.textContent = `Equip ${control.slot === "color" ? "aura" : "trail"}`;
  } else if (item.prestige && profile.prestige < item.prestige) {
    button.textContent = `Requires ${item.prestige} prestige`;
  } else {
    button.textContent = profile.jenny<item.price ? "Need "+(item.price-profile.jenny).toLocaleString()+" more" : "Buy · "+item.price.toLocaleString()+" Jenny";
  }
  button.disabled =
    id === profile[control.slot] ||
    (!!item &&
      !profile.owned.includes(id) &&
      ((item.prestige || 0) > profile.prestige || profile.jenny<item.price));
}
function populateShop(control, profile) {
  const options = Object.entries(SHOP_ITEMS).filter(
    ([, item]) => item.slot === control.slot,
  );
  fillPicker(control.select,[[control.free,control.label],...options.map(([id,item])=>{
    const status=profile.owned.includes(id)?"Owned":item.prestige>profile.prestige?
      item.prestige+" prestige":item.price.toLocaleString()+" Jenny";
    return [id,item.name+" · "+status];
  })],profile[control.slot]);
  shopButton(control, profile);
}
for (const control of SHOP_CONTROLS) {
  $(control.select).onchange = () => {
    shopButton(control,careerFor(selected));
    paintFitting();
  };
  $(control.button).onclick = () => {
    if (!betweenBouts()) return;
    const profile = careerFor(selected);
    const id = $(control.select).value;
    const item = SHOP_ITEMS[id];
    if (id===profile[control.slot] || (id !== control.free && (!item || item.slot !== control.slot))) return;
    if (item && !profile.owned.includes(id)) {
      if ((item.prestige || 0) > profile.prestige) return;
      if (profile.jenny < item.price) {
        $("#career-message").textContent =
          `You need ${item.price.toLocaleString()} Jenny for ${item.name}.`;
        return;
      }
      profile.jenny -= item.price;
      profile.owned.push(id);
    }
    profile[control.slot] = id;
    saveCareer(profile);
    refreshCareer();
    $("#career-message").textContent = item
      ? `${item.name} equipped.`
      : `${control.label} equipped.`;
  };
}

$("#help").onclick = () => {
  if (mode === "playing") togglePause();
  audioStatus();
  $("#help-dialog").showModal();
};
$("#close-help").onclick = () => $("#help-dialog").close();
document.querySelectorAll(".nav").forEach(
  (b) =>
    (b.onclick = () => {
      if (mode === "playing") togglePause();
      showPanel();
      $(".nav.active").classList.remove("active");
      b.classList.add("active");
      $("#arena-view").hidden = b.dataset.view !== "arena";
      refreshCodex();
      $("#codex-view").hidden = b.dataset.view !== "codex";
    }),
);
const codex = [

  [
    "Ryu / 流",
    "Shift aura during combat",
    "Use F to redirect aura between striking and shielding. Gold marks attack and blue marks guard. The game uses three presets. The numerical bonuses are balance choices.",
  ],
  [
    "Ten / 纏",
    "Contain your aura",
    "Maintaining the aura around the body provides a protective foundation. In this game, Ten reduces incoming damage and recovers aura slowly.",
  ],
  [
    "Zetsu / 絶",
    "Close the aura nodes",
    "Suppressing aura speeds recovery and stops rivals starting new ranged techniques beyond 245 units. It does not stop attacks already in flight. Your guard drops and Nen attacks are disabled.",
  ],
  [
    "Ren / 練",
    "Increase your output",
    "Produce a greater amount of aura. Here, Ren strengthens attacks while steadily draining your reserve; exhaustion returns you to Ten.",
  ],
  [
    "Hatsu / 発",
    "Express your nature",
    "The personal expression of Nen through its categories. A named ability may combine several techniques and categories. It is not simply a universal special attack.",
  ],
  [
    "Six Nen categories",
    "A spectrum of affinities",
    "Enhancement, Transmutation, Conjuration, Specialization, Manipulation, and Emission. Gon is an Enhancer; Killua and Hisoka are Transmuters.",
  ],
  [
    "Risk & commitment",
    "Read the opening",
    "Jajanken requires preparation. Electricity supplies Killua’s speed and stun. Bungee Gum combines elasticity and adhesion. Costs and durations here are chosen for a playable exhibition.",
  ],
];
function moveEntries(profile){
  const stats=careerMode ? {id:selected,nen:profile.nen,lessons:profile.lessons,discount:profile.training*2,weapons:profile.floor>=200,aura:100}
    : {id:selected,nen:true,weapons:true,aura:100};
  return ABILITY_DATA[selected].map((_,i)=>{
    const a=effectiveAbility(stats,i);
    const lock=abilityAvailability(stats,i);
    const status=lock.locked ? (lock.reason==="Weapon · Floor 200"?"Weapon restriction · Floor 200":lock.reason) : "Unlocked";
    const effect=a.duration ? a.duration+"s duration" : a.range+" range · "+a.damage+" base damage";
    const upgrades=a.upgrades.length?" · "+a.upgrades.join(", "):"";
    const description=a.duration?"Move faster and recover strikes in 0.55s. Wait for protection to expire before hitting again.":a.description;
    return [a.name,a.category,`${a.cost} aura · ${a.startup.toFixed(2)}s startup · ${effect} · ${+a.cooldown.toFixed(2)}s cooldown · ${status}${upgrades}. ${description}`,"kli"[i]];
  });
}
function codexEntries(profile){
  const arts=Object.keys(disciplines).map((key,i)=>{
    const a=effectiveDiscipline(profile,key);
    const lock=careerMode&&!profile.nen?"Requires Nen · Floor "+a.unlockFloor:"Unlocked";
    return [a.name+" / "+"凝硬堅円"[i],a.zone,
      `${a.cost} aura · ${a.duration}s duration · ${a.rest}s recovery · ${lock}. ${a.hint} Leave Zetsu before channeling.`,key];
  });
  return [...moveEntries(profile),...arts,...codex];
}
function lessonButton(key,name){
  if(!key)return "";
  if($("#start").disabled)return "<small>Waiting for fighter artwork</small>";
  if(!betweenBouts())return "<small>Finish the bout to practice</small>";
  return `<button class="lesson" data-lesson="${key}" aria-label="Practice ${name}">Practice · ${key.toUpperCase()} ↗</button>`;
}
function startLesson(key){
  if(!betweenBouts() || !/^[klighbn]$/.test(key) || $("#start").disabled)return;
  showPanel();
  if($("#arena-view").hidden)$(".nav[data-view=arena]").onclick();
  $("#spar").onclick();
  if(!practice||mode!=="playing")return;
  const i="kli".indexOf(key);
  const move=i<0?disciplines[key]:effectiveAbility(player,i);
  const distance=move.range?Math.min(360,move.range*.8):88;
  enemy.x=player.x+distance;
  const tips={g:"R to read a windup",h:"J to release",b:"R to test defense",n:"R then dodge late"};
  lessonHint=key.toUpperCase()+" · "+move.name+" · "+(tips[key]||"Try it now");
  toast(lessonHint);
  hud();
}
for(const area of ["#abilities","#codex-grid"]){
  $(area).addEventListener("click",event=>{
    const button=event.target.closest("[data-lesson]");
    if(button)startLesson(button.dataset.lesson);
  });
}
function refreshCodex(){
  const profile=careerFor(selected);
  $("#codex-grid").innerHTML = codexEntries(profile)
  .map(
    (c) =>
      `<article><div class="eyebrow">${c[1]}</div><h2>${c[0]}</h2><p>${c[2]}</p>${lessonButton(c[3],c[0])}</article>`,
  )
  .join("");
}
refreshCodex();

const stances = ["Ten", "Ren", "Zetsu"],
  splits = [50, 80, 20],
  focusNames = ["Balanced", "Attack", "Guard"];
const targets = {
  gon: ["Fist", "Fingers", "Palm"],
  killua: ["Palm", "Hands", "Full body"],
  hisoka: ["Fingers", "Card", "Legs"],
};
function bias(f) {
  return f.stance === 2 ? 0 : (splits[f.focus] - 50) / 150;
}
function output(f) {
  return (f.stance === 1 ? 1.25 : 1) * (1 + bias(f)) * (f.artKey==="b" ? .7 : 1);
}
function technique(f) {
  if(f.attack?.counter)return [f.attack.damage>=20?"Heavy counter":"Counter", "Dodge · "+f.attack.t.toFixed(1)+"s"];
  if (!f.nen)
    return [
      f.rival && f.attack?.signature ? rivalSkill(f.rival).move[0] : "Hand-to-hand",
      f.rival
        ? RIVAL_STYLE[f.rival.style].label
        : `Nen unlocks at floor ${NEN_FLOOR}`,
    ];
  if (f.stance === 2) return ["Zetsu", "Suppressed"];
  if(f.attack?.ko)return ["Ko","Fist · committed"];
  if(f.artKey && !f.attack)return [disciplines[f.artKey].name,disciplines[f.artKey].zone+" "+f.artTime.toFixed(1)+"s"];
  const charge = f.attack?.kind === "ability";
  const i = charge
    ? f.attack.i
    : f.release > 0
      ? f.lastMove
      : f.god > 0
        ? 2
        : -1;
  if (i >= 0) {
    const phase = charge
      ? Math.floor(100 * (1 - f.attack.t / f.attack.total)) + "%"
      : f.god > 0 && i === 2
        ? f.god.toFixed(1) + "s"
        : "";
    const zone = f.rival
      ? rivalMoves(f.rival)[i].form === "drive" ? "Shoulder" : "Palm"
      : targets[f.id][i];
    return [movesFor(f)[i][0], zone + " " + phase];
  }
  return [
    stances[f.stance] + " · " + focusNames[f.focus],
    ["Full body", "Fists", "Torso"][f.focus],
  ];
}
function readout(w, f) {
  const [tech, zone] = technique(f),
    off = !f.nen || f.stance === 2,
    pct = attackShare(f);
  $("#" + w + "-state").textContent = f.nen
    ? stances[f.stance].toUpperCase() +
      " · " +
      Math.ceil(f.aura) +
      " / 100 · " +
      (auraRate(f)>0?"+":"")+auraRate(f)+"/s"
    : "NEN LOCKED";
  const protection=$("#"+w+"-protection");
  protection.hidden=!(f.inv>0 || f.attack?.counter || f.defenseCue);
  const cue=f.defenseCue?.label;
  protection.textContent=f.attack?.counter
    ? (cue==="BLOCKED"?"BLOCKED · "+(enWindow(f.attack)?"DODGE NOW":"DODGE SOON"):"⚠ "+counterPrompt(f.attack))
    : cue || (f.inv>0?(f.evading>0?"DODGE":"PROTECTED")+" · "+(Math.ceil(f.inv*10)/10).toFixed(1)+"s":"");
  $("#" + w + "-tech").textContent = tech;
  $("#" + w + "-target").textContent = zone;
  $("#" + w + "-split").style.width = (off ? 0 : pct) + "%";
  $("#" + w + "-panel").classList[off ? "add" : "remove"]("sealed");
  $("#" + w + "-out").textContent = !f.nen
    ? "Strike and dodge"
    : off
      ? "Recovering"
      : "Attack " + pct + "%";
  $("#" + w + "-guard").textContent = !f.nen
    ? ""
    : off
      ? "Guard down"
      : "Guard " + (100 - pct) + "%";
}
function dodgeCost(f) {
  return f.nen ? 12 - f.footwork * 2 : 0;
}
function action(k) {
  if (intro > 0) return;
  if (player.pull || enemy.pull || intermission > 0) return;
  if (
    mode === "playing" &&
    !player.nen &&
    ["q", "f", "k", "l", "i","g","h","b","n"].includes(k)
  ) {
    toast(`Nen unlocks at floor ${NEN_FLOOR}.`);
    return;
  }
  if(mode==="playing" && Object.hasOwn(disciplines,k))return channel(k);
  if(mode==="playing" && (k==="r"||k==="t") && practice && !enemy.rematch){
    if(player.stun>0||player.inv>0||player.dodge>0)return toast("Wait for recovery before repeating");
    if(enemy.attack||enemy.stun>0||enemy.pull)return;
    enemy.x=player.x+(player.x>980?-88:88);
    enemy.face=enemy.x>player.x?-1:1;
    enemy.attackCool=0;
    enemy.shove=null;
    enemy.inv=0;
    strike(enemy);
    if(enemy.attack){
      enemy.attack.t=enemy.windup=1.15;
      enemy.attack.damage=4;
      lessonHint="";
      if(k==="t"){
        enemy.attack.counter=true;
        enemy.attack.range=154;
        enemy.attack.drill=true;
        enemy.pose=1.34;
        lessonHint="Guard up · Wait for the flash, then dodge or jump";
        return toast("COUNTER · J will be blocked");
      }
      toast("DRILL · Read the windup, then counter");
    }
    return;
  }
  if (mode === "playing" && k === "f") {
    if(player.artKey==="h"||player.artKey==="b")return toast("Finish Ko or Ken before shifting aura.");
    if (player.stance === 2) {
      toast("Leave Zetsu to shift aura");
      return;
    }
    player.focus = (player.focus + 1) % 3;
    player.guardWindow=player.focus===2&&player.stance===0 ? .35 : 0;
    toast(
      [
        "Balanced · Equal distribution",
        "Attack · Deal and take 20% more",
        "Guard · Deal and take 20% less",
      ][player.focus],
    );
    return;
  }

  if (mode !== "playing" || intermission > 0) return;
  if (k === "q") {
    if(player.attack?.ko)return toast("Finish your Ko strike first.");
    clearDiscipline(player);
    player.stance = (player.stance + 1) % 3;
    if (player.stance === 2) {
      player.snare=null;
      player.attack = null;
      player.god = 0;
      player.release = 0;
      player.pose = 0;
    }
    toast(
      [
        "TEN · Contain your aura",
        "REN · Amplify your output",
        "ZETSU · Recover, but stay out of reach",
      ][player.stance],
    );
  }
  if (k === "j") strike(player);
  if (k === "k") ability(player, 0);
  if (k === "l") ability(player, 1);
  if (k === "i") ability(player, 2);
  if (
    k === " " &&
    player.inv <= 0 &&
    (!player.nen || player.aura >= dodgeCost(player)) &&
    player.stun <= 0
  ) {
    if(player.attack?.ko)clearDiscipline(player);
    player.aura -= dodgeCost(player);
    if(senses(player,enemy)&&enWindow(enemy.attack)){
      player.aura=Math.min(100,player.aura+8);
      player.attackCool=0;
      if(player.id==="killua"&&learned(player,4))player.cool[0]=0;
      toast("EN · Counter ready · +8 aura");
    }
    if(player.id==="gon"&&learned(player,2)&&player.attack?.kind==="ability"&&player.attack.i===0){
      player.cool[0]*=.5;
      player.aura=Math.min(100,player.aura+12);
      toast("FEINT · Rock recovery halved");
    }
    player.dodge = DODGE_TIME;
    player.velocityX = 0;
    player.dodgeDir = keys.has("a") ? -1 : keys.has("d") ? 1 : player.face;
    player.inv = player.evading = 0.38;
    player.attack = null;
    burst(player.x, 435 - player.y, 12, FIGHTERS[player.id].color);
  }
}
const normalize = (k) =>
  ({ ArrowLeft: "a", ArrowRight: "d", ArrowUp: "w", ArrowDown: "s" })[k] ||
  k.toLowerCase();
addEventListener("keydown", (e) => {
  if($("#help-dialog").open || $("#save-dialog").open)return;
  if(panelOpen){
    if(e.key==="Escape"){e.preventDefault();showPanel();}
    return;
  }
  if(walkKey(e))return;
  const k = normalize(e.key);
  if (
    ["a", "d", "w", "s", "j", "k", "l", "i", "q", "f", "g","h","b","n","r","t"," ", "p"].includes(k) &&
    !$("#arena-view").hidden
  ) {
    if (
      mode !== "playing" &&
      e.target.matches("button") &&
      (k === " " || k === "Enter")
    )
      return;
    e.preventDefault();
    if(!e.repeat)recoverSound();
    if (k === "p" && !e.repeat) togglePause();
    if(!e.repeat)holdControl("key:"+(e.code||e.key),k);
  }
});
function holdControl(id,k){
  if(mode==="paused" || heldInputs.has(id))return;
  heldInputs.set(id,k);
  if(!keys.has(k)){
    keys.add(k);
    action(k);
  }
}
function releaseControl(id){
  const k=heldInputs.get(id);
  if(!heldInputs.delete(id))return;
  for(const other of heldInputs.values())if(other===k)return;
  keys.delete(k);
}
function releaseControls(){
  heldInputs.clear();
  keys.clear();
}
addEventListener("keyup", (e) => releaseControl("key:"+(e.code||e.key)));
function interruptSession(){
  if(player?.trial)leaveTrial();
  stopWalking();
  releaseControls();
  cancelPreview();
  if (mode === "playing") togglePause();
}
addEventListener("blur", interruptSession);
addEventListener("pagehide", interruptSession);
// Rotation changes the touch deck layout. Require a deliberate resume.
if(window.screen?.orientation?.addEventListener)
  window.screen.orientation.addEventListener("change",interruptSession);
else addEventListener("orientationchange",interruptSession);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) interruptSession();
});
document.querySelectorAll("[data-key]").forEach((b) => {
  b.onpointerdown = (e) => {
    e.preventDefault();
    recoverSound();
    if(mode==="paused")return;
    try { b.setPointerCapture(e.pointerId); }
    catch { return; } // Never latch a hold if the pointer already disappeared.
    holdControl(e.pointerId,b.dataset.key);
  };
  b.onpointerup = (e) => {releaseControl(e.pointerId);recoverSound();};
  b.onpointercancel =
    b.onlostpointercapture =
      e => releaseControl(e.pointerId);
  b.onclick = (e) => {
    if (e.detail === 0) action(b.dataset.key);
  };
});
function strike(f) {
  if (f.pull || (f === player ? enemy : player).pull?.source === f) return;
  if (f.attackCool > 0 || f.attack || f.stun > 0) return;
  f.attackCool = f.god > 0 ? 0.55 : 0.76;
  const style = f.rival && RIVAL_STYLE[f.rival.style];
  f.windup = seasoned(f) ? .36 : style?.windup ?? (f.team ? 0.44 : 0.13);
  f.punch = 0;
  f.attack = {
    kind: "strike",
    t: f.windup,
    range: style?.range ?? 105,
    damage: style?.damage ?? (f.god > 0 ? 9 : 8),
  };
  if (f.rival && !f.nen && f.cool[0] <= 0) {
    f.attack.signature = true;
    const skill = rivalSkill(f.rival);
    f.attack.t += skill.move[4] * .24;
    f.attack.range += Math.round((skill.move[5] - 190) / 5);
    f.windup = f.attack.t;
    f.cool[0] = 6;
  }
  // Only commit Ko against a tight chain. Leaving a gap avoids this response.
  if(seasoned(f) && f.rush && f.comboTime>0 && !f.artKey &&
     f.stance!==2 && f.rests.h<=0 && f.aura>=disciplines.h.cost && player.inv<.25){
    f.artKey="h";
    f.artTime=disciplines.h.duration;
    f.rests.h=disciplines.h.rest;
    f.aura-=disciplines.h.cost;
    toast("KO · Dodge the fist");
  }
  if(f.artKey==="h"){
    f.attack.damage=23;
    f.attack.t=f.windup=.32;
    f.attack.ko=true;
  }
  f.pose = f.attack.t + 0.19;
}
function countTechnique(f,key){
  if(f!==player||!careerMatch||practice||mode!=="playing")return;
  f.rankedUses[key]=(f.rankedUses[key]||0)+1;
}
function ability(f, i) {
  if (!f.nen) return;
  if (!f.weapons && f.id === "hisoka" && !f.rival && i === 1) {
    toast("Weapons are permitted from floor 200.");
    return;
  }
  if(f.artKey==="h")return toast("Ko is primed · J to release");
  const m = effectiveAbility(f,i);
  const cost = m.cost;
  if (f.pull || (f === player ? enemy : player).pull?.source === f) return;
  if (f.cool[i] > 0 || f.attack || f.stun > 0) return;
  if (f.stance === 2) {
    if (f.team === 0) toast("Leave Zetsu to use Nen.");
    return;
  }
  if (f.aura < cost) {
    if (f.team === 0) toast("Not enough aura. Use Zetsu to recover.");
    return;
  }
  if(practice && f===player)lessonHint="";
  f.aura -= cost;
  countTechnique(f,"kli"[i]);
  const startup=m.startup+(seasoned(f) ? 0 : f.team ? .28 : 0);
  f.attack = {
    kind: "ability",
    i,
    t: startup,
    range: m.range,
    damage: m.damage,
    total: startup,
  };
  f.cool[i]=m.cooldown;
  f.pose = f.attack.total + 0.3;
  if (f.team === 0) {
    playSfx(abilityCues[f.id][i],"cast");
  }
  if (f.team === 0) toast(m.name.toUpperCase());
}
function burst(x, y, n, color) {
  for (let i = 0; i < n; i++)
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 420,
      vy: (Math.random() - 0.5) * 350,
      life: 0.35 + Math.random() * 0.35,
      color,
    });
}
// Leave placement and qualification at their established pace.
function seasoned(f){
  return f.team === 1 && !practice && (!careerMode || careerMatch?.challenge === true);
}
function evadeCharge(f,d){
  const a=player.attack;
  // After consecutive hits, anticipate the next rush as protection ends.
  const pressured=f.chain>=2 && f.comboTime>0 && d<145 && f.inv>0 && f.inv<.14 && !f.triedEscape;
  const charging=a?.kind==="ability" && a.total>=.4 && a.t<=.26 && a.range>=d && f.readAttack!==a;
  const veteran=seasoned(f);
  const floor=careerMatch?.floor||0;
  const repeated=a?.kind==="strike" && f.lastHit==="strike" && f.comboTime>0 &&
    a.t<=.09 && d<a.range && f.readAttack!==a;
  const eligible=veteran || (!practice && floor>=100 && (repeated || (charging && floor>=200)));
  if(!eligible||(!pressured&&!charging&&!repeated)||f.y>0||f.shove||f.inv>.28||f.dodge>0||
     f.aura<dodgeCost(f)||f.evadeRest>0||f.stance===2)return;
  if(pressured)f.triedEscape=true;
  if(charging||repeated)f.readAttack=a;
  const chance=veteran && (charging||pressured) ? (careerMatch?.challenge ? .80:.60) :
    veteran ? .045 : floor>=200 ? .025 : .01+(floor-100)*.00015;
  if(Math.random()>chance)return;
  f.aura-=dodgeCost(f);
  f.dodge=DODGE_TIME;
  f.inv=f.evading=.38;
  f.dodgeDir=f.face;
  f.evadeRest=2.2;
  f.reply=0;
  f.retreat=0;
  aiTimer=.2;
}
// Stepping out, jumping or dodging leaves the guard open during recovery.
function planResponse(f,kind){
  const repeated=kind==="strike" && f.lastHit==="strike" && f.comboTime>0;
  f.chain=f.comboTime>0?f.chain+1:1;
  f.comboTime=2.15;
  f.lastHit=kind;
  const pressure=f.pressure;
  const defensive=["guard","counter","master"].includes(f.rival.style);
  const chance=.17+pressure*2+(defensive ? .12 : 0)+(repeated ? .4 : 0);
  if(f.replyRest<=0 && (f.chain>=3 || Math.random()<chance)){
    f.reply=1.4+f.stun;
    f.repeatedStrike=repeated;
    f.retreat=0;
    // Heavy punishes become gradually more common, never a guaranteed response.
    const heavyChance=Math.min(.84,Math.max(0,(pressure-.048)*10));
    f.heavy=repeated && Math.random()<heavyChance;
    aiTimer=f.stun;
  }else{
    f.retreat=.32+Math.random()*.22;
    aiTimer=Math.max(f.stun,.46+Math.random()*.25-pressure);
  }
}
// A defensive rival can sell a shoulder fake after a string of landed jabs.
// Decide from past hits only. Never shorten the final dodge window.
function delayCounter(f){
  return !practice && careerMode && careerMatch?.floor>=100 &&
    f.repeatedStrike && f.chain>=2 && !f.heavy &&
    ["guard","counter","master"].includes(f.rival?.style) && Math.random()<.32;
}
function respond(f,d){
  if(f.reply<=0 || f.pull || f.stun>0 || f.attack)return false;
  if(d>150 || f.y>0 || f.knockdown>0 || boutElapsed<2.45)return false;
  // Vary the answer to sustained pressure. A normal strike can be interrupted.
  if(careerMatch?.challenge && f.attackCool<=0 && d<106 && (f.rush || Math.random()<.5)){
    f.reply=0;
    f.replyRest=1.5;
    strike(f);
    aiTimer=.99;
    return true;
  }
  const feint=delayCounter(f);
  const wind=.57-f.pressure+(feint ? .18 : 0);
  f.stance=0;
  f.focus=0;
  f.reply=0;
  f.chain=0;
  f.windup=wind;
  f.attack={kind:"strike",counter:true,feint,t:wind,range:154,damage:f.heavy?20:12};
  f.pose=wind+.19;
  f.replyRest=2.65-f.pressure*5;
  aiTimer=wind+(seasoned(f) ? .38 : 1);
  toast(feint?"DELAYED COUNTER · Wait for DODGE NOW":f.heavy?"HEAVY COUNTER · Dodge or jump":"COUNTER · Dodge or step away");
  return true;
}
function attackName(f,a){
  if(a.kind==="ability")return movesFor(f)[a.i][0];
  if(a.signature && f.rival)return rivalSkill(f.rival).move[0];
  if(a.counter)return a.damage>=20?"Heavy counter":"Counter";
  return a.ko?"Ko strike":f.god>0?"Godspeed strike":"Strike";
}
function defended(b,label){
  if(b===enemy)noteMiss(label);
  b.defenseCue={label,time:label==="PROTECTED"?Math.min(b.inv,.46):.46};
  if(label==="BLOCKED")playSfx("block");
  return false;
}
function resultDetails(forced,win,draw){
  const victor=win?player:enemy, loser=win?enemy:player;
  const method=forced?"Forfeit":draw?"Time expired":loser.hp<=0?"Knockout":
    victor.score>=pointLimit()?"Technical knockout":player.score===enemy.score?"Health decision":"Points decision";
  const ending=!forced&&!draw&&(loser.hp<=0||victor.score>=pointLimit())?victor.lastContact:null;
  const score=careerMatch?.floor===1?"Placement":"You "+player.score+"–"+enemy.score+" Rival";
  const hp=Math.ceil(player.hp/player.maxHp*100);
  const seconds=Math.floor(boutElapsed+1e-9);
  return {method,seconds,summary:score+"  ·  "+hp+"% HP  ·  "+Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0"),
    decisive:ending?(win?"You":"Rival")+" · "+ending:""};
}
function strikeContactHeight(a,b){
  const center=366-b.y;
  if(a.id!=="killua" || a.rival || a.y<=0)return center;
  // The fully extended boot follows the hip in the 0.87-scale cel rig.
  // Keep the spark inside the defender's silhouette as the kick descends.
  const boot=470-a.y+.87*(hunterHip(a,false)+15);
  return center+Math.max(-42,Math.min(55,boot-center))*ease(a.y/32);
}
function hit(a, b, damage, kind, power = output(a), contact) {
  if (kind !== "projectile" && Math.abs(a.y - b.y) > 110)return defended(b,"EVADED");
  if (b.attack?.counter) {
    burst(b.x+b.face*33,366-b.y,6,"#ffc65a");
    return defended(b,"BLOCKED");
  }
  if(b.inv>0)return defended(b,b.evading>0?"DODGED":"PROTECTED");
  const interrupted=b.attack?.kind==="ability";
  a.lastContact=contact?.name || a.resolvingName || (kind==="strike"?"Strike":"Nen");
  b.defenseCue=null;
  const amount =
    damage *
    power *
    (a.artKey==="g" && b.attack && kind==="strike" ? 1.25 : 1) *
    (b.artKey==="h" ? 1.5 : (1 + bias(b)) * (b.artKey==="b" ? .5 : 1)) *
    (b.nen ? (b.stance === 0 ? 0.78 : b.stance === 2 ? 1.55 : 1) : 1);
  b.hp = Math.max(0, b.hp - amount);
  const critical = damage >= 20;
  const down = careerMatch?.floor > 1 && b.hp > 0 && amount >= 23;
  a.score += (critical ? 2 : 1) + (down ? 1 : 0);
  if ((critical || down) && b.hp > 0 && a.score < pointLimit())
    reactCrowd(
      "hit",
      down ? "Crowd cheers · Knockdown" : "Crowd cheers · Critical hit",
    );
  b.stun = down ? 0.65 : kind === "electric" ? 0.72 : 0.22;
  if (down) b.knockdown = 0.65;
  // Godspeed shortens the attacker's recovery only. A clean hit always
  // leaves the defender the same opportunity to reposition.
  b.inv = b.team ? .92 : 1.18;
  if (!practice) enemy.retreat = Math.max(enemy.retreat, b.team ? 0.84 : 1.08);
  if(b.rival && !practice && careerMatch?.floor>1)planResponse(b,kind);
  else if (b.team) aiTimer = Math.max(aiTimer, 1.18);
  if(seasoned(b)){
    b.rush=b.lastContactTime!=null && boutElapsed-b.lastContactTime<1.08;
    b.lastContactTime=boutElapsed;
    if(b.rush && b.stun>.5 && b.aura>=dodgeCost(b) && !(b.evadeRest>0)){
      b.reply=0;
    }
    if(!b.rival){
      b.chain=b.comboTime>0?b.chain+1:1;
      b.comboTime=2.15;
    }
    b.triedEscape=false;
    b.retreat=0;
    aiTimer=b.stun;
  }
  if (b.attack?.kind === "strike") b.attack = null;
  if(b.artKey==="h")clearDiscipline(b);
  if(b.nen && b.stance===0 && b.focus===2 && b.guardWindow>0 && !b.artKey){
    b.aura=Math.min(100,b.aura+5);
    b.guardWindow=0;
    if(!b.team)toast("TEN · Timed guard · +5 aura");
  }
  const direction = contact?.direction ?? a.face;
  const x = contact?.x ?? b.x - direction * 20;
  const y = contact?.y ?? (kind==="strike" ? strikeContactHeight(a,b) : 366-b.y);
  if (critical || down || b.hp <= 0) {
    cracks.push({x:b.x,size:down || !b.hp ? 1.3 : .85,age:0,air:b.y>0?b:null});
    if (cracks.length > 9) cracks.shift();
    if (!reduced && critical) impactShot = {x,age:0};
  }
  b.impact = 0.23;
  b.impactDirection = direction;
  b.dodge = 0;
  if (kind !== "gum") {
    const distance = critical ? 87 : 41;
    b.shove = {
      time: 0,
      distance: Math.max(85, Math.min(1115, b.x + direction * distance)) - b.x,
      duration: critical ? 0.23 : 0.16,
    };
  }
  if (kind === "strike") {

    a.punch = 0.176;
    a.lunge = 0.17;
    a.lungeDistance = Math.max(2, Math.min(47, Math.abs(b.x - a.x) - 61));
  }
  playSfx(critical || down?"heavy":"punch");
  if (!reduced) hitPause = Math.max(hitPause, critical ? 0.055 : 0.031);
  b.pose = b.punch = 0;
  if (b.attack && b.attack.kind === "ability") {
    b.attack = null;
    if (b.team === 0){noteMiss("INTERRUPTED");toast("CHARGE INTERRUPTED");}
  }
  burst(x, y, critical ? 19 : 11, auraColor(a));
  shake = reduced ? 0 : critical ? 5 : 2;
  effects.push({
    kind: "hit",
    x,
    y,
    direction,
    critical,
    damage: Math.round(amount),
    interrupted,
    duration: 0.69,
    life: 0.69,
    color: auraColor(a),
    text: practice || careerMatch?.floor===1 ? (critical?"CRITICAL HIT":"CLEAN HIT") : down
      ? `${critical ? "CRITICAL +2" : "CLEAN +1"} · DOWN +1`
      : critical
        ? "CRITICAL HIT +2"
        : "CLEAN HIT +1",
  });
  return true;
}
function resolve(f, a) {
  f.resolvingName=attackName(f,a);
  const before=player.hp;
  try {return resolveAction(f,a);}
  finally {
    f.resolvingName=null;
    if(practice && a.drill){
      lessonHint=player.hp<before?"Hit · T to retry, dodge later":"Avoided · J to punish or T to repeat";
      toast(lessonHint);
    }
  }
}
function resolveAction(f, a) {
  if(f===enemy && careerMatch && !practice && f.rival===careerMatch.rival &&
     (a.signature || (a.kind==="ability" && a.i===0)))careerMatch.sawPrimary=true;
  const target = f === player ? enemy : player;
  const dist = Math.abs(f.x - target.x);
  const forward = (target.x - f.x) * f.face > 0;
  if (a.kind === "strike") {
    if(a.counter){
      f.retreat=seasoned(f) ? .36 : .68;
      f.inv=0;
      f.attackCool=.8;
    }
    f.punch = 0.23;
    if(a.ko)clearDiscipline(f);
    if (!a.signature) {
      if (dist < a.range && forward) hit(f, target, a.damage, "strike");
      else if(f===player && dist>=a.range)noteMiss("RANGE");
      return;
    }
    const skill = rivalSkill(f.rival);
    if (skill.form === "sweep" && target.y > 34) return defended(target,"EVADED");
    if (dist < a.range && forward && hit(f, target, a.damage, "strike"))
      applyCondition(f, target, skill);
    return;
  }
  f.release = 1;
  f.lastMove = a.i;
  if (f.rival) {
    resolveRivalMove(f, target, a, dist, forward);
    return;
  }
  const id = f.id,
    i = a.i;
  if(!f.team)playSfx(abilityCues[id][i],"release");
  colorEffect(
    f,
    a,
    target,
    dist < a.range &&
      forward &&
      target.inv <= 0 && !target.attack?.counter &&
      Math.abs(f.y - target.y) <= 110,
  );
  if (id === "killua" && i === 2) {
    f.god = effectiveAbility(f,2).duration;
    burst(f.x, 365 - f.y, 24, "#95edff");
    return;
  }
  if ((id === "gon" && i === 2) || (id === "hisoka" && i === 1)) {
    projectiles.push({
      x: f.x + f.face * 46,
      y: 365 - f.y,
      dir: f.face,
      owner: f, name:f.resolvingName,
      power: output(f),
      damage: a.damage,
      life: 1.5,
      card: id === "hisoka",
    });
    return;
  }
  if(f===player && dist>=a.range)noteMiss("RANGE");
  if (id === "hisoka" && i === 2) {
    if(learned(f,4))f.snare={x:f.x,time:4};
    f.x = Math.max(
      85,
      Math.min(1115, f.x + f.face * Math.min(learned(f,1)?210:170, Math.max(0, dist - 65))),
    );
  }
  if (dist < a.range && forward) {
    if (id === "hisoka" && i === 0) {
      if (hit(f, target, a.damage, "gum")) {
        target.pull = { source: f, origin: target.x, side: f.face, t: 0 };
        target.stun = 0.52;
        f.retreat = 0;
        f.attackCool = learned(f,2) ? .28 : .48;
      }
    } else if(hit(f,target,a.damage,id==="killua"?"electric":"nen") && i===0){
      if(id==="gon"&&learned(f,4))f.aura=Math.min(100,f.aura+10);
      if(id==="killua")target.stun+=effectiveAbility(f,0).stunBonus-.72;
    }
  }
}
function applyCondition(f, target, skill) {
  const direction = Math.sign(target.x - f.x) || f.face;
  const shove = (who, distance) => {
    const end = Math.max(85, Math.min(1115, who.x + distance));
    who.shove = { time: 0, distance: end - who.x, duration: .23 };
  };
  if (skill.form === "hook" && skill.condition !== "push")
    shove(target, -direction * Math.max(0, Math.abs(target.x-f.x)-64));
  switch (skill.condition) {
    case "launch":
      target.y = Math.max(.1, target.y);
      target.vy = 370;
      break;
    case "bind":
      target.stun = Math.max(target.stun, .48);
      break;
    case "vault":
      shove(f, -direction * 125);
      break;
    case "slow":
      target.slow = 1.5;
      break;
    case "push":
      shove(target, direction * 132);
      break;
    case "break":
      if (target.nen) target.aura = Math.max(0, target.aura - 8);
      else target.stun += .1;
      break;
  }
  toast(skill.move[0] + " · " + (skill.condition === "break" && !target.nen ? "Guard stagger" : CONDITIONS[skill.condition]));
}
function resolveRivalMove(f, target, attack, dist, forward) {
  const skill = rivalMoves(f.rival)[attack.i];
  const { form } = skill;
  const speed = { dart: 540, wave: 385, orbit: 425 }[form];
  const rush = form === "drive" || form === "step";
  effects.push({
    kind: speed ? "rival-cannon" : rush ? "rival-ram" : "rival-lance",
    form, reach: attack.range, from: f, x: f.x, y: (form === "sweep" ? 440 : 367) - f.y,
    face: f.face, duration: .42, life: .42,
  });
  if (speed) {
    const y = (form === "wave" ? 424 : 365) - f.y;
    projectiles.push({
      x: f.x + f.face * 46, y, baseY: y, skill, age: 0,
      dir: f.face, owner: f, power: output(f), damage: attack.damage,
      life: attack.range / speed, speed,
    });
    return;
  }
  if ((!forward && form !== "blast") || dist >= attack.range) return;
  if (form === "sweep" && target.y > 34) return defended(target,"EVADED");
  if (rush && Math.abs(f.y-target.y) <= 110)
    f.x += f.face * Math.min(form === "drive" ? 150 : 100, Math.max(0, dist-80));
  if (hit(f, target, attack.damage, "nen")) applyCondition(f, target, skill);
}
// Effect positions are in arena space. Projectiles and the gum tether use live combat positions.
function colorEffect(f, a, target, connected) {
  const cue=abilityCues[f.id][a.i];
  const kind=cue==="godspeed"?"speed":cue;
  const duration = kind === "gum" ? 0.5 : kind === "speed" ? 0.72 : 0.43;
  const end = connected ? target.x : f.x + f.face * Math.min(a.range, 310);
  effects.push({
    kind,
    from: f,
    to: target,
    x: f.x,
    y: 371 - f.y,
    end,
    ty: 370 - target.y,
    face: f.face,
    connected,
    duration,
    life: duration,
  });
}
function glow(x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, "#fffffa");
  g.addColorStop(0.24, color);
  g.addColorStop(1, "transparent");
  ellipse(x, y, r, r, g);
}
function arcLight(x, y, X, Y, seed, width = 3) {
  const points = [[x, y]],
    p = reduced ? 0 : Math.floor(clock * 18);
  for (let j = 1; j < 11; j++) {
    const a = j / 11,
      n = Math.sin(j * 39 + seed + p * 7) * Math.sin(a * Math.PI);
    points.push([
      x + (X - x) * a + 14 * n,
      y +
        (Y - y) * a +
        11 * Math.cos(j * 17 + p + seed) * Math.sin(a * Math.PI),
    ]);
  }
  points.push([X, Y]);
  ctx.save();
  ctx.shadowBlur = 13;
  ctx.shadowColor = "#289fff";
  for (const [c, w] of [
    ["#318dff", width * 2.4],
    ["#c3fcff", width],
    ["white", width * 0.54],
  ]) {
    ctx.beginPath();
    for (const v of points) ctx.lineTo(...v);
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.stroke();
  }
  ctx.restore();
}
function ring(x, y, w, h, color, size = 3) {
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = size;
  ctx.stroke();
}
function gum(x, y, X, Y, bend, width) {
  ctx.save();
  ctx.shadowBlur = 10;
  ctx.shadowColor = "#fb219e";
  for (const [c, w, offset] of [
    ["#ad186e", width + 3, 0],
    ["#ff66bd", width, 0],
    ["#ffd4f2", width * 0.28, -width * 0.2],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x, y + offset);
    ctx.quadraticCurveTo(
      (x + X) * 0.5,
      (y + Y) * 0.5 + bend + offset,
      X,
      Y + offset,
    );
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    ctx.stroke();
  }
  ctx.restore();
}
const gumHands=new WeakMap();
function drawCharge(f,wrist) {
  const { i, t, total } = f.attack,
    q = 1 - t / total;
  ctx.save();
  if (f.id === "gon") {
    // Track the hand at the end of the rotating arm.
    const x = -3 - 31 * q,
      y = -72 + 9 * q,
      r = 8 + 24 * q * q;
    const color = ["#ff9c14", "#e7ff67", "#ffda56"][i];
    ctx.globalCompositeOperation = "lighter";
    glow(x, y, r * 2.3, color);
    for (let n = 0; n < (reduced ? 4 : 18); n++) {
      const a = n * 2.4 + q * 2,
        dist = r + ((n * 19 + 140 - q * 140) % 78);
      const dx = Math.cos(a),
        dy = Math.sin(a);
      path(
        [
          [x + dx * dist, y + dy * dist],
          [x + dx * dist - dy * 3, y + dy * dist + dx * 3],
          [x + dx * (dist + 14 + 16 * q), y + dy * (dist + 14 + 16 * q)],
        ],
        color,
        null,
      );
    }
    ctx.translate(x, y);
    ctx.rotate(q * 6);
    ring(0, 0, r + 12, r * 0.55, color, 2);
    ctx.rotate(1.65);
    ring(0, 0, r + 10, r * 0.67, "#fff7ca", 2);
    ellipse(0, 0, r, r, color);
    ellipse(0, 0, r * 0.72, r * 0.72, "white");
  } else if (f.id === "killua") {
    for (let n = 0; n < 3; n++)
      arcLight(-25 + n * 24, -162, 40, -89, n * 11, 1 + q);
    if (i === 1) arcLight(40, -90, 72, -260 * q - 90, 4);
    glow(42, -90, 24 + 22 * q, "#6beaff");
  } else {
    const target = f === player ? enemy : player;
    if (i === 0) {
      const length = Math.min(380, Math.abs(target.x - f.x)),
        u = q * q * (3 - 2 * q);
      const start = wrist?.x ?? Math.min(91, length * 0.68), startY=wrist?.y ?? -150;
      const X = start + (length - start) * u,
        Y = startY + (f.y - target.y -108 - startY) * u;
      gum(start, startY, X, Y, (1 - u) * 56 * Math.sin(q * 8), 12 - 8 * u);
      glow(X, Y, 17, "#ff58b2");
    } else if (i === 1) {
      for (let j = -1; j < 2; j++) {
        ctx.save();
        ctx.translate(35, -100);
        ctx.rotate(j * q * 0.6);
        ctx.fillStyle = "white";
        ctx.fillRect(-8, -32, 16, 28);
        ctx.fillStyle = "#db0d69";
        ctx.fillText("♦", 0, -12);
        ctx.restore();
      }
    } else gum(-6, -20, -95 * q, -9, 22, 8);
  }
  ctx.restore();
}
function drawRelease(e) {
  const q = Math.min(1, 1 - e.life / e.duration),
    k = e.kind;
  if (k.startsWith("rival-")) {
    drawRivalRelease(e);
    return;
  }
  ctx.save();
  if (k === "gum") {
    const point=gumHands.get(e.from);
    const hand=point && ctx.getTransform().inverse().transformPoint(point);
    const x=hand?.x ?? e.from.x + e.face * Math.min(91, Math.abs(e.to.x-e.from.x)*.68);
    const y=hand?.y ?? 324-e.from.y;
    const X = e.connected ? e.to.x : e.end + (x - e.end) * q,
      Y = e.connected ? 370 - e.to.y : y + 32 * q;
    const bend = q < 0.25 ? 3 : Math.sin(q * 12) * q * 39;
    gum(x, y, X, Y, bend, 4 + 8 * q);
    gum(x, y + 4, X, Y - 7, -bend * 0.7, 2);
    if (e.connected) {
      glow(X, Y, 25, "#ff4fbb");
      ring(X, Y, 28, 10, "#ff89d7", 4);
    }
  } else if (k === "bolt") {
    const x = e.end,
      y = e.connected ? e.ty : e.y;
    for (let j = -1; j <= 1; j++)
      arcLight(x + 70 * j, 64, x, y, j * 13, j === 0 ? 7 : 2);
    glow(x, y, 73, "#80edff");
    ring(x, y + 75, 110 * q, 23 * q, "#a3f8ff");
  } else {
    ctx.translate(e.x, e.y);
    ctx.scale(e.face, 1);
    if (k === "rock") {
      const x = 65 + q * 45;
      glow(x, 0, 84 * (1 - q) + 18, "#ff9418");
      ring(x, 0, 14 + 36 * q, 20 + 92 * q, "#ffde70", 5);
      for (let n = 0; n < 12; n++) {
        let a = (n * Math.PI) / 6;
        line(
          x + Math.cos(a) * 26,
          Math.sin(a) * 26,
          x + Math.cos(a) * (41 + 76 * q),
          Math.sin(a) * (41 + 76 * q),
          "#fff4a6",
          3,
        );
      }
    } else if (k === "scissors") {
      ctx.translate(48, 0);
      ctx.rotate(-0.86 + 1.7 * q);
      ctx.shadowBlur = 22;
      ctx.shadowColor = "#a4ff2e";
      for (let j of [-1, 1])
        path(
          [
            [0, 0],
            [34, 15 * j],
            [146, 31 * j],
            [28, 4 * j],
          ],
          "#fcffce",
          "#bffd46",
          2,
        );
    } else if (k === "paper")
      ring(56, 0, 15 + 24 * q, 20 + 46 * q, "#ffda48", 4);
    else if (k === "speed") {
      ring(0, 93, 154 * q, 32 * q, "#69deff", 5);
      for (let j = 0; j < 5; j++)
        arcLight(
          0,
          -10,
          Math.cos(j * 1.257) * 125,
          Math.sin(j * 1.257) * 110,
          j,
        );
    } else if (k === "palm") {
      for (let n = 0; n < 5; n++)
        arcLight(28, -3, Math.abs(e.end - e.x), -34 + n * 17, 3 * n);
      glow(60, 0, 48, "#60ecff");
    } else if (k === "recoil") {
      gum(-50, 72, (e.from.x - e.x) * e.face, 60, 58 * q, 10 * (1 - q) + 2);
      for (let j = 0; j < 5; j++)
        line(10, -50 + j * 23, 130 * (1 - q), -60 + j * 23, "#ff8cda", 3);
    } else if (k === "card") ring(46, 0, 34 * q, 34 * q, "#ff79c1", 2);
  }
  ctx.restore();
}
function updateFighter(f, dt) {
  for(const k in f.rests)f.rests[k]=Math.max(0,f.rests[k]-dt);
  if(f.artKey){
    f.artTime=Math.max(0,f.artTime-dt);
    if(f.stance===2||(!f.artTime&&!f.attack?.ko))clearDiscipline(f);
  }
  if(f.snare){
    f.snare.time-=dt;
    if(f.snare.time<=0)f.snare=null;
    else if(enemy.y<20 && enemy.inv<=0 && Math.abs(enemy.x-f.snare.x)<46){
      enemy.slow=1.5;
      burst(enemy.x,462,12,auraColor(f));
      f.snare=null;
      toast("GUM TRAP · Rival slowed");
    }
  }
  f.retreat = Math.max(0, f.retreat - dt);
  if (f.shove) {
    const shove = f.shove;
    const progress = (t) =>
      1 - Math.pow(1 - Math.min(t / shove.duration, 1), 3);
    const before = progress(shove.time);
    shove.time += dt;
    f.x += shove.distance * (progress(shove.time) - before);
    if (shove.time >= shove.duration) f.shove = null;
  }
  if (f.pull) {
    const p = f.pull;
    p.t += dt;
    const u = Math.min(1, Math.max(0, (p.t - 0.09) / 0.39));
    const end = Math.max(85, Math.min(1115, p.source.x + p.side * 90));
    f.x =
      p.origin +
      (end - p.origin) * (u * u * (3 - 2 * u)) +
      p.side * 12 * Math.sin(u * Math.PI * 2);
    if (u >= 1) f.pull = null;
  }
  for (const ghost of f.ghosts) ghost.life -= dt;
  f.ghosts = f.ghosts.filter((g) => g.life > 0);
  if (
    f.god > 0 &&
    !reduced &&
    (!f.ghosts.length || f.ghosts.at(-1).life < 0.19)
  )
    f.ghosts.push({ x: f.x, y: f.y, face: f.face, life: 0.23 });
  if(f.defenseCue && (f.defenseCue.time-=dt)<=0)f.defenseCue=null;
  if(f.evadeRest>0)f.evadeRest=Math.max(0,f.evadeRest-dt);
  const previousDodge = f.dodge;
  f.attackCool = Math.max(0, f.attackCool - dt);
  f.cool = f.cool.map((c) => Math.max(0, c - dt));
  for (const key of [
    "reply", "replyRest", "comboTime",
    "guardWindow",
    "stun",
    "inv", "evading",
    "pose",
    "dodge",
    "god",
    "release",
    "punch",
    "landing",
    "knockdown",
    "impact",
    "lunge",
  ])
    f[key] = Math.max(0, f[key] - dt);
  f.slow = Math.max(0, (f.slow || 0) - dt);
  if (!f.nen) f.aura = 0;
  else if (f.stance === 1) {
    f.aura = Math.max(0, f.aura + dt*auraRate(f));
    if (f.aura === 0) {
      f.stance = 0;
      if(f.attack?.ko)f.attack=null;
      clearDiscipline(f);
      if(!f.team)toast("REN · Reserve depleted · Ten restored");
    }
  } else {
    const rate = auraRate(f);
    f.aura = Math.min(100, f.aura + dt * rate);
  }
  if (f.y > 0 || f.vy > 0) {
    f.vy -= 1250 * dt;
    f.y = Math.max(0, f.y + f.vy * dt);
    if (f.y === 0) {
      f.vy = 0;
      f.landing = 0.19;
    }
  }
  if (previousDodge > 0) {
    const glide = (left) => ease(1 - left / DODGE_TIME);
    f.x +=
      (f.dodgeDir || f.face) * (f.id==="killua"&&learned(f,1)?180:146) * (glide(f.dodge) - glide(previousDodge));
  }
  if (f.attack) {
    f.attack.t -= dt;
    if (f.attack.t <= 0) {
      const attack = f.attack;
      f.attack = null;
      resolve(f, attack);
    }
  }
  f.x = Math.max(85, Math.min(1115, f.x));
}
// Advance the run cycle by distance and ease the pose into and out of it.
function stepDistance(f) {
  return f.rival ? 55*f.rival.build : {gon:72,hisoka:82,killua:54}[f.id];
}
function animateRun(f, velocity, dt) {
  const speed = Math.abs(velocity);
  const target = f.y > 0 || speed < 3 ? 0 : Math.min(1, .42 + speed / 360);
  const blend = 1 - Math.exp(-dt * (target > f.runBlend ? 16 : 20));
  f.runBlend += (target - f.runBlend) * blend;
  f.runDirection += (Math.sign(velocity) - f.runDirection) * blend;
  if (target) {
    // One half-cycle per footfall. Slow approaches use shorter steps.
    const length = stepDistance(f) * Math.max(.62,target);
    f.walk += Math.PI * speed * dt / length;
  }
  if (f.trail && f.trail !== "none" && (speed > 70 || f.dodge > 0)) {
    f.trailClock -= dt;
    if (f.trailClock <= 0) {
      f.trailClock = reduced ? 0.13 : 0.045;
      particles.push({
        x:
          f.x -
          (Math.sign(velocity) || f.dodgeDir || f.face) *
            (16 + (f.dodge > 0 ? 18 : 0)),
        y: 453 - f.y,
        vx: -(Math.sign(velocity) || f.face) * 39,
        vy: -25,
        life: 0.36,
        trail: f.trail,
        color: SHOP_ITEMS[f.trail].color,
      });
    }
  } else f.trailClock = 0;
}
function tick(dt, renderHud = true) {
  if (mode === "paused") return;
  clock += dt;
  if (toastTime > 0) {
    toastTime -= dt;
    if (toastTime <= 0) $("#toast").textContent = "";
  }
  if (mode !== "playing") return;
  if (intermission > 0) {
    intermission = Math.max(0, intermission - dt);
    if (intermission === 0) toast(`ROUND ${boutRound} · FIGHT`);
    if (renderHud) hud();
    return;
  }
  if (!practice) {
    time = Math.max(0, time - dt);
    boutElapsed += dt;
  }
  let playerSpeed = 0;
  let enemySpeed = 0;
  updateFighter(player, dt);
  updateFighter(enemy, dt);
  player.face = enemy.x >= player.x ? 1 : -1;
  enemy.face = -player.face;
  let move = (keys.has("d") ? 1 : 0) - (keys.has("a") ? 1 : 0);
  if (player.stun <= 0 && !enemy.pull) {
    if (player.dodge <= 0) {
      playerSpeed =
        move *
        FIGHTERS[player.id].speed * (player.artKey==="b" ? .7 : 1) * (player.slow > 0 ? .72 : 1) *
        (player.god > 0 ? 1.55 : 1) *
        (player.attack?.kind === "ability" ? 0.28 : 1);
    }
    if (keys.has("w") && player.y === 0 && !player.attack) {
      player.vy = 540;
      player.y = 0.1;
    }
    if (keys.has("j")) strike(player);
  }
  if (!practice || enemy.rematch) {
    aiTimer -= dt;
    const d = Math.abs(player.x - enemy.x);
    const rival = enemy.rival;
    const style = rival && RIVAL_STYLE[rival.style];
    const rawRange = style?.range ?? 104;
    const pressure = enemy.pressure || 0;
    const primary = rival && rivalSkill(rival).move;
    // Zetsu obscures distant targeting, but nearby opponents still see the fighter.
    const hiddenAtRange=player.nen && player.stance===2 && d>245;
    const ranged = !hiddenAtRange && primary && primary[5] > 410 && enemy.cool[0] <= 0;
    if(!player.pull && !enemy.pull && enemy.stun<=0 && !enemy.attack)evadeCharge(enemy,d);
    if(!player.pull && enemy.dodge<=0)respond(enemy,d);
    if (enemy.dodge<=0 && enemy.stun <= 0 && !enemy.attack && !player.pull && !enemy.pull) {
      // Open at walking speed, hold space between exchanges, then commit.
      const recovery = enemy.retreat > 0 || enemy.stance === 2;
      const spacing =
        ranged && enemy.aura >= primary[3]
          ? 310
          : rival?.style === "counter" && player.attack
            ? rawRange - 8
            : aiTimer > 0.85
              ? rival?.style === "guard"
                ? 165
                : 205
              : rawRange - 12;
      const dir = recovery
        ? d < 305
          ? -1
          : 0
        : d > spacing
          ? 1
          : d < spacing - 50
            ? -1
            : 0;
      const speed = recovery ? 166 : boutElapsed < 1.5 ? 54 : 94 + round * 10;
      enemySpeed =
        dir *
        enemy.face *
        speed *
        (style?.speed ?? 1) * (1 + pressure) * (enemy.slow>0 ? .72 : 1) *
        (enemy.god > 0 ? 1.38 : 1);

      if (aiTimer <= 0 && enemy.retreat <= 0 && !(enemy.reply>0 && boutElapsed<2.45)) {
        enemy.focus = enemy.nen
          ? rival?.style === "guard" || enemy.hp < 35
            ? 2
            : round > 1 && d < 130
              ? 1
              : 0
          : 0;
        enemy.stance = !enemy.nen
          ? 0
          : enemy.aura < (seasoned(enemy)?8:18)
            ? 2
            : Math.random() < 0.16
              ? 1
              : 0;
        if (enemy.stance === 2) {
          enemy.god = 0;
          enemy.release = 0;
          aiTimer = 1.4;
        } else {
          const options = movesFor(enemy)
            .map((m, i) => ({ m, i }))
            .filter(
              ({ m, i }) =>
                enemy.nen && !hiddenAtRange &&
                enemy.cool[i] <= 0 &&
                enemy.aura >= m[3] &&
                (m[5] >= d || !m[5]),
            );
          if (
            d < rawRange &&
            (!options.length || (seasoned(enemy) && (enemy.inv<.45 || player.attack)) || Math.random() < (ranged ? 0.32 : 0.62))
          )
            strike(enemy);
          else if (options.length && d < 410) {
            const signatureReady = rival && options[0].i === 0;
            const closing = rival?.style === "master" && enemy.cool[0] <= 0 &&
              enemy.aura >= primary[3] && d > primary[5] && d > rawRange;
            if (!closing) {
              const choice = signatureReady ? options[0] : options[Math.floor(Math.random() * options.length)];
              ability(enemy, choice.i);
            }
          }
          aiTimer = enemy.attack
            ? enemy.attack.t +
              (seasoned(enemy) ? 1.5 : style?.rest ?? 1.95) * (1 - pressure) +
              Math.random() * 0.7 -
              (round - 1) * 0.18
            : 0.22;
        }
      }
    }
  }
  const startX = [player.x, enemy.x];
  for (const [f, speed] of [
    [player, playerSpeed],
    [enemy, enemySpeed],
  ]) {
    if (
      f.stun > 0 ||
      f.pull ||
      f.dodge > 0 ||
      (f === player && enemy.pull) ||
      (f === enemy && player.pull)
    ) {
      f.velocityX = 0;
    } else {
      const response = speed === 0 ? 34 : 24;
      f.velocityX += (speed - f.velocityX) * (1 - Math.exp(-dt * response));
      f.x += f.velocityX * dt;
    }

  }
  player.x = Math.max(85, Math.min(1115, player.x));
  enemy.x = Math.max(85, Math.min(1115, enemy.x));
  if (Math.abs(player.x - enemy.x) < 53 && Math.abs(player.y - enemy.y) < 65) {
    const mid = (player.x + enemy.x) / 2;
    player.x = mid - player.face * 27;
    enemy.x = mid + player.face * 27;
  }
  for (const f of [player,enemy]) {
    const dx = f.x-startX[f.team];
    const travel = Math.sign(dx)===Math.sign(f.velocityX) ? Math.min(Math.abs(dx),Math.abs(f.velocityX)*dt) : 0;
    animateRun(f,dt>0 ? Math.sign(dx)*travel/dt : 0,dt);
  }
  for (const p of projectiles) {
    const previousX = p.x;
    if (p.skill?.form === "orbit") {
      p.age += dt;
      p.y = p.baseY - 65 * Math.sin(p.age * 9);
    }
    p.x += p.dir * (p.speed ?? 560) * dt;
    p.life -= dt;
    const t = p.owner === player ? enemy : player;
    if (
      Math.min(previousX, p.x) <= t.x + 35 &&
      Math.max(previousX, p.x) >= t.x - 35 &&
      Math.abs(p.y - (365 - t.y)) < 76
    ) {
      const contactX = t.x - p.dir * 22;
      const connected = hit(p.owner, t, p.damage, "projectile", p.power, {
        x: contactX,
        y: p.y,
        direction: p.dir, name:p.skill?.move[0] || p.name,
      });
      if (connected && p.skill) applyCondition(p.owner, t, p.skill);
      p.life = 0;
    }
  }
  projectiles = projectiles.filter((p) => p.life > 0 && p.x > 0 && p.x < 1200);
  ageEffects(dt);
  if (
    careerMatch?.floor > 1 &&
    careerMatch.floor < 200 &&
    time <= 0 &&
    boutRound < 3 &&
    player.hp > 0 &&
    enemy.hp > 0 &&
    player.score < pointLimit() &&
    enemy.score < pointLimit()
  ) {
    boutRound++;
    intermission = 1.6;
    time = ROUND_SECONDS;
    for (const f of [player, enemy]) {
      f.x = f.team ? 860 : 340;
      f.face = f.team ? -1 : 1;
      f.y = f.vy = f.stun = f.knockdown = f.dodge = f.pose = f.inv = f.evading = 0;
      f.defenseCue=null;
      clearDiscipline(f);
      f.reply=f.replyRest=f.chain=f.comboTime=0;
      f.pull = f.attack = f.shove = f.snare = null;
      f.lunge = f.impact = f.velocityX = 0;
    }
    projectiles = [];
    effects = [];
    aiTimer = 2.1;
    toast(`ROUND ${boutRound - 1} COMPLETE`);
  }
  if (practice) {
    if (enemy.hp <= 0) enemy.hp = 100;
    if (player.hp <= 0) player.hp=player.maxHp;
    player.score = enemy.score = 0;
  } else if (
    player.hp <= 0 ||
    enemy.hp <= 0 ||
    player.score >= pointLimit() ||
    enemy.score >= pointLimit() ||
    time <= 0
  )
    finish();
  if (renderHud) hud();
}
function finish(forced) {
  if(mode==="over")return;
  mode = "over";
  releaseControls();
  const placement = careerMatch?.floor === 1;
  const win =
    !forced &&
    (enemy.hp <= 0 ||
      player.score >= pointLimit() ||
      (time <= 0 &&
        !placement &&
        (player.score > enemy.score ||
          (player.score === enemy.score && player.hp > enemy.hp))));
  const draw =
    !forced &&
    !win &&
    player.hp > 0 &&
    enemy.hp > 0 &&
    time <= 0 &&
    (placement || (player.score === enemy.score && player.hp === enemy.hp));
  if (!forced && !draw) {
    const knockout = player.hp <= 0 || enemy.hp <= 0;
    if (!reduced) {
      finale = {age:0, winner:win ? 0 : 1, ko:knockout};
      impactShot = null;
      projectiles = [];
    }
    reactCrowd(
      "finish",
      knockout
        ? "Crowd erupts · Knockout"
        : win
          ? "Crowd celebrates · Victory"
          : "Crowd applauds · Decision",
    );
  }
  const result=resultDetails(forced,win,draw);
  $("#bout-method").textContent=result.method;
  $("#bout-stats").textContent=result.summary;
  $("#bout-move").textContent=result.decisive;
  if (careerMatch) {
    const report = (forced ? "Forfeit" : win ? "Win" : draw ? "Draw" : "Loss") + " vs " + careerMatch.rival.name + " · " +
      Math.ceil(player.hp) + " HP remaining · " + player.score + "–" + enemy.score + " points";
    const prior=careerFor(selected);
    const { next, message } = careerResult(
      prior,
      careerMatch,
      win ? "win" : draw ? "draw" : "loss",
      { seconds: boutElapsed, health: player.hp, forfeit:!!forced },
    );
    const careerMessage = forced ? "Forfeit counted as a loss. " + message : message;
    next.rankedRecord=recordBout(profiles[selected]?.rankedRecord,careerMatch,
      win?"Win":draw?"Draw":"Loss",result.method,next.jenny-prior.jenny,player.rankedUses,next.bouts);
    const entry=next.rankedRecord.recent[0];
    if(careerMatch.sawPrimary)entry.sawPrimary=true;
    if(next.master && !prior.master)entry.event="title";
    else if(next.floor!==prior.floor)entry.event=next.floor>prior.floor?"up":"down";
    next.lastReport=[report,result.method,result.decisive,result.seconds+"s"].filter(Boolean).join(" · ").slice(0,180);
    saveCareer(next);
    refreshCareer();
    $("#career-message").textContent = careerMessage;
    const guidance = careerGuidance(next);
    const training = !lastMiss && !win && !draw
      ? "Defeat drill: visit Training for the guarded-counter practice or review the last move in Nen Codex."
      : "";
    $("#career-followup").textContent =
      `Next: ${guidance.objective} ${guidance.milestone} ${training}`.trim();
    showOverlay(
      forced ? "Bout forfeited" : win && placement ? "Placement won · Floor "+next.floor :
        win ? "Victory" : draw ? "Draw" : "Defeat",
      (next.floor!==careerMatch.floor && careerMatch.floor!==1?"Floor "+careerMatch.floor+" → "+next.floor+" · ":"")+careerMessage,
      next.wins === 10 && !next.master ? "CHALLENGE FLOOR MASTER" : "NEXT BOUT",
    );
    hud();
    return;
  }
  if (win) {
    wins++;
    runWins++;
    savePreference("nen-wins",String(wins));
  }
  showOverlay(
    draw
      ? "An even match."
      : win
        ? runWins >= 3
          ? "Exhibition complete."
          : "You earned your place."
        : "Every defeat is a lesson.",
    draw
      ? "Neither Hunter conceded an inch. Try again."
      : win
        ? `${runWins} of 3 exhibitions won.`
        : "Protect your aura. Read the next opening.",
    win && runWins < 3 ? "NEXT EXHIBITION" : "PLAY AGAIN",
  );
}
function hud() {
  const f = FIGHTERS[player.id],
    e = FIGHTERS[enemy.id];
  $("#player-name").textContent = f.name.toUpperCase();
  $("#enemy-name").textContent = (enemy.rival?.name ?? e.name).toUpperCase();
  $("#player-type").textContent = f.type.toUpperCase();
  $("#enemy-type").textContent = (
    enemy.rival ? RIVAL_STYLE[enemy.rival.style].label : e.type
  ).toUpperCase();
  for (const [who, obj] of [
    ["player", player],
    ["enemy", enemy],
  ]) {
    $(`#${who}-hp`).style.width = (obj.hp / obj.maxHp) * 100 + "%";
    $(`#${who}-aura`).style.width = obj.aura + "%";
    $(`#${who}-score`).textContent = obj.score;
  }

  $("#drill").hidden=$("#counter-drill").hidden=!practice||!!enemy.rematch;
  $("#advanced").hidden=!player.nen;
  if(player.nen){
    $("#aura-hint").textContent=practice && enemy.attack?.drill
      ? (enWindow(enemy.attack)?"DODGE NOW · Space": "Guarded · Dodge in "+(enemy.attack.t-.35).toFixed(1)+"s")
      : practice && lessonHint && !player.artKey ? lessonHint : auraHint();
    for(const [key,move] of Object.entries(disciplines)){
      const button=$("#key-"+key),rest=player.rests[key];
      button.classList[player.artKey===key?"add":"remove"]("channeled");
      $("#key-"+key+" small").textContent=player.stance===2?"Sealed":
        player.artKey===key?player.artTime.toFixed(1)+"s":rest>0?rest.toFixed(1)+"s":move.cost+" aura";
    }
  }
  readout("player", player);
  readout("enemy", enemy);
  $("#key-q small").textContent = player.nen
    ? "→ " + stances[(player.stance + 1) % 3]
    : "Locked";
  $("#key-f small").textContent = !player.nen
    ? "Locked"
    : player.stance === 2
      ? "Sealed"
      : "→ " + focusNames[(player.focus + 1) % 3];
  $("#key-space small").textContent = player.nen
    ? `${dodgeCost(player)} aura`
    : "Free";
  for (const [i, k] of ["k", "l", "i"].entries()) {
    const move = f.moves[i],
      weaponLocked = !player.weapons && player.id === "hisoka" && i === 1,
      cd = player.cool[i],
      cost = techniqueCost(player, i),
      blocked =
        !player.nen ||
        weaponLocked ||
        player.stance === 2 ||
        player.aura < cost ||
        cd > 0;
    $("#key-" + k + " span").textContent = move[0]
      .replace("Jajanken: ", "")
      .replace("Shu: ", "");
    $("#key-" + k + " small").textContent = !player.nen
      ? `Floor ${NEN_FLOOR}`
      : weaponLocked
        ? "Weapon · 200"
        : player.stance === 2
          ? "Sealed"
          : cd > 0
            ? cd.toFixed(1) + "s"
            : cost + " aura";
    $("#key-" + k).classList[blocked ? "add" : "remove"]("spent");
  }
  document
    .querySelectorAll("[data-key]")
    .forEach((b) =>
      b.classList[keys.has(b.dataset.key) ? "add" : "remove"]("held"),
    );
  const lobbyFloor = careerMode && !practice ? careerFor(selected).floor : null;
  const floor = careerMatch?.arenaFloor ?? lobbyFloor;
  $("#round-label").textContent = floor
    ? `FLOOR ${floor}`
    : "ROUND " + String(round).padStart(2, "0");
  $("#match-kind").textContent = enemy.rematch ? "REMATCH" : player.trial ? "SKILL TRIAL" : practice ? "TRAINING" : floor
    ? careerMatch?.challenge
      ? "FLOOR MASTER"
      : "RANKED BOUT"
    : "EXHIBITION MATCH";
  const placement = (careerMatch?.floor ?? lobbyFloor) === 1;
  $("#points-label").textContent = practice ? "FREE PRACTICE" : placement ? "KNOCKOUT" : "FIRST TO 10";
  $("#win-label").textContent = practice ? "NO RANK CHANGE" : placement
    ? "WIN BY KNOCKOUT"
    : "WIN BY 10 POINTS OR KNOCKOUT";
  $("#bout-round").textContent =
    careerMatch?.floor > 1 && careerMatch.floor < 200
      ? `ROUND ${boutRound}/3`
      : "";
  $("#timer").textContent = practice
    ? "∞"
    : careerMatch
      ? `${Math.floor(Math.ceil(time) / 60)}:${String(Math.ceil(time) % 60).padStart(2, "0")}`
      : Math.ceil(time);
  $("#reset").textContent =
    careerMatch && !betweenBouts() ? "FORFEIT" : "↺ RESET";
  $("#status").textContent =
    mode === "playing"
      ? practice
        ? "TRAINING · PRACTICE WITHOUT PRESSURE"
        : "LIVE · READ YOUR OPPONENT"
      : mode === "paused"
        ? "MATCH PAUSED"
        : "READY WHEN YOU ARE";
  $("#record").textContent = careerMode
    ? careerFor(selected).prestige + " PRESTIGE"
    : wins + " WINS";
  document
    .querySelectorAll(".ability kbd")
    .forEach(
      (el, i) =>
        (el.textContent =
          player.cool[i] > 0
            ? player.cool[i].toFixed(1) + "s"
            : ["K", "L", "I"][i]),
    );
}
function path(points, fill, stroke = "#142820", width = 3) {
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}
function line(x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
function ellipse(x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}
function background() {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, "#13252b");
  g.addColorStop(0.6, "#29423c");
  g.addColorStop(1, "#101d20");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1200, 560);
  // Architectural bays, arena lamps, and hand-placed crowd silhouettes.
  for (let i = 0; i < 13; i++) {
    ctx.fillStyle = i % 2 ? "#192d31" : "#20373a";
    ctx.fillRect(i * 100, 0, 84, 300);
    line(i * 100, 0, i * 100, 300, "#43605c30", 2);
  }
  for (let i = 0; i < 6; i++) {
    let x = 100 + i * 200;
    const lamp = ctx.createLinearGradient(x, 60, x, 390);
    lamp.addColorStop(0, "#e5f9bc16");
    lamp.addColorStop(1, "#c7e5ba00");
    path(
      [
        [x - 10, 60],
        [x + 10, 60],
        [x + 140, 380],
        [x - 140, 380],
      ],
      lamp,
      null,
    );
    line(x - 25, 60, x + 25, 60, "#c8e5b3", 3);
  }
  ctx.fillStyle = "#172b2c";
  ctx.fillRect(0, 235, 1200, 118);
  for (let row = 0; row < 4; row++) {
    line(0, 253 + row * 25, 1200, 253 + row * 25, "#344b45", 2);
    for (let i = 0; i < 72; i++) {
      let x = i * 18 + (row % 2) * 9,
        y = 246 + row * 25;
      ellipse(x, y, 3, 4, ["#53625b", "#687365", "#394d49"][(i * 7 + row) % 3]);
      ctx.fillStyle = "#203933";
      ctx.fillRect(x - 4, y + 4, 8, 9);
    }
  }
  ctx.fillStyle = "#476058";
  ctx.fillRect(0, 347, 1200, 9);
  ctx.fillStyle = "#263e39";
  ctx.fillRect(0, 357, 1200, 25);
  ctx.font = "600 12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#9aaf8d";
  ctx.fillText("H E A V E N ’ S   A R E N A", 600, 374);
  path(
    [
      [148, 385],
      [1052, 385],
      [1250, 560],
      [-50, 560],
    ],
    "#76887b",
    "#b7c3a0",
    3,
  );
  const floor = ctx.createLinearGradient(0, 385, 0, 560);
  floor.addColorStop(0, "#5b7369");
  floor.addColorStop(1, "#a0ac91");
  path(
    [
      [165, 395],
      [1035, 395],
      [1205, 554],
      [-5, 554],
    ],
    floor,
    null,
  );
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 385, 1200, 175);
  ctx.clip();
  for (let i = -4; i < 18; i++)
    line(600 + (i - 6) * 60, 385, 600 + (i - 6) * 125, 560, "#344e4655", 1);
  for (let y of [408, 438, 478, 530]) line(0, y, 1200, y, "#344e4655", 1);
  ctx.restore();
  ctx.save();
  ctx.translate(600, 466);
  ctx.scale(1, 0.28);
  ctx.strokeStyle = "#d0d7ae66";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 128, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = "bold 94px serif";
  ctx.fillStyle = "#d0d7ae50";
  ctx.fillText("念", 0, 32);
  ctx.restore();
  ctx.fillStyle = "#101d1755";
  ctx.fillRect(0, 0, 1200, 145);
}
// Source rectangles in the three supplied sheets. Cache each frame once at load.
const arenaImages = new Map();
const rivalHeads = new Map();
const GRAPHICS = {
  industrial: { light: "#c1e2f0", shade: "#23375e", dust: "#ffcc8e" },
  gym: { light: "#ffd9aa", shade: "#432532", dust: "#ffc783" },
  courtyard: { light: "#ffe1a4", shade: "#4d2949", dust: "#ffdda1" },
  skyline: { light: "#afedff", shade: "#192f66", dust: "#98ddfc" },
  prism: { light: "#f0b9ff", shade: "#452768", dust: "#d99cff" },
  observatory: { light: "#c9dfff", shade: "#29244d", dust: "#d3c8ff" },
  crown: { light: "#ffe0aa", shade: "#583947", dust: "#ffdf9e" },
};
const ART_URLS = Object.fromEntries(
  Object.keys(GRAPHICS).map((key) => [key, "assets/images/tower-" + key + ".jpg"]),
);
const RIVAL_HEAD_URL = "assets/images/rival-heads.png";
function readArtwork(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });
}
async function loadArenaPlate(key) {
  try {
    const image = await readArtwork(ART_URLS[key]);
    arenaImages.set(key, image);
    arenaBackdrops.clear();
  } catch {
    // Keep the existing drawn venue available if an image cannot load.
  }
}
async function loadRivalHeads() {
  try {
    const atlas = await readArtwork(RIVAL_HEAD_URL);
    const cellW = Math.floor(atlas.width / 3);
    const cellH = Math.floor(atlas.height / 2);
    ["wraps", "ponytail", "hood", "helmet", "mask", "crown"].forEach(
      (cut, index) => {
        const tile = document.createElement("canvas");
        tile.width = cellW;
        tile.height = cellH;
        const g = tile.getContext("2d");
        g.drawImage(
          atlas,
          (index % 3) * cellW,
          Math.floor(index / 3) * cellH,
          cellW,
          cellH,
          0,
          0,
          cellW,
          cellH,
        );
        const image = g.getImageData(0, 0, cellW, cellH);
        const pixels = image.data;
        const marks = new Int32Array(cellW * cellH);
        let bestId = 0,
          bestCount = 0,
          id = 0;
        for (let p = 0; p < marks.length; p++) {
          if (marks[p] || pixels[p * 4 + 3] < 65) continue;
          const queue = [p];
          marks[p] = ++id;
          for (let k = 0; k < queue.length; k++) {
            const n = queue[k];
            const neighbors = [
              n % cellW > 0 ? n - 1 : -1,
              n % cellW < cellW - 1 ? n + 1 : -1,
              n - cellW,
              n + cellW,
            ];
            for (const next of neighbors) {
              if (
                next >= 0 &&
                next < marks.length &&
                !marks[next] &&
                pixels[next * 4 + 3] >= 65
              ) {
                marks[next] = id;
                queue.push(next);
              }
            }
          }
          if (queue.length > bestCount) {
            bestCount = queue.length;
            bestId = id;
          }
        }
        let left = cellW,
          right = -1,
          top = cellH,
          bottom = -1;
        for (let p = 0; p < marks.length; p++) {
          if (
            !bestId ||
            (marks[p] !== bestId &&
              !(
                pixels[p * 4 + 3] < 65 &&
                [p - 1, p + 1, p - cellW, p + cellW].some(
                  (n) => marks[n] === bestId,
                )
              ))
          ) {
            pixels[p * 4 + 3] = 0;
            continue;
          }
          const x = p % cellW,
            y = Math.floor(p / cellW);
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
        const w = right - left + 1,
          h = bottom - top + 1;
        if (w < 25 || h < 25) return;
        g.putImageData(image, 0, 0);
        rivalHeads.set(cut, { image: tile, left, top, w, h });
      },
    );
  } catch {}
}

const art = {};
function sprite(sheet, x, y, w, h, key) {
  const frame = document.createElement("canvas");
  frame.width = w;
  frame.height = h;
  const g = frame.getContext("2d");
  g.drawImage(sheet, x, y, w, h, 0, 0, w, h);
  if (!key) {
    if (y === 12 && x === 16) g.clearRect(0, 0, 15, 8);
    // Remove the sheet labels directly above the running and kick rows.
    if (y === 164 && x === 11) g.clearRect(0, 0, 23, 6);
    if (y === 228 && x === 14) g.clearRect(0, 0, 21, 9);

    if (y === 299 && x === 17) g.clearRect(0, 0, 48, 4);
    return frame;
  }
  // Only remove the connected backdrop, preserving white eyes and clothing.
  const pixels = g.getImageData(0, 0, w, h),
    data = pixels.data;
  const seen = new Uint8Array(w * h),
    queue = [];
  function visit(p) {
    if (seen[p]) return;
    seen[p] = 1;
    const i = p * 4;
    if (
      key === "gon"
        ? data[i] > 212 &&
          data[i + 1] > 211 &&
          data[i + 2] > 195 &&
          data[i] - data[i + 2] < 37
        : Math.min(data[i], data[i + 1], data[i + 2]) > 224
    ) {
      data[i + 3] = 0;
      queue.push(p);
    }
  }
  for (let i = 0; i < w; i++) {
    visit(i);
    visit(w * (h - 1) + i);
  }
  for (let j = 0; j < h; j++) {
    visit(j * w);
    visit(j * w + w - 1);
  }
  while (queue.length) {
    const p = queue.pop();
    if (p % w) visit(p - 1);
    if (p % w < w - 1) visit(p + 1);
    if (p >= w) visit(p - w);
    if (p < w * (h - 1)) visit(p + w);
  }
  // The reference was composited onto ivory. Remove the light matte only
  // along external contours, leaving eyes and highlights inside the ink intact.
  if (key === "gon") {
    const alpha = new Uint8Array(w * h);
    for (let p = 0; p < w * h; p++) alpha[p] = data[p * 4 + 3];
    for (let p = w + 1; p < w * (h - 1) - 1; p++) {
      if (!alpha[p]) continue;
      const i = p * 4,
        r = data[i],
        g = data[i + 1],
        b = data[i + 2];
      const border = [
        p - 1,
        p + 1,
        p - w,
        p + w,
        p - w - 1,
        p - w + 1,
        p + w - 1,
        p + w + 1,
      ].some((n) => !alpha[n]);
      const ivory = r - b < 44 && g - b < 35 && r >= g - 8;
      if (ivory && r > 222 && g > 216 && b > 202 && h === 425 && p / w > 136) {
        data[i + 3] = 0;
        continue;
      }
      if (!border) continue;
      if (ivory && g > 115) {
        data[i + 3] = Math.max(0, Math.min(255, (222 - g) * 2.2));
        data[i] = 28;
        data[i + 1] = 31;
        data[i + 2] = 25;
      } else if (g > 58) {
        data[i] = r * 0.64;
        data[i + 1] = g * 0.68;
        data[i + 2] = b * 0.62;
      }
    }
  }
  if (key === "hisoka") {
    const alpha = Uint8Array.from({ length: w * h }, (_, p) => data[4 * p + 3]);
    for (let p = 0; p < alpha.length; p++) {
      if (!alpha[p]) continue;
      const i = p * 4;
      if ([p - 1, p + 1, p - w, p + w].some((n) => !alpha[n])) {
        const v = Math.min(data[i], data[i + 1], data[i + 2]);
        if (v > 160) data[i + 3] = Math.max(48, 255 - (v - 160) * 3);
      }
    }
  }
  if (key === "hisoka" || key === "gon") {
    // Discard isolated compression specks around the white outfit.
    seen.fill(0);
    for (let p = 0; p < w * h; p++) {
      if (seen[p] || !data[p * 4 + 3]) continue;
      const group = [p];
      seen[p] = 1;
      for (let j = 0; j < group.length; j++) {
        const v = group[j];
        for (const n of [
          v - 1,
          v + 1,
          v - w,
          v + w,
          v - w - 1,
          v - w + 1,
          v + w - 1,
          v + w + 1,
        ]) {
          if (!seen[n] && data[n * 4 + 3]) {
            seen[n] = 1;
            group.push(n);
          }
        }
      }
      if (group.length < (key === "gon" ? 50 : 14))
        for (const v of group) data[v * 4 + 3] = 0;
    }
  }
  g.putImageData(pixels, 0, 0);
  return frame;
}
// Edge-guided enlargement retains diagonals in the supplied low-resolution sheets.
function upscaleSprite(source) {
  if (source.height > 115) return source;
  const { width: w, height: h } = source;
  const bytes = source.getContext("2d").getImageData(0, 0, w, h).data;
  const output = document.createElement("canvas");
  output.width = w * 2;
  output.height = h * 2;
  const g = output.getContext("2d");
  const image = g.createImageData(output.width, output.height);
  const equal = (a, b) => {
    if (bytes[a + 3] < 32 && bytes[b + 3] < 32) return true;
    return (
      Math.abs(bytes[a + 3] - bytes[b + 3]) < 32 &&
      Math.abs(bytes[a] - bytes[b]) +
        Math.abs(bytes[a + 1] - bytes[b + 1]) +
        Math.abs(bytes[a + 2] - bytes[b + 2]) <
        47
    );
  };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const at = (y * w + x) * 4;
      const top = y > 0 ? at - w * 4 : at;
      const bottom = y < h - 1 ? at + w * 4 : at;
      const left = x > 0 ? at - 4 : at;
      const right = x < w - 1 ? at + 4 : at;
      const corner =
        !equal(top, bottom) && !equal(left, right)
          ? [
              equal(left, top) ? left : at,
              equal(top, right) ? right : at,
              equal(left, bottom) ? left : at,
              equal(bottom, right) ? right : at,
            ]
          : [at, at, at, at];
      for (let i = 0; i < 4; i++) {
        const dest = ((y * 2 + (i >> 1)) * output.width + x * 2 + (i & 1)) * 4;
        for (let channel = 0; channel < 4; channel++)
          image.data[dest + channel] = bytes[corner[i] + channel];
      }
    }
  g.putImageData(image, 0, 0);
  return output;
}
function loadHunter(id) {
  const sheet = new Image();
  return new Promise((resolve, reject) => {
    sheet.onerror = () => reject(Error(id));
    sheet.onload = () => {
      try {
        const cut = (...r) => sprite(sheet, ...r, id === "killua" ? null : id);
        const row = (xs, y, h) =>
          xs
            .slice(1)
            .map((end, i) => upscaleSprite(cut(xs[i], y, end - xs[i], h)));
        if (id === "hisoka") {
          const idle = row([9, 65, 126, 187, 248, 311, 370], 3, 63);
          art[id] = {
            idle,
            portrait: idle[0],
            run: row([2, 65, 126, 188, 249, 313, 378, 437, 501], 78, 56),
            attack: row([4, 62, 125, 188, 250, 315], 274, 64),
            hurt: [upscaleSprite(cut(191, 343, 52, 62))],
            jump: row([5, 63, 127, 188, 249], 482, 58),
          };
        } else if (id === "killua") {
          const idle = row([16, 68, 120, 174, 226], 12, 59);
          art[id] = {
            idle,
            portrait: cut(246, 2, 126, 113),
            run: row([11, 70, 121, 175], 164, 53),
            attack: row([14, 81, 154, 215, 277], 228, 59),
            bolt: row([17, 72, 119, 165, 212, 259, 305, 360], 299, 55),
            hurt: [upscaleSprite(cut(18, 83, 46, 64))],
            jump: [idle[2]],
          };
        } else {
          const body = cut(182, 39, 149, 425);
          // Split the profile at its shoulder and hips for joint rotation.
          function part(points) {
            const layer = document.createElement("canvas");
            layer.width = 149;
            layer.height = 425;
            const g = layer.getContext("2d");
            g.beginPath();
            for (const [x, y] of points) g.lineTo(x, y);
            g.closePath();
            g.clip();
            g.drawImage(body, 0, 0);
            return layer;
          }
          art[id] = {
            portrait: cut(506, 249, 188, 235),
            torso: part([
              [0, 0],
              [149, 0],
              [149, 174],
              [108, 174],
              [102, 159],
              [75, 173],
              [74, 208],
              [96, 236],
              [117, 247],
              [116, 248],
              [0, 248],
            ]),
            arm: part([
              [76, 170],
              [101, 156],
              [117, 184],
              [149, 219],
              [149, 270],
              [120, 270],
              [113, 244],
              [97, 235],
              [73, 208],
            ]),
            back: part([
              [69, 242],
              [114, 242],
              [122, 299],
              [87, 338],
              [76, 383],
              [72, 417],
              [0, 417],
              [0, 346],
              [60, 321],
            ]),
            leg: part([
              [46, 241],
              [83, 241],
              [75, 326],
              [71, 350],
              [76, 388],
              [128, 391],
              [127, 425],
              [50, 425],
              [50, 392],
              [38, 369],
            ]),
          };
        }
        resolve();
      } catch (error) {
        reject(error);
      }
    };
    sheet.src = "assets/images/" + id + ".png";
  });
}
function paintPortrait(el, id) {
  const src = art[id]?.portrait;
  if (!src) return;
  const g = el.getContext("2d");
  g.imageSmoothingEnabled = true;
  const scale = id === "hisoka" ? 3 : 220 / src.width;
  g.drawImage(
    src,
    (220 - src.width * scale) / 2,
    id === "hisoka" ? -15 : 0,
    src.width * scale,
    src.height * scale,
  );
}
function ease(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

// A connected strike starts hit-stop at full extension (0.176 s left).
// On a miss the arm still travels out, then recovers without a contact freeze.
function strikeReach(remaining){
  return ease((.23-remaining)/.052)*ease(remaining/.15);
}
function drawGon(parts, f, stride, charge, hit, land) {
  const progress = charge ? ease(1 - f.attack.t / f.attack.total) : 0;
  const airborne = f.y > 0;
  const tuck = airborne
    ? ease(f.y / 66) * (0.74 + 0.26 * ease((f.vy + 300) / 600))
    : 0;
  const descent = airborne ? ease(-f.vy / 490) : 0;
  const windup =
    f.attack?.kind === "strike" ? ease(1 - f.attack.t / f.windup) : 0;
  const punchTime = 0.23 - f.punch;
  const follow =
    strikeReach(f.punch);
  const cock = f.punch > 0 ? 1 - ease(punchTime / 0.052) : windup;
  const run = f.runBlend * (1 - tuck);
  const lean = run * f.runDirection * f.face;
  // Bend only the recovering knee as it passes the planted leg.
  const passing = Math.cos(f.walk)*run;
  const rearSwing = Math.max(0,-passing);
  const nearSwing = Math.max(0,passing);

  ctx.save();
  ctx.translate(-progress * 12 + follow * 13, 4 + 9*stride*stride);
  ctx.scale(
    1 + 0.038 * land,
    1 - 0.12 * progress - 0.1 * land + 0.05 * descent * tuck,
  );
  ctx.scale(0.43, 0.43);
  ctx.translate(-70, -425);

  function joint(x, y, angle, paint) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.translate(-x, -y);
    paint();
    ctx.restore();
  }

  // Split at each knee with overlap so the boot follows the lower leg.
  function leg(layer, hipX, kneeX, kneeY, thigh, shin) {
    joint(hipX, 243, thigh, () => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 225, 149, kneeY - 221);
      ctx.clip();
      ctx.drawImage(layer, 0, 0);
      ctx.restore();
      joint(kneeX, kneeY, shin, () => {
        ctx.beginPath();
        ctx.rect(0, kneeY - 4, 149, 425 - kneeY + 4);
        ctx.clip();
        ctx.drawImage(layer, 0, 0);
      });
    });
  }

  leg(
    parts.back,
    73,
    83,
    324,
    0.13 +
      stride * 0.54 +
      progress * 0.27 +
      tuck * (0.62 - descent * 0.4) +
      land * 0.24,
    rearSwing * 0.48 + tuck * 0.46 + land * 0.36,
  );
  leg(
    parts.leg,
    69,
    64,
    326,
    -0.14 -
      stride * 0.57 -
      progress * 0.29 -
      tuck * (0.56 + descent * 0.18) -
      land * 0.33,
    nearSwing * 0.49 + tuck * (0.52 - descent * 0.3) + land * 0.42,
  );

  const torsoAngle = f.stun
    ? -0.3
    : -0.31 * progress +
      lean * 0.17 +
      0.12 * tuck -
      0.12 * cock +
      0.29 * follow +
      hit * 0.15 +
      0.21 * land;
  joint(68, 245, torsoAngle, () => {
    // Cover the seam beneath the pivot when the sleeve swings away from the jacket.
    path(
      [
        [63, 158],
        [94, 164],
        [94, 206],
        [87, 221],
        [98, 238],
        [66, 239],
      ],
      "#34823b",
      "#152b20",
      3,
    );
    ctx.drawImage(parts.torso, 0, 0);
    const shoulder = charge
      ? 0.46 + progress * 0.78
      : -0.35 -
        stride * 0.54 -
        hit * 1.06 -
        tuck * 0.51 +
        cock * 0.66 -
        follow * 1.29;
    joint(91, 182, shoulder, () => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 147, 149, 70);
      ctx.clip();
      ctx.drawImage(parts.arm, 0, 0);
      ctx.restore();
      const bend = charge
        ? 0.08 * progress
        : -0.24 * run - 0.48 * cock - 0.41 * tuck + 0.12 * follow;
      joint(106, 215, bend, () => {
        ctx.beginPath();
        ctx.rect(0, 211, 149, 60);
        ctx.clip();
        ctx.drawImage(parts.arm, 0, 0);
      });
    });
  });
  ctx.restore();
}
// Cache the last occupied scanline once per animation cel, ignoring transparent gutters.
const soles = new WeakMap();
function footInset(frame){
  if( soles.has(frame))return soles.get(frame);
  if(!frame.getContext)return 0;
  const w=frame.width,h=frame.height;
  const pixels=frame.getContext("2d").getImageData(0,0,w,h).data;
  let inset=0;
  for(let y=h-1;y>h*.7;y--){
    let solid=0;
    for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]>128)solid++;
    if(solid>=3)break;
    inset++;
  }
  soles.set(frame,inset);
  return inset;
}
// Cel shapes adapted from the supplied sheets. Joint coordinates are in ring
// units, independent of the source cell size and the display pixel ratio.
const celPaths=new Map();
function cel(d,fill,width=1.7,stroke="#1c192e"){
  if(!celPaths.has(d))celPaths.set(d,new Path2D(d));
  const p=celPaths.get(d);
  ctx.fillStyle=fill;ctx.fill(p);
  if(width){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p);}
}
function hunterHead(mage){
  const skin=mage?"#fff0de":"#ffdfc2";
  cel("M-15 -9 Q-12 -24 8 -18 L16 -10 L15 0 L18 4 L15 6 L13 14 Q10 17 0 13 L-11 6Z",skin);
  cel("M-13 -7 L16 -12 L13 -4 L6 -6 L-3 6 L5 14 L-12 7Z",mage?"#dbadac":"#db967d",0);
  cel("M-9 -3 Q-17 -8 -14 1 Q-11 7 -7 5","#f7be9e",1);
  cel("M5 -2 L15 -4 Q12 4 7 2Z","#fff",.9);
  ellipse(11,-.8,2,2.8,mage?"#ba6719":"#3165aa");
  ellipse(11,-1,1.1,1.9,"#1a132a");
  ellipse(11.6,-1.8,.55,.7,"white");
  line(5,-2,15,-4,"#1b1527",1.4);
  line(4,-6,13,-5,"#39213b",1.3);
  line(8,mage?7:9,14,8,"#5e3138",1);
  if(mage){
    cel("M-11 7 L-19 2 L-16 0 L-24 -6 L-19 -6 L-27 -16 L-18 -14 L-23 -24 L-11 -20 L-14 -29 L-4 -23 L2 -28 L4 -24 Q20 -25 19 -12 L14 -8 Q1 -16 -6 -6 L-8 1 L-12 -3Z","#bc124e");
    cel("M-18 -19 L-6 -16 L-8 -23 L2 -18 Q12 -24 17 -14 L7 -17 L10 -14 L-2 -13Z","#ff5080",0);
    cel("M-4 3 L0 3 L1 -1 L2 3 L6 3 L3 5 L4 9 L1 6 L-2 8 L-1 5Z","#e42f62",0);
    ellipse(-11,6,1.8,2.1,"#f7c65c");
  }else{
    cel("M-12 11 L-23 13 L-18 5 L-29 5 L-22 -2 L-31 -5 L-23 -9 L-30 -17 L-19 -16 L-22 -26 L-11 -22 L-9 -32 L-2 -24 L6 -32 L7 -24 L19 -28 L16 -21 L27 -18 L20 -13 L25 -6 L17 -9 L17 -2 L10 -11 L6 -3 L2 -10 L-5 2 L-6 -6 L-11 -2Z","#f4f8ff");
    cel("M-25 -5 L-16 -6 L-20 -13 L-9 -9 L-6 -16 L-4 -10 L3 -15 L-5 1 L-6 -7 L-11 -3 L-13 9 L-20 11 L-16 3 L-25 4 L-19 -2Z","#9cb3da",0);
    cel("M-3 -20 L4 -26 L1 -17 L14 -22 L6 -15 L-11 -14Z","#ffffff",0);
  }
}
function hunterHip(f,mage){
  return -90+(mage?-4:5)*(1-f.runBlend)+f.runBlend*10+Math.min(1,f.y/55)*8;
}
function drawHunterCel(f,step,reach,charge){
  const mage=f.id==="hisoka", run=f.runBlend, jump=Math.min(1,f.y/55);
  const skin=mage?"#ffe3cd":"#ffd9af", ink="#1c192e";
  const light=mage?"#f9f3ff":"#a0eeff", dark=mage?"#9991be":"#328bb5";
  const band=mage?"#ef2775":"#27385c";
  const extended=mage&&(enemy.pull?.source===f||player.pull?.source===f);
  const cast=charge ? ease(1-f.attack.t/f.attack.total) : 0;
  // Blend a jumping basic strike into the existing two-link leg rig.
  // Fade to the grounded pose near landing, without moving the collision box.
  const kick=f.id==="killua" && f.punch>0 ? reach*ease(f.y/32) : 0;
  const punch=Math.max(reach-kick,extended ? .96 : 0,charge&&mage&&f.attack.i===0?cast:0);
  const lean=(mage?-.05:.18)*(1-run)+run*(mage ? .29 : .52)+(f.dodge>0 ? .22 : 0)+punch*.18-f.stun*.38;
  ctx.save();
  ctx.lineJoin="round";
  if(!mage)ctx.scale(.94,.87);
  const hip=hunterHip(f,mage);
  // Solve the knee position from the planted foot and the moving hip.
  for(const side of [-1,1]){
    const x=side*9, extend=side>0 ? kick : 0;
    const stance=side*((mage?19:34)*(1-run)+step*stepDistance(f)*.5+18*jump);
    const ankle=stance+(89-stance)*extend;
    const lift=Math.max(0,side*Math.sin(f.walk+Math.PI/2))*run*30+jump*(side<0?35:15);
    const y=(-10-lift)*(1-extend)+(hip+15)*extend, dx=ankle-x, dy=y-hip;
    const distance=Math.hypot(dx,dy), bend=Math.sqrt(Math.max(0,44*44-distance*distance/4));
    const kneeX=(ankle+x)/2+dy*bend/distance, kneeY=(y+hip)/2-dx*bend/distance;
    function segment(ax,ay,bx,by,draw){
      ctx.save();ctx.translate(ax,ay);ctx.rotate(-Math.atan2(bx-ax,by-ay));
      ctx.scale(1,Math.hypot(bx-ax,by-ay)/44);draw();ctx.restore();
    }
    segment(kneeX,kneeY,ankle,y,()=>{
      cel("M-9 -6 Q-13 9 -6 26 L-5 45 L6 45 L7 27 Q13 7 9 -6Z",mage?light:skin);
      cel("M-8 0 L1 8 L-4 18 L0 43 L-5 43Z",mage?dark:"#d2977c",0);
      cel("M-9 22 L8 21 L7 43 L-7 43Z",mage?"#37304b":"#453782");
      cel("M-10 19 L9 18 L8 25 L-9 26Z",band,1.2);
    });
    ctx.save();ctx.translate(ankle,y);ctx.rotate(lift*.016*(1-extend)-1.25*extend);
    cel("M-7 -5 L6 -6 L11 0 Q24 3 20 9 L-8 9Z",mage?"#302438":"#493896");
    line(-6,7,19,7,mage?"#9b739b":"#e2ddff",2);
    line(3,-2,10,2,"#dcbced",1.6);ctx.restore();
    segment(x,hip,kneeX,kneeY,()=>{
      cel("M-12 -6 Q-17 17 -11 35 L-14 41 L-9 48 L10 47 L13 39 L10 35 Q16 8 11 -6Z",mage?(side<0?"#c0b9dc":light):"#4154a3");
      cel("M-11 0 L1 14 L-6 25 L3 40 L-6 38 L6 46 L-8 46 L-12 42 L-9 35Z",mage?dark:"#252f69",0);
      line(-6,33,5,38,mage?"#8779a9":"#232450",1.3);
    });
  }
  ctx.translate(0,hip);ctx.rotate(lean);
  const returnHand={};
  function arm(front){
    const swing=front?-step:step, sx=front?-12:13;
    let ex=sx+(front?-10:8)+swing*26,ey=-24-run*9;
    let wx=(front?7:40)+swing*43,wy=front?-40:-57;
    if(mage && front){wx-=28*(1-run);wy+=39*(1-run);ex-=6*(1-run);}
    if(mage && !front){wy+=8*(1-run);wx+=4*(1-run);}
    if(charge&&!mage){ex=front?-21:17;wx=front?19:39;wy=-12-cast*7;}
    if(f.attack?.kind==="strike"){
      const load=ease(1-f.attack.t/f.windup);
      wx-=(front?6:19)*load;
      wy-=(front?12:5)*load;
      ex-=(front?4:12)*load;
    }
    if(!front){ex+=(44-ex)*punch;ey+=(-50-ey)*punch;wx+=(79-wx)*punch;wy+=(-48+lean*70-wy)*punch;}
    if(front&&punch){ex-=18*punch;wx-=30*punch;wy+=27*punch;}
    if(f.stun){wx-=22;wy+=26;}
    if(!front && mage){
      const c=Math.cos(lean),s=Math.sin(lean);
      returnHand.x=c*wx-s*wy;returnHand.y=hip+s*wx+c*wy;
    }
    const sleeve=mage?skin:"#243355";
    for(const [w,col] of [[17,ink],[13,sleeve]]){
      line(sx,-51,ex,ey,col,w);line(ex,ey,wx,wy,col,w-2);
    }
    line(sx-3,-49,ex-3,ey,mage?"#ce8692":"#465e94",4);
    const cuff=(u,v,c,w)=>line(ex+(wx-ex)*u,ey+(wy-ey)*u,ex+(wx-ex)*v,ey+(wy-ey)*v,c,w);
    cuff(.53,.84,ink,16);cuff(.56,.8,band,13);cuff(.56,.59,mage?"#ffce52":"#91c8ed",13);
    ctx.save();ctx.translate(wx,wy);
    cel("M-6 -3 L-2 -8 L5 -8 L9 -4 L8 4 L1 7 L-6 4Z",skin);
    line(2,-5,6,-3,"#ac6865",1);line(0,-2,5,1,"#ac6865",1);ctx.restore();
  }
  arm(false);
  cel("M-15 -64 Q-29 -59 -24 -40 L-16 -23 L-19 2 L15 2 L14 -19 L25 -46 Q26 -60 13 -65Z",light,2.3);
  cel("M-17 -61 L-11 -39 L12 -28 L-4 -27 L12 -13 L-13 -19 L-1 -8 L-16 -4 L-14 -22 L-23 -44Z",dark,0);
  cel("M-20 -12 L16 -14 L18 -2 L-19 1Z",mage?"#46c2b9":"#34447f");
  line(-16,-7,15,-9,mage?"#aef7d9":"#576cd5",2.4);
  if(mage){
    cel("M-5 -47 C-15 -57 -18 -46 -6 -36 C5 -45 3 -54 -5 -47","#e32f6c",.8);
    cel("M13 -53 L19 -45 L13 -36 L7 -45Z","#353057",.8);
    cel("M-17 -69 L16 -69 L13 -59 L-11 -56Z","#e62a76");
    line(-12,-61,12,-64,"#ffd158",3);
  }else{
    cel("M-15 -69 L17 -68 L13 -58 L-12 -54Z","#223155");
    line(6,-54,8,-29,"#4283ac",1.6);
    line(-12,-52,-2,-35,"#e3ffff",2);
  }
  ctx.save();ctx.translate(3,-78);ctx.rotate(-lean*.57);if(!mage)ctx.scale(1.19,1.19);
  hunterHead(mage);ctx.restore();
  arm(true);
  ctx.restore();
  return returnHand;
}

let fighterSurface;
function renderFighterLighting(f, paint) {
  if (!document.createElement) {
    paint();
    return;
  }
  if (!fighterSurface) {
    fighterSurface = document.createElement("canvas");
    fighterSurface.width = 920;
    fighterSurface.height = 760;
  }
  const g = fighterSurface.getContext("2d");
  const main = ctx;
  const originX = 207,
    originY = 299;
  g.clearRect(0, 0, fighterSurface.width, fighterSurface.height);
  g.save();
  g.scale(2,2);
  g.translate(originX, originY);
  ctx = g;
  try {
    paint();
  } finally {
    ctx = main;
    g.restore();
  }
  const lights = GRAPHICS[activeVenue?.motif || "observatory"];
  g.save();g.scale(2,2);
  const grade = g.createLinearGradient(90, 18, 300, 350);
  grade.addColorStop(0, lights.light + "55");
  grade.addColorStop(0.36, lights.light + "0a");
  grade.addColorStop(1, lights.shade + "70");
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = grade;
  g.fillRect(0, 0, fighterSurface.width, fighterSurface.height);
  // Clip fabric scuffs to the moving sprite, keeping the face clear.
  g.translate(originX,originY);
  for (let i=0;i<Math.floor((1-f.hp/f.maxHp)*5);i++) {
    const x = [7,-14,-9,12,-18][i], y = [-83,-50,-109,-91,-68][i];
    g.fillStyle = "#171825ad";
    g.beginPath();
    g.moveTo(x-8,y+6);g.lineTo(x+7,y-5);g.lineTo(x+2,y+2);g.fill();
    g.strokeStyle = "#fff1ccaa";g.lineWidth = 1;
    g.beginPath();g.moveTo(x-6,y+7);g.lineTo(x+6,y+1);g.stroke();
  }
  g.restore();
  g.restore();
  main.save();
  main.shadowColor = lights.light + "80";
  main.shadowBlur = 2.7;
  main.shadowOffsetX = -1;
  main.shadowOffsetY = -1;
  main.drawImage(fighterSurface, -originX, -originY,460,380);
  main.restore();
}
function drawFighter(f) {
  const a = art[f.id],
    c = auraColor(f);
  ctx.save();
  ctx.globalAlpha = 1 - Math.min(0.55, f.y / 250);
  const spread = 53 + Math.min(f.y / 6, 24);
  const shadow = ctx.createRadialGradient(f.x, 472, 1, f.x, 472, spread);
  shadow.addColorStop(0, "#070e19c4");
  shadow.addColorStop(1, "#070e1900");
  ctx.save();
  ctx.translate(f.x, 472);
  ctx.scale(1, 0.22);
  ctx.translate(-f.x, -472);
  ellipse(f.x, 472, spread, spread, shadow);
  ctx.restore();
  ctx.restore();
  if (!a && !f.rival) return;
  const charge = f.attack?.kind === "ability",
    hit =
      f.pose > 0 && !f.attack
        ? Math.sin(Math.min(1, f.pose / 0.3) * Math.PI)
        : 0;
  if (f.god > 0 && !reduced) {
    for (const g of f.ghosts) {
      const dx = g.x - f.x;
      if (Math.abs(dx) < 6) continue;
      ctx.save();
      ctx.translate(g.x, 470 - g.y);
      ctx.scale(g.face, 1);
      ctx.globalAlpha = g.life * 2;
      ctx.globalCompositeOperation = "lighter";
      if(typeof Path2D==="function")drawHunterCel(f,Math.sin(f.walk-g.life*8)*f.runBlend,0,false);
      else ctx.drawImage(a.run[1], -81, -166, 162, 166);
      line(0, -104, -dx * g.face, -113, "#87efff", 5);
      ctx.restore();
    }
  }
  const moving = f.runBlend > 0.17 || f.dodge > 0;
  const stride = Math.sin(f.walk) * f.runBlend * f.runDirection * f.face;
  const land = f.landing > 0 ? Math.sin((Math.PI * f.landing) / 0.19) : 0;
  const gait = (1 - Math.cos(2 * f.walk)) * 0.5 * f.runBlend;
  const bob = reduced
    ? 0
    : Math.sin(clock * 4) * (1 - f.runBlend) * 1.4 + gait * 4;
  const rush = strikeReach(f.punch);
  ctx.save();
  const spring = ease(f.lunge / 0.17);
  const tired = reduced ? 0 : Math.max(0,1-f.hp/(f.maxHp*.42));
  const recoil = ease(f.impact / 0.23);
  ctx.translate(
    f.x + f.face * f.lungeDistance * spring + f.impactDirection * recoil * 11,
    470 - f.y,
  );
  ctx.scale(f.face, 1);
  if (!reduced && !f.knockdown) {
    const breath = tired*(.5+.5*Math.sin(clock*7));
    const wind = f.attack?.kind === "strike" ? Math.sin(Math.PI*f.attack.t/f.windup) : 0;
    const fake=f.attack?.feint ? Math.sin(Math.PI*Math.min(1,(f.windup-f.attack.t)/.18)) : 0;
    ctx.rotate(.065*tired-.09*wind+.055*spring+.095*fake);
    ctx.scale(1+.035*wind,1-.055*wind-.035*breath);
  }
  if (f.knockdown <= 0) ctx.rotate(recoil * f.impactDirection * f.face * 0.16);
  if (f.knockdown > 0) {
    const fall = Math.min(1, (0.65 - f.knockdown) * 13, f.knockdown * 7);
    ctx.rotate(-1.1 * fall);
    ctx.scale(1, 1 - 0.36 * fall);
  }
  if (f.nen && f.stance !== 2) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const guard = (100 - attackShare(f)) / 100;
    const intense = charge || f.stance === 1 || f.god > 0;
    const height = f.id === "hisoka" || f.rival ? 208 : 186;
    const width = 46 + guard * 13;
    const phase = reduced ? 0 : clock;
    const halo = ctx.createRadialGradient(
      0,
      -height * 0.53,
      14,
      0,
      -height * 0.53,
      107,
    );
    halo.addColorStop(0, c + (intense ? "58" : "24"));
    halo.addColorStop(1, c + "00");
    ellipse(0, -height * 0.52, width * 1.22, height * 0.59, halo);
    for (const side of [-1, 1]) {
      const edge = [];
      for (let i = 0; i <= 24; i++) {
        const y = i / 24;
        const crest = Math.pow(Math.sin(y * Math.PI), 0.68);
        const ripple = Math.sin(y * 24 - phase * 9 + side) * (intense ? 8 : 3);
        edge.push([side * (width * crest + ripple * crest), -y * height]);
      }
      ctx.beginPath();
      edge.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.strokeStyle = f.focus === 2 ? "#a6e5ff" : c;
      ctx.lineWidth = intense ? 2.5 : 1.3;
      ctx.globalAlpha = intense ? 0.57 : 0.2 + guard * 0.2;
      ctx.stroke();
    }
    for (let i = 0; i < (intense ? 19 : 9); i++) {
      const rise = (phase * (intense ? 104 : 53) + i * 43) % height;
      const x = Math.cos(i * 2.4 + phase * 2) * width * 0.93;
      const length = intense ? 11 + (i % 3) * 5 : 5;
      ctx.globalAlpha = (1 - rise / height) * (intense ? 0.62 : 0.25);
      path(
        [
          [x, -rise],
          [x + 3.4, -rise + 5],
          [x + 2, -rise - length],
        ],
        c,
        null,
      );
    }
    ctx.restore();
  }
  ctx.translate(hit * 12 + rush * 7 - f.stun * 18, 0);
  // Bend into the contact around the feet instead of translating both boots.
  ctx.scale(1,1-(bob+(charge ? 8 : 0))/185);
  let wrist;
  renderFighterLighting(f, () => {
    if (f.rival) drawTowerRival(f, stride, 0, rush, charge);
    else if (f.id === "gon")
      drawGon(a, f, stride, charge, f.punch > 0 ? 0 : hit, land);
    else if(typeof Path2D==="function"){
      const extension=f.punch>0 ? rush : f.release>.77 && f.lastMove!==2 ? (f.release-.77)/.23 : 0;
      wrist=drawHunterCel(f,stride,extension,charge);
    }else {
      const seq = f.stun
        ? a.hurt
        : charge && a.bolt
          ? a.bolt
          : hit || charge || f.attack?.kind === "strike"
            ? a.attack
            : f.y
              ? a.jump
              : moving
                ? a.run
                : a.idle;
      const idx = charge
        ? Math.floor((1 - f.attack.t / f.attack.total) * seq.length)
        : hit
          ? Math.floor((1 - f.pose / 0.3) * seq.length)
          : moving
            ? Math.floor((f.walk * seq.length) / (2 * Math.PI))
            : Math.floor(clock * 5);
      let img = seq[Math.max(0, idx) % seq.length];
      if (
        f.id === "hisoka" &&
        (charge || enemy.pull?.source === f || player.pull?.source === f)
      ) {
        img =
          a.attack[
            charge && f.attack.i !== 0 && f.attack.t > f.attack.total * 0.62
              ? 0
              : 2
          ];
      }
      if (f.id === "killua" && f.god > 0 && !charge && !hit && !f.stun)
        img = moving
          ? a.run[Math.floor(f.walk * 3 / (2*Math.PI)) % 3]
          : a.idle[Math.floor(clock * 7) % 4];
      // Keep the supplied sheets on the same visual baseline. Their source
      // crops have different amounts of headroom, so a shared scale makes
      // Hisoka's head float above his shoulders and Killua's sit too low.
      const scale = f.id === "hisoka" ? 1.62 : f.id === "killua" ? 1.49 : 1.535;
      const spriteLift = footInset(img)*scale;
      ctx.save();
      ctx.rotate(
        stride * 0.07 +
          f.runDirection * f.face * f.runBlend * 0.09 +
          rush * 0.08,
      );
      const stretch =
        f.y > 0 ? Math.max(-0.045, Math.min(0.055, f.vy / 8500)) : 0;
      ctx.scale(1 + land * 0.055 - stretch * 0.5, 1 - land * 0.086 + stretch);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(
        img,
        (-img.width * scale) / 2,
        -img.height * scale + spriteLift,
        img.width * scale,
        img.height * scale,
      );
      ctx.restore();
    }
  });
  if (
    f.nen &&
    f.stance !== 2 &&
    !charge &&
    f.god <= 0 &&
    !enemy.pull &&
    !player.pull
  ) {
    const zone = technique(f)[1].split(" ")[0],
      attack = attackShare(f) / 100;
    const px =
      zone === "Full" || zone === "Torso" || zone === "Legs"
        ? 0
        : charge && f.id === "gon"
          ? -8
          : 40 + hit * 32;
    const py = zone === "Legs" ? -29 : charge && f.id === "gon" ? -75 : -102;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const size = charge
      ? 21 + 27 * (1 - f.attack.t / f.attack.total)
      : 12 + attack * 22;
    const halo = ctx.createRadialGradient(px, py, 1, px, py, size);
    halo.addColorStop(0, zone === "Torso" ? "#55bfff" : charge ? c : "#ffc15b");
    halo.addColorStop(1, "transparent");
    ctx.globalAlpha = charge ? 0.93 : zone==="Full" ? .14 : .4;
    ellipse(px, py, size, size, halo);
    if (charge && !reduced)
      for (let n = 0; n < 12; n++) {
        const angle = n * 2.4,
          r = 12 + ((n * 7 + 80 - ((clock * 95) % 80)) % 80);
        line(
          px + r * Math.cos(angle),
          py + r * Math.sin(angle),
          px + (r + 10) * Math.cos(angle),
          py + (r + 10) * Math.sin(angle),
          c,
          2,
        );
      }
    ctx.restore();
  }
  if (f.impact > 0.13) {
    ctx.save();
    ctx.globalAlpha = (f.impact - 0.13) * 3.4;
    ellipse(-f.impactDirection * f.face * 12, -102, 40, 52, "#fff7e16e");
    ctx.restore();
  }
  if(f.id==="hisoka" && !f.rival && wrist){
    // Keep the tether pinned through torso rotation, camera zoom and recoil.
    gumHands.set(f,ctx.getTransform().transformPoint(wrist));
  }
  if (charge && !f.rival) drawCharge(f,wrist);
  if (f.god > 0) {
    const scale = 1 + Math.sin(clock * 10) * 0.09;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + clock * 2;
      arcLight(
        Math.cos(a) * 42,
        -165,
        Math.sin(a) * 69 * scale,
        -13,
        i * 23,
        2,
      );
    }
    ring(0, -5, 59 * scale, 10, "#8de8ff", 2);
    ctx.restore();
  }
  ctx.restore();
  if (f.attack && f.team === 1) {
    const p = Math.max(0,1 - f.attack.t / (f.attack.total || f.windup || 0.44));
    line(f.x - 36, 252 - f.y, f.x + 36, 252 - f.y, "#54271a", 6);
    line(f.x - 36, 252 - f.y, f.x - 36 + p * 72, 252 - f.y, "#ffb761", 5);
    ctx.fillStyle = "#ffd582";
    ctx.font = "bold 32px sans-serif";
    ctx.textAlign="center";
    if(f.attack.counter){
      ctx.fillStyle="#241707";ctx.fillRect(f.x-81,211-f.y,162,32);
      ctx.font="bold 19px sans-serif";ctx.fillStyle="#ffdb85";
      ctx.fillText(counterPrompt(f.attack),f.x,234-f.y);
    }else ctx.fillText("!", f.x, 240 - f.y);
  }
}
function towerBackground(venue) {
  const { motif, sky, wall, rim, floor } = venue;
  const wash = ctx.createLinearGradient(0, 0, 0, 382);
  wash.addColorStop(0, "#0d1824");
  wash.addColorStop(0.57, sky);
  wash.addColorStop(1, wall);
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 1200, 560);

  if (motif === "industrial") {
    for (let i = 0; i < 10; i++) {
      const x = 120 * i;
      ctx.fillStyle = i % 2 ? "#39434b" : "#48525b";
      ctx.fillRect(x, 65, 114, 263);
      line(x + 5, 65, x + 5, 328, "#1b292f", 3);
    }
    for (const y of [110, 135, 246]) {
      line(-20, y, 1220, y, "#181e24", 17);
      line(-20, y - 3, 1220, y - 3, "#6f685d", 4);
    }
    for (const x of [152, 600, 1034]) {
      line(x - 45, 181, x + 45, 181, "#302c25", 16);
      line(x - 39, 180, x + 39, 180, rim, 4);
      for (let i = 0; i < 11; i++)
        line(x - 54 + i * 10, 313, x - 47 + i * 10, 293, "#d39f58", 4);
    }
  } else if (motif === "gym") {
    for (let i = 0; i < 13; i++) {
      const x = 100 * i;
      line(x, 95, x, 338, "#241b18", 15);
      line(x + 5, 95, x + 5, 338, "#a47848", 3);
    }
    for (const y of [105, 151, 313]) line(0, y, 1200, y, "#30211e", 12);
    for (const x of [166, 432, 768, 1034]) {
      path(
        [
          [x - 41, 118],
          [x + 41, 118],
          [x + 41, 258],
          [x, 281],
          [x - 41, 258],
        ],
        "#8d483a",
        rim,
        2,
      );
      path(
        [
          [x, 153],
          [x + 19, 180],
          [x, 207],
          [x - 19, 180],
        ],
        "#eed198",
        null,
      );
    }
  } else if (motif === "courtyard") {
    ellipse(600, 212, 104, 104, "#efac73");
    for (let i = 0; i < 9; i++) {
      const x = -55 + i * 155;
      path(
        [
          [x, 312],
          [x + 80, 170 + (i % 3) * 28],
          [x + 177, 312],
        ],
        "#644957",
        null,
      );
    }
    for (const x of [25, 190, 1010, 1175]) {
      line(x, 143, x, 378, "#b57b58", 44);
      line(x - 16, 143, x - 16, 378, "#edb683", 5);
      line(x - 29, 144, x + 29, 144, "#e9ad72", 8);
    }
    line(0, 328, 1200, 328, "#d89166", 11);
    for (let x = 15; x < 1200; x += 34) line(x, 330, x, 365, "#be835d", 4);
  } else if (motif === "skyline") {
    for (let i = 0; i < 39; i++) {
      const x = 31 * i;
      const roof = 164 + ((i * 117) % 159);
      ctx.fillStyle = i % 2 ? "#152843" : "#253957";
      ctx.fillRect(x, roof, 28, 377 - roof);
      ctx.fillStyle = i % 3 ? "#71bfc7" : "#ffdc9c";
      for (let y = roof + 10; y < 344; y += 15)
        if ((i + y) % 4) ctx.fillRect(x + 6, y, 11, 3);
    }
    for (let i = 0; i < 8; i++) {
      const x = i * 172;
      line(x - 22, 44, x + 14, 374, "#152a47", 18);
      line(x - 14, 44, x + 21, 374, "#79a8c8", 2);
    }
    line(0, 138, 1200, 138, "#41688b", 4);
    line(0, 353, 1200, 353, rim, 4);
  } else if (motif === "prism") {
    for (let i = 0; i < 9; i++) {
      const x = -40 + i * 160;
      path(
        [
          [x, 93],
          [x + 99, 153],
          [x + 99, 281],
          [x, 332],
          [x - 99, 281],
          [x - 99, 153],
        ],
        i % 2 ? "#442953" : "#302744",
        "#794284",
        2,
      );
      const accent = i % 2 ? "#d47ded" : "#7e88ef";
      line(x - 50, 214, x, 164, accent, 3);
      line(x, 164, x + 50, 214, accent, 3);
      line(x + 50, 214, x, 264, accent, 3);
      line(x, 264, x - 50, 214, accent, 3);
    }
  } else if (motif === "observatory") {
    for (let i = 0; i < 92; i++)
      ellipse(
        (i * 137.5) % 1200,
        12 + ((i * 71) % 314),
        i % 6 ? 1 : 2.4,
        i % 6 ? 1 : 2.4,
        i % 2 ? "#848fc0" : "#e9ddff",
      );
    ellipse(600, 198, 168, 168, "#242e5f");
    ellipse(600, 185, 102, 102, "#535d93");
    ellipse(608, 176, 87, 86, "#6876a9");
    ring(600, 208, 338, 77, "#8491bf", 3);
    ring(600, 208, 395, 128, "#465688", 2);
    for (const x of [0, 240, 960, 1200]) line(x, 73, x, 382, "#232a52", 16);
  } else {
    ellipse(600, 204, 120, 120, "#e5b977");
    ring(600, 204, 151, 151, rim, 3);
    for (const x of [63, 232, 968, 1137]) {
      line(x, 96, x, 382, "#866658", 47);
      line(x - 18, 96, x - 18, 382, "#ceac7b", 3);
      line(x - 36, 100, x + 36, 100, rim, 6);
    }
    for (const x of [350, 850])
      path(
        [
          [x - 34, 98],
          [x + 34, 98],
          [x + 34, 316],
          [x, 339],
          [x - 34, 316],
        ],
        "#852f45",
        "#cf9d78",
        3,
      );
  }
  ctx.fillStyle = "#10172299";
  ctx.fillRect(0, 0, 1200, 143);
  ctx.fillRect(0, 341, 1200, 46);
  line(0, 343, 1200, 343, rim + "85", 2);
  ctx.fillStyle = rim;
  ctx.font = "700 13px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(venue.name.toUpperCase(), 600, 369);

  const surface = ctx.createLinearGradient(0, 382, 0, 560);
  surface.addColorStop(0, floor[0]);
  surface.addColorStop(1, floor[1]);
  const corners = [
    [148, 385],
    [1052, 385],
    [1250, 560],
    [-50, 560],
  ];
  path(corners, surface, rim, 3);
  ctx.save();
  ctx.beginPath();
  for (const corner of corners) ctx.lineTo(...corner);
  ctx.closePath();
  ctx.clip();
  for (let i = -9; i <= 9; i++)
    line(
      600 + i * 61,
      385,
      600 + i * (motif === "gym" ? 90 : 128),
      560,
      "#191c2c48",
      motif === "gym" ? 3 : 2,
    );
  for (const y of [402, 427, 463, 505, 553])
    line(0, y, 1200, y, "#191c2c45", 2);
  ring(600, 473, motif === "industrial" ? 95 : 166, 37, rim + "7a", 3);
  if (motif === "industrial") {
    for (let i = -2; i <= 2; i++)
      line(600 + i * 32 - 10, 484, 600 + i * 32 + 10, 464, rim, 5);
  } else if (motif === "gym" || motif === "courtyard") {
    path(
      [
        [600, 447],
        [684, 473],
        [600, 499],
        [516, 473],
      ],
      rim + "55",
      rim,
      2,
    );
  } else {
    ring(600, 473, 119, 25, rim + "d0", 2);
    path(
      [
        [600, 445],
        [667, 487],
        [533, 487],
      ],
      rim + "45",
      rim,
      2,
    );
  }
  ctx.restore();
}

function look(top, bottom, mass, spread, bend, leadX, leadY, rearX, rearY) {
  return { top, bottom, mass, spread, bend, leadX, leadY, rearX, rearY };
}
const RIVAL_LOOKS = {
  "Mara Flint": look("tank", "shorts", 110, 26, 6, 8, -62, 32, -65),
  "Pax Mercer": look("zip", "tights", 88, 38, 17, -25, -13, 42, -38),
  "Iona Pike": look("wrap", "split", 82, 32, 10, -14, -20, 52, -49),
  "Bram Slate": look("plate", "wide", 121, 33, 9, 16, -66, 33, -69),
  "Soren Dusk": look("jacket", "cuffs", 103, 24, 4, 5, -56, 40, -62),
  "Tala Keene": look("wrap", "wide", 96, 40, 14, 0, -24, 55, -56),
  "Vale Iri": look("tank", "tights", 86, 27, 13, -19, -24, 43, -45),
  "Neri Ash": look("vest", "shorts", 115, 31, 7, 13, -51, 31, -68),
  "Oren Tarn": look("robe", "split", 118, 37, 12, 20, -55, 41, -54),
  "Sable Wren": look("zip", "cuffs", 94, 33, 7, -6, -38, 48, -60),
  "Cato Lune": look("vest", "coat", 91, 22, 2, 7, -24, 48, -39),
  "Nyra Sol": look("robe", "tights", 84, 41, 13, -12, -27, 56, -50),
  "Kestrel Moss": look("vest", "wide", 119, 39, 16, -15, -20, 36, -45),
  "Asha Rook": look("jacket", "split", 89, 30, 3, 4, -34, 53, -61),
  "Dara Holt": look("plate", "tights", 107, 28, 6, 18, -58, 39, -71),
  "Vesper Quill": look("robe", "coat", 93, 36, 8, -16, -17, 56, -42),
  "Ivo Brass": look("plate", "shorts", 125, 35, 12, -7, -39, 41, -50),
  "Lio Rift": look("zip", "shorts", 80, 28, 9, 9, -30, 48, -54),
  "Sena Crow": look("tank", "split", 90, 36, 12, 12, -48, 51, -44),
  "Ossa Vale": look("wrap", "shorts", 92, 40, 18, -24, -15, 40, -31),
  "Risa Gale": look("zip", "coat", 87, 39, 13, -9, -30, 58, -49),
  "Thane Glass": look("robe", "wide", 99, 25, 2, 1, -24, 45, -47),
  "Juno Crest": look("plate", "split", 113, 32, 10, 20, -59, 29, -66),
  "Nox Venn": look("jacket", "wide", 98, 38, 6, -7, -41, 53, -38),
  "Miko Dawn": look("tank", "cuffs", 81, 35, 15, -18, -16, 47, -38),
  "Rook Fen": look("tank", "wide", 123, 41, 14, -3, -35, 38, -52),
  "Lyra Shard": look("zip", "split", 85, 24, 4, 7, -32, 47, -55),
  "Sol Basin": look("vest", "tights", 101, 42, 11, -14, -32, 58, -46),
  "Veda Roan": look("wrap", "cuffs", 95, 32, 5, 1, -46, 54, -56),
  "Arlo Meridian": look("jacket", "shorts", 116, 34, 10, -12, -23, 39, -49),
  "Nessa Coil": look("robe", "cuffs", 86, 22, 1, 11, -39, 46, -41),
  "Cass Umber": look("plate", "coat", 128, 36, 11, 19, -62, 38, -60),
  "Teo Silt": look("vest", "split", 106, 39, 9, -9, -25, 55, -46),
  "Astra Vale": look("robe", "royal", 88, 23, 2, -12, -24, 32, -40),
  "Edda Rune": look("plate", "royal", 95, 32, 7, -5, -33, 37, -44),
  "Iris Thorn": look("jacket", "royal", 102, 41, 12, 2, -42, 42, -48),
  "Rhett Sable": look("wrap", "royal", 109, 31, 4, 9, -51, 47, -52),
  "Nima Cross": look("vest", "royal", 116, 40, 9, 16, -60, 52, -56),
  "Galen Holt": look("tank", "royal", 90, 30, 14, -7, -30, 33, -60),
  "Ora Voss": look("zip", "royal", 97, 39, 6, 0, -39, 38, -64),
  "Ilya Fen": look("robe", "drape", 104, 29, 11, 7, -48, 43, -40),
  "Sera Linn": look("plate", "drape", 111, 38, 3, 14, -57, 48, -44),
  "Dax Flint": look("jacket", "drape", 118, 28, 8, -9, -27, 53, -48),
  "Kira Morrow": look("wrap", "drape", 92, 37, 13, -2, -36, 34, -52),
  "Fen Ember": look("vest", "drape", 99, 27, 5, 5, -45, 39, -56),
  "Arden Reed": look("tank", "drape", 106, 36, 10, 12, -54, 44, -60),
  "Mira Venn": look("zip", "drape", 113, 26, 2, -11, -24, 49, -64),
  "Rian Snow": look("robe", "silk", 120, 35, 7, -4, -33, 54, -40),
  "Tova Kel": look("plate", "silk", 94, 25, 12, 3, -42, 35, -44),
  "Perrin Dusk": look("jacket", "silk", 101, 34, 4, 10, -51, 40, -48),
  "Nell Wren": look("wrap", "silk", 108, 24, 9, 17, -60, 45, -52),
  "Dorian Pike": look("vest", "silk", 115, 33, 14, -6, -30, 50, -56),
  "Yuna Garth": look("tank", "silk", 89, 23, 6, 1, -39, 55, -60),
  "Lys Calder": look("zip", "silk", 96, 32, 11, 8, -48, 36, -64),
};
let rivalSheet;
const rivalFrames = new Map();
const rivalRows = { hood: 0, wraps: 1, ponytail: 2, helmet: 3, visor: 3, mask: 4, crown: 5 };

// The atlas has hand-spaced gutters. Keep the feet on the same ground line.
function rivalFrame(rival, design, pose) {
  const key = rival.name + pose;
  if (rivalFrames.has(key)) return rivalFrames.get(key);
  const row = rivalRows[rival.cut];
  const columns = [0, 199, 410, 625, 840, 1070, 1254];
  const rows = [0, 209, 425, 635, 838, 1046, 1254];
  const x = columns[pose], y = rows[row];
  const frame = document.createElement("canvas");
  const w = frame.width = columns[pose + 1] - x;
  const h = frame.height = rows[row + 1] - y;
  const g = frame.getContext("2d");
  g.drawImage(rivalSheet, x, y, w, h, 0, 0, w, h);
  const pixels = g.getImageData(0, 0, w, h);
  const data = pixels.data;
  const rgb = rival.color.slice(1).match(/../g).map(hex => parseInt(hex, 16));
  const contrast = { plate: .48, robe: .58, vest: .65, tank: .74, wrap: .8, jacket: .88, zip: .95 }[design.top];
  const trousers = {
    shorts: [105,42,55], tights: [27,50,78], wide: [94,76,108],
    split: [66,47,73], cuffs: [65,90,104], coat: [42,39,70],
    royal: [110,42,78], drape: [32,48,92], silk: [195,182,194],
  }[design.bottom];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 48) {
      data[i + 3] = 0;
      continue;
    }
    const r = data[i], green = data[i + 1], b = data[i + 2];
    const relativeY = Math.floor(i / 4 / w) / h;
    if (relativeY > .58 && b >= green && b >= r * .85 && b > 30 && b < 150) {
      const light = b / 96;
      for (let channel = 0; channel < 3; channel++) {
        data[i+channel] = data[i+channel] * .32 + trousers[channel] * light * .68;
      }
      continue;
    }
    const cloth = row === 1 || row === 5
      ? r > green * 1.6 && b > green * .78
      : b > r * 1.08 || (b > green * 1.12 && r > green);
    if (!cloth || Math.max(r,green,b) < 32) continue;
    const shade = Math.min(1.25, Math.max(r,green,b) / 162);
    for (let channel = 0; channel < 3; channel++) {
      data[i+channel] = data[i+channel] * (1-contrast) + rgb[channel] * shade * contrast;
    }
  }
  g.putImageData(pixels,0,0);
  if (rivalFrames.size >= 24) rivalFrames.delete(rivalFrames.keys().next().value);
  rivalFrames.set(key,frame);
  return frame;
}

function paintRivalSprite(f, design, stride, rush, charge) {
  const winding = charge || f.attack?.kind === "strike";
  const moving = f.runBlend > .15 || f.dodge > 0 || f.y > 0;
  const striking = rush > .1 || f.release > .65;
  let pose = 0;
  if (f.stun > 0 || f.knockdown > 0) pose = 5;
  else if (striking) pose = 4;
  else if (winding) pose = 3;
  else if (moving) pose = stride < 0 ? 1 : 2;
  else if (design.leadY > -32) pose = 3;
  const frame = rivalFrame(f.rival, design, pose);
  const idle = !moving && !winding && !striking && !f.stun;
  const lean = idle ? (design.bend - 7) * .009 : 0;
  const width = Math.sqrt(design.mass / 100) * (1 + (design.spread - 30) * .006);
  const height = f.rival.build * (idle ? 1 - design.bend * .004 : 1);
  ctx.save();
  ctx.transform(width, 0, -lean, height, 0, 0);
  ctx.imageSmoothingQuality = "high";
  const pivot = [100, 92, 99, 104, 98, 91][pose];
  ctx.drawImage(frame, -pivot, -frame.height + footInset(frame));
  ctx.restore();
}

function drawTowerRival(f, stride, bob, rush, charge) {
  const design = RIVAL_LOOKS[f.rival.name.replace(/^Master /, "")];
  if (rivalSheet) return paintRivalSprite(f, design, stride, rush, charge);
  const { top, bottom, mass, spread, bend } = design;
  const muscle = mass / 100;
  const { cut, build, color, style } = f.rival;
  const ink = "#101a28";
  const skin = {
    wraps: "#dca67e",
    ponytail: "#b9785c",
    hood: "#deae86",
    mask: "#c5866b",
    visor: "#c18e6a",
    helmet: "#ac7359",
    crown: "#c49977",
  }[cut];
  const silhouette = Math.sqrt(muscle);
  const wind = charge
    ? ease(1 - f.attack.t / f.attack.total)
    : f.attack?.kind === "strike"
      ? ease(1 - f.attack.t / f.windup)
      : 0;
  const attack = rush * 32 + (f.release > 0.77 ? (f.release - 0.77) * 180 : 0);
  const tuck = f.y > 0 ? 17 : 0;
  const stance = (1 - Math.min(1,attack / 32)) * (1 - f.runBlend * .7);
  ctx.save();
  ctx.translate(0, bob * 0.65);
  ctx.scale(silhouette, build);
  const armored = cut === "helmet" || cut === "visor";
  const trim = armored ? "#68e8ef" : color;
  const fabric = {
    shorts: "#322135", tights: "#192539", wide: "#453751", split: "#332943",
    coat: "#242338", cuffs: "#374055", royal: "#532442", drape: "#222942", silk: "#b7aec0",
  }[bottom];
  const sleeve = ["jacket", "robe", "plate"].includes(top) ? color : skin;
  function shape(fill, points, outline = 1.2) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const segment of points.slice(1)) {
      if (segment.length === 4) ctx.quadraticCurveTo(...segment);
      else ctx.lineTo(...segment);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (outline) {
      ctx.strokeStyle = "#191526";
      ctx.lineWidth = outline;
      ctx.stroke();
    }
  }
  function limb(x, y, nx, ny, width, tint) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(ny-y, nx-x));
    ctx.scale(Math.hypot(nx-x,ny-y) / 40, width / 20);
    shape(tint, [[-6,0],[-5,-11,6,-10],[18,-12,24,-8],
      [36,-6],[45,-7,44,1],[44,8,36,7],[23,8,15,10],[0,12,-6,0]]);
    shape("#42193368", [[-5,2],[7,9,17,3],[13,7],[26,3,43,1],
      [42,8,36,6],[18,8,14,9],[2,11,-5,2]],0);
    shape("#fff1da72", [[1,-6],[10,-11,20,-8],[8,-7,5,-3]],0);
    ctx.restore();
  }
  const crouch = wind * 8 + rush * 4 + bend * stance;
  const legWidth = bottom === "wide" || bottom === "silk" ? 36 : bottom === "tights" ? 21 : 27;
  for (const side of [-1, 1]) {
    const far = side < 0;
    const hip = 13 * side;
    const knee = 21 * side + 7 + stride * 25 * side + crouch;
    const foot = (29 + (spread - 29) * stance) * side + stride * 43 * side;
    const lift = Math.max(0, stride * side) * 22 + tuck;
    const kneeY = -43 - lift * 0.62 + crouch * 0.4;
    const pants = far ? "#242035" : fabric;
    limb(hip,-79+crouch,knee,kneeY,legWidth * muscle,pants);
    ctx.save();
    ctx.translate(knee,kneeY);
    ctx.rotate(-Math.atan2(foot-knee,-11-lift-kneeY));
    ctx.scale(1,Math.hypot(foot-knee,-11-lift-kneeY)/32);
    const shin = bottom === "shorts" ? skin : bottom === "cuffs" ? color : pants;
    ctx.scale(legWidth / 30, 1);
    shape(shin,[[-12,-7],[-4,-1,12,-7],[16,2,12,5],[15,18,6,25],
      [-7,25],[-14,20,-12,9],[-17,5,-12,-7]]);
    shape("#100a22a3",[[-12,0],[-3,5,10,3],[-6,8],[-3,15,9,12],
      [-1,20,5,24],[-7,24],[-13,14,-11,9]],0);
    shape("#e1d9cb",[[-8,21],[7,20],[6,34],[-6,34]]);
    for(const y of [23,26,29]) line(-6,y,6,y+2,"#756675",.9);
    ctx.restore();
    ctx.save();
    ctx.translate(foot,-lift);
    shape(fabric,[[-7,-13],[5,-14],[11,-7,17,-7],[23,-5,19,-1],
      [9,1,-9,-1],[-11,-6,-7,-13]]);
    shape(color,[[-7,-12],[2,-8,13,-7],[3,-5,-6,-7]],0);
    line(-8,-2,18,-2,"#eee0ca",1.6);
    ctx.restore();
  }
  ctx.translate(0, -84 + crouch);
  ctx.rotate(0.08 * stride - 0.22 * wind + 0.21 * rush - 0.6 * f.stun + (bend - 6) * .019 * stance);
  ctx.scale(silhouette, 1);
  const sway = stride * 12 - wind * 6;
  if (["coat", "royal", "split", "drape"].includes(bottom)) {
    const hem = { coat: 56, royal: 47, split: 26, drape: 39 }[bottom];
    for (const side of [-1, 1]) {
      if (bottom === "drape" && side > 0) continue;
      const edge = side * 33 + sway;
      shape(color, [[-3,-6],[side*19,-8],[edge,hem-7],[side*10+sway,hem],[side*6,14]]);
      line(edge,hem-10,side*10+sway,hem-3,style==="master"?"#ffdc85":fabric,3);
    }
  } else if (bottom === "shorts") {
    for (const side of [-1,1]) {
      shape(color,[[0,-6],[20*side,-6],[30*side,19],[5*side,23],[0,13]]);
      line(6*side,19,28*side,15,"#fff0ce",2);
    }
  }
  if (style === "lancer" || style === "master" || cut === "hood") {
    const flutter = stride * 16 - wind * 11;
    path(
      [
        [-16, -58],
        [-6, -30],
        [9, 17],
        [-7, 46],
        [-25, 32],
        [-28 + flutter, 12],
        [-45 + flutter, -6],
      ],
      color,
      ink,
      3,
    );
    path(
      [
        [-13, -44],
        [-3, -3],
        [-9, 28],
        [-25 + flutter, 11],
        [-30 + flutter, -5],
      ],
      "#1b223b96",
      null,
    );
  }
  if (style === "runner" || cut === "ponytail") {
    const flutter = stride * 14;
    path(
      [
        [-13, -68],
        [-31, -65],
        [-59 + flutter, -76],
        [-72 + flutter, -82],
        [-51 + flutter, -53],
        [-20, -51],
        [5, -63],
      ],
      color,
      ink,
      2.5,
    );
    line(-51 + flutter, -61, -22, -55, "#f2e9df75", 2);
  }
  function fist(x,y,angle) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    shape("#ede4d6",[[-20,-7],[-6,-6],[-6,6],[-20,8]]);
    for (const offset of [-18,-14,-10]) line(offset,-6,offset+2,6,"#95828b",1);
    shape(skin,[[-9,-5],[-6,-10,0,-8],[7,-10,8,-5],[12,-2,8,2],
      [8,8,0,7],[-8,6,-9,-5]]);
    shape("#5d29387a",[[-8,-2],[0,3,9,0],[7,9,-4,5]],0);
    for(let i=-3;i<7;i+=3) line(i,-7,i+1,-4,"#703e3b",.8);
    shape(skin,[[-7,0],[-1,-5,4,-2],[6,1,1,2],[-4,5,-7,0]],.85);
    ctx.restore();
  }
  const rearX = design.rearX - wind * 16 - stride * 12;
  const rearY = design.rearY + wind * 7;
  const rearElbow = rearX * .6 + 6;
  limb(15,-51,rearElbow,-27,18*muscle,sleeve);
  limb(rearElbow,-27,rearX,rearY,14*muscle,skin);
  fist(rearX,rearY,Math.atan2(rearY+27,rearX-rearElbow));
  // Sleeveless crossover gi, with a tucked waist and a knotted sash.
  shape(skin,[[-18,-60],[-10,-66,-10,-76],[10,-76],[9,-63,21,-58],
    [7,-36],[-14,-48]]);
  shape("#49233885",[[-10,-73],[12,-65],[3,-54],[-9,-62]],0);
  shape(color,[[-25,-56],[-13,-65],[8,-45],[17,-61],[30,-54,26,-39],
    [25,-33,19,-27],[14,-16,19,-12],[15,-8],[20,-3],
    [3,5,-21,-1],[-17,-9],[-24,-14,-19,-18],[-34,-38,-25,-56]]);
  shape("#30153687",[[-23,-55],[-2,-34,18,-34],[1,-29],[-6,-19,17,-23],
    [-4,-11],[15,-13],[-4,-3,-19,-6],[-17,-10],[-22,-16,-19,-18]],0);
  shape("#fff3df66",[[18,-57],[26,-54,25,-44],[23,-49,12,-39]],0);
  if (top === "tank") {
    shape(skin,[[-13,-63],[2,-29,18,-61],[7,-57],[-5,-58]]);
    line(-9,-28,15,-31,"#fff4da",4);
  } else if (top === "plate") {
    for (let y=-53; y<-15; y+=12)
      shape(fabric,[[-22,y],[3,y+5],[23,y],[19,y+10],[3,y+16],[-20,y+10]]);
    line(-15,-49,16,-49,trim,2);
  } else if (top === "zip") {
    shape(fabric,[[-18,-61],[14,-64],[18,-55],[6,-49],[-14,-52]]);
    line(5,-54,3,-9,"#e5efff",2);
    line(9,-30,19,-37,ink,3);
    line(-15,-37,-3,-29,ink,3);
  } else if (top === "vest" || top === "jacket") {
    shape(top==="vest"?skin:fabric,[[-12,-61],[15,-61],[9,-11],[-6,-10]]);
    line(-13,-58,-7,-10,"#ffedbc",2);
    line(16,-58,10,-11,"#ffedbc",2);
    if (top === "jacket") shape(fabric,[[-25,-68],[-6,-58],[-8,-40]]);
  } else {
    shape(fabric,[[-19,-61],[-12,-66],[8,-47],[17,-63],[22,-58],
      [12,-36,-15,-9],[-4,-29],[3,-41]],1);
    line(17,-57,7,-40,trim,1.4);
    if (top === "wrap") for(let y=-26;y<-10;y+=5) line(-16,y,15,y+2,"#f9e8d3",4);
  }
  shape(fabric,[[-20,-10],[3,-5,18,-11],[20,-2],[4,5,-22,0]]);
  shape(color,[[-8,-6],[-16,14,-31,23],[-16,21],[-3,10,-3,-4]]);
  shape(color,[[-10,-6],[-2,-9,1,-3],[0,3,-9,1]]);
  const fistX = 14 + (design.leadX - 14) * stance + attack * 1.9 - wind * 20 - stride * 14;
  const fistY = -43 + (design.leadY + 43) * stance - attack * .34 + wind * 9;
  const elbowX = (fistX - 20) / 2 - 13 * stance;
  const elbowY = (fistY - 50) / 2 + 24 * stance;
  limb(-20,-50,elbowX,elbowY,18*muscle,sleeve);
  shape(sleeve,[[-29,-43],[-34,-56,-24,-60],[-13,-64,-10,-50],
    [-15,-45,-18,-45],[-20,-39,-29,-43]],0);
  shape("#fff3dc77",[[-29,-50],[-28,-60,-18,-58],[-25,-55,-29,-50]],0);
  if (top === "plate" || style === "master") {
    shape(fabric,[[-37,-48],[-30,-72,-10,-58],[-6,-45],[-22,-39]]);
    line(-33,-49,-19,-44,style==="master"?"#ffd47d":trim,3);
  }
  limb(elbowX,elbowY,fistX,fistY,15*muscle,top==="zip"?fabric:skin);
  fist(fistX,fistY,Math.atan2(fistY-elbowY,fistX-elbowX));
  const headArt = rivalHeads.get(cut === "visor" ? "helmet" : cut);
  if (headArt) {
    const { image, left, top, w, h } = headArt;
    const scale = Math.min(54 / w, (cut === "crown" ? 59 : 49) / h);
    const width = w * scale / silhouette;
    const height = h * scale;
    ctx.drawImage(image, left, top, w, h, 3 - width / 2, -58 - height, width, height);
  } else {
    // Hair and gear change each rival's outline, not just their palette.
    if (cut === "ponytail")
      path(
        [
          [-19, -116],
          [-38, -109],
          [-55 - 7 * stride, -87],
          [-58, -69],
          [-37, -81],
          [-22, -100],
        ],
        "#2c2638",
        ink,
        3,
      );
    const head = ctx.createLinearGradient(-16, -94, 25, -73);
    head.addColorStop(0, "#714553");
    head.addColorStop(0.39, skin);
    head.addColorStop(1, "#f6c49f");
    path(
      [
        [-16, -96],
        [0, -110],
        [17, -102],
        [20, -90],
        [24, -78],
        [19, -75],
        [17, -65],
        [9, -60],
        [-4, -65],
        [-14, -76],
      ],
      head,
      ink,
      2.7,
    );
    path(
      [
        [-14, -84],
        [-8, -77],
        [0, -74],
        [5, -65],
        [11, -61],
        [2, -63],
        [-10, -70],
      ],
      "#81495b",
      null,
    );
    ellipse(-10, -83, 4.5, 6.5, skin);
    line(-13, -83, -9, -78, "#8c525c", 1.3);
    if (cut !== "helmet" && cut !== "visor") {
      const hurt = f.impact > 0.05;
      path(
        [
          [6, -90],
          [16, -91],
          [20, -88],
          [15, -83],
          [8, -85],
        ],
        hurt ? "#ab705e" : "#fff4de",
        ink,
        1.25,
      );
      if (!hurt) {
        ellipse(15, -87, 2.8, 3.8, "#513d54");
        ellipse(16, -88.4, 0.7, 1, "#ffffff");
      }
      line(5, -94, 17, -94, ink, 2.3);
      line(18, -79, 21, -78, "#ad6c63", 1.3);
      if (cut !== "mask")
        line(13, -70, 18, -70, hurt ? "#6d313c" : "#754d55", 1.5);
    }
    const hair =
      cut === "wraps" || cut === "hood"
        ? "#42303c"
        : cut === "ponytail"
          ? "#271f38"
          : "#1d3045";
    path(
      [
        [-20, -79],
        [-24, -99],
        [-19, -114],
        [-7, -122],
        [5, -120],
        [14, -115],
        [25, -103],
        [22, -94],
        [15, -100],
        [9, -93],
        [0, -103],
        [-5, -90],
        [-10, -97],
        [-12, -79],
      ],
      hair,
      ink,
      2.8,
    );
    path(
      [
        [-18, -109],
        [-7, -117],
        [4, -115],
        [11, -110],
        [0, -112],
        [-8, -107],
        [-13, -98],
      ],
      "#abb0e455",
      null,
    );
    line(-13, -112, -5, -116, "#d9a5c272", 1.6);
    if (cut === "helmet" || cut === "visor") {
      path(
        [
          [-22, -95],
          [-23, -109],
          [-11, -119],
          [11, -118],
          [25, -107],
          [25, -91],
          [11, -91],
          [3, -96],
        ],
        color,
        ink,
        3,
      );
      line(3, -96, 27, -96, "#defffa", 4);
      if (cut === "helmet") line(-17, -101, -17, -78, "#becbd6", 8);
    } else if (cut === "hood") {
      path(
        [
          [-26, -80],
          [-29, -102],
          [-15, -119],
          [4, -122],
          [20, -109],
          [24, -95],
          [7, -102],
          [-8, -90],
          [-4, -73],
        ],
        color,
        ink,
        3,
      );
    }
    if (cut === "mask")
      path(
        [
          [-14, -86],
          [15, -86],
          [21, -79],
          [6, -63],
          [-9, -69],
        ],
        color,
        ink,
        3,
      );
    if (cut === "wraps") line(-21, -100, 19, -100, color, 6);
    if (cut === "crown")
      path(
        [
          [-21, -103],
          [-28, -121],
          [-9, -112],
          [0, -132],
          [13, -114],
          [26, -124],
          [20, -104],
        ],
        color,
        ink,
        3,
      );
  }
  if (charge) {
    const size = 15 + 23 * wind;
    glow(fistX, fistY, size, color);
    ring(fistX, fistY, size * 0.75, size * 0.58, color, 3);
  }
  ctx.restore();
}

function drawRivalRelease(e) {
  const t = 1 - e.life / e.duration;
  const color = auraColor(e.from);
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.scale(e.face, 1);
  const reach =
    e.kind === "rival-cannon" ? 43 : e.reach;
  if (e.form === "blast") {
    ring(0,0,reach * t,110 * t,color,5);
    ctx.restore();
    return;
  }
  if (e.form === "hook") {
    const end = reach * (1-t);
    line(0,0,end,0,color,4);
    ring(end,0,18,18,color,4);
    ctx.restore();
    return;
  }
  path(
    [
      [10, 7],
      [reach * (0.6 + t * 0.4), 0],
      [26, -9],
      [13, -18],
    ],
    color + "b0",
    color,
    2,
  );
  ring(20 + reach * t, 7, 14 + 23 * t, 24 + 28 * t, color, 3);
  ctx.restore();
}

function drawCrowdReaction() {
  const reaction = crowdReaction;
  if (!reaction || reduced) return;
  const { age, duration, finish, tier } = reaction;
  const count = (finish ? 12 : 5) + tier * (finish ? 6 : 3);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = 32 + ((i * 153.7) % 1136);
    const y = 363 - ((i * 47) % (25 + tier * 17));
    const t = age - (x / 1200) * 0.23 - (i % 5) * 0.055;
    if (t < 0 || t > duration - 0.48) continue;
    ctx.globalAlpha = Math.min(0.85, (duration - age) * 0.72, t * 8);
    const lift = Math.max(0, Math.sin(t * 12 + i * 0.7)) * (finish ? 10 : 6);
    const size = 3.2 + (i % 4);
    ellipse(x, y - lift, size, size * 1.1, "#2a303f");
    path(
      [
        [x - size * 1.5, y + 9],
        [x - size, y - lift + 3],
        [x + size, y - lift + 3],
        [x + size * 1.5, y + 9],
      ],
      "#353f55",
      null,
    );
    line(
      x - size,
      y - lift + 4,
      x - size * 2,
      y - lift - 4 - size,
      "#313848",
      size * 0.65,
    );
    line(
      x + size,
      y - lift + 4,
      x + size * 2,
      y - lift - 5 - size,
      "#313848",
      size * 0.65,
    );
    if (finish && i % 5 === 0 && t % 0.47 < 0.14) {
      glow(x + size, y - lift - 8, 8 + size, "#d2ecff");
    }
  }
  ctx.restore();
}

function drawArenaBackdrop(venue) {
  const key = venue?.motif || "observatory";
  const plate = arenaImages.get(key);
  if (!plate) {
    if (venue) towerBackground(venue);
    else background();
    return;
  }
  ctx.drawImage(plate, -6, -4, 1212, 568);
  const top = ctx.createLinearGradient(0, 0, 0, 180);
  top.addColorStop(0, "#070e1ac9");
  top.addColorStop(0.6, "#070e1a52");
  top.addColorStop(1, "#070e1a00");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, 1200, 180);
  const floor = ctx.createLinearGradient(0, 380, 0, 560);
  floor.addColorStop(0, "#10182700");
  floor.addColorStop(1, "#10182780");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 380, 1200, 180);
  ctx.font = "600 12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = GRAPHICS[key].light + "ac";
  ctx.fillText((venue?.name || "Exhibition").toUpperCase(), 600, 375);
}

function drawArenaAtmosphere() {
  if (reduced) return;
  const key = activeVenue?.motif || "observatory";
  const light = GRAPHICS[key];
  for (let n = 0; n < 38; n++) {
    const y = 154 + ((n * 43.8 + clock * ((n % 3) + 1) * 4) % 300);
    const x = (n * 151 + clock * 12 + Math.sin(n + clock) * 12) % 1200;
    const opacity = 0.16 + 0.13 * Math.sin(clock * 2 + n);
    ctx.globalAlpha = opacity;
    ellipse(x, y, n % 5 === 0 ? 2.1 : 1, 1, light.dust);
  }
  const scale = Math.max(
    0,
    TOWER_VENUES.findIndex((venue) => venue.motif === key),
  );
  const arenaIsLive = mode === "playing" && !practice;
  const flashPower = effects.some((effect) => effect.kind === "hit") ? 1.4 : 1;
  if (arenaIsLive) {
    for (let n = 0; n < 5 + scale * 5; n++) {
      const pulse = (clock * (0.79 + (n % 4) * 0.17) + n * 0.3819) % 1;
      if (pulse > 0.14) continue;
      const x =
        53 +
        ((n * 137.5 +
          Math.floor(clock * (0.79 + (n % 4) * 0.17) + n * 0.3819) * 103) %
          1094);
      const y = 332 - ((n * 53) % (38 + scale * 23));
      const alpha = (0.14 - pulse) * 4.25 * flashPower;
      ctx.globalAlpha = Math.min(0.8, alpha);
      line(x - 3, y, x + 3, y, "#ecf7ff", 1.25);
      line(x, y - 4, x, y + 4, "#ecf7ff", 1);
    }
  }
  ctx.globalAlpha = 1;
}

const arenaBackdrops = new Map();
function paintBackdrop(venue) {
  if (!document.createElement) {
    drawArenaBackdrop(venue);
    return;
  }
  const key = venue?.name || "exhibition";
  if (!arenaBackdrops.has(key)) {
    const backdrop = document.createElement("canvas");
    backdrop.width = 1200;
    backdrop.height = 560;
    const foreground = ctx;
    ctx = backdrop.getContext("2d");
    drawArenaBackdrop(venue);
    ctx = foreground;
    // Each full-size backdrop uses about 2.56 MiB of RGBA pixels.
    if(arenaBackdrops.size>=3)arenaBackdrops.delete(arenaBackdrops.keys().next().value);
    arenaBackdrops.set(key, backdrop);
  }
  ctx.drawImage(arenaBackdrops.get(key), 0, 0);
}

function ageEffects(dt) {
  for(const mark of cracks){
    if(mark.air){
      if(finale ? finale.age<.70 : mark.air.y>0)continue;
      mark.x=mark.air.x+(finale?.ko?(mark.air.shove?.distance||0):0);
      mark.air=null;
    }
    mark.age+=dt;
  }
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 300 * dt;
    p.life -= dt;
  }
  particles = particles.filter((p) => p.life > 0);
  effects.forEach((e) => (e.life -= dt));
  effects = effects.filter((e) => e.life > 0);
  shake = Math.max(0, shake - dt * 35);
}
// Presentation advances in real time, independently of the match clock.
function advanceScene(dt) {
  if (mode === "paused") return;
  intro = Math.max(0, intro - dt);
  if (impactShot) {
    impactShot.age += dt;
    if (impactShot.age >= .58) impactShot = null;
  }
  if (!finale) return;
  finale.age += dt;
  if (finale.age >= 1.55) {
    $("#overlay").hidden = false;
    finale.age = Math.min(2,finale.age);
  }
  // Let the last contact dissipate without running AI or awarding points again.
  ageEffects(dt * (.24 + .76 * ease((finale.age - .4) / .45)));
}
// Keep a full sprite margin at both boundaries even on long-range hits.
function shotFrame(a,b,contact,amount){
  const left=Math.min(a,b),right=Math.max(a,b),mid=(left+right)/2;
  const zoom=Math.min(1+amount,1050/Math.max(1,right-left));
  if(zoom<=1)return {zoom:1,focus:mid};
  const lo=(right*zoom-1125)/(zoom-1),hi=(left*zoom-75)/(zoom-1);
  const focus=Math.max(0,lo,Math.min(1200,hi,mid+((contact??mid)-mid)*.55));
  return {zoom,focus};
}
function camera() {
  if (reduced) return;
  const shot = impactShot;
  const kick = shot ? ease(shot.age / .075) * ease((.58-shot.age)/.45) : 0;
  const finishZoom = finale ? ease(finale.age/.28) * ease((1.8-finale.age)/.7) : 0;
  const {zoom,focus}=shotFrame(player.x,enemy.x,shot?.x,.11*ease(intro/.9)+.19*kick+.23*finishZoom);
  ctx.translate((1-zoom)*focus, (1-zoom)*365);
  ctx.scale(zoom,zoom);
}
function floorDamage() {
  for (const mark of cracks) {
    if(mark.air)continue;
    ctx.save();
    ctx.translate(mark.x,472);
    const spread=reduced?1:ease(mark.age/.14);
    ctx.scale(spread,spread);
    ctx.scale(mark.size,mark.size*.28);
    ellipse(0,0,48,39,"#24192566");
    for (let i=0;i<9;i++) {
      ctx.rotate(.698);
      const y = 10*Math.sin(i*4+mark.x);
      const end = 74+22*Math.cos(i*13+mark.x);
      path([[0,0],[36,y-5],[end,-y],[38,y+2]],"#261f2ebd",null);
      line(38,y+3,end,-y+1,"#ffe9bf88",1.7);
    }
    ctx.restore();
  }
}
function stageFighter(f) {
  if (reduced) return drawFighter(f);
  if (intro > 0) {
    const slide = ease((intro-.32)/.78);
    return drawFighter({...f, x:f.x-f.face*slide*205, runBlend:Math.sin(slide*Math.PI),
      runDirection:f.face,walk:(1-slide)*205*Math.PI/stepDistance(f), landing:.19*ease((intro-.12)/.21)});
  }
  if (!finale) return drawFighter(f);
  const t = finale.age;
  const settle = ease((t-.06)/.65);
  const pose = {...f, attack:null, pull:null, dodge:0,runBlend:0,vy:0,y:f.y*(1-settle),
    impact:f.impact*(1-settle),lunge:f.lunge*(1-settle),pose:f.pose*(1-settle),
    punch:f.punch*(1-settle),stun:0,knockdown:0};
  if (f.team !== finale.winner && finale.ko) {
    // Leave space behind the loser for the fall at the ropes.
    const end=Math.max(154,Math.min(1046,f.x+(f.shove?.distance??0)));
    pose.x+=(end-f.x)*settle;
    pose.y += 35*Math.sin(Math.PI*settle);
    pose.knockdown = .65-.28*settle;
    pose.stun = .25;
  } else if (f.team === finale.winner && t > .47) {
    const phase = Math.min(1,(t-.47)/.86);
    const beat = Math.sin(Math.PI*phase);
    if (!f.rival && f.id === "gon") {
      pose.y = 55*beat;
      pose.punch = .19*beat;
    } else if (!f.rival && f.id === "killua") {
      pose.god = phase<1?beat:0;
      for (let i=0;i<5;i++) {
        const x=f.x-52+26*i;
        line(x,470,x+12*Math.sin(t*37+i),470-200*beat,"#a6efffbd",2);
      }
    } else {
      pose.pose = .3*(1-phase);
      if (!f.rival && phase<1) for (let i=-2;i<=2;i++) {
        ctx.save();
        ctx.translate(f.x+42*i*beat,365-(144-12*Math.abs(i))*beat);
        ctx.rotate(i*.31+phase*6.28);
        ctx.fillStyle="#fff3df";ctx.fillRect(-9,-13,18,26);
        ctx.fillStyle="#b2245e";ctx.textAlign="center";ctx.font="16px serif";
        ctx.fillText("♦",0,6);ctx.restore();
      }
    }
  }
  drawFighter(pose);
}
function panel(x,y,width,label,color,alpha) {
  ctx.save();
  ctx.translate(x,y);
  ctx.globalAlpha=alpha;
  const w=width/2;
  path([[-w+16,-27],[w,-31],[w-16,27],[-w,31]],"#101523",color,3);
  ctx.fillStyle=color;
  ctx.font="italic 900 32px sans-serif";
  ctx.textAlign="center";
  ctx.fillText(label,0,11,width-46);
  ctx.restore();
}
function titles() {
  if (intro>0) {
    const fade=ease(intro/.21);
    const dx=420*ease((intro-.81)/.32);
    panel(344-dx,196,405,FIGHTERS[selected].name.toUpperCase(),"#ddff94",fade);
    panel(856+dx,196,405,(enemy.rival?.name || FIGHTERS[enemy.id].name).toUpperCase(),"#ffbd88",fade);
    panel(600,196,94,"VS","#fffbe3",fade);
  } else if (finale && finale.age < 1.55) {
    const t=finale.age;
    panel(600,176,350,finale.ko?"KNOCKOUT":"DECISION","#ffd577",ease(t/.16)*ease((1.55-t)/.24));
  } else if (impactShot && !finale) {
    panel(impactShot.x>600?282:918,180,260,"CRITICAL","#ffe090",ease((.58-impactShot.age)/.24));
  }
}

const ringDensity=(window.devicePixelRatio||1)>1?1.5:1;
if(ringDensity>1){canvas.width=1200*ringDensity;canvas.height=560*ringDensity;}
function draw() {
  ctx.save();
  ctx.scale(ringDensity,ringDensity);
  ctx.save();
  ctx.clearRect(0, 0, 1200, 560);
  camera();
  if (shake > 0)
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  paintBackdrop(activeVenue);
  drawArenaAtmosphere();
  drawCrowdReaction();
  ctx.save();
  if (
    !reduced &&
    (effects.some((effect) => effect.kind !== "hit") ||
      player.attack?.kind === "ability" ||
      enemy.attack?.kind === "ability")
  ) {
    ctx.translate(600, 332);
    ctx.scale(1.9, 1);
    for (let i = 0; i < 88; i++) {
      ctx.rotate(Math.PI / 44);
      path(
        [
          [155 + 80 * Math.sin(i * 782 + clock * 16), 0],
          [420, -4],
          [420, 3],
        ],
        i % 3 ? "#fff5d866" : "#191331aa",
        null,
      );
    }
  }
  ctx.restore();
  if (player.attack?.kind === "ability" || enemy.attack?.kind === "ability") {
    const a = player.attack?.kind === "ability" ? player : enemy;
    const q = 1 - a.attack.t / a.attack.total;
    ctx.fillStyle = "rgba(11,10,32," + (0.1 + 0.29 * q) + ")";
    ctx.fillRect(0, 0, 1200, 560);
  }
  floorDamage();
  if(player.snare)ring(player.snare.x,468,46,10,auraColor(player),5);
  stageFighter(player);
  stageFighter(enemy);
  if(enemy.attack?.counter && mode==="playing"){
    const x=enemy.x,y=470-enemy.y;
    const progress=1-enemy.attack.t/enemy.windup;
    ring(x,y-95,75,110,"#ffc65a",3);
    const reach=enemy.face*enemy.attack.range;
    line(x,y,x+reach,y,"#10141e",12);
    line(x,y,x+reach*progress,y,"#fff4c4",5);
    for(const side of [-1,1]){
      const tail=x+reach-enemy.face*17;
      line(tail,y+side*13,x+reach,y,"#10141e",10);
      line(tail,y+side*13,x+reach,y,"#fff4c4",4);
    }

  }
  if(mode==="playing")drawDiscipline(player);
  for (const p of projectiles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.card) {
      line(-p.dir * 85, 0, 0, 0, "#ff93c577", 4);
      ctx.rotate(clock * 15);
      ctx.fillStyle = "#f3e8dc";
      ctx.fillRect(-9, -13, 18, 26);
      ctx.fillStyle = "#bc568d";
      ctx.font = "16px serif";
      ctx.fillText("♦", 0, 6);
    } else if (p.owner.rival) {
      const color = auraColor(p.owner);
      line(-p.dir * 48, 0, 0, 0, color + "9f", 8);
      glow(0, 0, 26, color);
      path(
        [
          [-14, 0],
          [0, -11],
          [14, 0],
          [0, 11],
        ],
        "#faffff",
        color,
        3,
      );
    } else {
      for (let j = 5; j > 0; j--)
        glow(-j * 14 * p.dir, 0, 28 - j * 3, "#ffb628");
      glow(0, 0, 42, "#ffb526");
      ctx.shadowBlur = 22;
      ctx.shadowColor = "#ffbb35";
      ellipse(0, 0, 19, 14, FIGHTERS[p.owner.id].color);
      line(-p.dir * 40, 0, 0, 0, "#dff7a577", 12);
    }
    ctx.restore();
  }
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    if (p.trail) drawTrailParticle(p);
    else ctx.fillRect(p.x, p.y, 4, 4);
  }
  ctx.globalAlpha = 1;
  for (const e of effects) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, e.life * 3);
    if (e.kind === "hit") drawContact(e);
    else drawRelease(e);
    ctx.restore();
  }
  ctx.restore();
  titles();
  ctx.restore();
}
function drawTrailParticle(p) {
  const t = 1 - p.life / 0.36;
  ctx.save();
  ctx.globalAlpha = Math.max(0, 0.78 * (1 - t));
  if (p.trail === "rings" || p.trail === "orbit") {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4 + t * 13, 0, Math.PI * 2);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (p.trail === "orbit") ellipse(p.x, p.y, 4, 4, "#201938");
  } else if (p.trail === "lightning") {
    line(p.x - 14, p.y + 8, p.x, p.y - 4, p.color, 2);
    line(p.x, p.y - 4, p.x - 2, p.y + 4, p.color, 2);
    line(p.x - 2, p.y + 4, p.x + 13, p.y - 9, p.color, 2);
  } else if (p.trail === "frost") {
    ctx.translate(p.x, p.y);
    ctx.rotate(clock * 2);
    for (let i = 0; i < 3; i++) {
      line(-8, 0, 8, 0, p.color, 2);
      ctx.rotate(Math.PI / 3);
    }
  } else if (p.trail === "breeze") {
    ctx.beginPath();
    ctx.moveTo(p.x - 28, p.y - 10);
    ctx.quadraticCurveTo(p.x - 14, p.y + 12, p.x + 9, p.y - 19);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (p.trail === "petals") {
    ctx.translate(p.x, p.y);
    ctx.rotate(clock * 4 + p.x);
    ellipse(0, 0, 4, 8, p.color);
  } else {
    const size = p.trail === "starlight" ? 9 : 5;
    path(
      [
        [p.x - size, p.y],
        [p.x, p.y - size],
        [p.x + size, p.y],
        [p.x, p.y + size],
      ],
      p.color,
      null,
    );
  }
  ctx.restore();
}
function drawContact(effect) {
  const { x, y, color, critical, direction, damage } = effect;
  const age = effect.duration - effect.life;
  const flash = Math.max(0, 1 - age / 0.19);
  if (flash > 0) {
    const radius = critical ? 43 : 30;
    const shape = Array.from({ length: 16 }, (_, i) => {
      const angle = (i * Math.PI) / 8 + 0.14;
      const reach = i % 2 ? radius * 0.25 : radius * (1 + age * 2.6);
      return [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach];
    });
    ctx.save();
    ctx.globalAlpha = flash;
    path(shape, "#fff8d4", "#19212c", 4);
    ring(
      x,
      y,
      radius * (0.52 + age * 4),
      radius * (0.42 + age * 3),
      color,
      critical ? 5 : 3,
    );
    for (let i = 0; i < 5; i++) {
      const start = 18 + age * 120;
      const offset = (i - 2) * 8;
      line(
        x + direction * start,
        y + offset,
        x + direction * (start + 22),
        y + offset * 1.7,
        "#fff5c6",
        2.5,
      );
    }
    ctx.restore();
  }
  ctx.globalAlpha = Math.min(1, effect.life * 6);
  ctx.textAlign = "center";
  ctx.font = critical ? "bold 33px sans-serif" : "bold 26px sans-serif";
  const labelY = Math.max(157, y - 103 - (reduced?0:age * 75)) - (critical ? 10 : 0);
  ctx.translate(Math.max(130,Math.min(1070,x))-x,0);
  ctx.strokeStyle = "#121923";
  ctx.lineWidth = 5;
  ctx.strokeText(String(damage), x, labelY);
  ctx.fillStyle = critical ? "#ffd37b" : "#fff9eb";
  ctx.fillText(String(damage), x, labelY);
  ctx.font = "bold 17px sans-serif";
  ctx.lineWidth = 4;
  if(effect.interrupted){
    ctx.fillStyle="#ffca75";
    ctx.strokeText("INTERRUPTED",x,labelY+40);ctx.fillText("INTERRUPTED",x,labelY+40);
  }
  ctx.strokeText(effect.text, x, labelY + 19);
  ctx.fillText(effect.text, x, labelY + 19);
}
// Local opt-in diagnostics. Sample raw render intervals before simulation clamping.
const profiling=window.location?.search==="?profile";
const intervals=[];
let readyMs=0;
function cachedCanvasMiB(){
  let pixels=0;
  for(const cache of [arenaBackdrops,rivalFrames]){
    for(const canvas of cache.values())pixels+=canvas.width*canvas.height;
  }
  return (pixels*4/1048576).toFixed(1);
}
function sampleFrame(now){
  if(mode!=="playing"||intro>0||document.hidden||!last){
    intervals.length=0;
    return;
  }
  intervals.push(now-last);
  if(intervals.length===120){
    intervals.sort((a,b)=>a-b);
    $("#profile").textContent="Ready "+readyMs+" ms · Backdrop and rival pixels ~"+cachedCanvasMiB()+" MiB · 120 frames · median "+intervals[59].toFixed(1)+" ms · p95 "+intervals[113].toFixed(1)+" ms";
    intervals.length=0;
  }
}
function loop(now) {
  if(profiling)sampleFrame(now);
  const elapsed = Math.min((now - (last || now)) / 1000, 0.08);
  last = now;
  if (mode !== "paused") updateCrowd(elapsed);
  const entering = intro > 0;
  advanceScene(elapsed);
  if (entering && mode === "playing") {
    clock += elapsed;
  } else if (hitPause > 0 && mode !== "paused") {
    hitPause = Math.max(0, hitPause - elapsed);
    hud();
  } else {
    const steps = Math.max(1, Math.ceil(elapsed / (1 / 120)));
    for (let i = 0; i < steps; i++) {
      tick(elapsed / steps, i === steps - 1);
      if (hitPause > 0) {
        hud();
        break;
      }
    }
  }
  if(inRing){
    const span=Math.max(600,Math.abs(player.x-enemy.x)+380);
    frameScene(canvas,(player.x+enemy.x)/2,mode==="playing" && intro<=0 ? span : 1200);
    draw();
  }
  else if(document.createElement)renderLobby(elapsed);
  requestAnimationFrame(loop);
}
roster();
reset();
refreshCareer();
careerLobby();
let loadingFighters=false;
async function prepareFighters(){
  if(loadingFighters)return;
  loadingFighters=true;
  const status=$("#art-status"), retry=$("#art-retry"), message=$("#art-message");
  const missing=Object.keys(FIGHTERS).filter(id=>!art[id]);
  function gate(locked){
    $("#start").disabled=$("#to-ring").disabled=$("#spar").disabled=locked;
    roster();
  }
  gate(true);
  status.hidden=false;
  retry.disabled=true;
  message.textContent="Loading fighter artwork…";
  try {
    const results=await Promise.allSettled(missing.map(id=>loadHunter(id)));
    const failed=missing.filter((id,i)=>results[i].status==="rejected");
    if(failed.length){
      message.textContent="Couldn’t load "+failed.map(id=>FIGHTERS[id].name).join(", ")+".";
      retry.hidden=false;
      roster();
      return;
    }
    if(profiling){
      readyMs=Math.round(performance.now());
      $("#profile").textContent="Fighters ready "+readyMs+" ms";
    }
    gate(false);
    if(panelOpen==="service" && traveler.room==="store"){
      if($("#trial-box").hidden)paintFitting();
      else describeTrial();
    }
    status.hidden=true;
    message.textContent="";
    if(document.activeElement===retry)$("#hunters").focus?.();
  }finally{
    retry.disabled=false;
    loadingFighters=false;
  }
}
$("#art-retry").onclick=prepareFighters;
if (typeof Image !== "undefined") {
  prepareFighters();
  Object.keys(ART_URLS).forEach(loadArenaPlate);
  readArtwork("assets/images/concourse.png").then(image=>{atrium=image;lobbyPlate=null;}).catch(()=>{/* Keep the drawn concourse. */});
  readArtwork("assets/images/residents.png").then(image=>{residentSheet=image;}).catch(()=>{/* Keep the resident fallback. */});
  readArtwork("assets/images/rival-fighters.png").then(image => {
    rivalSheet = image;
  }).catch(loadRivalHeads);

}
requestAnimationFrame(loop);
// A small read-only hook makes browser smoke checks possible without altering game state.
window.NenArena = {
  snapshot: () => ({
    mode,
    selected,
    practice,
    round,
    time,
    player: {
      hp: player.hp,
      aura: player.aura,
      score: player.score,
      stance: player.stance,
      x: player.x,
      cool: [...player.cool],
    },
    enemy: { hp: enemy.hp, aura: enemy.aura, score: enemy.score },
    projectiles: projectiles.length,
  }),
};
