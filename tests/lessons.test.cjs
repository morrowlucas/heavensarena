const test=require("node:test");
const assert=require("node:assert/strict");
const harness=require("./harness.cjs");

for(const id of ["gon","killua","hisoka"])test(id+" lesson costs and timings match both menus without career writes",()=>{
  for(const key of "klighbn"){
    const storage=new Map(), h=harness(storage);
    h.run(`selected="${id}";saveCareer({...careerFor(selected),floor:200,nen:true,training:3,lessons:31});roster()`);
    const before=[...storage];
    h.run(`startLesson("${key}")`);
    assert.ok(h.run("practice && mode==='playing' && !careerMatch"));
    const i="kli".indexOf(key);
    const move=h.run(i<0?`disciplines["${key}"]`:`effectiveAbility(player,${i})`);
    assert.ok(h.el("#codex-grid").innerHTML.includes(move.cost+" aura"));
    if(i>=0)assert.ok(h.el("#abilities").innerHTML.includes(move.name));
    h.run(`action("${key}")`);
    assert.equal(h.run("player.aura"),100-move.cost);
    if(i<0)assert.equal(h.run("player.artTime"),move.duration);
    else assert.equal(h.run("player.attack.t"),move.startup);
    h.run('returnToLobby()');
    assert.deepEqual([...storage],before);
  }
});
test("career card stays locked while practice permits it, and ranked play cannot be replaced",()=>{
  const h=harness();
  h.run('selected="hisoka";saveCareer({...careerFor(selected),floor:150,nen:true});roster()');
  assert.match(h.el("#abilities").innerHTML,/Weapon restriction/);
  h.run('startLesson("l");action("l")');
  assert.equal(h.run("player.attack.i"),1);
  h.run('returnToLobby();$("#start").onclick();startLesson("l");action("l");action("t")');
  assert.ok(h.run('!practice && careerMatch && !player.attack && !enemy.attack'));
});
test("guarded counter blocks attacks, then hits or rewards an actual late dodge",()=>{
  for(const dodge of [false,true]){
    const h=harness();
    h.run('startLesson("g");action("t");action("j");for(let i=0;i<112;i++)tick(1/120)');
    assert.ok(h.run('enemy.attack.counter && enemy.hp===enemy.maxHp'));
    if(dodge)h.run('action(" ")');
    h.run('for(let i=0;i<51;i++)tick(1/120)');
    assert.equal(h.run('player.hp===player.maxHp'),dodge);
    assert.match(h.run('lessonHint'),dodge?/Avoided/:/Hit/);
  }
});
test("training labels and career upgrades reset for exhibition",()=>{
  const h=harness();
  h.run('saveCareer({...careerFor(selected),floor:150,nen:true,training:3,lessons:31});startLesson("k")');
  assert.equal(h.el("#points-label").textContent,"FREE PRACTICE");
  assert.equal(h.run("techniqueCost(player,0)"),24);
  h.run('returnToLobby();$("#career-toggle").onclick();startLesson("k")');
  assert.equal(h.run("techniqueCost(player,0)"),30);
  assert.match(h.run("moveEntries(careerFor(selected))[0][2]"),/30 aura/);
  h.run('$("#reset").onclick();$("#practice").onclick();hud()');
  assert.equal(h.el("#points-label").textContent,"FIRST TO 10");
});
