const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
function harness(storage = new Map()) {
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
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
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
  h.el("#career-toggle").onclick();
  assert.equal(h.run("Object.keys(FIGHTERS).length"), 3);
  assert.equal(h.run("FIGHTERS.gon.moves[1][1]"), "TRANSMUTATION");
  assert.equal(h.run("FIGHTERS.gon.moves[2][1]"), "EMISSION");
  h.run("selected='killua';reset();ability(player,2);updateFighter(player,.2)");
  assert.equal(h.run("player.god"), 6);
  assert.equal(h.run("player.aura<60"), true);
});
test("Zetsu blocks abilities, regenerates aura, increases damage received", () => {
  const h = harness();
  h.el("#career-toggle").onclick();
  h.run("player.stance=2;player.aura=40;ability(player,0)");
  assert.equal(h.run("player.attack"), null);
  h.run("updateFighter(player,1)");
  assert.equal(h.run("player.aura"), 59);
  h.run('hit(enemy,player,10,"strike")');
  assert.equal(h.run("player.hp"), 84.5);
});
test("Ten damage mitigation and Ren exhaustion", () => {
  const h = harness();
  h.el("#career-toggle").onclick();
  h.run('hit(enemy,player,10,"strike")');
  assert.equal(h.run("player.hp"), 92.2);
  h.run("player.stance=1;player.aura=1;updateFighter(player,1)");
  assert.equal(h.run("player.stance"), 0);
  assert.equal(h.run("player.aura"), 0);
});
test("Jajanken has charge time, interrupts on hit, and respects cooldown", () => {
  const h = harness();
  h.el("#career-toggle").onclick();
  h.run("ability(player,0)");
  assert.equal(h.run("player.attack.t"), 1.1);
  h.run('hit(enemy,player,8,"strike")');
  assert.equal(h.run("player.attack"), null);
  h.run("player.stun=0;ability(player,0)");
  assert.equal(h.run("player.attack"), null);
});
test("critical hit awards two points; dodge prevents damage and scoring", () => {
  const h = harness();
  h.el("#career-toggle").onclick();
  h.run('hit(player,enemy,31,"nen")');
  assert.equal(h.run("player.score"), 2);
  h.run('enemy.inv=1;hit(player,enemy,31,"nen")');
  assert.equal(h.run("player.score"), 2);
});
test("Paper creates projectile and Bungee Gum pulls on hit", () => {
  const h = harness();
  h.el("#career-toggle").onclick();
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
  h.el("#career-toggle").onclick();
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
  h.el("#career-toggle").onclick();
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
  h.el("#career-toggle").onclick();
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
  h.el("#career-toggle").onclick();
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
  h.el("#career-toggle").onclick();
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
  h.el("#career-toggle").onclick();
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
  h.el("#career-toggle").onclick();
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
  h.el("#career-toggle").onclick();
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

test("placement, promotion and demotion settle once per career bout", () => {
  const h = harness();
  h.el("#start").onclick();
  assert.equal(h.run("player.nen"), false);
  h.run("ability(player, 0)");
  assert.equal(h.run("player.attack"), null);
  h.run("boutElapsed = 16; enemy.hp = 0; tick(0)");
  assert.equal(h.run("careerFor('gon').floor"), 50);
  assert.equal(h.run("careerFor('gon').jenny"), 152);
  h.run("tick(1)");
  assert.equal(h.run("careerFor('gon').jenny"), 152);
  h.el("#start").onclick();
  h.run("player.score = 10; tick(0)");
  assert.equal(h.run("careerFor('gon').floor"), 60);
  assert.equal(h.run("careerFor('gon').jenny"), 50152);
  h.el("#start").onclick();
  h.run("enemy.score = 10; tick(0)");
  assert.equal(h.run("careerFor('gon').floor"), 50);
  assert.equal(h.run("careerFor('killua').floor"), 1);
});

test("floor 200 pays prestige without affecting Jenny and unlocks a title bout", () => {
  const h = harness();
  h.run("saveCareer({...careerFor('gon'), floor: 190, jenny: 1000})");
  h.el("#start").onclick();
  h.run("player.score = 10; tick(0)");
  const balance = h.run("careerFor('gon').jenny");
  for (let bout = 0; bout < 10; bout++) {
    h.el("#start").onclick();
    assert.equal(h.run("player.nen"), true);
    h.run("player.score = 10; tick(0)");
  }
  assert.equal(h.run("careerFor('gon').jenny"), balance);
  assert.equal(h.run("careerFor('gon').prestige"), 10);
  h.el("#start").onclick();
  assert.equal(h.run("careerMatch.challenge"), true);
  h.run("player.score = 10; tick(0)");
  assert.equal(h.run("careerFor('gon').master"), true);
  assert.equal(h.run("careerFor('gon').prestige"), 15);
  assert.equal(h.run("careerFor('gon').jenny"), balance);
});

test("four qualifying losses preserve prestige and send the fighter to floor 1", () => {
  const h = harness();
  h.run("saveCareer({...careerFor('gon'), floor: 200, prestige: 6, wins: 6})");
  for (let bout = 0; bout < 4; bout++) {
    h.el("#start").onclick();
    h.run("enemy.score = 10; tick(0)");
  }
  assert.equal(h.run("careerFor('gon').floor"), 1);
  assert.equal(h.run("careerFor('gon').wins"), 0);
  assert.equal(h.run("careerFor('gon').losses"), 0);
  assert.equal(h.run("careerFor('gon').prestige"), 6);
});

test("skill branches require both paths for mastery and persist across sessions", () => {
  const storage = new Map();
  const h = harness(storage);
  h.run("saveCareer({...careerFor('gon'), floor:100, training:2, footwork:1, jenny:640000})");
  for (const key of ["flow", "breath", "mastery"]) h.el("#career-" + key).onclick();
  assert.equal(h.run("careerFor('gon').jenny"), 505000);
  for (const key of ["footwork", "breath", "mastery"]) h.el("#career-" + key).onclick();
  const reopened = harness(storage);
  assert.equal(reopened.run("careerFor('gon').jenny"), 0);
  reopened.el("#start").onclick();
  assert.equal(reopened.run("player.mastery + player.breath + player.flow"), 3);
  assert.equal(reopened.run("prizeFor(200)"), 0);
});

test("Jenny buys training and aura cosmetics for the selected fighter", () => {
  const h = harness();
  h.run("saveCareer({...careerFor('gon'), floor: 200, jenny: 51000})");
  h.el("#career-lesson").onclick();
  h.el("#career-color").value = "glacier";
  h.el("#career-buy").onclick();
  assert.equal(h.run("careerFor('gon').jenny"), 0);
  h.el("#start").onclick();
  assert.equal(h.run("techniqueCost(player, 0)"), 28);
  assert.equal(h.run("player.auraColor"), "#84e5ff");
});

test("Nen unlocks on floor 100 and career restores after reopening", () => {
  const storage = new Map();
  const h = harness(storage);
  h.run(
    "selected = 'killua'; saveLobby(); saveCareer({...careerFor(selected), floor: 90})",
  );
  h.el("#start").onclick();
  assert.equal(h.run("player.nen"), false);
  h.run("player.score = 10; tick(0)");
  assert.equal(h.run("careerFor(selected).floor"), 100);
  assert.equal(h.run("careerFor(selected).nen"), true);
  h.el("#start").onclick();
  assert.equal(h.run("player.nen && enemy.nen"), true);
  h.run("enemy.score = 10; tick(0)");
  const reopened = harness(storage);
  assert.equal(reopened.run("careerMode"), true);
  assert.equal(reopened.run("selected"), "killua");
  assert.equal(reopened.run("careerFor(selected).floor"), 90);
  assert.equal(reopened.run("careerFor(selected).nen"), true);
  assert.ok(reopened.run("careerFor(selected).jenny > 0"));
  reopened.el("#start").onclick();
  assert.equal(reopened.run("player.nen && !enemy.nen"), true);
});

test("promotions change the venue and matchup while preserving the fighter save", () => {
  const h = harness();
  h.run("saveCareer({...careerFor('gon'), floor: 90})");
  h.run("refreshCareer()");
  assert.equal(h.el("#career-venue").textContent, "Sun Court");
  h.el("#start").onclick();
  const lowerRival = h.el("#enemy-name").textContent;
  h.run("player.score = 10; tick(0)");
  assert.equal(h.el("#career-venue").textContent, "Skyline Gallery");
  h.el("#start").onclick();
  assert.notEqual(h.el("#enemy-name").textContent, lowerRival);
  assert.equal(h.run("enemy.nen"), true);
  assert.equal(h.run("activeVenue.name"), "Skyline Gallery");
  h.run("draw()");
});

test("floor 200 qualifying bouts and the Floor Master use distinct opponents", () => {
  const h = harness();
  const result = h.run(`(() => {
    const profile = { ...careerFor('gon'), floor: 200 };
    const contenders = [];
    for(let index = 0; index < 13; index++) {
      const losses = Math.min(3, index);
      contenders.push(towerBout({...profile, losses, wins: index-losses}).rival.name);
    }
    const challenge = towerBout({...profile,wins:10});
    return [new Set(contenders).size, contenders.includes(challenge.rival.name), challenge.venue.name];
  })()`);
  assert.equal(result[0], 13);
  assert.equal(result[1], false);
  assert.equal(result[2], "Crown Chamber");
});

test("an emitter launches a projectile while a lancer threatens at midrange", () => {
  const h = harness();
  h.run("saveCareer({...careerFor('gon'), floor:100})");
  h.el("#start").onclick();
  h.run("enemy.x = player.x + 230; ability(enemy,0); updateFighter(enemy,1)");
  assert.equal(h.run("projectiles.length"), 1);
  assert.equal(h.run("player.hp"), 100);
  h.run(
    "enemy.rival = TOWER_VENUES[3].rivals[1]; enemy.cool[0] = 0; ability(enemy,0); updateFighter(enemy,1)",
  );
  assert.ok(h.run("player.hp < 100"));
  assert.equal(h.run("projectiles.length"), 1);
  h.run("draw()");
});

test("floor one requires a knockout and lower divisions have three rounds", () => {
  const h = harness();
  h.el("#start").onclick();
  h.run("player.score=10; tick(0)");
  assert.equal(h.run("mode"), "playing");
  h.run("time=0; tick(0)");
  assert.equal(h.run("careerFor('gon').floor"), 1);
  h.run("saveCareer({...careerFor('gon'), floor:50})");
  h.el("#start").onclick();
  for (let round = 2; round <= 3; round++) {
    h.run("time=0; tick(0)");
    assert.equal(h.run("boutRound"), round);
    assert.equal(h.run("time"), 180);
    h.run("tick(1.7)");
  }
  h.run("player.score=1; time=0; tick(0)");
  assert.equal(h.run("careerFor('gon').floor"), 60);
});

test("200s registration and 90-day preparation survive reopening and reset after a fight", () => {
  const storage = new Map();
  const h = harness(storage);
  h.run("saveCareer({...careerFor('gon'), floor:200})");
  h.el("#prep-register").onclick();
  h.el("#prep-days").value = 89;
  h.el("#prep-wait").onclick();
  const reopened = harness(storage);
  assert.equal(reopened.run("careerFor('gon').prepDay"), 89);
  reopened.el("#start").onclick();
  reopened.run("player.score=10; tick(0)");
  assert.equal(reopened.run("careerFor('gon').prepDay"), 0);
  assert.equal(reopened.run("careerFor('gon').registered"), true);
  reopened.el("#prep-days").value = 90;
  reopened.el("#prep-wait").onclick();
  assert.equal(reopened.run("careerFor('gon').floor"), 1);
  assert.equal(reopened.run("careerFor('gon').prestige"), 1);
});

test("a knockdown adds one point and weapons unlock in the 200s", () => {
  const h = harness();
  h.run("selected='hisoka'; saveCareer({...careerFor(selected), floor:150})");
  h.el("#start").onclick();
  h.run("ability(player,1)");
  assert.equal(h.run("player.attack"), null);
  h.run("hit(player,enemy,31,'nen')");
  assert.equal(h.run("player.score"), 3);
  assert.ok(h.run("enemy.knockdown > 0"));
  h.run("mode='ready'; saveCareer({...careerFor(selected), floor:200})");
  h.el("#start").onclick();
  h.run("ability(player,1)");
  assert.equal(h.run("player.attack.kind"), "ability");
});

test("an attack only shows contact on a hit and moves the target through recoil", () => {
  const h = harness();
  h.el("#career-toggle").onclick();
  h.run("strike(player); updateFighter(player,.14)");
  assert.equal(h.run("effects.some(effect => effect.kind === 'hit')"), false);
  h.run(
    "enemy.x = player.x+93; player.attackCool=0; strike(player); updateFighter(player,.14)",
  );
  assert.equal(h.run("enemy.x"), 433);
  assert.equal(
    h.run("effects.find(effect => effect.kind === 'hit').damage"),
    6,
  );
  h.run("updateFighter(enemy,.05)");
  assert.ok(h.run("enemy.x > 433 && enemy.x < 474"));
  h.run("updateFighter(enemy,.2)");
  assert.equal(h.run("enemy.x"), 474);
  assert.equal(h.run("enemy.shove"), null);
});

test("a trail and dodge drill equip independently and persist in the career save", () => {
  const storage = new Map();
  const h = harness(storage);
  h.run("saveCareer({...careerFor('gon'), floor: 100, jenny: 30000})");
  h.el("#career-trail").value = "starlight";
  h.el("#career-buy-trail").onclick();
  assert.equal(h.run("careerFor('gon').jenny"), 30000);
  h.el("#career-trail").value = "petals";
  h.el("#career-buy-trail").onclick();
  h.el("#career-footwork").onclick();
  const reloaded = harness(storage);
  assert.equal(reloaded.run("careerFor('gon').trail"), "petals");
  assert.equal(reloaded.run("careerFor('gon').jenny"), 2600);
  reloaded.el("#start").onclick();
  assert.equal(reloaded.run("player.trail"), "petals");
  reloaded.run("action(' ')");
  assert.equal(reloaded.run("player.aura"), 90);
});

test("tower career is the landing mode even after an exhibition", () => {
  const storage = new Map([
    [
      "nen-arena-lobby-v1",
      JSON.stringify({ fighter: "hisoka", career: false }),
    ],
  ]);
  const h = harness(storage);
  assert.equal(h.run("careerMode"), true);
  assert.equal(h.run("selected"), "hisoka");
  assert.equal(h.el("#overlay h2").textContent, "Placement bout");
  h.el("#career-toggle").onclick();
  assert.equal(h.run("careerMode"), false);
  const reopened = harness(storage);
  assert.equal(reopened.run("careerMode"), true);
  assert.equal(reopened.run("selected"), "hisoka");
});

test("the audience reacts to critical hits and knockouts and scales by venue", () => {
  const h = harness();
  h.el("#start").onclick();
  h.run("hit(player,enemy,20,'nen')");
  assert.match(h.el("#crowd-reaction").textContent, /Critical hit/);
  assert.equal(h.run("crowdReaction.tier"), 0);
  h.run("enemy.inv=0;hit(player,enemy,100,'nen');tick(0)");
  assert.match(h.el("#crowd-reaction").textContent, /Knockout/);
  h.run("updateCrowd(4)");
  assert.equal(h.el("#crowd-reaction").hidden, true);
  assert.ok(h.run("CROWD_SIZES[6]>CROWD_SIZES[0]"));
});
