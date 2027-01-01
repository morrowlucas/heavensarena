const test = require("node:test");
const assert = require("node:assert/strict");
const harness = require("./harness.cjs");

test("strike reaches full extension at actual contact and recovers", () => {
  const {run} = harness();
  run('$("#start").onclick(); player.x=420; enemy.x=500; player.face=1; strike(player)');
  const hp = run("enemy.hp");
  run("updateFighter(player,.12)");
  assert.equal(run("enemy.hp"),hp);
  run("updateFighter(player,.011)");
  assert.ok(run("enemy.hp") < hp);
  assert.equal(run("strikeReach(player.punch)"),1);
  assert.equal(run("strikeReach(.23)"),0);
  assert.equal(run("strikeReach(.075)"),.5);
  assert.equal(run("strikeReach(0)"),0);
});

test("only a repeated jab against a defensive high-floor rival can delay a counter", () => {
  const {run} = harness();
  run(`Math.random=()=>.25; careerMode=true; practice=false; careerMatch={floor:100};
    const foe={rival:{style:"guard"},pressure:.07,chain:1,lastHit:"strike",
      comboTime:1,replyRest:0,stun:0,y:0,knockdown:0};
    boutElapsed=4; planResponse(foe,"strike");`);
  assert.ok(run("delayCounter(foe)"));
  for (const change of ['heavy:true','repeatedStrike:false','rival:{style:"rush"}','chain:1'])
    assert.equal(run("delayCounter({...foe,"+change+"})"),false);
  assert.equal(run("careerMatch.floor=90; delayCounter(foe)"),false);
  assert.equal(run("careerMatch.floor=100; practice=true; delayCounter(foe)"),false);
  assert.equal(run("practice=false; Math.random=()=>.9; delayCounter(foe)"),false);
  assert.ok(run("Math.random=()=>0; respond(foe,90)"));
  assert.ok(Math.abs(run("foe.attack.t")-.68)<1e-9);
  assert.equal(run("counterPrompt(foe.attack)"),"WAIT");
  assert.equal(run("foe.attack.t=.35; counterPrompt(foe.attack)"),"DODGE NOW");
  assert.equal(run("foe.attack.damage"),12);
});

test("interruption cancels lobby travel, crowd audio and simultaneous holds without resuming", () => {
  const {run} = harness();
  run(`$("#start").onclick(); let stops=0; crowdSource={stop(){stops++}};
    holdControl(1,"a"); holdControl(2,"j"); traveler.held.add("d"); traveler.target={x:200};
    interruptSession(); interruptSession(); holdControl(3,"d");`);
  assert.equal(run("mode"),"paused");
  assert.equal(run("stops"),1);
  assert.equal(run("traveler.target"),null);
  assert.equal(run("traveler.held.size+heldInputs.size+keys.size"),0);
  run("togglePause(); holdControl(4,'d'); releaseControl(3)");
  assert.ok(run('mode==="playing" && keys.has("d")'));
});

test("placement win announces the earned floor and pays once", () => {
  const {run,el} = harness();
  run('$("#start").onclick(); enemy.hp=0; finish()');
  assert.match(el("#overlay h2").textContent,/Placement won.*50/);
  assert.equal(run("careerFor(selected).jenny"),152);
});

test("profile retains readiness, reports pixel estimate and clears samples on pause", () => {
  const {run,el}=harness();
  run(`mode="playing"; intro=0; readyMs=88; last=1;
    arenaBackdrops.set("test",{width:1200,height:560});
    for(let i=0;i<120;i++)sampleFrame(17);`);
  assert.match(el("#profile").textContent,/88 ms.*2.6 MiB.*p95 16.0 ms/);
  assert.equal(run('sampleFrame(20); mode="paused"; sampleFrame(21); intervals.length'),0);
});
