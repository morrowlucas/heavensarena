"use strict";
const $ = (s) => document.querySelector(s);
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
    moves: [
      [
        "Jajanken: Rock",
        "ENHANCEMENT",
        "A charged, close-range punch. Powerful, but punishable.",
        30,
        1.1,
        105,
        31,
        3.2,
      ],
      [
        "Jajanken: Scissors",
        "TRANSMUTATION",
        "An aura blade for a little more reach.",
        24,
        0.65,
        180,
        20,
        2.8,
      ],
      [
        "Jajanken: Paper",
        "EMISSION",
        "A ranged aura shot. Trade raw power for distance.",
        22,
        0.7,
        650,
        16,
        2.4,
      ],
    ],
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
    moves: [
      [
        "Lightning Palm",
        "TRANSMUTATION",
        "Close-range electricity briefly stuns on contact.",
        24,
        0.18,
        110,
        18,
        2.2,
      ],
      [
        "Thunderbolt",
        "TRANSMUTATION",
        "An electrical strike at medium range.",
        30,
        0.55,
        310,
        21,
        3.5,
      ],
      [
        "Godspeed",
        "TRANSMUTATION",
        "Six seconds of boosted movement and faster strikes.",
        42,
        0.1,
        0,
        0,
        11,
      ],
    ],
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
    moves: [
      [
        "Bungee Gum",
        "TRANSMUTATION",
        "Attach elastic aura and pull your rival toward you.",
        25,
        0.45,
        380,
        12,
        3.2,
      ],
      [
        "Shu: Playing Card",
        "AURA APPLICATION",
        "An aura-reinforced card sent across the arena.",
        18,
        0.2,
        650,
        15,
        1.8,
      ],
      [
        "Elastic Recoil",
        "GAME ADAPTATION",
        "Use elastic aura to surge forward with a strike.",
        32,
        0.3,
        240,
        24,
        4.5,
      ],
    ],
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
  keys = new Set(),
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
const RIVAL_MOVES = {
  cannon: [
    "Comet Shot",
    "EMISSION",
    "Slow aura projectile",
    22,
    0.68,
    640,
    18,
    3.9,
  ],
  ram: [
    "Iron Drive",
    "ENHANCEMENT",
    "Telegraphed charge",
    25,
    0.79,
    300,
    23,
    4.6,
  ],
  lance: [
    "Prism Lance",
    "TRANSMUTATION",
    "Midrange aura thrust",
    25,
    0.64,
    290,
    20,
    4.1,
  ],
};
const RIVAL_KITS = {
  boxer: ["ram"],
  guard: ["ram"],
  runner: ["lance"],
  counter: ["lance"],
  emitter: ["cannon"],
  breaker: ["ram"],
  lancer: ["lance"],
  master: ["cannon", "ram", "lance"],
};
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
  if (!fighter.rival) return FIGHTERS[fighter.id].moves;
  return RIVAL_KITS[fighter.rival.style].map((move) => RIVAL_MOVES[move]);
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
  training: { id: "lesson", name: "Aura efficiency", effect: "−2 aura per technique", costs: [50000, 120000, 220000] },
  footwork: { id: "footwork", name: "Footwork", effect: "−2 aura per dodge", costs: [25000, 95000] },
  flow: { id: "flow", name: "Steady Ten", effect: "+1 aura/sec in Ten", costs: [135000], requires: { training: 2 } },
  breath: { id: "breath", name: "Quiet breath", effect: "+4 aura/sec in Zetsu", costs: [110000], requires: { footwork: 2 } },
  mastery: { id: "mastery", name: "Ren mastery", effect: "Ren drains 1 less aura/sec", costs: [300000], requires: { flow: 1, breath: 1 } },
};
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
let profiles = {};
try {
  const saved = JSON.parse(localStorage.getItem(CAREER_KEY) || "{}");
  if (saved && typeof saved === "object" && !Array.isArray(saved))
    profiles = saved;
  const lobby = JSON.parse(localStorage.getItem(CAREER_LOBBY_KEY) || "null");
  if (lobby && Object.hasOwn(FIGHTERS, lobby.fighter)) {
    selected = lobby.fighter;
  }
} catch {}

