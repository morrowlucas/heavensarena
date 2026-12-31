const test=require("node:test");
const assert=require("node:assert/strict");
const harness=require("./harness.cjs");

test("all nine abilities expose base effective combat statistics",()=>{
  const h=harness();
  const expected={
    gon:[[30,1.1,105,31,3.2],[24,.65,180,20,2.8],[22,.7,650,16,2.4]],
    killua:[[24,.26,110,20,2.2],[30,.55,310,21,3.5],[42,.1,0,0,11]],
    hisoka:[[25,.45,380,12,3.2],[18,.2,650,15,1.8],[32,.3,240,24,4.5]]
  };
  for(const [id,values] of Object.entries(expected)){
    h.run(`var f={id:${JSON.stringify(id)},nen:true,lessons:0,discount:0,rival:null};`);
    for(let i=0;i<3;i++){
      const actual=h.run(`JSON.stringify(([effectiveAbility(f,${i}).cost,effectiveAbility(f,${i}).startup,effectiveAbility(f,${i}).range,effectiveAbility(f,${i}).damage,effectiveAbility(f,${i}).cooldown]))`);
      assert.equal(actual,JSON.stringify(values[i]));
    }
  }
});

test("upgraded effective abilities match real combat values",()=>{
  const h=harness();
  h.run("const gon={id:'gon',nen:true,lessons:31,discount:4,rival:null};const killua={id:'killua',nen:true,lessons:31,discount:4,rival:null};const hisoka={id:'hisoka',nen:true,lessons:31,discount:4,rival:null};");
  const gonStats=h.run("JSON.parse(JSON.stringify([effectiveAbility(gon,0).startup,effectiveAbility(gon,1).range,effectiveAbility(gon,2).damage,effectiveAbility(gon,0).cost]))");
  assert.equal(Number(gonStats[0].toFixed(2)),.92);
  assert.equal(gonStats[1],215);
  assert.equal(gonStats[2],20);
  assert.equal(gonStats[3],26);
  const killuaStats=h.run("JSON.stringify([effectiveAbility(killua,0).stunBonus,effectiveAbility(killua,1).range,effectiveAbility(killua,2).duration])");
  const killuaValues=JSON.parse(killuaStats);
  assert.equal(Number(killuaValues[0].toFixed(2)),.9);
  assert.equal(killuaValues[1],360);
  assert.equal(killuaValues[2],7.5);
  const hisokaStats=h.run("JSON.stringify([effectiveAbility(hisoka,0).range,effectiveAbility(hisoka,1).cooldown,effectiveAbility(hisoka,2).range])");
  assert.equal(hisokaStats,JSON.stringify([440,1.35,280]));
});

test("Nen, weapon and aura availability agrees with locked Codex restrictions",()=>{
  const h=harness();
  h.run("const gon={id:'gon',nen:false,lessons:0,discount:0,rival:null,stance:0,aura:100,cool:[0,0,0]};");
  assert.equal(h.run("abilityAvailability(gon,0).reason"),"Requires Nen · Floor 100");
  h.run("gon.nen=true;gon.aura=10");
  assert.equal(h.run("abilityAvailability(gon,0).reason"),"Insufficient aura");
  h.run("gon.aura=100;gon.cool[0]=1.2");
  assert.equal(h.run("abilityAvailability(gon,0).locked"),true);
  h.run("gon.cool[0]=0;gon.stance=2");
  assert.equal(h.run("abilityAvailability(gon,0).reason"),"Sealed in Zetsu");
  h.run("const hisoka={id:'hisoka',nen:true,lessons:0,discount:0,rival:null,weapons:false,stance:0,aura:100,cool:[0,0,0]}");
  assert.equal(h.run("abilityAvailability(hisoka,1).reason"),"Weapon · Floor 200");
  h.run("hisoka.weapons=true");
  assert.equal(h.run("abilityAvailability(hisoka,1).locked"),false);
});

test("four advanced Nen disciplines match implemented costs, durations and cooldowns",()=>{
  const h=harness();
  h.run("const f={nen:true,stance:0,aura:100,rests:{g:0,h:0,b:0,n:0},attack:null,stun:0,dodge:0}");
  const expected={g:[10,5,8],h:[22,2.5,6],b:[20,3,8],n:[16,5,9]};
  for(const [key,values] of Object.entries(expected)){
    const actual=h.run(`JSON.stringify(([effectiveDiscipline(f,'${key}').cost,effectiveDiscipline(f,'${key}').duration,effectiveDiscipline(f,'${key}').rest]))`);
    assert.equal(actual,JSON.stringify(values));
  }
  h.run("f.nen=false");
  assert.equal(h.run("disciplineAvailability(f,'g').reason"),"Requires Nen · Floor 100");
  h.run("f.nen=true;f.aura=9");
  assert.equal(h.run("disciplineAvailability(f,'g').reason"),"Insufficient aura");
});

test("Codex ability entries use the selected effective values and restrictions",()=>{
  const h=harness();
  h.run("selected='gon';saveCareer({...careerFor(selected),floor:200,nen:true,lessons:31,training:3});refreshCodex()");
  const entries=h.run("JSON.stringify(codexEntries(careerFor(selected)))");
  assert.match(entries,/Gyo \/ 凝/);
  assert.match(entries,/Jajanken: Rock/);
  assert.match(entries,/24 aura/);
  assert.match(entries,/0\.92s startup/);
  assert.match(entries,/215 range/);
  h.run("selected='hisoka';saveCareer({...careerFor(selected),floor:150,nen:true,lessons:31});refreshCodex()");
  assert.match(h.run("JSON.stringify(codexEntries(careerFor(selected)))"),/Weapon restriction · Floor 200/);
});
test("Lightning Palm must finish its windup and score a critical on contact",()=>{
  const h=harness();
  h.run("selected='killua';$('#career-toggle').onclick();$('#start').onclick();enemy.x=player.x+80;ability(player,0);updateFighter(player,.25)");
  assert.equal(h.run("player.score"),0);
  assert.ok(h.run("player.attack.t>0"));
  h.run("updateFighter(player,.02)");
  assert.equal(h.run("player.score"),2);
  assert.equal(h.run("enemy.stun"),.72);
  assert.equal(h.run("enemy.inv"),.92);
});
