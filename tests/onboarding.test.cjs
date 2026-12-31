const { test } = require("node:test");
const assert = require("node:assert/strict");
const harness = require("./harness.cjs");

test("first-time reception guide is optional and does not write career data", () => {
  const storage = new Map();
  const h = harness(storage);
  const before = h.run("JSON.stringify(careerFor(selected))");

  h.run("changeScene('desk');openService()");
  assert.equal(h.el("#career-guide").hidden, false);
  assert.match(h.el("#career-objective").textContent, /first knockout placement bout/);
  assert.match(h.el("#to-ring").textContent, /Start ranked bout/);

  h.el("#career-guide-dismiss").onclick();
  h.run("refreshCareer()");
  assert.equal(h.el("#career-guide").hidden, true);
  assert.equal(h.run("JSON.stringify(careerFor(selected))"), before);
  assert.equal(storage.size, 0);
});

test("returning lobby summarizes the last result and next objective without saving", () => {
  const storage = new Map();
  const h = harness(storage);
  h.run(`saveCareer({
    ...careerFor(selected), floor: 100, nen: true, bouts: 4,
    lastReport: "Win vs Tala Keene · 80 HP remaining · 10–2 points",
    futureRecord: { preserved: true }
  })`);
  const saved = storage.get("nen-arena-careers-v1");
  h.run("refreshCareer();changeScene('desk');openService()");

  assert.equal(h.el("#career-guide").hidden, true);
  assert.equal(h.el("#career-brief").hidden, false);
  assert.match(h.el("#career-brief").textContent, /Last: Win vs Tala Keene/);
  assert.match(h.el("#career-brief").textContent, /Next: Face/);
  assert.match(h.el("#career-milestone").textContent, /Nen persists on demotion/);
  assert.equal(storage.get("nen-arena-careers-v1"), saved);
  assert.equal(JSON.parse(saved).gon.futureRecord.preserved, true);
});

test("placement explanation uses the existing speed and remaining-health thresholds", () => {
  const h = harness();
  for (const [seconds, health, floor, reason] of [
    [20, 80, 50, /fast finish, 80\+ HP/],
    [21, 50, 30, /50\+ HP/],
    [21, 49, 10, /under 50 HP/],
  ]) {
    const result = h.run(
      `careerResult(careerFor('gon'), towerBout(careerFor('gon')), 'win', {seconds:${seconds},health:${health}})`,
    );
    assert.equal(result.next.floor, floor);
    assert.match(result.message, reason);
  }
});

test("demotion retains Nen and its guidance points to the existing floor-200 gate", () => {
  const h = harness();
  const result = h.run(`careerResult(
    {...careerFor('gon'), floor: 110, nen: true},
    {floor: 110}, 'loss', {seconds: 40, health: 20}
  )`);
  assert.equal(result.next.floor, 100);
  assert.equal(result.next.nen, true);
  assert.match(result.message, /Demoted to floor 100/);
  assert.match(
    h.run(`careerGuidance(${JSON.stringify(result.next)}).milestone`),
    /Nen persists on demotion/,
  );
});

test("floor-90 promotion explains the Nen unlock without changing the existing rule", () => {
  const h = harness();
  const result = h.run(`careerResult(
    {...careerFor('gon'), floor: 90, nen: false},
    {floor: 90}, 'win', {seconds: 40, health: 70}
  )`);
  assert.equal(result.next.floor, 100);
  assert.equal(result.next.nen, true);
  assert.match(result.message, /Nen unlocked/);
  assert.match(
    h.run(`careerGuidance(${JSON.stringify(result.next)}).milestone`),
    /floor 100\/200/,
  );
});

test("qualification, challenge, disqualification and deadline guidance follow career results", () => {
  const h = harness();
  const eligible = h.run(`careerResult(
    {...careerFor('gon'), floor: 200, registered: true, wins: 9, losses: 2},
    towerBout({...careerFor('gon'), floor: 200, registered: true, wins: 9, losses: 2}),
    'win', {seconds: 30, health: 70}
  )`).next;
  assert.equal(eligible.wins, 10);
  assert.match(
    h.run(`careerGuidance(${JSON.stringify(eligible)}).objective`),
    /seat from 230 to 250/,
  );
  assert.match(
    h.run(`careerGuidance(${JSON.stringify(eligible)}).milestone`),
    /5 prestige/,
  );

  const titled = h.run(`careerResult(
    ${JSON.stringify(eligible)},
    {floor: 200, challenge: true, seat: 238},
    'win', {seconds: 30, health: 70}
  )`).next;
  assert.equal(titled.masterFloor, 238);
  assert.match(
    h.run(`careerGuidance(${JSON.stringify(titled)}).milestone`),
    /eligible for Battle Olympia/,
  );

  const disqualified = h.run(`careerResult(
    {...careerFor('gon'), floor: 200, registered: true, wins: 7, losses: 3, jenny: 700, nen: true},
    {floor: 200}, 'loss', {seconds: 30, health: 0}
  )`);
  assert.equal(disqualified.next.floor, 1);
  assert.equal(disqualified.next.registered, false);
  assert.equal(disqualified.next.wins, 0);
  assert.equal(disqualified.next.losses, 0);
  assert.equal(disqualified.next.prepDay, 0);
  assert.equal(disqualified.next.jenny, 700);
  assert.match(disqualified.message, /Fourth loss: disqualified/);
  assert.match(disqualified.message, /retained/);

  const deadline = h.run(`advancePreparation({
    ...careerFor('gon'), floor: 200, registered: true, wins: 3,
    prepDay: 89, nen: true, jenny: 700
  }, 1)`);
  assert.equal(deadline.next.floor, 1);
  assert.equal(deadline.next.registered, false);
  assert.equal(deadline.next.wins, 0);
  assert.equal(deadline.next.losses, 0);
  assert.equal(deadline.next.prepDay, 0);
  assert.equal(deadline.next.jenny, 700);
  assert.match(deadline.message, /Day 90 deadline missed/);
  assert.match(deadline.message, /retained/);
});

test("forfeits explain their loss and show the next career milestone", () => {
  const h = harness();
  h.run(`saveCareer({...careerFor('gon'), floor: 110, nen: true});
    careerMatch=towerBout(careerFor('gon')); mode='playing'; finish(true)`);
  assert.match(h.el("#overlay p").textContent, /Forfeit counted as a loss/);
  assert.match(h.el("#overlay p").textContent, /Demoted to floor 100/);
  assert.match(h.el("#career-followup").textContent, /Nen persists on demotion/);
});

test("service panels return keyboard focus to the control that opened them", () => {
  const h = harness();
  h.run("document.activeElement=document.querySelector('#room-action');showPanel('service')");
  assert.equal(h.run("document.activeElement===document.querySelector('#close-service')"), true);
  h.run("showPanel()");
  assert.equal(h.run("document.activeElement===document.querySelector('#room-action')"), true);
});
