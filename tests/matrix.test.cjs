const test=require("node:test");
const assert=require("node:assert/strict");
const {scenarios,runCase}=require("./matrix.cjs");
test("three seeds cover every ordered exhibition and each hunter at every seat",()=>{
  const inputs=scenarios();
  assert.equal(new Set(inputs.map(x=>JSON.stringify(x))).size,207);
  for(const seed of [73,344,615]){
    const rows=inputs.filter(x=>x.seed===seed);
    assert.equal(rows.filter(x=>x.other&&x.other!==x.id).length,6);
    for(let seat=230;seat<=250;seat++)assert.equal(rows.filter(x=>x.seat===seat).length,3);
  }
});
test("exhibition and Floor Master action traces repeat with no rejected commands",()=>{
  for(const row of [scenarios()[0],scenarios().at(-1)]){
    const a=runCase(row);
    assert.deepEqual(a,runCase(row));
    assert.ok(a.attempts>0);
    assert.deepEqual(a.rejected,{});
  }
});
test("uneven Killua decisions are reproducible independently of combat RNG",()=>{
  const row={seed:344,id:"killua",seat:239,cadence:30,jitter:10};
  const result=runCase(row);
  assert.deepEqual(result,runCase(row));
  assert.deepEqual(result.rejected,{});
  assert.ok(result.trace.some(([frame])=>frame%30!==0));
});
