const test=require("node:test");
const assert=require("node:assert/strict");
const harness=require("./harness.cjs");
test("failed sprites block fights, then retry only missing art without writing saves",async()=>{
  const storage=new Map(),h=harness(storage);
  const before=[...storage];
  h.run(`let calls=[],fail=true;
    loadHunter=async id=>{
      calls.push(id);
      if(fail&&id==="killua")throw Error(id);
      art[id]={};
    }`);
  await h.run("prepareFighters()");
  assert.match(h.el("#art-message").textContent,/Killua/);
  assert.equal(h.el("#art-retry").hidden,false);
  for(const id of ["#start","#spar","#to-ring"]){
    assert.equal(h.el(id).disabled,true);
    h.el(id).onclick();
  }
  assert.ok(h.run("mode==='ready'&&!practice"));
  h.run('fail=false;calls=[]');
  const retry=h.el("#art-retry").onclick();
  assert.equal(h.el("#art-retry").disabled,true);
  await Promise.all([retry,h.el("#art-retry").onclick()]);
  assert.equal(h.run('calls.join()'),"killua");
  assert.equal(h.el("#art-status").hidden,true);
  for(const id of ["#start","#spar","#to-ring"])assert.equal(h.el(id).disabled,false);
  assert.deepEqual([...storage],before);
  h.run('startLesson("k")');
  assert.ok(h.run("practice&&mode==='playing'"));
});