function saveLobby() {
  try {
    localStorage.setItem(
      CAREER_LOBBY_KEY,
      JSON.stringify({ fighter: selected }),
    );
  } catch {}
}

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
    nen: saved.nen === true || number("floor", 1, 200) >= NEN_FLOOR,
    jenny: number("jenny", 0, Number.MAX_SAFE_INTEGER),
    prestige: number("prestige", 0, Number.MAX_SAFE_INTEGER),
    wins: number("wins", 0, 10),
    losses: number("losses", 0, 3),
    bouts: number("bouts", 0, Number.MAX_SAFE_INTEGER),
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
function saveCareer(profile) {
  profiles[selected] = profile;
  try {
    localStorage.setItem(CAREER_KEY, JSON.stringify(profiles));
  } catch {}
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
        message: "Registration deadline missed. Start again on floor 1.",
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
    next.jenny += 152;
    message = win
      ? `Placed on floor ${next.floor}. Received 152 Jenny.`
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
        "Four losses ended this qualifying run. Start again on floor 1.";
    } else message = `${next.losses}/4 losses in this qualifying run.`;
  }
  return { next, message };
}
function pointLimit() {
  return careerMatch?.floor === 1 ? Infinity : 10;
}
function techniqueCost(f, index) {
  return movesFor(f)[index][3] - f.discount;
}
function refreshCareer() {
  const progress = careerFor(selected);
  $("#career").hidden = !careerMode;
  $("#career-toggle").textContent = careerMode
    ? "Switch to exhibition"
    : "Play tower career";
  $("#career-fighter").textContent = FIGHTERS[selected].name;
  $("#career-floor").textContent = progress.master
    ? `Floor Master · ${progress.masterFloor}`
    : `Floor ${progress.floor}`;
  $("#career-jenny").textContent = `${progress.jenny.toLocaleString()} Jenny`;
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
            : `${progress.wins}/10 qualifying wins · ${progress.losses}/4 losses · Wins earn prestige.`;
  const next = towerBout(progress, masterSeat);
  $("#private-room").hidden = progress.floor < 100;
  $("#master-select").hidden = !next.challenge;
  $("#prep-controls").hidden =
    progress.floor !== 200 || progress.wins === 10 || progress.master;
  $("#prep-status").textContent = progress.registered
    ? `${PREP_DAYS - progress.prepDay} in-game days to fight`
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
    next.rival.name + " · " + RIVAL_STYLE[next.rival.style].label;
  $("#career-track").value = progress.floor;
  $("#career-unlock").textContent = progress.nen
    ? "Nen unlocked"
    : `Nen unlocks on floor ${NEN_FLOOR}`;
  $("#skill-root").textContent = progress.nen ? "Nen awakened" : "Unlock Nen on floor 100";
  for (const [key, skill] of Object.entries(SKILLS)) {
    const button = $("#career-" + skill.id);
    const rank = progress[key];
    const price = skill.costs[rank];
    const lock = skillLock(skill, progress);
    const status = !price ? "Mastered" : lock || price.toLocaleString() + " Jenny";
    button.innerHTML = `<strong>${skill.name} · ${rank}/${skill.costs.length}</strong><span>${skill.effect}</span><span>${status}</span>`;
    button.className = !price ? "learned" : lock ? "locked" : "";
    button.disabled = !price || !!lock || progress.jenny < price;
  }
  for (const control of SHOP_CONTROLS) populateShop(control, progress);
}
function skillLock(skill, profile) {
  if (!profile.nen) return "Requires Nen";
  const missing = Object.entries(skill.requires || {})
    .filter(([key, rank]) => profile[key] < rank)
    .map(([key, rank]) => SKILLS[key].name + " " + rank);
  return missing.length ? "Requires " + missing.join(" + ") : "";
}
const betweenBouts = () => mode === "ready" || mode === "over";
function careerLobby() {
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
    stance: 0,
    focus: 0,
    lastMove: -1,
    release: 0,
    cool: [0, 0, 0],
    attackCool: 0,
    attack: null,
    pose: 0,
    stun: 0,
    inv: 0,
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
const CROWD_SOUNDS = { hit: "crowd-hit.wav", finish: "crowd-ko.wav" };
const CROWD_SIZES = [0.19, 0.27, 0.38, 0.49, 0.62, 0.79, 1];
let crowdReaction = null;
let crowdAudio;
let crowdSource;
let crowdMuted = false;
const crowdBuffers = {};
let sfxMuted = false;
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
function prepareCrowdSound() {
  if (typeof AudioContext === "undefined") return;
  if (!crowdAudio) {
    crowdAudio = new AudioContext();
    for (const [cue, url] of Object.entries(CROWD_SOUNDS)) {
      fetch(url)
        .then((response) => {
          if (!response.ok) throw Error("Crowd clip unavailable");
          return response.arrayBuffer();
        })
        .then((data) => crowdAudio.decodeAudioData(data))
        .then((buffer) => {
          crowdBuffers[cue] = buffer;
        })
        .catch(() => {});
    }
  }
  if (crowdAudio.state === "suspended") crowdAudio.resume().catch(() => {});
}
function playSfx(name) {
  if (sfxMuted || !crowdAudio || crowdAudio.state !== "running") return;
  const now = crowdAudio.currentTime;
  const gain = crowdAudio.createGain();
  const osc = crowdAudio.createOscillator();
  const filter = crowdAudio.createBiquadFilter();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(name === "punch" ? 0.24 : 0.18, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + (name === "godspeed" ? 0.24 : 0.18));
  filter.type = name === "gum" ? "lowpass" : "bandpass";
  filter.frequency.value = name === "jajanken" ? 480 : name === "godspeed" ? 1800 : 720;
  osc.type = name === "godspeed" ? "sawtooth" : "triangle";
  osc.frequency.setValueAtTime(name === "jajanken" ? 120 : name === "gum" ? 280 : name === "godspeed" ? 900 : 95, now);
  osc.frequency.exponentialRampToValueAtTime(name === "godspeed" ? 220 : name === "gum" ? 110 : 48, now + 0.18);
  osc.connect(filter).connect(gain).connect(crowdAudio.destination);
  osc.start(now);
  osc.stop(now + 0.26);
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
  try {
    localStorage.setItem("nen-crowd-muted", String(crowdMuted));
  } catch {}
};

function reset() {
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
  const bout = careerMatch || (profile ? towerBout(profile) : null);
  activeVenue = bout?.venue || null;
  if (bout) {
    enemy.rival = bout.rival;
    if (bout.floor < 200) {
      enemy.hp = enemy.maxHp =
        bout.floor === 1 ? 43 : 55 + Math.round(bout.floor / 8);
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
  keys.clear();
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
  $("#abilities").innerHTML = FIGHTERS[selected].moves
    .map(
      (m, i) =>
        `<article class="ability"><kbd>${["K", "L", "I"][i]}</kbd><h3>${m[0]}</h3><small>${m[1]} · ${m[3]} AURA</small><p>${m[2]}</p></article>`,
    )
    .join("");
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
  $("#overlay").hidden = false;
  $("#overlay h2").textContent = title;
  $("#overlay p").textContent = sub;
  $("#start").innerHTML = button + " <span>↗</span>";
}
$("#start").onclick = () => {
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
  mode = "playing";
  $("#overlay").hidden = true;
  $(".game-shell").scrollIntoView?.({ block: "center" });
  hud();
  toast(
    practice
      ? "TRAINING · Your rival will not attack"
      : careerMatch
        ? `FLOOR ${careerMatch.arenaFloor} · FIGHT`
        : "ROUND " + round + " · FIGHT",
  );
};
function togglePause() {
  if (mode === "playing") {
    mode = "paused";
    keys.clear();
    showOverlay("Take a breath.", "Your match is paused.", "RESUME MATCH");
  } else if (mode === "paused") {
    mode = "playing";
    $("#overlay").hidden = true;
    last = performance.now();
  }
  $("#pause").textContent = mode === "paused" ? "▶ Resume · P" : "Ⅱ Pause · P";
}
$("#pause").onclick = togglePause;
$("#reset").onclick = () => {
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
$("#master-floor").innerHTML = FLOOR_MASTERS.map(
  (master, i) =>
    `<option value="${230 + i}">${230 + i} · ${master.name}</option>`,
).join("");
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
};
$("#prep-register").onclick = () => {
  if (!betweenBouts() || !careerMode) return;
  const profile = careerFor(selected);
  if (profile.floor !== 200 || profile.registered) return;
  saveCareer({ ...profile, registered: true, prepDay: 0 });
  refreshCareer();
  careerLobby();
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
  $("#career-message").textContent = message;
};
$("#private-training").onclick = () => {
  if (betweenBouts() && !practice) $("#practice").onclick();
  if (betweenBouts()) $(".game-shell").scrollIntoView?.({ block: "center" });
};
for (const [key, skill] of Object.entries(SKILLS)) {
  $("#career-" + skill.id).onclick = () => {
    if (!betweenBouts()) return;
    const profile = careerFor(selected);
    const price = skill.costs[profile[key]];
    if (!price || skillLock(skill, profile) || profile.jenny < price) return;
    profile.jenny -= price;
    profile[key]++;
    saveCareer(profile);
    refreshCareer();
    $("#career-message").textContent = skill.name + " learned. " + skill.effect + " in ranked bouts.";
  };
}
function shopButton(control, profile) {
  const id = $(control.select).value;
  const item = SHOP_ITEMS[id];
  const button = $(control.button);
  if (!item || profile.owned.includes(id)) {
    button.textContent = `Equip ${control.slot === "color" ? "aura" : "trail"}`;
  } else if (item.prestige && profile.prestige < item.prestige) {
    button.textContent = `Requires ${item.prestige} prestige`;
  } else {
    button.textContent = `Buy · ${item.price.toLocaleString()} Jenny`;
  }
  button.disabled =
    id === profile[control.slot] ||
    (!!item &&
      !profile.owned.includes(id) &&
      (item.prestige || 0) > profile.prestige);
}
function populateShop(control, profile) {
  const select = $(control.select);
  const options = Object.entries(SHOP_ITEMS).filter(
    ([, item]) => item.slot === control.slot,
  );
  select.innerHTML =
    `<option value="${control.free}">${control.label}</option>` +
    options
      .map(([id, item]) => {
        const owned = profile.owned.includes(id);
        const detail = owned
          ? "Owned"
          : item.prestige > profile.prestige
            ? `${item.prestige} prestige`
            : `${item.price.toLocaleString()} Jenny`;
        return `<option value="${id}">${item.name} · ${detail}</option>`;
      })
      .join("");
  select.value = profile[control.slot];
  shopButton(control, profile);
}
for (const control of SHOP_CONTROLS) {
  $(control.select).onchange = () => shopButton(control, careerFor(selected));
  $(control.button).onclick = () => {
    if (!betweenBouts()) return;
    const profile = careerFor(selected);
    const id = $(control.select).value;
    const item = SHOP_ITEMS[id];
    if (id !== control.free && (!item || item.slot !== control.slot)) return;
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
  $("#help-dialog").showModal();
};
$("#close-help").onclick = () => $("#help-dialog").close();
document.querySelectorAll(".nav").forEach(
  (b) =>
    (b.onclick = () => {
      if (mode === "playing") togglePause();
      $(".nav.active").classList.remove("active");
      b.classList.add("active");
      $("#arena-view").hidden = b.dataset.view !== "arena";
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
    "Suppressing aura hides presence and relieves fatigue, but leaves you exposed to Nen. Here, recovery accelerates, damage taken rises, and Nen attacks are disabled.",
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
$("#codex-grid").innerHTML = codex
  .map(
    (c) =>
      `<article><div class="eyebrow">${c[1]}</div><h2>${c[0]}</h2><p>${c[2]}</p></article>`,
  )
  .join("");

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
  return (f.stance === 1 ? 1.25 : 1) * (1 + bias(f));
}
function technique(f) {
  if (!f.nen)
    return [
      "Hand-to-hand",
      f.rival
        ? RIVAL_STYLE[f.rival.style].label
        : `Nen unlocks at floor ${NEN_FLOOR}`,
    ];
  if (f.stance === 2) return ["Zetsu", "Suppressed"];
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
      ? RIVAL_KITS[f.rival.style][i] === "ram"
        ? "Shoulder"
        : "Palm"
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
    pct = splits[f.focus];
  $("#" + w + "-state").textContent = f.nen
    ? stances[f.stance].toUpperCase() +
      " · " +
      Math.ceil(f.aura) +
      " / 100 · " +
      ["+4/s", "−7/s", "+19/s"][f.stance]
    : "NEN LOCKED";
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
  if (player.pull || enemy.pull || intermission > 0) return;
  if (
    mode === "playing" &&
    !player.nen &&
    ["q", "f", "k", "l", "i"].includes(k)
  ) {
    toast(`Nen unlocks at floor ${NEN_FLOOR}.`);
    return;
  }
  if (mode === "playing" && k === "f") {
    if (player.stance === 2) {
      toast("Leave Zetsu to shift aura");
      return;
    }
    player.focus = (player.focus + 1) % 3;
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
    player.stance = (player.stance + 1) % 3;
    if (player.stance === 2) {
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
    player.aura -= dodgeCost(player);
    player.dodge = DODGE_TIME;
    player.velocityX = 0;
    player.dodgeDir = keys.has("a") ? -1 : keys.has("d") ? 1 : player.face;
    player.inv = 0.38;
    player.attack = null;
    burst(player.x, 435 - player.y, 12, FIGHTERS[player.id].color);
  }
}
const normalize = (k) =>
  ({ ArrowLeft: "a", ArrowRight: "d", ArrowUp: "w", ArrowDown: "s" })[k] ||
  k.toLowerCase();
addEventListener("keydown", (e) => {
  if ($("#help-dialog").open) return;
  const k = normalize(e.key);
  if (
    ["a", "d", "w", "s", "j", "k", "l", "i", "q", "f", " ", "p"].includes(k) &&
    !$("#arena-view").hidden
  ) {
    if (
      mode !== "playing" &&
      e.target.matches("button") &&
      (k === " " || k === "Enter")
    )
      return;
    e.preventDefault();
    if (k === "p" && !e.repeat) togglePause();
    if (!keys.has(k)) action(k);
    keys.add(k);
  }
});
addEventListener("keyup", (e) => keys.delete(normalize(e.key)));
addEventListener("blur", () => {
  keys.clear();
  if (mode === "playing") togglePause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && mode === "playing") togglePause();
});
document.querySelectorAll("[data-key]").forEach((b) => {
  b.onpointerdown = (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    keys.add(b.dataset.key);
    action(b.dataset.key);
  };
  b.onpointerup =
    b.onpointercancel =
    b.onlostpointercapture =
      () => keys.delete(b.dataset.key);
  b.onclick = (e) => {
    if (e.detail === 0) action(b.dataset.key);
  };
});
function strike(f) {
  if (f.pull || (f === player ? enemy : player).pull?.source === f) return;
  if (f.attackCool > 0 || f.attack || f.stun > 0) return;
  f.attackCool = f.god > 0 ? 0.42 : 0.76;
  const style = f.rival && RIVAL_STYLE[f.rival.style];
  f.windup = style?.windup ?? (f.team ? 0.44 : 0.13);
  f.punch = 0;
  f.attack = {
    kind: "strike",
    t: f.windup,
    range: style?.range ?? 105,
    damage: style?.damage ?? (f.god > 0 ? 10 : 8),
  };
  f.pose = f.attack.t + 0.19;
}
function ability(f, i) {
  if (!f.nen) return;
  if (!f.weapons && f.id === "hisoka" && !f.rival && i === 1) {
    toast("Weapons are permitted from floor 200.");
    return;
  }
  const m = movesFor(f)[i];
  const cost = techniqueCost(f, i);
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
  f.aura -= cost;
  f.cool[i] = m[7];
  f.attack = {
    kind: "ability",
    i,
    t: m[4] + (f.team ? 0.28 : 0),
    range: m[5],
    damage: m[6],
    total: m[4] + (f.team ? 0.28 : 0),
  };
  f.pose = f.attack.total + 0.3;
  if (f.team === 0) {
    playSfx(f.id === "gon" && i === 0 ? "jajanken" : f.id === "killua" && i === 0 ? "godspeed" : f.id === "hisoka" && i === 0 ? "gum" : "nen");
  }
  if (f.team === 0) toast(m[0].toUpperCase());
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
function hit(a, b, damage, kind, power = output(a), contact) {
  if (b.inv > 0 || (kind !== "projectile" && Math.abs(a.y - b.y) > 110))
    return false;
  const amount =
    damage *
    power *
    (1 + bias(b)) *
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
  b.inv = b.team ? (a.god > 0 ? 0.39 : 0.92) : 1.18;
  if (!practice) enemy.retreat = Math.max(enemy.retreat, b.team ? 0.84 : 1.08);
  if (b.team) aiTimer = Math.max(aiTimer, 1.18);
  if (b.attack?.kind === "strike") b.attack = null;
  const direction = contact?.direction ?? a.face;
  const x = contact?.x ?? b.x - direction * 20;
  const y = contact?.y ?? 366 - b.y;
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
    if (a.team === 0) playSfx("punch");
    a.punch = 0.176;
    a.lunge = 0.17;
    a.lungeDistance = Math.max(2, Math.min(47, Math.abs(b.x - a.x) - 61));
  }
  if (!reduced) hitPause = Math.max(hitPause, critical ? 0.055 : 0.031);
  b.pose = b.punch = 0;
  if (b.attack && b.attack.kind === "ability") {
    b.attack = null;
    if (b.team === 0) toast("CHARGE INTERRUPTED");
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
    duration: 0.53,
    life: 0.53,
    color: auraColor(a),
    text: down
      ? `${critical ? "CRITICAL +2" : "CLEAN +1"} · DOWN +1`
      : critical
        ? "CRITICAL HIT +2"
        : "CLEAN HIT +1",
  });
  return true;
}
function resolve(f, a) {
  const target = f === player ? enemy : player;
  const dist = Math.abs(f.x - target.x);
  const forward = (target.x - f.x) * f.face > 0;
  if (a.kind === "strike") {
    f.punch = 0.23;
    if (dist < a.range && forward) hit(f, target, a.damage, "strike");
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
  colorEffect(
    f,
    a,
    target,
    dist < a.range &&
      forward &&
      target.inv <= 0 &&
      Math.abs(f.y - target.y) <= 110,
  );
  if (id === "killua" && i === 2) {
    f.god = 6;
    burst(f.x, 365 - f.y, 24, "#95edff");
    return;
  }
  if ((id === "gon" && i === 2) || (id === "hisoka" && i === 1)) {
    projectiles.push({
      x: f.x + f.face * 46,
      y: 365 - f.y,
      dir: f.face,
      owner: f,
      power: output(f),
      damage: a.damage,
      life: 1.5,
      card: id === "hisoka",
    });
    return;
  }
  if (id === "hisoka" && i === 2) {
    f.x = Math.max(
      85,
      Math.min(1115, f.x + f.face * Math.min(170, Math.max(0, dist - 65))),
    );
  }
  if (dist < a.range && forward) {
    if (id === "hisoka" && i === 0) {
      if (hit(f, target, a.damage, "gum")) {
        target.pull = { source: f, origin: target.x, side: f.face, t: 0 };
        target.stun = 0.52;
        f.retreat = 0;
        f.attackCool = 0.48;
      }
    } else hit(f, target, a.damage, id === "killua" ? "electric" : "nen");
  }
}
function resolveRivalMove(f, target, attack, dist, forward) {
  const move = RIVAL_KITS[f.rival.style][attack.i];
  effects.push({
    kind: "rival-" + move,
    from: f,
    x: f.x,
    y: 367 - f.y,
    face: f.face,
    duration: 0.42,
    life: 0.42,
  });
  if (move === "cannon") {
    projectiles.push({
      x: f.x + f.face * 46,
      y: 365 - f.y,
      dir: f.face,
      owner: f,
      power: output(f),
      damage: attack.damage,
      life: 1.5,
      speed: 450,
    });
    return;
  }
  if (!forward || dist >= attack.range) return;
  if (move === "ram" && Math.abs(f.y - target.y) <= 110)
    f.x += f.face * Math.min(150, Math.max(0, dist - 80));
  hit(f, target, attack.damage, "nen");
}
// Effect positions are in arena space. Projectiles and the gum tether use live combat positions.
function colorEffect(f, a, target, connected) {
  const kind = {
    gon: ["rock", "scissors", "paper"],
    killua: ["palm", "bolt", "speed"],
    hisoka: ["gum", "card", "recoil"],
  }[f.id][a.i];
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
function drawCharge(f) {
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
      const start = Math.min(91, length * 0.68);
      const X = start + (length - start) * u,
        Y = -150 + (f.y - target.y + 42) * u;
      gum(start, -150, X, Y, (1 - u) * 56 * Math.sin(q * 8), 12 - 8 * u);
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
    const x =
        e.from.x + e.face * Math.min(91, Math.abs(e.to.x - e.from.x) * 0.68),
      y = 324 - e.from.y;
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
  const previousDodge = f.dodge;
  f.attackCool = Math.max(0, f.attackCool - dt);
  f.cool = f.cool.map((c) => Math.max(0, c - dt));
  for (const key of [
    "stun",
    "inv",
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
  if (!f.nen) f.aura = 0;
  else if (f.stance === 1) {
    f.aura = Math.max(0, f.aura - dt * (7 - (f.mastery || 0)));
    if (f.aura === 0) f.stance = 0;
  } else {
    const rate = f.stance === 2 ? 19 + 4 * (f.breath || 0) : 4 + (f.flow || 0);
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
      (f.dodgeDir || f.face) * 146 * (glide(f.dodge) - glide(previousDodge));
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
function animateRun(f, velocity, dt) {
  const speed = Math.abs(velocity);
  const target = Math.min(1, speed / 190) * (f.y > 0 ? 0.22 : 1);
  const blend = 1 - Math.exp(-dt * (target > f.runBlend ? 16 : 20));
  f.runBlend += (target - f.runBlend) * blend;
  f.runDirection += (Math.sign(velocity) - f.runDirection) * blend;
  f.walk += (speed / 31 + f.runBlend * 4) * dt;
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
        FIGHTERS[player.id].speed *
        (player.god > 0 ? 1.75 : 1) *
        (player.attack?.kind === "ability" ? 0.28 : 1);
    }
    if (keys.has("w") && player.y === 0 && !player.attack) {
      player.vy = 540;
      player.y = 0.1;
    }
    if (keys.has("j")) strike(player);
  }
  if (!practice) {
    aiTimer -= dt;
    const d = Math.abs(player.x - enemy.x);
    const rival = enemy.rival;
    const style = rival && RIVAL_STYLE[rival.style];
    const rawRange = style?.range ?? 104;
    const ranged = rival?.style === "emitter" || rival?.style === "master";
    if (enemy.stun <= 0 && !enemy.attack && !player.pull) {
      // Open at walking speed, hold space between exchanges, then commit.
      const recovery = enemy.retreat > 0 || enemy.stance === 2;
      const spacing =
        ranged && enemy.aura >= 22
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
        (style?.speed ?? 1) *
        (enemy.god > 0 ? 1.38 : 1);

      if (aiTimer <= 0 && enemy.retreat <= 0) {
        enemy.focus = enemy.nen
          ? rival?.style === "guard" || enemy.hp < 35
            ? 2
            : round > 1 && d < 130
              ? 1
              : 0
          : 0;
        enemy.stance = !enemy.nen
          ? 0
          : enemy.aura < 18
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
                enemy.nen &&
                enemy.cool[i] <= 0 &&
                enemy.aura >= m[3] &&
                (m[5] >= d || !m[5]),
            );
          if (
            d < rawRange &&
            (!options.length || Math.random() < (ranged ? 0.32 : 0.62))
          )
            strike(enemy);
          else if (options.length && d < 410)
            ability(
              enemy,
              options[Math.floor(Math.random() * options.length)].i,
            );
          aiTimer = enemy.attack
            ? enemy.attack.t +
              (style?.rest ?? 1.95) +
              Math.random() * 0.7 -
              (round - 1) * 0.18
            : 0.22;
        }
      }
    }
  }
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
    animateRun(f, f.velocityX, dt);
  }
  player.x = Math.max(85, Math.min(1115, player.x));
  enemy.x = Math.max(85, Math.min(1115, enemy.x));
  if (Math.abs(player.x - enemy.x) < 53 && Math.abs(player.y - enemy.y) < 65) {
    const mid = (player.x + enemy.x) / 2;
    player.x = mid - player.face * 27;
    enemy.x = mid + player.face * 27;
  }
  for (const p of projectiles) {
    const previousX = p.x;
    p.x += p.dir * (p.speed ?? 560) * dt;
    p.life -= dt;
    const t = p.owner === player ? enemy : player;
    if (
      Math.min(previousX, p.x) <= t.x + 35 &&
      Math.max(previousX, p.x) >= t.x - 35 &&
      Math.abs(p.y - (365 - t.y)) < 76
    ) {
      const contactX = t.x - p.dir * 22;
      hit(p.owner, t, p.damage, "projectile", p.power, {
        x: contactX,
        y: p.y,
        direction: p.dir,
      });
      p.life = 0;
    }
  }
  projectiles = projectiles.filter((p) => p.life > 0 && p.x > 0 && p.x < 1200);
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
      f.y = f.vy = f.stun = f.knockdown = f.dodge = f.pose = f.inv = 0;
      f.pull = f.attack = f.shove = null;
      f.lunge = f.impact = f.velocityX = 0;
    }
    projectiles = [];
    effects = [];
    aiTimer = 2.1;
    toast(`ROUND ${boutRound - 1} COMPLETE`);
  }
  if (practice) {
    if (enemy.hp <= 0) enemy.hp = 100;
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
  mode = "over";
  keys.clear();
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
    reactCrowd(
      "finish",
      knockout
        ? "Crowd erupts · Knockout"
        : win
          ? "Crowd celebrates · Victory"
          : "Crowd applauds · Decision",
    );
  }
  if (careerMatch) {
    const { next, message } = careerResult(
      careerFor(selected),
      careerMatch,
      win ? "win" : draw ? "draw" : "loss",
      { seconds: boutElapsed, health: player.hp },
    );
    saveCareer(next);
    refreshCareer();
    $("#career-message").textContent = message;
    showOverlay(
      forced ? "Bout forfeited" : win ? "Victory" : draw ? "Draw" : "Defeat",
      message,
      next.wins === 10 && !next.master ? "CHALLENGE FLOOR MASTER" : "NEXT BOUT",
    );
    hud();
    return;
  }
  if (win) {
    wins++;
    runWins++;
    try {
      localStorage.setItem("nen-wins", String(wins));
    } catch {}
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
        ? `${player.score} — ${enemy.score} · ${runWins} of 3 exhibitions won.`
        : `${player.score} — ${enemy.score} · Protect your aura. Read the next opening.`,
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
  $("#match-kind").textContent = floor
    ? careerMatch?.challenge
      ? "FLOOR MASTER"
      : "RANKED BOUT"
    : "EXHIBITION MATCH";
  const placement = (careerMatch?.floor ?? lobbyFloor) === 1;
  $("#points-label").textContent = placement ? "KNOCKOUT" : "FIRST TO 10";
  $("#win-label").textContent = placement
    ? "KNOCKOUT"
    : "10 POINTS OR KNOCKOUT";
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
  Object.keys(GRAPHICS).map((key) => [key, "tower-" + key + ".jpg"]),
);
const RIVAL_HEAD_URL = "rival-heads.png";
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
    sheet.src = id + ".png";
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
    f.punch > 0 ? ease(punchTime / 0.052) * ease(f.punch / 0.15) : 0;
  const cock = f.punch > 0 ? 1 - ease(punchTime / 0.052) : windup;
  const run = f.runBlend * (1 - tuck);
  const lean = run * f.runDirection * f.face;
  const rearSwing = Math.max(0, -stride);
  const nearSwing = Math.max(0, stride);

  ctx.save();
  ctx.translate(-progress * 12 + follow * 13, 0);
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
let fighterSurface;
function renderFighterLighting(paint) {
  if (!document.createElement) {
    paint();
    return;
  }
  if (!fighterSurface) {
    fighterSurface = document.createElement("canvas");
    fighterSurface.width = 460;
    fighterSurface.height = 380;
  }
  const g = fighterSurface.getContext("2d");
  const main = ctx;
  const originX = 207,
    originY = 299;
  g.clearRect(0, 0, fighterSurface.width, fighterSurface.height);
  g.save();
  g.translate(originX, originY);
  ctx = g;
  try {
    paint();
  } finally {
    ctx = main;
    g.restore();
  }
  const lights = GRAPHICS[activeVenue?.motif || "observatory"];
  const grade = g.createLinearGradient(90, 18, 300, 350);
  grade.addColorStop(0, lights.light + "55");
  grade.addColorStop(0.36, lights.light + "0a");
  grade.addColorStop(1, lights.shade + "70");
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = grade;
  g.fillRect(0, 0, fighterSurface.width, fighterSurface.height);
  g.restore();
  main.save();
  main.shadowColor = lights.light + "80";
  main.shadowBlur = 2.7;
  main.shadowOffsetX = -1;
  main.shadowOffsetY = -1;
  main.drawImage(fighterSurface, -originX, -originY);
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
      ctx.drawImage(a.run[1], -81, -166, 162, 166);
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
    : Math.sin(clock * 4) * (1 - f.runBlend) * 1.8 - gait * 7;
  const rush = f.punch > 0 ? Math.sin((Math.PI * f.punch) / 0.23) : 0;
  ctx.save();
  const spring = ease(f.lunge / 0.17);
  const recoil = ease(f.impact / 0.23);
  ctx.translate(
    f.x + f.face * f.lungeDistance * spring + f.impactDirection * recoil * 11,
    470 - f.y,
  );
  ctx.scale(f.face, 1);
  if (f.knockdown <= 0) ctx.rotate(recoil * f.impactDirection * f.face * 0.16);
  if (f.knockdown > 0) {
    const fall = Math.min(1, (0.65 - f.knockdown) * 13, f.knockdown * 7);
    ctx.rotate(-1.1 * fall);
    ctx.scale(1, 1 - 0.36 * fall);
  }
  if (f.nen && f.stance !== 2) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const guard = (100 - splits[f.focus]) / 100;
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
  ctx.translate(hit * 12 + rush * 7 - f.stun * 18, bob + (charge ? 8 : 0));
  renderFighterLighting(() => {
    if (f.rival) drawTowerRival(f, stride, 0, rush, charge);
    else if (f.id === "gon")
      drawGon(a, f, stride, charge, f.punch > 0 ? 0 : hit, land);
    else {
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
          ? a.run[Math.floor(clock * 17) % 3]
          : a.idle[Math.floor(clock * 7) % 4];
      // Keep the supplied sheets on the same visual baseline. Their source
      // crops have different amounts of headroom, so a shared scale makes
      // Hisoka's head float above his shoulders and Killua's sit too low.
      const scale = f.id === "hisoka" ? 1.62 : f.id === "killua" ? 1.49 : 1.535;
      const spriteLift = f.id === "hisoka" ? 7 : f.id === "killua" ? 3 : 0;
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
      attack = splits[f.focus] / 100;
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
    ctx.globalAlpha = charge ? 0.93 : 0.55;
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
  if (charge && !f.rival) drawCharge(f);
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
    const p = 1 - f.attack.t / (f.attack.total || 0.44);
    line(f.x - 36, 252 - f.y, f.x + 36, 252 - f.y, "#54271a", 6);
    line(f.x - 36, 252 - f.y, f.x - 36 + p * 72, 252 - f.y, "#ffb761", 5);
    ctx.fillStyle = "#ffd582";
    ctx.font = "bold 32px sans-serif";
    ctx.fillText("!", f.x, 240 - f.y);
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

function drawTowerRival(f, stride, bob, rush, charge) {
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
  const silhouette = build > 1.1 ? 1.18 : build < 0.94 ? 0.92 : 1;
  const wind = charge
    ? ease(1 - f.attack.t / f.attack.total)
    : f.attack?.kind === "strike"
      ? ease(1 - f.attack.t / f.windup)
      : 0;
  const attack = rush * 32 + (f.release > 0.77 ? (f.release - 0.77) * 180 : 0);
  const tuck = f.y > 0 ? 17 : 0;
  const guard = style === "guard" ? 17 : 0;
  ctx.save();
  ctx.translate(0, bob * 0.65 + 9 * wind);
  ctx.scale(silhouette, build);
  const limb = (x, y, nx, ny, width, tint) => {
    line(x, y, nx, ny, ink, width + 4);
    line(x, y, nx, ny, tint, width);
    const dx = nx - x,
      dy = ny - y,
      len = Math.hypot(dx, dy) || 1;
    const ox = (dy / len) * width * 0.22,
      oy = (-dx / len) * width * 0.22;
    line(x + ox, y + oy, nx + ox, ny + oy, "#f1f4ff40", width * 0.28);
    line(x - ox, y - oy, nx - ox, ny - oy, "#130e2a3d", width * 0.25);
  };
  for (const side of [-1, 1]) {
    const hip = 17 * side;
    const knee = hip + stride * 28 * side;
    const foot = hip * 1.28 + stride * 49 * side;
    const lift = Math.max(0, stride * side) * 22 + tuck;
    limb(
      hip,
      -78,
      knee,
      -43 - lift * 0.5,
      24,
      side < 0 ? "#25293c" : "#41455c",
    );
    limb(knee, -43 - lift * 0.5, foot, -13 - lift, 15, "#262f41");
    path(
      [
        [knee - 8, -51 - lift * 0.5],
        [knee + 8, -49 - lift * 0.5],
        [knee + 5, -38 - lift * 0.5],
        [knee - 5, -39 - lift * 0.5],
      ],
      side < 0 ? "#364050" : "#687487",
      ink,
      2,
    );
    line(foot + 1, -18 - lift, foot + 11, -18 - lift, color, 3);
    limb(
      foot - 5,
      -8 - lift,
      foot + 13,
      -8 - lift,
      11,
      side < 0 ? "#384255" : color,
    );
  }
  ctx.translate(0, -84);
  ctx.rotate(0.08 * stride - 0.22 * wind + 0.21 * rush - 0.6 * f.stun);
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
  // The back arm sits behind the jacket and shoulders.
  limb(-24, -52, -40 - stride * 10, -29, 15, "#334052");
  limb(-40 - stride * 10, -29, -32 + guard, -17 - guard, 12, skin);
  path(
    [
      [-31, -63],
      [17, -66],
      [33, -48],
      [25, -24],
      [18, 4],
      [-19, 4],
      [-30, -23],
    ],
    color,
    ink,
    4,
  );
  path(
    [
      [-26, -55],
      [16, -50],
      [13, 0],
      [-17, 0],
      [-24, -26],
    ],
    "#1a253a",
    null,
  );
  path(
    [
      [-29, -55],
      [-12, -62],
      [15, -17],
      [10, -8],
    ],
    color + "cd",
    null,
  );
  path(
    [
      [-28, -60],
      [-15, -65],
      [2, -46],
      [-5, -37],
      [-17, -48],
      [-27, -47],
    ],
    "#f4eece8a",
    null,
  );
  path(
    [
      [30, -49],
      [25, -23],
      [18, 3],
      [8, -2],
      [16, -27],
      [17, -46],
    ],
    "#100b258a",
    null,
  );
  line(-17, -25, -8, -19, "#d3dff96e", 1.8);
  line(-17, -19, -10, -13, "#d3dff94a", 1.5);
  if (style === "guard" || cut === "helmet") {
    path(
      [
        [-27, -55],
        [-8, -55],
        [-5, -31],
        [-22, -29],
        [-32, -38],
      ],
      color,
      ink,
      2.2,
    );
    line(-24, -51, -10, -51, "#fff6d6", 2);
  } else if (style === "emitter" || style === "master") {
    path(
      [
        [3, -44],
        [13, -35],
        [4, -25],
        [-5, -35],
      ],
      "#e1e7ec",
      ink,
      1.5,
    );
    path(
      [
        [3, -41],
        [8, -35],
        [4, -29],
        [0, -35],
      ],
      color,
      null,
    );
  }
  line(-22, -4, 20, -4, "#dce0dc", 5);
  line(6, -5, 12, -5, "#30343d", 6);
  const elbowX = 37 + attack * 0.5 - wind * 17;
  const elbowY = -34 - attack * 0.43;
  const fistX = 51 + attack - wind * 37 + stride * 11;
  const fistY = -21 - guard - attack * 0.75 - wind * 8;
  limb(22, -51, elbowX, elbowY, 17, color);
  limb(elbowX, elbowY, fistX, fistY, 13, skin);
  path(
    [
      [fistX - 10, fistY - 5],
      [fistX - 2, fistY - 10],
      [fistX + 8, fistY - 8],
      [fistX + 12, fistY - 2],
      [fistX + 9, fistY + 6],
      [fistX, fistY + 9],
      [fistX - 8, fistY + 5],
    ],
    cut === "wraps" ? "#f2dcc7" : color,
    ink,
    2.5,
  );
  line(fistX + 3, fistY - 5, fistX + 8, fistY - 4, "#fff1d799", 1.6);
  line(fistX - 3, fistY + 3, fistX + 4, fistY + 5, "#30203799", 1.4);
  const headArt = rivalHeads.get(cut === "visor" ? "helmet" : cut);
  if (headArt) {
    const height = cut === "crown" ? 69 : cut === "ponytail" ? 64 : 60;
    const width = Math.min(63, (headArt.w / headArt.h) * height);
    const { image, left, top, w, h } = headArt;
    ctx.drawImage(
      image,
      left,
      top,
      w,
      h,
      -width / 2,
      -54 - height,
      width,
      height,
    );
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
    e.kind === "rival-ram" ? 145 : e.kind === "rival-lance" ? 230 : 43;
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
    backdrop.width = canvas.width;
    backdrop.height = canvas.height;
    const foreground = ctx;
    ctx = backdrop.getContext("2d");
    drawArenaBackdrop(venue);
    ctx = foreground;
    arenaBackdrops.set(key, backdrop);
  }
  ctx.drawImage(arenaBackdrops.get(key), 0, 0);
}

function draw() {
  ctx.save();
  ctx.clearRect(0, 0, 1200, 560);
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
  drawFighter(player);
  drawFighter(enemy);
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
  const labelY = Math.max(143, y - 56 - age * 75) - (critical ? 10 : 0);
  ctx.strokeStyle = "#121923";
  ctx.lineWidth = 5;
  ctx.strokeText(String(damage), x, labelY);
  ctx.fillStyle = critical ? "#ffd37b" : "#fff9eb";
  ctx.fillText(String(damage), x, labelY);
  ctx.font = "bold 12px sans-serif";
  ctx.lineWidth = 3;
  ctx.strokeText(effect.text, x, labelY + 19);
  ctx.fillText(effect.text, x, labelY + 19);
}
function loop(now) {
  const elapsed = Math.min((now - (last || now)) / 1000, 0.08);
  last = now;
  if (mode !== "paused") updateCrowd(elapsed);
  if (hitPause > 0 && mode !== "paused") {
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
  draw();
  requestAnimationFrame(loop);
}
roster();
reset();
refreshCareer();
careerLobby();
if (typeof Image !== "undefined") {
  const start = $("#start");
  start.disabled = true;
  Object.keys(ART_URLS).forEach(loadArenaPlate);
  loadRivalHeads();
  Promise.all(Object.keys(FIGHTERS).map(loadHunter))
    .then(() => {
      roster();
      start.disabled = false;
    })
    .catch(() => {
      start.textContent = "Run node server.js to load sprites";
    });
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
