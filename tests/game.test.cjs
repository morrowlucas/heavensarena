const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
function harness() {
  const els = new Map();
  const gradient = { addColorStop() {} };
  const context = new Proxy(
    {
      createLinearGradient: () => gradient,
      createRadialGradient: () => gradient,
    },
    { get: (o, k) => o[k] || (() => {}) },
  );
  const el = (s) => {
    if (!els.has(s))
      els.set(s, {
        textContent: "",
        innerHTML: "",
        style: {},
        classList: { add() {}, remove() {} },
        hidden: false,
        open: false,
        dataset: {},
        addEventListener() {},
        getContext: () => context,
        showModal() {
          this.open = true;
        },
        close() {
          this.open = false;
        },
      });
    return els.get(s);
  };
  const sandbox = {
    document: {
      querySelector: el,
      querySelectorAll: () => [],
      addEventListener() {},
      hidden: false,
    },
    window: {},
    localStorage: { getItem: () => 0, setItem() {} },
    matchMedia: () => ({ matches: true }),
    addEventListener() {},
    requestAnimationFrame() {},
    performance: { now: () => 0 },
    console,
    Math,
  };
  vm.createContext(sandbox);
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, "../game.js"), "utf8"),
    sandbox,
  );
  return { run: (s) => vm.runInContext(s, sandbox), els, el };
}
test("each fighter has 3 usable abilities with distinct canonical categories", () => {
  const h = harness();
  assert.equal(h.run("Object.keys(FIGHTERS).length"), 3);
  assert.equal(h.run("FIGHTERS.gon.moves[1][1]"), "TRANSMUTATION");
  assert.equal(h.run("FIGHTERS.gon.moves[2][1]"), "EMISSION");
  h.run("selected='killua';reset();ability(player,2);updateFighter(player,.2)");
  assert.equal(h.run("player.god"), 6);
  assert.equal(h.run("player.aura<60"), true);
});
test("Zetsu blocks abilities, regenerates aura, increases damage received", () => {
  const h = harness();
  h.run("player.stance=2;player.aura=40;ability(player,0)");
  assert.equal(h.run("player.attack"), null);
  h.run("updateFighter(player,1)");
  assert.equal(h.run("player.aura"), 59);
  h.run('hit(enemy,player,10,"strike")');
  assert.equal(h.run("player.hp"), 84.5);
});
test("Ten damage mitigation and Ren exhaustion", () => {
  const h = harness();
  h.run('hit(enemy,player,10,"strike")');
  assert.equal(h.run("player.hp"), 92.2);
  h.run("player.stance=1;player.aura=1;updateFighter(player,1)");
  assert.equal(h.run("player.stance"), 0);
  assert.equal(h.run("player.aura"), 0);
});
test("Jajanken has charge time, interrupts on hit, and respects cooldown", () => {
  const h = harness();
  h.run("ability(player,0)");
  assert.equal(h.run("player.attack.t"), 1.1);
  h.run('hit(enemy,player,8,"strike")');
  assert.equal(h.run("player.attack"), null);
  h.run("player.stun=0;ability(player,0)");
  assert.equal(h.run("player.attack"), null);
});
test("critical hit awards two points; dodge prevents damage and scoring", () => {
  const h = harness();
  h.run('hit(player,enemy,31,"nen")');
  assert.equal(h.run("player.score"), 2);
  h.run('enemy.inv=1;hit(player,enemy,31,"nen")');
  assert.equal(h.run("player.score"), 2);
});
test("Paper creates projectile and Bungee Gum pulls on hit", () => {
  const h = harness();
  h.run("ability(player,2);updateFighter(player,.8)");
  assert.equal(h.run("projectiles.length"), 1);
  h.run(
    "selected='hisoka';reset();enemy.x=600;ability(player,0);updateFighter(player,.5);for(let n=0;n<30;n++)updateFighter(enemy,1/60)",
  );
  assert.equal(h.run("enemy.x-player.x"), 90);
  assert.equal(h.run("player.score"), 1);
});
test("pause freezes combat and timer; reset restores a ready state", () => {
  const h = harness();
  h.el("#start").onclick();
  h.run("togglePause();tick(1)");
  assert.equal(h.run("time"), 90);
  assert.equal(h.run("mode"), "paused");
  h.el("#reset").onclick();
  assert.equal(h.run("mode"), "ready");
  assert.equal(h.run("player.hp"), 100);
});
test("victory increments wins and advances exhibition round", () => {
  const h = harness();
  h.run("mode='playing';player.score=10;finish()");
  assert.equal(h.run("mode"), "over");
  assert.equal(h.run("wins"), 1);
  assert.equal(h.run("runWins"), 1);
  h.el("#start").onclick();
  assert.equal(h.run("round"), 2);
  assert.equal(h.run("mode"), "playing");
  assert.equal(h.run("player.score"), 0);
});
test("timeout ties draw; training never finishes and rival does not attack", () => {
  const h = harness();
  h.run("mode='playing';time=0;finish()");
  assert.equal(h.el("#overlay h2").textContent, "An even match.");
  h.run(
    "reset();mode='playing';practice=true;for(let i=0;i<100;i++)tick(.035)",
  );
  assert.equal(h.run("time"), 90);
  assert.equal(h.run("player.hp"), 100);
  assert.equal(h.run("mode"), "playing");
});
test("all characters render and AI remains bounded over a simulated match", () => {
  const h = harness();
  for (const id of ["gon", "killua", "hisoka"]) {
    h.run(
      `selected='${id}';reset();mode='playing';for(let i=0;i<3000;i++){tick(.035);if(i%50===0)draw();}`,
    );
    assert.ok(h.run("player.hp>=0&&player.hp<=100"));
    assert.ok(h.run("enemy.aura>=0&&enemy.aura<=100"));
    assert.equal(h.run("mode"), "over");
  }
});
test("Ryu trades attack strength for defense while Zetsu seals the split", () => {
  const h = harness();
  h.el("#start").onclick();
  h.run(
    "action('f');hit(player,enemy,10,'strike');hit(enemy,player,10,'strike');hud()",
  );
  assert.equal(h.run("player.hp"), 90.64);
  assert.equal(h.run("enemy.hp"), 90.64);
  assert.equal(h.el("#player-out").textContent, "Attack 80%");
  h.run("action('f');player.inv=0;hit(enemy,player,10,'strike');hud()");
  assert.equal(h.run("player.hp"), 84.4);
  assert.equal(h.el("#player-guard").textContent, "Guard 80%");
  h.run("action('q');action('q');action('f');hud()");
  assert.equal(h.el("#player-guard").textContent, "Guard down");
  assert.equal(h.run("player.focus"), 2);
});
test("attack readout shows charge, release and return to stance", () => {
  const h = harness();
  h.el("#start").onclick();
  h.run("action('k');updateFighter(player,.55);hud()");
  assert.equal(h.el("#player-target").textContent, "Fist 50%");
  h.run("updateFighter(player,.56);hud()");
  assert.equal(h.el("#player-tech").textContent, "Jajanken: Rock");
  h.run("updateFighter(player,1.1);hud()");
  assert.equal(h.el("#player-tech").textContent, "Ten · Balanced");
});
test("Bungee Gum attaches before reeling and respects dodge immunity", () => {
  const h = harness();
  h.run(
    "selected='hisoka';reset();enemy.x=650;ability(player,0);updateFighter(player,.46)",
  );
  assert.equal(h.run("enemy.x"), 650);
  h.run("updateFighter(enemy,.28)");
  assert.ok(h.run("enemy.x>430 && enemy.x<650"));
  h.run("updateFighter(enemy,.24)");
  assert.equal(h.run("enemy.pull"), null);
  assert.equal(h.run("enemy.x"), 430);
  h.run(
    "reset();enemy.x=650;enemy.inv=.3;ability(player,0);updateFighter(player,.46)",
  );
  assert.equal(h.run("enemy.pull"), null);
  assert.equal(h.run("player.score"), 0);
});
test("first-round opponents give an opening and cannot finish in five seconds", () => {
  const h = harness();
  for (const id of ["gon", "hisoka", "killua"]) {
    h.run(
      "selected='" +
        id +
        "';reset();mode='playing';for(let n=0;n<90;n++)tick(1/30)",
    );
    assert.equal(h.run("player.hp"), 100);
    h.run("for(let n=0;n<60;n++)tick(1/30)");
    assert.ok(h.run("mode==='playing' && enemy.score<=2"));
  }
});
