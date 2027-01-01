const test=require("node:test");
const assert=require("node:assert/strict");
const harness=require("./harness.cjs");
const key="nen-arena-careers-v1";
function shop(fields={},id="gon"){
  const db=new Map([[key,JSON.stringify({[id]:{floor:100,peak:100,nen:true,jenny:0,extra:"legacy",...fields}})]]);
  const h=harness(db);
  h.run('selected="'+id+'";refreshCareer();changeScene("store");openService()');
  return {...h,db};
}
for(const id of ["gon","killua","hisoka"]){
  test(id+" can test one eligible specialty for free without changing ranked play",()=>{
    const {run,el,db}=shop({},id),before=[...db];
    run('shopTab("unique")');
    assert.match(el("#trial-delta").textContent,/→/);
    el("#try-skill").onclick();
    assert.ok(run('practice&&player.trial&&player.lessons===1&&!careerMatch'));
    run('action("k");tick(.01,false)');
    el("#leave-dojo").onclick();
    assert.ok(run('!practice && !player.trial && traveler.room==="store" && !player.lessons'));
    assert.deepEqual([...db],before);
    run('$("#start").onclick()');
    assert.ok(run("careerMatch && !player.lessons"));
  });
}
test("shared preview only changes one rank, blur drops it and a reload sees the owned build",()=>{
  const {run,db,el}=shop({training:1,footwork:1,peak:150}),before=[...db];
  run('shopTab("shared")');
  assert.match(el("#trial-delta").textContent,/28 aura → 26 aura/);
  el("#try-skill").onclick();
  assert.ok(run("player.discount===4 && player.footwork===1"));
  assert.equal(harness(db).run('careerFor("gon").training'),1);
  run("interruptSession()");
  assert.ok(run('!practice && !player.trial && player.discount===2'));
  assert.deepEqual([...db],before);
});
test("locked, mastered and stale options cannot start trials",()=>{
  const {run,el}=shop({floor:90,peak:90,nen:false});
  run('shopTab("shared")');
  assert.ok(el("#try-skill").disabled);
  el("#trial-skill").value="training";
  el("#try-skill").onclick();
  assert.equal(run("practice"),false);
  assert.equal(run('trialOptions("shared",{...careerFor(selected),nen:true,peak:200,training:3,footwork:2,flow:1,breath:1,mastery:1}).length'),0);
  assert.equal(run('trialOptions("unique",{...careerFor(selected),nen:true,peak:200,lessons:31}).length'),0);
});
test("each hunter has five eligible specialist comparisons plus all shared ranks",()=>{
  for(const id of ["gon","killua","hisoka"]){
    const {run}=shop({peak:200},id);
    assert.equal(run(`(()=>{
      const p=careerFor(selected);
      let n=0;
      for(const tab of ["shared","unique"]){
        for(let options;(options=trialOptions(tab,p)).length;){
          const o=options[0],delta=trialComparison(p,o);
          if(!delta.includes("→")||/undefined|NaN/.test(delta))throw Error(o.key+" "+delta);
          Object.assign(p,o.loadout);n++;
        }
      }
      return n;
    })()`),13);
  }
});
test("reset and pause cannot carry a trial into a second practice",()=>{
  const {run,db}=shop({peak:200,training:2}),before=[...db];
  run('shopTab("shared");$("#trial-skill").value="flow";$("#try-skill").onclick();togglePause()');
  assert.equal(run("player.flow"),1);
  run('$("#reset").onclick();$("#spar").onclick()');
  assert.ok(run("practice && !player.trial && player.flow===0"));
  assert.deepEqual([...db],before);
});
test("cosmetic changes and cancel are read-only, buying twice charges once",()=>{
  const {run,db,el}=shop({owned:["rose"],color:"rose",jenny:40000}),before=[...db];
  run('cycleChoice("#career-color",1);cycleChoice("#career-trail",1)');
  assert.match(el("#look-label").textContent,/Deep cobalt.*Echo rings/);
  el("#cancel-look").onclick();
  assert.match(el("#look-label").textContent,/Rose quartz.*No trail/);
  assert.deepEqual([...db],before);
  run('cycleChoice("#career-color",1);$("#career-buy").onclick();$("#career-buy").onclick()');
  const p=JSON.parse(db.get(key)).gon;
  assert.equal(p.jenny,5000);
  assert.equal(p.color,"cobalt");
  assert.equal(p.extra,"legacy");
  assert.deepEqual(p.owned,["rose","cobalt"]);
});
test("prestige locked and unaffordable cosmetics are visible without unlocking",()=>{
  const {run,db,el}=shop(),before=[...db];
  run('cycleChoice("#career-trail",-1);cycleChoice("#career-color",1)');
  assert.match(el("#look-label").textContent,/Rose quartz.*Starlight/);
  assert.ok(el("#career-buy-trail").disabled && el("#career-buy").disabled);
  run('$("#career-buy-trail").onclick();$("#career-buy").onclick()');
  assert.deepEqual([...db],before);
});

test("three routes for every hunter stay solvent and no bout prize is granted at 200",()=>{
  const rows=require("./budget.cjs")();
  assert.equal(rows.length,27);
  for(const row of rows){
    const p=row.checkpoints[3];
    if(row.route==="specialist")assert.equal(p.lessons,31);
    if(row.route==="technique")assert.deepEqual([p.training,p.flow,p.lessons],[3,1,5]);
    if(row.route==="mobility")assert.deepEqual([p.footwork,p.breath,p.lessons],[2,1,10]);
    const total={technique:655000,mobility:360000,specialist:420000}[row.route];
    assert.equal(p.wallet+total,({10:1819752,30:1799152,50:1747552})[row.placement]);
  }
});
test("the projected training reserve respects prior skills, exactly affordable items and legacy funds",()=>{
  const {run,el,db}=shop({floor:200,peak:200,jenny:1486999}),before=[...db];
  assert.equal(run("trainingMargin(careerFor(selected))"),11999);
  run('cycleChoice("#career-color",1)');
  assert.match(el("#look-budget").textContent,/Floor 200 pays no Jenny.*1 Jenny short/);
  assert.equal(el("#career-buy").disabled,false);
  assert.equal(run('spendingNote({...careerFor(selected),jenny:1487000},["rose"])'),"");
  assert.equal(run('spendingNote({...careerFor(selected),lessons:1},["rose"])'),"");
  assert.equal(run('spendingNote({...careerFor(selected),owned:["rose"]},["rose"])'),"");
  assert.deepEqual([...db],before);
});
test("the first preview reserves for a floor 50 placement, then uses actual floor payouts",()=>{
  const {run}=shop({floor:1,peak:1,nen:false});
  assert.equal(run("trainingMargin(careerFor(selected))"),272552);
  assert.equal(run("trainingMargin({...careerFor(selected),floor:10,jenny:152})"),344752);
});
