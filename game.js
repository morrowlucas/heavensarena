"use strict";
const $ = (s) => document.querySelector(s);
const FIGHTERS = {
  rook: {
    name: "Rook Ash",
    type: "Enhancement",
    title: "THE UNBREAKABLE SPIRIT",
    color: "#d9f486",
    cloth: "#e54d2e",
    hair: "#343044",
    speed: 230,
    description:
      "Commit to the charge. Pulse turns a risky opening into a devastating finish.",
    heading: "Simple moves. Extraordinary power.",
    moves: [
      [
        "Pulse: Rock",
        "ENHANCEMENT",
        "A charged, close-range punch. Powerful, but punishable.",
        30,
        1.1,
        105,
        31,
        3.2,
      ],
      [
        "Pulse: Scissors",
        "TRANSMUTATION",
        "An aura blade for a little more reach.",
        24,
        0.65,
        180,
        20,
        2.8,
      ],
      [
        "Pulse: Paper",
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
  vale: {
    name: "Vale Storm",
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
        "Arc Palm",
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
        "Overdrive",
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
  sable: {
    name: "Sable Kite",
    type: "Transmutation",
    title: "THE UNPREDICTABLE MAGICIAN",
    color: "#ecaccd",
    cloth: "#8e52ab",
    hair: "#441c42",
    speed: 235,
    description:
      "Aura with the properties of a coiled spring. Close the distance on your own terms.",
    heading: "Every fight is a sleight of hand.",
    moves: [
      [
        "Tension Wire",
        "TRANSMUTATION",
        "Attach elastic aura and pull your rival toward you.",
        25,
        0.45,
        380,
        12,
        3.2,
      ],
      [
        "Shu: Steel Disc",
        "AURA APPLICATION",
        "An aura-reinforced disc sent across the arena.",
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
let selected = "rook",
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
function fighter(id, x, team) {
  return {
    id,
    x,
    y: 0,
    vy: 0,
    team,
    face: team === 0 ? 1 : -1,
    hp: 100,
    aura: 100,
    score: 0,
    stance: 0,
    cool: [0, 0, 0],
    attackCool: 0,
    attack: null,
    pose: 0,
    stun: 0,
    inv: 0,
    dodge: 0,
    god: 0,
    walk: 0,
  };
}
function reset() {
  player = fighter(selected, 340, 0);
  enemy = fighter(
    ["sable", "vale", "rook"].filter((x) => x !== selected)[(round - 1) % 2],
    860,
    1,
  );
  time = 90;
  particles = [];
  projectiles = [];
  effects = [];
  aiTimer = 1.1;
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
    const main = ctx;
    ctx = el.getContext("2d");
    ctx.translate(134, -448);
    ctx.scale(-1.7, 1.7);
    drawFighter(fighter(Object.keys(FIGHTERS)[i], 0, 0));
    ctx = main;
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
  round = 1;
  runWins = 0;
  mode = "ready";
  roster();
  reset();
  showOverlay(
    "Welcome to the 200th floor.",
    "Choose your Hunter below, then enter the arena.",
    "ENTER THE ARENA",
  );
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
  if (mode === "over") {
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
  reset();
  mode = "playing";
  $("#overlay").hidden = true;
  toast(
    practice
      ? "TRAINING · Your rival will not attack"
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
  $("#pause").textContent = mode === "paused" ? "▶ RESUME" : "Ⅱ PAUSE";
}
$("#pause").onclick = togglePause;
$("#reset").onclick = () => {
  mode = "ready";
  round = 1;
  runWins = 0;
  reset();
  $("#pause").textContent = "Ⅱ PAUSE";
  showOverlay(
    "Welcome to the 200th floor.",
    "Choose your Hunter below, then enter the arena.",
    "ENTER THE ARENA",
  );
};
$("#practice").onclick = () => {
  if (mode === "playing" || mode === "paused") {
    toast("Change training mode between matches.");
    return;
  }
  practice = !practice;
  $("#practice").textContent = "Training: " + (practice ? "ON" : "OFF");
  reset();
  showOverlay(
    practice ? "Find your rhythm." : "Welcome to the 200th floor.",
    practice
      ? "An idle rival. Unlimited time. Master your abilities."
      : "Choose your Hunter below, then enter the arena.",
    "ENTER THE ARENA",
  );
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
    "Enhancement, Transmutation, Conjuration, Specialization, Manipulation, and Emission. Rook is an Enhancer; Vale and Sable are Transmuters.",
  ],
  [
    "Risk & commitment",
    "Read the opening",
    "Pulse requires preparation. Electricity supplies Vale’s speed and stun. Tension Wire combines elasticity and adhesion. Costs and durations here are chosen for a playable exhibition.",
  ],
];
$("#codex-grid").innerHTML = codex
  .map(
    (c) =>
      `<article><div class="eyebrow">${c[1]}</div><h2>${c[0]}</h2><p>${c[2]}</p></article>`,
  )
  .join("");
function action(k) {
  if (mode !== "playing") return;
  if (k === "q") {
    player.stance = (player.stance + 1) % 3;
    if (player.stance === 2) player.attack = null;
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
  if (k === " " && player.inv <= 0 && player.aura >= 12 && player.stun <= 0) {
    player.aura -= 12;
    player.dodge = 0.19;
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
    ["a", "d", "w", "s", "j", "k", "l", "i", "q", " ", "p"].includes(k) &&
    !$("#arena-view").hidden
  ) {
    if (e.target.matches("button") && (k === " " || k === "Enter")) return;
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
  b.onpointerup = b.onpointercancel = () => keys.delete(b.dataset.key);
});
function strike(f) {
  if (f.attackCool > 0 || f.attack || f.stun > 0) return;
  f.attackCool = f.god > 0 ? 0.27 : 0.48;
  f.attack = {
    kind: "strike",
    t: 0.13,
    range: 105,
    damage: f.god > 0 ? 10 : 8,
  };
  f.pose = 0.32;
}
function ability(f, i) {
  const m = FIGHTERS[f.id].moves[i];
  if (f.cool[i] > 0 || f.attack || f.stun > 0) return;
  if (f.stance === 2) {
    if (f.team === 0) toast("Leave Zetsu to use Nen.");
    return;
  }
  if (f.aura < m[3]) {
    if (f.team === 0) toast("Not enough aura. Use Zetsu to recover.");
    return;
  }
  f.aura -= m[3];
  f.cool[i] = m[7];
  f.attack = {
    kind: "ability",
    i,
    t: m[4],
    range: m[5],
    damage: m[6],
    total: m[4],
  };
  f.pose = m[4] + 0.3;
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
function hit(a, b, damage, kind) {
  if (b.inv > 0 || Math.abs(a.y - b.y) > 110) return false;
  const amount =
    damage *
    (a.stance === 1 ? 1.25 : 1) *
    (b.stance === 0 ? 0.78 : b.stance === 2 ? 1.55 : 1);
  b.hp = Math.max(0, b.hp - amount);
  a.score += damage >= 20 ? 2 : 1;
  b.stun = kind === "electric" ? 0.72 : 0.22;
  b.inv = 0.3;
  b.x = Math.max(85, Math.min(1115, b.x + a.face * 24));
  b.pose = 0;
  if (b.attack && b.attack.kind === "ability") {
    b.attack = null;
    if (b.team === 0) toast("CHARGE INTERRUPTED");
  }
  burst(b.x, 410 - b.y, 22, FIGHTERS[a.id].color);
  shake = reduced ? 0 : 6;
  effects.push({
    kind: "hit",
    x: b.x,
    y: 405 - b.y,
    life: 0.35,
    color: FIGHTERS[a.id].color,
    text: damage >= 20 ? "CRITICAL HIT +2" : "CLEAN HIT +1",
  });
  return true;
}
function resolve(f, a) {
  const target = f === player ? enemy : player;
  const dist = Math.abs(f.x - target.x);
  const forward = (target.x - f.x) * f.face > 0;
  if (a.kind === "strike") {
    if (dist < a.range && forward) hit(f, target, a.damage, "strike");
    return;
  }
  const id = f.id,
    i = a.i;
  colorEffect(f, a);
  if (id === "vale" && i === 2) {
    f.god = 6;
    return;
  }
  if ((id === "rook" && i === 2) || (id === "sable" && i === 1)) {
    projectiles.push({
      x: f.x + f.face * 40,
      y: 410 - f.y,
      dir: f.face,
      owner: f,
      damage: a.damage,
      life: 1.5,
      card: id === "sable",
    });
    return;
  }
  if (id === "sable" && i === 2) {
    f.x = Math.max(
      85,
      Math.min(1115, f.x + f.face * Math.min(170, Math.max(0, dist - 65))),
    );
  }
  if (dist < a.range && forward) {
    if (id === "sable" && i === 0) {
      effects.push({ kind: "gum", from: f, to: target, life: 0.6 });
      if (hit(f, target, a.damage, "gum")) target.x = f.x + f.face * 90;
    } else hit(f, target, a.damage, id === "vale" ? "electric" : "nen");
  }
}
function colorEffect(f, a) {
  effects.push({
    kind: f.id === "vale" ? "electric" : "slash",
    x: f.x + f.face * 60,
    y: 405 - f.y,
    face: f.face,
    life: 0.3,
    color: FIGHTERS[f.id].color,
  });
}
function updateFighter(f, dt) {
  f.attackCool = Math.max(0, f.attackCool - dt);
  f.cool = f.cool.map((c) => Math.max(0, c - dt));
  for (const key of ["stun", "inv", "pose", "dodge", "god"])
    f[key] = Math.max(0, f[key] - dt);
  if (f.stance === 1) {
    f.aura = Math.max(0, f.aura - dt * 7);
    if (f.aura === 0) f.stance = 0;
  } else f.aura = Math.min(100, f.aura + dt * (f.stance === 2 ? 19 : 4));
  if (f.y > 0 || f.vy > 0) {
    f.vy -= 1250 * dt;
    f.y = Math.max(0, f.y + f.vy * dt);
    if (f.y === 0) f.vy = 0;
  }
  if (f.dodge > 0) f.x += f.face * 770 * dt;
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
function tick(dt) {
  clock += dt;
  if (toastTime > 0) {
    toastTime -= dt;
    if (toastTime <= 0) $("#toast").textContent = "";
  }
  if (mode !== "playing") return;
  if (!practice) time = Math.max(0, time - dt);
  updateFighter(player, dt);
  updateFighter(enemy, dt);
  player.face = enemy.x >= player.x ? 1 : -1;
  enemy.face = -player.face;
  let move = (keys.has("d") ? 1 : 0) - (keys.has("a") ? 1 : 0);
  if (player.stun <= 0) {
    if (move) {
      player.x +=
        move *
        FIGHTERS[player.id].speed *
        dt *
        (player.god > 0 ? 1.75 : 1) *
        (player.attack?.kind === "ability" ? 0.28 : 1);
      player.walk += dt * 15;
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
    if (enemy.stun <= 0 && !enemy.attack) {
      const chase = d > 105 ? 1 : d < 65 ? -1 : 0;
      if (enemy.stance === 2) {
        enemy.x -= enemy.face * 120 * dt;
      } else {
        enemy.x += enemy.face * chase * (125 + round * 14) * dt;
        enemy.walk += dt * 8;
      }
      if (aiTimer <= 0) {
        enemy.stance = enemy.aura < 24 ? 2 : Math.random() < 0.25 ? 1 : 0;
        if (enemy.aura > 55 && enemy.stance === 2) enemy.stance = 0;
        if (d < 115 && Math.random() < 0.55) strike(enemy);
        else if (d < 430) ability(enemy, Math.floor(Math.random() * 3));
        aiTimer = 0.7 + Math.random() * 0.65 - Math.min(round * 0.06, 0.2);
      }
    }
  }
  player.x = Math.max(85, Math.min(1115, player.x));
  enemy.x = Math.max(85, Math.min(1115, enemy.x));
  if (Math.abs(player.x - enemy.x) < 53 && Math.abs(player.y - enemy.y) < 65) {
    const mid = (player.x + enemy.x) / 2;
    player.x = mid - player.face * 27;
    enemy.x = mid + player.face * 27;
  }
  for (const p of projectiles) {
    p.x += p.dir * 560 * dt;
    p.life -= dt;
    const t = p.owner === player ? enemy : player;
    if (Math.abs(p.x - t.x) < 35 && Math.abs(p.y - (410 - t.y)) < 65) {
      hit(p.owner, t, p.damage, "projectile");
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
  if (practice) {
    if (enemy.hp <= 0) enemy.hp = 100;
    player.score = enemy.score = 0;
  } else if (
    player.hp <= 0 ||
    enemy.hp <= 0 ||
    player.score >= 10 ||
    enemy.score >= 10 ||
    time <= 0
  )
    finish();
  hud();
}
function finish() {
  mode = "over";
  keys.clear();
  const win =
    enemy.hp <= 0 ||
    player.score >= 10 ||
    (time <= 0 &&
      (player.score > enemy.score ||
        (player.score === enemy.score && player.hp > enemy.hp)));
  const draw =
    time <= 0 && player.score === enemy.score && player.hp === enemy.hp;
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
  $("#enemy-name").textContent = e.name.toUpperCase();
  $("#player-type").textContent = f.type.toUpperCase();
  $("#enemy-type").textContent = e.type.toUpperCase();
  for (const [who, obj] of [
    ["player", player],
    ["enemy", enemy],
  ]) {
    $(`#${who}-hp`).style.width = obj.hp + "%";
    $(`#${who}-aura`).style.width = obj.aura + "%";
    $(`#${who}-score`).textContent = obj.score;
  }
  $("#player-state").textContent =
    (player.god > 0 ? "OVERDRIVE" : ["TEN", "REN", "ZETSU"][player.stance]) +
    " · AURA " +
    Math.ceil(player.aura);
  $("#enemy-state").textContent =
    enemy.attack?.kind === "ability"
      ? "⚠ " + e.moves[enemy.attack.i][0].toUpperCase()
      : ["TEN", "REN", "ZETSU"][enemy.stance];
  $("#timer").textContent = practice ? "∞" : Math.ceil(time);
  $("#round-label").textContent = "ROUND " + String(round).padStart(2, "0");
  $("#status").textContent =
    mode === "playing"
      ? practice
        ? "TRAINING · PRACTICE WITHOUT PRESSURE"
        : "LIVE · READ YOUR OPPONENT"
      : mode === "paused"
        ? "MATCH PAUSED"
        : "READY WHEN YOU ARE";
  $("#record").textContent = wins + " WINS";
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
function drawFighter(f) {
  const { id, x, y, face } = f,
    s = FIGHTERS[id],
    c = s.cloth,
    h = s.color,
    k = "#111326",
    t = clock * 6,
    charge = f.attack?.kind === "ability",
    strike = f.pose > 0 && !charge,
    step = Math.sin(f.walk) * 19;
  ellipse(x, 472, 60, 9, "#15112677");
  ctx.save();
  ctx.translate(x, 471 - y);
  ctx.scale(face, 1);
  ctx.lineJoin = "round";
  if (f.stance !== 2) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        r = (clock * 85 + i * 27) % 205,
        u = Math.cos(a) * (48 + 12 * Math.sin(t + a));
      ctx.globalAlpha =
        (1 - r / 205) * (charge || f.stance === 1 ? 0.87 : 0.26);
      path(
        [
          [u, -r],
          [u + 6, -r - 7],
          [u * 1.22, -r - 25 - 14 * Math.cos(a + t)],
        ],
        h,
        null,
      );
    }
    ctx.restore();
  }
  function shape(p, b) {
    path(p, b, k, 3);
  }
  function limb(x, y, X, Y, w, b) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(Y - y, X - x));
    const l = Math.hypot(X - x, Y - y);
    shape(
      [
        [-4, -w * 0.7],
        [l * 0.4, -w],
        [l + 4, -w * 0.64],
        [l + 4, w * 0.68],
        [l * 0.3, w],
        [-5, w * 0.6],
      ],
      b,
    );
    path(
      [
        [0, 0],
        [l * 0.45, w * 0.33],
        [l, -w * 0.25],
        [l, w * 0.6],
        [l * 0.3, w * 0.93],
      ],
      "#15163588",
      null,
    );
    line(3, -w * 0.65, l * 0.55, -w * 0.82, h, 1.6);
    ctx.restore();
  }
  for (let i of [-1, 1]) {
    let foot = i * (47 + step),
      knee = i * (34 + step * 0.5) + 10,
      up = y ? (i === 1 ? 44 : 14) : 0;
    limb(i * 9, -78, knee, -48 - up, 16, "#393954");
    limb(knee, -48 - up, foot, -10 - up, 11, k);
    shape(
      [
        [foot - 12, -17 - up],
        [foot + 7, -15 - up],
        [foot + 25, -4 - up],
        [foot + 24, -up],
        [foot - 12, -up],
      ],
      c,
    );
    line(foot - 10, -4 - up, foot + 21, -4 - up, h, 2);
  }
  ctx.translate(0, -77);
  ctx.rotate(
    f.stun
      ? -0.43
      : strike
        ? 0.39
        : charge
          ? -0.17
          : 0.13 + 0.035 * Math.sin(t),
  );
  const wave = 8 * Math.sin(t);
  shape(
    [
      [0, -69],
      [-59, -88],
      [-116, -74 + wave],
      [-147, -82 + wave],
      [-123, -59 + wave],
      [-75, -65],
      [0, -45],
    ],
    c,
  );
  path(
    [
      [-12, -63],
      [-62, -79],
      [-119, -68 + wave],
      [-75, -69],
    ],
    h,
    null,
  );
  limb(12, -56, 49, -30, 12, c);
  limb(49, -30, 60, -57, 10, k);
  shape(
    [
      [-29, -61],
      [6, -70],
      [29, -57],
      [17, -19],
      [28, 9],
      [-30, 8],
      [-19, -18],
    ],
    c,
  );
  path(
    [
      [-26, -58],
      [6, -31],
      [22, -42],
      [12, -20],
      [25, 6],
      [-25, 5],
      [-15, -20],
    ],
    "#20173299",
    null,
  );
  line(-23, -6, 19, -12, k, 11);
  line(-23, -9, 20, -15, h, 2);
  shape(
    [
      [-22, -66],
      [-33, -91],
      [-16, -117],
      [12, -119],
      [30, -104],
      [26, -78],
      [14, -62],
    ],
    s.hair,
  );
  if (id === "rook")
    shape(
      [
        [-29, -97],
        [-52, -134],
        [-12, -112],
        [3, -126],
        [24, -108],
      ],
      c,
    );
  if (id === "vale") {
    ellipse(-29, -121, 19, 20, k);
    ellipse(-29, -124, 14, 14, c);
    line(-40, -106, -15, -117, h, 5);
  }
  if (id === "sable")
    shape(
      [
        [-25, -98],
        [-45, -148],
        [-5, -113],
        [25, -142],
        [22, -99],
      ],
      c,
    );
  shape(
    [
      [-15, -92],
      [10, -100],
      [31, -96],
      [26, -76],
      [14, -60],
      [-9, -70],
    ],
    "#fff5d9",
  );
  path(
    [
      [-14, -89],
      [7, -80],
      [23, -91],
      [14, -62],
      [-6, -71],
    ],
    "#bbb2bd",
    null,
  );
  shape(
    [
      [-10, -95],
      [16, -89],
      [30, -94],
      [25, -82],
      [13, -79],
      [-7, -86],
    ],
    k,
  );
  line(4, -89, 16, -85, h, 3);
  line(23, -87, 27, -90, h, 2);
  line(6, -78, 12, -70, c, 3);
  shape(
    [
      [-30, -73],
      [11, -62],
      [26, -68],
      [16, -51],
      [-19, -55],
    ],
    c,
  );
  const X = strike ? 103 : charge ? -17 : 18,
    Y = strike ? -97 : charge ? -22 : -57;
  limb(-19, -54, strike ? 44 : -34, strike ? -76 : -20, 14, c);
  limb(strike ? 44 : -34, strike ? -76 : -20, X, Y, 11, "#37324b");
  ellipse(X, Y, 13, 13, k);
  line(X - 7, Y - 6, X + 7, Y - 8, h, 4);
  if (charge) {
    ctx.shadowColor = h;
    ctx.shadowBlur = 30;
    ellipse(X, Y, 22 + 4 * Math.sin(t * 5), 23, h);
    ellipse(X, Y, 14, 15, "white");
  }
  ctx.restore();
}
function draw() {
  ctx.save();
  ctx.clearRect(0, 0, 1200, 560);
  if (shake > 0)
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  background();
  ctx.save();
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
  if (
    effects.length ||
    player.attack?.kind === "ability" ||
    enemy.attack?.kind === "ability"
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
  drawFighter(player);
  drawFighter(enemy);
  for (const p of projectiles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.card) {
      ctx.rotate(clock * 15);
      ctx.fillStyle = "#f3e8dc";
      ctx.fillRect(-9, -13, 18, 26);
      ctx.fillStyle = "#bc568d";
      ctx.font = "16px serif";
      ctx.fillText("♦", 0, 6);
    } else {
      ctx.shadowBlur = 22;
      ctx.shadowColor = FIGHTERS[p.owner.id].color;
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
    if (e.kind === "gum") {
      ctx.strokeStyle = "#efa5d7";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(e.from.x, 400 - e.from.y);
      ctx.quadraticCurveTo((e.from.x + e.to.x) / 2, 350, e.to.x, 410 - e.to.y);
      ctx.stroke();
    } else if (e.kind === "hit") {
      ctx.fillStyle = e.color;
      ctx.textAlign = "center";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText(e.text, e.x, e.y - 80 - (0.35 - e.life) * 80);
    } else if (e.kind === "electric") {
      for (let i = 0; i < 4; i++) {
        line(e.x - 50 + i * 30, e.y - 70, e.x - 65 + i * 30, e.y, "#c7efff", 3);
        line(e.x - 65 + i * 30, e.y, e.x - 40 + i * 30, e.y + 50, "#c7efff", 3);
      }
    } else {
      ctx.strokeStyle = e.color;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(e.x, e.y, 60, -1.1, 1.1);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
function loop(now) {
  const dt = Math.min((now - last) / 1000 || 0, 0.035);
  last = now;
  tick(dt);
  draw();
  requestAnimationFrame(loop);
}
roster();
reset();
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
