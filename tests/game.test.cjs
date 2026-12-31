const { test } = require("node:test");
const assert = require("node:assert/strict");
const harness = require("./harness.cjs");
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
  h.run("saveCareer({...careerFor('gon'), floor:190, training:2, footwork:1, jenny:640000})");
  for (const key of ["flow", "breath", "mastery"]) h.el("#career-" + key).onclick();
  assert.equal(h.run("careerFor('gon').jenny"), 505000);
  for (const key of ["footwork", "breath", "mastery"]) h.el("#career-" + key).onclick();
  const reopened = harness(storage);
  assert.equal(reopened.run("careerFor('gon').jenny"), 0);
  reopened.el("#start").onclick();
  assert.equal(reopened.run("player.mastery + player.breath + player.flow"), 3);
  assert.equal(reopened.run("prizeFor(200)"), 0);
});

test("every tower challenger and master has a distinct outfit, build and guard", () => {
  const h = harness();
  const looks = h.run(`[
    ...TOWER_VENUES.slice(0, 6).flatMap(venue => venue.rivals),
    ...FLOOR_MASTERS
  ].map(rival => {
    const design = RIVAL_LOOKS[rival.name];
    const opponent = fighter("gon", 800, 1);
    opponent.rival = rival;
    drawTowerRival(opponent, 0, 0, 0, false);
    drawTowerRival(opponent, .7, 0, 1, false);
    return { ...design, build: rival.build };
  })`);
  for (const fields of [["top", "bottom"], ["mass", "build"], ["spread", "bend", "leadX", "rearY"]]) {
    const variants = looks.map(look => fields.map(field => look[field]).join("/"));
    assert.equal(new Set(variants).size, looks.length, fields.join(", "));
  }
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

test("all 54 rival signatures resolve and difficulty climbs across divisions", () => {
  const h = harness();
  const result = h.run(`(() => {
    const rivals = [...TOWER_VENUES.slice(0,6).flatMap(v => v.rivals), ...FLOOR_MASTERS];
    const combinations = new Set();
    const names = new Set();
    for (const rival of rivals) {
      player = fighter("gon", 400, 0);
      enemy = fighter("killua", 540, 1);
      enemy.rival = rival;
      enemy.nen = true;
      enemy.face = -1;
      projectiles = [];
      const skill = rivalSkill(rival);
      combinations.add(skill.form + skill.condition);
      names.add(skill.move[0]);
      ability(enemy, 0);
      if (!enemy.attack) throw Error(rival.name);
      resolve(enemy, enemy.attack);
      if (!projectiles.length && player.hp === 100) throw Error(skill.move[0]);
    }
    return [names.size, combinations.size];
  })()`);
  assert.deepEqual(Array.from(result), [54,54]);
  assert.ok(h.run(`[1,10,50,100,150,190,200,230,250].map(floor =>
    tierPressure({floor, arenaFloor:floor, seat:floor, challenge:floor>=230})
  ).every((value,i,list) => i===0 || value>list[i-1])`));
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
test("lobby training exits without changing ranked progress", () => {
  const h = harness();
  const before = h.run("JSON.stringify(careerFor(selected))");
  h.run("visit('board')");
  assert.match(h.el("#ladder").innerHTML, /250/);
  h.run("visit('dojo')");
  h.el("#spar").onclick();
  assert.equal(h.run("practice && mode==='playing' && !careerMatch"),true);
  h.el("#leave-dojo").onclick();
  assert.equal(h.run("!practice && mode==='ready' && destination==='desk'"),true);
  assert.equal(h.run("JSON.stringify(careerFor(selected))"),before);
});
test("entrance freezes the timer and the finishing shot awards exactly one result", () => {
  const h = harness(new Map(), false);
  h.el("#start").onclick();
  const time = h.run("time");
  h.run("loop(100);loop(150);loop(200)");
  assert.equal(h.run("time"),time);
  h.run("advanceScene(1.2);strike(player);draw();enemy.hp=1;hit(player,enemy,25,'strike');tick(.01)");
  assert.equal(h.run("mode==='over' && finale.ko && cracks.length===1"),true);
  assert.equal(h.el("#overlay").hidden,true);
  const after = h.run("JSON.stringify(careerFor(selected))");
  h.run("for(let n=0;n<40;n++){advanceScene(.05);draw()}");
  assert.equal(h.el("#overlay").hidden,false);
  assert.equal(h.run("JSON.stringify(careerFor(selected))"),after);
  h.el("#back-lobby").onclick();
  assert.equal(h.run("mode==='ready' && !finale && !cracks.length"),true);
});
test("walk to all six doors, speak to each host, open services and exit without spending",()=>{
  const h=harness();
  const before=h.run("JSON.stringify(careerFor(selected))");
  for(const room of ["desk","dojo","clinic","suite","store","board"]){
    h.run("approach(doors.find(d=>d.room==='"+room+"'));for(let i=0;i<100;i++)stroll(.05)");
    assert.equal(h.run("traveler.room"),room);
    h.run("approach(people()[0]);for(let i=0;i<50;i++)stroll(.05)");
    assert.equal(h.el("#speech").hidden,false);
    h.run("interact()");
    assert.equal(h.el(".career-shop").hidden,false);
    assert.equal(h.el("#room-"+room).hidden,false);
    h.el("#close-service").onclick();
    h.run("approach(lobbyTargets().find(o=>o.exit));for(let i=0;i<60;i++)stroll(.05)");
    assert.equal(h.run("traveler.room"),null);
  }
  assert.equal(h.run("JSON.stringify(careerFor(selected))"),before);
});
test("walking stays in bounds and yields controls to combat",()=>{
  const h=harness();
  h.run("traveler.held.add('a');for(let i=0;i<80;i++)stroll(.05)");
  assert.equal(h.run("traveler.x"),45);
  h.el("#start").onclick();
  assert.equal(h.run("walkable()"),false);
  assert.equal(h.run("traveler.held.size"),0);
});
test("residents walk, take turns talking and wait for a player interaction",()=>{
  const h=harness(new Map(),false);
  h.run("socialStep(.05)");
  assert.equal(h.run("guides.every(p=>p.moving)"),true);
  h.run("for(let i=0;i<60;i++)socialStep(.05)");
  assert.equal(h.run("guides[0].line"),"Did you get a bout?");
  h.run("for(let i=0;i<45;i++)socialStep(.05)");
  assert.equal(h.run("guides[1].line"),"I’m up next!");
  h.run("approach(guides[0]);for(let i=0;i<60;i++){socialStep(.05);stroll(.05)}");
  assert.equal(h.run("traveler.talk===guides[0] && !guides[0].moving"),true);
  h.run("dismissTalk();for(let i=0;i<60;i++)socialStep(.05)");
  assert.equal(h.run("meetings[0].round"),1);
});
test("each ground cycle follows travel and pauses in air or against a wall",()=>{
  const h=harness(new Map(),false);
  for(const id of ["gon","killua","hisoka"]){
    h.run("selected='"+id+"';practice=true;reset();mode='playing';keys.add('d');tick(.03)");
    assert.ok(h.run("player.walk>0"));
    h.run("player.x=1115;var constPhase=player.walk;tick(.03)");
    assert.equal(h.run("player.walk===constPhase"),true);
    h.run("player.x=340;keys.add('w');tick(.01);keys.delete('w');tick(.1)");
    assert.equal(h.run("player.y>0 && player.walk===constPhase"),true);
    h.run("keys.clear();for(let i=0;i<95;i++)tick(.01)");
    assert.equal(h.run("player.y===0 && player.vy===0"),true);
  }
});
test("the six painted destinations have aligned, reachable exits",()=>{
  const h=harness();
  assert.equal(h.run("new Set(roomSheets.flatMap(s=>s.slice(1))).size"),6);
  assert.equal(h.run("doors.every(d=>emblems[d.room] && exitCenters[d.room]>=100 && exitCenters[d.room]<=130)"),true);
});
test("corner and cross-arena camera shots keep both fighters inside the frame",()=>{
  const h=harness();
  for(const [a,b] of [[85,1115],[85,142],[1050,1115],[940,230]]){
    for(const x of [a,b]){
      const {zoom,focus}=h.run("shotFrame("+a+","+b+","+x+",.23)");
      for(const pos of [a,b])assert.ok(Math.abs(pos*zoom+(1-zoom)*focus-600)<=525.01);
    }
  }
});
test("airborne floor damage waits for landing and resets between bouts",()=>{
  const h=harness(new Map(),false);
  h.run("enemy.y=88;hit(player,enemy,23,'projectile');ageEffects(.1)");
  assert.equal(h.run("cracks[0].age"),0);
  h.run("enemy.y=0;enemy.x=725;ageEffects(.1)");
  assert.equal(h.run("cracks[0].x"),725);
  h.run("reset()");
  assert.equal(h.run("cracks.length"),0);
});
test("play through placement, celebration and recovery for every fighter",()=>{
  for(const id of ["gon","killua","hisoka"]){
    const storage=new Map(),h=harness(storage,false);
    h.run("selected='"+id+"';saveLobby();refreshCareer()");
    h.el("#start").onclick();
    h.run(`advanceScene(1.2); keys.add('j');
      for(let i=0;i<3600 && mode==='playing';i++){
        if(enemy.x-player.x>83)keys.add('d');else keys.delete('d');
        tick(1/60,false);
      }
      for(let i=0;i<100;i++){advanceScene(1/60);if(i%10===0)draw()}`);
    assert.equal(h.run("mode"),"over");
    assert.equal(h.run("finale.winner"),0);
    assert.equal(h.run("careerFor(selected).bouts"),1);
    const saved=harness(storage);
    assert.match(saved.el("#recovery").textContent,/Win vs/);
  }
});
test("qualified ranking selection matches reception, preview and fight",()=>{
  const h=harness();
  h.run("saveCareer({...careerFor(selected),floor:200,wins:10});refreshCareer();changeScene('board');openService()");
  h.el("#ladder").onclick({target:{dataset:{seat:"245"}}});
  assert.equal(h.run("traveler.room"),"desk");
  assert.equal(h.run("enemy.rival===FLOOR_MASTERS[15]"),true);
  h.el("#start").onclick();
  assert.equal(h.run("careerMatch.seat"),245);
});
test("advanced Nen respects floor lock, reserve, stance changes and cooldowns",()=>{
  const h=harness();
  h.el("#start").onclick();
  h.run("action('g')");
  assert.equal(h.run("player.artKey"),"");
  h.run("player.nen=true;player.aura=9;action('g')");
  assert.equal(h.run("player.artKey"),"");
  h.run("player.aura=100;action('g');action('g')");
  assert.equal(h.run("player.aura"),90);
  h.run("action('q');action('q');action('h')");
  assert.equal(h.run("player.artKey"),"");
  h.run("action('q');action('g')");
  assert.equal(h.run("player.artKey"),"");
  h.run("updateFighter(player,9);action('g');updateFighter(player,5.1)");
  assert.equal(h.run("player.artKey"),"");
});
test("practice drill supports Gyo interrupts and En dodge timing",()=>{
  const h=harness();
  h.el("#spar").onclick();
  h.run("action('g');action('r');hud();draw()");
  assert.match(h.el("#aura-hint").textContent,/In reach/);
  h.run("action('j');tick(.15)");
  assert.equal(h.run("enemy.hp"),92.2);
  assert.equal(h.run("enemy.attack"),null);
  h.run("reset();action('n');action('r');tick(.86);player.attackCool=1;player.aura=60;action(' ');draw()");
  assert.equal(h.run("player.attackCool"),0);
  assert.equal(h.run("player.aura"),56);
});
test("Ko commits a strike, Ken resists damage, and timed Ten rewards a guard",()=>{
  const h=harness();
  h.el("#spar").onclick();
  h.run("enemy.x=player.x+88;action('h');action('j');action('q');draw();tick(.33)");
  assert.equal(h.run("player.stance"),0);
  assert.equal(h.run("player.artKey"),"");
  assert.equal(h.run("enemy.hp"),100-23*.78);
  h.run("reset();action('b');hit(enemy,player,10,'strike');draw()");
  assert.equal(h.run("player.hp"),96.1);
  h.run("reset();action('f');action('f');player.aura=50;hit(enemy,player,10,'strike')");
  assert.equal(h.run("player.aura"),55);
});
test("specialty paths enforce prerequisites, charge once, and preserve legacy skills per fighter",()=>{
  const storage=new Map(),h=harness(storage);
  h.run("saveCareer({...careerFor(selected),floor:180,training:2,jenny:500000});study(4);study(2)");
  assert.equal(h.run("careerFor(selected).lessons"),0);
  h.run("[0,0,1,2,3,4].forEach(study)");
  const saved=harness(storage);
  assert.equal(saved.run("careerFor('gon').jenny"),80000);
  assert.equal(saved.run("player.lessons"),31);
  assert.equal(saved.run("player.discount"),4);
  assert.equal(saved.run("careerFor('killua').lessons"),0);
});
test("Gon can feint, Killua refreshes Palm, and Hisoka leaves a working trap",()=>{
  const h=harness();
  h.el("#spar").onclick();
  h.run("player.lessons=31;action('k');action(' ')");
  assert.equal(h.run("player.cool[0]"),1.6);
  assert.equal(h.run("player.aura"),70);
  h.run("selected='killua';reset();player.lessons=31;player.cool[0]=2;action('n');action('r');enemy.attack.t=.2;action(' ')");
  assert.equal(h.run("player.cool[0]"),0);
  h.run("selected='hisoka';reset();player.lessons=31;action('i');tick(.31);draw()");
  assert.equal(h.run("player.snare.x"),340);
  h.run("enemy.x=340;tick(.01)");
  assert.equal(h.run("player.snare"),null);
  assert.ok(h.run("enemy.slow>1"));
});
test("snare slows a live rival's travel rather than just setting a timer",()=>{
  const h=harness();
  h.el("#start").onclick();
  const run=slow=>h.run("reset();enemy.slow="+slow+";tick(.08);860-enemy.x");
  const normal=run(0),snared=run(1);
  assert.ok(normal>0 && snared<normal*.75);
});
test("all three specialty paths change the real move timings, ranges and effects",()=>{
  for(const id of ["gon","killua","hisoka"]){
    const h=harness();
    h.run("selected='"+id+"';saveCareer({...careerFor(selected),floor:200,jenny:420000});[0,1,2,3,4].forEach(study);");
    h.el("#start").onclick();
    assert.equal(h.run("player.lessons"),31);
    assert.equal(h.run("careerFor(selected).jenny"),0);
    h.run("enemy.x=420;ability(player,0)");
    if(id==="gon")assert.ok(h.run("player.attack.total<.93"));
    if(id==="hisoka")assert.equal(h.run("player.attack.range"),440);
    h.run("updateFighter(player,1.2)");
    if(id==="gon")assert.ok(h.run("player.aura>=84"));
    if(id==="killua")assert.ok(h.run("enemy.stun>.89"));
    if(id==="hisoka")assert.equal(h.run("player.attackCool"),.28);
    h.run("reset();ability(player,1)");
    if(id==="hisoka")assert.equal(h.run("player.cool[1]"),1.35);
    else assert.equal(h.run("player.attack.range"),id==="gon"?215:360);
    h.run("reset();ability(player,2);updateFighter(player,1)");
    if(id==="gon")assert.equal(h.run("projectiles[0].damage"),20);
    if(id==="killua")assert.equal(h.run("player.god"),7.5);
    if(id==="hisoka")assert.equal(h.run("player.x"),550);
  }
});
test("Zetsu denies a distant signature without deleting an existing projectile",()=>{
  const h=harness();
  h.run("saveCareer({...careerFor(selected),floor:150});refreshCareer()");
  h.el("#start").onclick();
  h.run(`enemy.rival=TOWER_VENUES.flatMap(v=>v.rivals).find(r=>rivalSkill(r).move[5]>410);
  enemy.x=player.x+330;aiTimer=0;player.stance=2;
  projectiles.push({x:800,y:365,dir:-1,owner:enemy,life:1,damage:10,power:1});
  tick(.01)`);
  assert.equal(h.run("enemy.attack"),null);
  assert.equal(h.run("projectiles.length"),1);
  h.run("aiTimer=0;player.stance=0;tick(.01)");
  assert.equal(h.run("enemy.attack.kind"),"ability");
});
test("three ranked paths through floor 200 preserve learned skills, even after losses",()=>{
  for(const id of ["gon","killua","hisoka"]){
    const storage=new Map(),h=harness(storage,false);
    h.run("selected='"+id+"';saveLobby();saveCareer({...careerFor(selected),floor:200,wins:2,lessons:31});refreshCareer()");
    h.el("#start").onclick();
    h.run("advanceScene(1.2);action('n');for(let i=0;i<10801 && mode==='playing';i++)tick(1/60,false);advanceScene(2)");
    assert.equal(h.run("mode"),"over");
    const reload=harness(storage);
    assert.equal(reload.run("player.lessons"),31);
    assert.equal(reload.run("careerFor(selected).bouts"),1);
    assert.match(reload.el("#recovery").textContent,/vs/);
  }
});
test("En accepts the 96th drill tick at 120Hz and rejects earlier or distant dodges",()=>{
  for(const id of ["gon","killua","hisoka"]){
    for(const [frames,distance,valid] of [[95,88,false],[96,88,true],[97,88,true],[96,205,true],[96,206,false]]){
      const h=harness();
      h.run("selected='"+id+"';$('#spar').onclick();action('n');action('r');enemy.x=player.x+"+distance+
        ";for(let i=0;i<"+frames+";i++)tick(1/120,false);player.aura=50;player.attackCool=1");
      assert.equal(h.run("auraHint().includes('Dodge now')"),valid);
      h.run("action(' ')");
      assert.equal(h.run("player.aura"),valid?46:38);
      assert.equal(h.run("player.attackCool"),valid?0:1);
    }
  }
});
test("specialist milestones persist on demotion and existing purchases are grandfathered",()=>{
  const storage=new Map(),h=harness(storage);
  h.run("saveCareer({...careerFor(selected),floor:100,jenny:1000000});[0,1,2,3,4].forEach(study)");
  assert.equal(h.run("careerFor(selected).lessons"),3);
  for(const [floor,expected] of [[129,3],[130,7],[150,15],[179,15]]){
    h.run("saveCareer({...careerFor(selected),floor:"+floor+"});[2,3,4].forEach(study)");
    assert.equal(h.run("careerFor(selected).lessons"),expected);
  }
  h.run("saveCareer({...careerFor(selected),floor:180});saveCareer({...careerFor(selected),floor:90})");
  const reload=harness(storage);
  reload.run("study(4)");
  assert.equal(reload.run("careerFor(selected).lessons"),31);
  assert.equal(reload.run("careerFor(selected).jenny"),580000);
  reload.run("saveCareer({floor:120,lessons:31,jenny:0,mastery:1})");
  const legacy=harness(storage);
  assert.equal(legacy.run("player.lessons"),31);
  assert.equal(legacy.run("player.mastery"),1);
});
test("shared ranks enforce floor milestones before spending Jenny",()=>{
  const h=harness();
  h.run("saveCareer({...careerFor(selected),floor:100,jenny:2000000})");
  const buy=()=>h.run("for(const k of ['lesson','lesson','lesson','footwork','footwork','flow','breath','mastery'])$('#career-'+k).onclick()");
  buy();
  assert.equal(h.run("careerFor(selected).jenny"),1925000);
  for(const [floor,amount] of [[120,1710000],[140,1465000],[160,1245000],[190,945000]]){
    h.run("saveCareer({...careerFor(selected),floor:"+floor+"})");
    buy();
    assert.equal(h.run("careerFor(selected).jenny"),amount);
  }
});
test("a rival can punish repeated punches, but dodging opens it to a counter",()=>{
  for(const dodge of [false,true]){
    const h=harness();
    h.run("saveCareer({...careerFor(selected),floor:180});$('#start').onclick();boutElapsed=4;enemy.x=player.x+80;enemy.chain=2;enemy.comboTime=1;enemy.lastHit='strike';Math.random=()=>0;hit(player,enemy,8,'strike');tick(.24)");
    assert.equal(h.run("enemy.attack?.counter"),true);
    assert.equal(h.run("hit(player,enemy,8,'strike')"),false);
    h.run("tick(.18);draw()");
    if(dodge)h.run("action(' ')");
    h.run("for(let i=0;i<38;i++)tick(1/120,false)");
    assert.equal(h.run("player.hp===100"),dodge);
    if(dodge)assert.equal(h.run("hit(player,enemy,8,'strike')"),true);
  }
});
test("Godspeed shortens strike cooldown without bypassing hit protection",()=>{
  const h=harness();
  h.run("selected='killua';$('#spar').onclick();player.god=6;hit(player,enemy,21,'electric')");
  assert.equal(h.run("enemy.inv"),.92);
  h.run("enemy.inv=0;hit(player,enemy,9,'strike')");
  assert.equal(h.run("enemy.inv"),.92);
  h.run('strike(player)');
  assert.equal(h.run('player.attackCool'),.55);
  h.run('updateFighter(enemy,.8)');
  assert.equal(h.run('hit(player,enemy,9,"strike")'),false);
  h.run('updateFighter(enemy,.13)');
  assert.equal(h.run('hit(player,enemy,9,"strike")'),true);
});

test("Fight opens reception in the lobby and starts the ranked match directly",()=>{
  const h=harness();
  h.el("#fight-now").onclick();
  assert.equal(h.el("#services").hidden,false);
  h.el("#to-ring").onclick();
  assert.equal(h.run("mode==='playing' && inRing"),true);
  assert.equal(h.el("#services").hidden,true);
  assert.equal(h.el("#career").hidden,true);
  h.el("#reset").onclick();
  h.el("#back-lobby").onclick();
  assert.equal(h.el("#career").hidden,false);
  assert.equal(h.el(".game-shell").hidden,true);
});

test("header shows the current fighter's saved Jenny",()=>{
  const h=harness();
  h.run("selected='killua';saveCareer({...careerFor(selected),jenny:123});selected='gon';saveCareer({...careerFor(selected),jenny:777});refreshCareer()");
  assert.equal(h.el("#wallet").textContent,"777 Jenny");
  h.run("selected='killua';refreshCareer()");
  assert.equal(h.el("#wallet").textContent,"123 Jenny");
});
test("portrait framing keeps both fighters visible at either edge",()=>{
  const h=harness();
  h.run("window.innerWidth=390;window.innerHeight=844");
  for(const [a,b] of [[85,165],[85,1115],[900,1115]]){
    const [w,x]=h.run(`(()=>{const s={height:560,parentElement:{clientWidth:380,clientHeight:410},style:{setProperty(k,v){this[k]=parseFloat(v)}}};frameScene(s,(${a}+${b})/2,Math.max(600,${b}-${a}+380));return [s.style['--frame-width'],s.style['--frame-left']]})()`);
    assert.ok(x+w*a/1200>=20 && x+w*b/1200<=360);
  }
});
