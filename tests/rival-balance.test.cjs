const test=require("node:test");
const assert=require("node:assert/strict");
const harness=require("./harness.cjs");

function ring(floor){
  const h=harness();
  if(floor)h.run(`saveCareer({...careerFor(selected),floor:${floor},nen:true,registered:true,wins:10*(${floor}===200)})`);
  else h.el("#career-toggle").onclick();
  h.el("#start").onclick();
  h.run('enemy.x=player.x+80;Math.random=()=>0');
  return h;
}

test("a committed charge permits one dodge read and spends aura",()=>{
  const h=ring(200);
  h.run('action("k");evadeCharge(enemy,80)');
  assert.equal(h.run("enemy.dodge"),0);
  h.run('player.attack.t=.22;evadeCharge(enemy,80)');
  assert.equal(h.run("enemy.aura"),88);
  assert.ok(h.run("enemy.dodge>0 && enemy.evading>0"));
  h.run("enemy.dodge=enemy.inv=enemy.evadeRest=0;evadeCharge(enemy,80)");
  assert.equal(h.run("enemy.aura"),88);
});
test("a failed dodge decision is not rerolled each frame",()=>{
  const h=ring();
  h.run('action("k");player.attack.t=.24;Math.random=()=>.99;evadeCharge(enemy,80);Math.random=()=>0;evadeCharge(enemy,80)');
  assert.equal(h.run("enemy.dodge"),0);
});
test("no special evasion on lower floors, in Zetsu, while recovering or without aura",()=>{
  for(const state of ["enemy.stance=2","enemy.aura=11","enemy.evadeRest=1","lower"]){
    const h=ring(state==="lower"?150:200);
    h.run('action("k");player.attack.t=.2');
    if(state!=="lower")h.run(state);
    h.run("evadeCharge(enemy,80)");
    assert.equal(h.run("enemy.dodge"),0);
  }
});
test("Ko response spends aura, respects recovery and can be interrupted",()=>{
  const h=ring(200);
  h.run('enemy.rush=true;enemy.comboTime=1;strike(enemy)');
  assert.equal(h.run('enemy.aura'),78);
  assert.ok(h.run('enemy.attack.ko && enemy.rests.h===6'));
  h.run('hit(player,enemy,8,"strike")');
  assert.ok(h.run('!enemy.attack && !enemy.artKey'));
  h.run('enemy.rush=true;enemy.attackCool=enemy.stun=0;strike(enemy)');
  assert.ok(h.run('!enemy.attack.ko && enemy.aura===78'));
});
test("practice stays passive and exhibition retains its opening grace period",()=>{
  const h=harness();
  h.run('startLesson("k");action("k");for(let n=0;n<600;n++)tick(1/120,false)');
  assert.ok(h.run('enemy.hp<100 && player.hp===100 && !enemy.attack && !enemy.evadeRest'));
  for(const id of ["gon","hisoka","killua"]){
    const exhibition=ring();
    exhibition.run(`selected="${id}";reset();for(let i=0;i<360;i++)tick(1/120,false)`);
    assert.equal(exhibition.run('player.hp'),100);
  }
});
test("qualifiers retain the original recovery while challenges use the new AI",()=>{
  const h=harness();
  h.run('saveCareer({...careerFor(selected),floor:200,registered:true,nen:true,wins:9});$("#start").onclick()');
  assert.equal(h.run("seasoned(enemy)"),false);
  h.run("player.score=10;tick(0);$('#start').onclick()");
  assert.equal(h.run("seasoned(enemy)"),true);
  assert.equal(h.run("seasoned(player)"),false);
});
