const test=require("node:test");
const assert=require("node:assert/strict");
const harness=require("./harness.cjs");
for(const [reason,setup,drill] of [
  ["BLOCKED",'enemy.attack={counter:true,t:.3,damage:12,range:154};hit(player,enemy,5,"strike")',"t"],
  ["DODGED",'enemy.inv=enemy.evading=.3;hit(player,enemy,5,"strike")',"r"],
  ["PROTECTED",'enemy.inv=.7;hit(player,enemy,5,"strike")',"r"],
  ["INTERRUPTED",'player.attack={kind:"ability"};hit(enemy,player,5,"strike")',"r"],
  ["RANGE",'resolve(player,{kind:"strike",range:90,damage:8})',"k"],
]){
 test(reason+" opens the right drill and three retries preserve the result",()=>{
  const storage=new Map(), h=harness(storage);
  h.run('selected="hisoka";saveCareer({...careerFor(selected),floor:200,registered:true,nen:true,prepDay:9,jenny:5000});$("#start").onclick()');
  h.run(setup+';player.hp=0;finish()');
  assert.equal(h.run("lastMiss"),reason);
  const save=[...storage], panel=()=>["#bout-method","#bout-stats","#bout-move","#career-followup","#overlay p","#overlay h2"].map(k=>h.el(k).textContent);
  const original=panel();
  h.el("#rehearse").onclick();
  for(let i=0;i<3;i++){
    assert.ok(h.run('practice&&mode==="playing"&&player.id==="hisoka"&&!careerMatch'));
    assert.ok(h.run(drill==="k"?'lessonHint.includes("range")':drill==="t"?'enemy.attack?.counter':'enemy.attack?.kind==="strike"'));
    h.run("for(let i=0;i<180;i++)tick(1/120,false)");
    h.el("#reset").onclick();
  }
  h.run("togglePause()");
  h.el("#leave-dojo").onclick();
  assert.ok(h.run('!practice&&mode==="over"&&player.hp===0'));
  assert.deepEqual(panel(),original);
  assert.deepEqual([...storage],save);
 });
}
test("forfeit without evidence offers no diagnosis",()=>{
 const h=harness();
 h.run('$("#start").onclick();finish("loss")');
 assert.equal(h.el("#coach").hidden,true);
});
test("repeated strike can be read once after Nen unlock but never at placement",()=>{
 for(const floor of [1,100,200]){
  const h=harness();
  h.run('saveCareer({...careerFor(selected),floor:'+floor+'});$("#start").onclick();enemy.lastHit="strike";enemy.comboTime=1;player.attack={kind:"strike",t:.08,range:105};Math.random=()=>0;evadeCharge(enemy,80)');
  assert.equal(h.run("enemy.dodge>0"),floor>=100);
  h.run("enemy.dodge=enemy.evadeRest=enemy.inv=0;evadeCharge(enemy,80)");
  assert.equal(h.run("enemy.dodge"),0);
 }
});
test("placement forfeits cannot farm Jenny but a completed loss still pays",()=>{
 const h=harness();
 h.run('for(let i=0;i<3;i++){$("#start").onclick();$("#reset").onclick()}');
 assert.equal(h.run("careerFor(selected).jenny"),0);
 assert.match(h.el("#overlay p").textContent,/No prize/);
 h.run('$("#start").onclick();player.hp=0;tick(0)');
 assert.equal(h.run("careerFor(selected).jenny"),152);
});
