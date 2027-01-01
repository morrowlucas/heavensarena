const test=require("node:test");
const assert=require("node:assert/strict");
const harness=require("./harness.cjs");
const key="nen-arena-careers-v1";
const start='$("#start").onclick();';
const win='enemy.hp=0;finish();';
const replay='changeScene("clinic");openService();$("#rematch").onclick();';
test("Medical hides missing, unobserved and stale signatures",()=>{
  const db=new Map(),h=harness(db);
  assert.equal(h.el("#notebook").hidden,true);
  h.run(start+'strike(enemy);finish("loss")');
  assert.match(h.el("#rival-note").textContent,/unconfirmed/);
  h.run("profiles.gon.bouts++;refreshCareer()");
  assert.equal(h.el("#notebook").hidden,true);
});
test("an executed physical signature survives reload and stays with its hunter",()=>{
  const db=new Map(),h=harness(db);
  h.run(start+'strike(enemy);resolve(enemy,enemy.attack);'+win);
  const again=harness(db);
  assert.ok(again.el("#rival-note").textContent.includes(again.run("rivalSkill(lastEncounter().rival).move[0]")));
  assert.match(again.run('reaction("desk")'),/promotion/);
  again.run('selected="killua";refreshCareer()');
  assert.equal(again.el("#rival-note").textContent,"");
  assert.equal(again.run('reaction("board")'),"");
});
test("rematch AI moves and sparring leaves the career byte identical",()=>{
  const db=new Map(),h=harness(db);
  h.run(start+win);
  const raw=db.get(key), again=harness(db);
  again.run(replay);
  assert.ok(again.run("practice && !careerMatch && enemy.rival===lastEncounter().rival && !enemy.nen"));
  const x=again.run("enemy.x");
  again.run("for(let i=0;i<300;i++)tick(1/120,false)");
  assert.notEqual(again.run("enemy.x"),x);
  again.run('enemy.hp=0;tick(.01);$("#leave-dojo").onclick()');
  assert.equal(db.get(key),raw);
  assert.ok(again.run("!practice && !inRing"));
});
test("a first title unlocks distinct reactions and the correct master with no days spent",()=>{
  const db=new Map(),h=harness(db);
  h.run('saveCareer({...careerFor(selected),floor:200,registered:true,wins:10});masterSeat=246;'+start+
    'ability(enemy,0);resolve(enemy,enemy.attack);'+win);
  assert.equal(h.run('new Set(["desk","dojo","board"].map(reaction)).size'),3);
  assert.match(h.run('reaction("desk")'),/title/);
  assert.doesNotMatch(h.el("#rival-note").textContent,/unconfirmed/);
  const raw=db.get(key),again=harness(db);
  again.run(replay);
  assert.ok(again.run("enemy.rival===FLOOR_MASTERS[16] && enemy.nen"));
  again.run('$("#reset").onclick()');
  assert.equal(db.get(key),raw);
});
test("demotion points back to practice and clears on a new result",()=>{
  const h=harness(new Map());
  h.run('saveCareer({...careerFor(selected),floor:50});'+start+'finish("loss");');
  assert.match(h.run('reaction("dojo")'),/Medical/);
  h.run(start+"finish('loss')");
  assert.equal(h.run('lastEncounter().entry.floor'),40);
});
