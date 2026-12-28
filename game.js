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
const AURA_COLORS = { original: null, glacier: "#84e5ff", ember: "#ffad70" };
const PRIZE_TIERS = [
  [10, 1000],
  [50, 50000],
  [100, 1000000],
  [150, 10000000],
  [190, 18000000],
];
let careerMode = false;
let careerMatch = null;
let activeVenue = null;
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
    careerMode = lobby.career === true;
  }
} catch {}

function saveLobby() {
  try {
    localStorage.setItem(
      CAREER_LOBBY_KEY,
      JSON.stringify({ fighter: selected, career: careerMode }),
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
    ? saved.owned.filter((item) => item === "glacier" || item === "ember")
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
    master: saved.master === true,
    masterFloor: saved.master === true ? number("masterFloor", 230, 250) : 0,
    registered:
      saved.registered === true ||
      number("wins", 0, 10) > 0 ||
      number("losses", 0, 3) > 0 ||
      saved.master === true,
    prepDay: number("prepDay", 0, PREP_DAYS - 1),
    owned,
    color: owned.includes(saved.color) ? saved.color : "original",
  };
}
function saveCareer(profile) {
  profiles[selected] = profile;
  try {
    localStorage.setItem(CAREER_KEY, JSON.stringify(profiles));
  } catch {}
}
function prizeFor(floor) {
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
  $("#career-lesson").textContent =
    progress.training === 3
      ? "Nen training complete"
      : `Nen lesson ${progress.training + 1} · ${lessonPrice(progress).toLocaleString()} Jenny`;
  $("#career-lesson").disabled =
    progress.training === 3 ||
    !progress.nen ||
    progress.jenny < lessonPrice(progress);
  $("#career-color").value = progress.color;
  const color = $("#career-color").value;
  $("#career-buy").textContent =
    color === "original" || progress.owned.includes(color)
      ? "Equip aura"
      : "Buy aura · 1,000 Jenny";
}
const lessonPrice = (profile) =>
  [50000, 250000, 1000000][profile.training] || 0;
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
    auraColor: null,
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
function reset() {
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
    player.auraColor = AURA_COLORS[profile.color];
  }
  time = careerMatch ? ROUND_SECONDS : 90;
  boutRound = 1;
  boutElapsed = 0;
  intermission = 0;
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
  $("#overlay").hidden = false;
  $("#overlay h2").textContent = title;
  $("#overlay p").textContent = sub;
  $("#start").innerHTML = button + " <span>↗</span>";
}
$("#start").onclick = () => {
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
$("#career-lesson").onclick = () => {
  if (!betweenBouts()) return;
  const profile = careerFor(selected);
  const price = lessonPrice(profile);
  if (!profile.nen || !price || profile.jenny < price) return;
  profile.jenny -= price;
  profile.training++;
  saveCareer(profile);
  refreshCareer();
  $("#career-message").textContent =
    "Lesson complete. Each signature move now costs 2 fewer aura per lesson.";
};
$("#career-color").onchange = () => {
  const color = $("#career-color").value;
  const owned = careerFor(selected).owned;
  $("#career-buy").textContent =
    color === "original" || owned.includes(color)
      ? "Equip aura"
      : "Buy aura · 1,000 Jenny";
};
$("#career-buy").onclick = () => {
  if (!betweenBouts()) return;
  const profile = careerFor(selected);
  const color = $("#career-color").value;
  if (!Object.hasOwn(AURA_COLORS, color)) return;
  if (color !== "original" && !profile.owned.includes(color)) {
    if (profile.jenny < 1000) {
      $("#career-message").textContent =
        "You need 1,000 Jenny for this aura color.";
      return;
    }
    profile.jenny -= 1000;
    profile.owned.push(color);
  }
  profile.color = color;
  saveCareer(profile);
  refreshCareer();
  $("#career-message").textContent = "Aura equipped for your Nen bouts.";
};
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
    (!player.nen || player.aura >= 12) &&
    player.stun <= 0
  ) {
    if (player.nen) player.aura -= 12;
    player.dodge = 0.19;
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
function hit(a, b, damage, kind, power = output(a)) {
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
  b.stun = down ? 0.65 : kind === "electric" ? 0.72 : 0.22;
  if (down) b.knockdown = 0.65;
  b.inv = b.team ? (a.god > 0 ? 0.39 : 0.92) : 1.18;
  if (!practice) enemy.retreat = Math.max(enemy.retreat, b.team ? 0.84 : 1.08);
  if (b.team) aiTimer = Math.max(aiTimer, 1.18);
  if (b.attack?.kind === "strike") b.attack = null;
  b.x = Math.max(
    85,
    Math.min(
      1115,
      b.x + a.face * (kind === "gum" ? 0 : damage >= 20 ? 90 : 42),
    ),
  );
  b.pose = b.punch = 0;
  if (b.attack && b.attack.kind === "ability") {
    b.attack = null;
    if (b.team === 0) toast("CHARGE INTERRUPTED");
  }
  burst(b.x, 410 - b.y, 22, auraColor(a));
  shake = reduced ? 0 : 6;
  effects.push({
    kind: "hit",
    x: b.x,
    y: 405 - b.y,
    life: 0.35,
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
  ])
    f[key] = Math.max(0, f[key] - dt);
  if (!f.nen) f.aura = 0;
  else if (f.stance === 1) {
    f.aura = Math.max(0, f.aura - dt * 7);
    if (f.aura === 0) f.stance = 0;
  } else f.aura = Math.min(100, f.aura + dt * (f.stance === 2 ? 19 : 4));
  if (f.y > 0 || f.vy > 0) {
    f.vy -= 1250 * dt;
    f.y = Math.max(0, f.y + f.vy * dt);
    if (f.y === 0) {
      f.vy = 0;
      f.landing = 0.19;
    }
  }
  if (f.dodge > 0) f.x += (f.dodgeDir || f.face) * 770 * dt;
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
    if (move) {
      playerSpeed =
        move *
        FIGHTERS[player.id].speed *
        (player.god > 0 ? 1.75 : 1) *
        (player.attack?.kind === "ability" ? 0.28 : 1);
      player.x += playerSpeed * dt;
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
      enemy.x += enemySpeed * dt;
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
  animateRun(player, playerSpeed, dt);
  animateRun(enemy, enemySpeed, dt);
  player.x = Math.max(85, Math.min(1115, player.x));
  enemy.x = Math.max(85, Math.min(1115, enemy.x));
  if (Math.abs(player.x - enemy.x) < 53 && Math.abs(player.y - enemy.y) < 65) {
    const mid = (player.x + enemy.x) / 2;
    player.x = mid - player.face * 27;
    enemy.x = mid + player.face * 27;
  }
  for (const p of projectiles) {
    p.x += p.dir * (p.speed ?? 560) * dt;
    p.life -= dt;
    const t = p.owner === player ? enemy : player;
    if (Math.abs(p.x - t.x) < 35 && Math.abs(p.y - (365 - t.y)) < 76) {
      hit(p.owner, t, p.damage, "projectile", p.power);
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
      f.pull = f.attack = null;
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
  $("#key-space small").textContent = player.nen ? "12 aura" : "Free";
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
  $("#round-label").textContent = careerMatch
    ? `FLOOR ${careerMatch.arenaFloor}`
    : "ROUND " + String(round).padStart(2, "0");
  $("#match-kind").textContent = careerMatch
    ? careerMatch.challenge
      ? "FLOOR MASTER"
      : "RANKED BOUT"
    : "EXHIBITION MATCH";
  const placement = careerMatch?.floor === 1;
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
function loadHunter(id) {
  const sheet = new Image();
  return new Promise((resolve, reject) => {
    sheet.onerror = () => reject(Error(id));
    sheet.onload = () => {
      try {
        const cut = (...r) => sprite(sheet, ...r, id === "killua" ? null : id);
        const row = (xs, y, h) =>
          xs.slice(1).map((end, i) => cut(xs[i], y, end - xs[i], h));
        if (id === "hisoka") {
          const idle = row([9, 65, 126, 187, 248, 311, 370], 3, 63);
          art[id] = {
            idle,
            portrait: idle[0],
            run: row([2, 65, 126, 188, 249, 313, 378, 437, 501], 78, 56),
            attack: row([4, 62, 125, 188, 250, 315], 274, 64),
            hurt: [cut(191, 343, 52, 62)],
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
            hurt: [cut(18, 83, 46, 64)],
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
  const scale = id === "hisoka" ? 6 : 220 / src.width;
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
function drawFighter(f) {
  const a = art[f.id],
    c = auraColor(f);
  ctx.save();
  ctx.globalAlpha = 1 - Math.min(0.55, f.y / 250);
  ellipse(f.x, 472, 59 - Math.min(f.y / 7, 23), 9, "#14162b88");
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
  ctx.translate(f.x, 470 - f.y);
  ctx.scale(f.face, 1);
  if (f.knockdown > 0) {
    const fall = Math.min(1, (0.65 - f.knockdown) * 13, f.knockdown * 7);
    ctx.rotate(-1.1 * fall);
    ctx.scale(1, 1 - 0.36 * fall);
  }
  if (f.nen && f.stance !== 2) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const guard = (100 - splits[f.focus]) / 100;
    ctx.strokeStyle = "#68cfff";
    ctx.lineWidth = 2 + guard * 5;
    ctx.globalAlpha = 0.18 + guard * 0.5;
    ctx.beginPath();
    ctx.ellipse(0, -99, 62, 107, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 26; i++) {
      const r = (clock * 85 + i * 27) % 205,
        u = Math.cos(i * 2.4) * (55 + 12 * Math.sin(clock * 6 + i));
      ctx.globalAlpha =
        (1 - r / 205) * (charge || f.stance === 1 || f.god ? 0.9 : 0.22);
      path(
        [
          [u, -r],
          [u + 5, -r - 8],
          [u * 1.16, -r - 32],
        ],
        c,
        null,
      );
    }
    ctx.restore();
  }
  ctx.translate(hit * 12 + rush * 7 - f.stun * 18, bob + (charge ? 8 : 0));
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
    const scale = f.id === "hisoka" ? 3.48 : 3.07;
    ctx.save();
    ctx.rotate(
      stride * 0.07 + f.runDirection * f.face * f.runBlend * 0.09 + rush * 0.08,
    );
    const stretch =
      f.y > 0 ? Math.max(-0.045, Math.min(0.055, f.vy / 8500)) : 0;
    ctx.scale(1 + land * 0.055 - stretch * 0.5, 1 - land * 0.086 + stretch);
    ctx.imageSmoothingEnabled = f.id === "hisoka";
    ctx.drawImage(
      img,
      (-img.width * scale) / 2,
      -img.height * scale,
      img.width * scale,
      img.height * scale,
    );
    ctx.restore();
  }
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
    line(x, y, nx, ny, ink, width + 5);
    line(x, y, nx, ny, tint, width);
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
  line(-22, -4, 20, -4, "#dce0dc", 5);
  line(6, -5, 12, -5, "#30343d", 6);
  const elbowX = 37 + attack * 0.5 - wind * 17;
  const elbowY = -34 - attack * 0.43;
  const fistX = 51 + attack - wind * 37 + stride * 11;
  const fistY = -21 - guard - attack * 0.75 - wind * 8;
  limb(22, -51, elbowX, elbowY, 17, color);
  limb(elbowX, elbowY, fistX, fistY, 13, skin);
  ellipse(fistX, fistY, 11, 10, ink);
  ellipse(fistX + 1, fistY - 1, 8, 7, cut === "wraps" ? "#f3ddcc" : color);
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
  ellipse(0, -83, 20, 27, ink);
  ellipse(2, -84, 17, 23, skin);
  path(
    [
      [-19, -85],
      [-22, -103],
      [-10, -115],
      [7, -118],
      [19, -105],
      [21, -93],
      [10, -97],
      [7, -91],
      [-6, -98],
      [-11, -83],
    ],
    "#242638",
    ink,
    2,
  );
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
  } else {
    line(8, -89, 17, -90, ink, 3);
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

function drawArenaBackdrop(venue) {
  if (venue) {
    towerBackground(venue);
    return;
  }
  background();
  ctx.fillStyle = "#14132e55";
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 100; i++)
      ellipse(
        12 * i + (j % 2) * 6,
        215 + j * 9,
        1 + j * 0.11,
        1 + j * 0.11,
        ctx.fillStyle,
      );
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
  ctx.save();
  if (
    !reduced &&
    (effects.length ||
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
    ctx.fillRect(p.x, p.y, 4, 4);
  }
  ctx.globalAlpha = 1;
  for (const e of effects) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, e.life * 3);
    if (e.kind === "hit") {
      ctx.fillStyle = e.color;
      ctx.textAlign = "center";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText(e.text, e.x, e.y - 80 - (0.35 - e.life) * 80);
    } else drawRelease(e);
    ctx.restore();
  }
  ctx.restore();
}
function loop(now) {
  const elapsed = Math.min((now - (last || now)) / 1000, 0.08);
  last = now;
  const steps = Math.max(1, Math.ceil(elapsed / (1 / 120)));
  for (let i = 0; i < steps; i++) tick(elapsed / steps, i === steps - 1);
  draw();
  requestAnimationFrame(loop);
}
roster();
reset();
refreshCareer();
if (careerMode) careerLobby();
if (typeof Image !== "undefined") {
  const start = $("#start");
  start.disabled = true;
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
