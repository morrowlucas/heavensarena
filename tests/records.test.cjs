const test = require("node:test");
const assert = require("node:assert/strict");
const harness = require("./harness.cjs");
const key = "nen-arena-careers-v1";
const read = db => JSON.parse(db.get(key));
const start = '$("#start").onclick();';
const win = 'enemy.hp=0;finish();';

test("My room is available on floor one and never creates a career on view",()=>{
  const db=new Map(), h=harness(db);
  h.run('changeScene("suite");openService();refreshCareer()');
  assert.equal(h.el("#room-suite").hidden,false);
  assert.equal(h.el("#record-results").hidden,true);
  assert.equal(h.el("#record-empty").hidden,false);
  assert.equal(db.has(key),false);
});

test("legacy qualification, wallet and old reports are not invented career statistics",()=>{
  const raw=JSON.stringify({gon:{floor:200,bouts:40,wins:7,losses:1,jenny:8100,extra:"kept"}});
  const db=new Map([[key,raw]]),h=harness(db);
  assert.match(h.el("#record-scope").textContent,/40 earlier/);
  h.run(start+win+"finish();");
  const p=read(db).gon;
  assert.equal(p.bouts,41);
  assert.equal(p.wins,8);
  assert.equal(p.rankedRecord.wins,1);
  assert.equal(p.rankedRecord.earned,0);
  assert.equal(p.extra,"kept");
  assert.equal(db.get(key+"-recovery-original"),raw);
  assert.match(harness(db).el("#record-scope").textContent,/40 earlier/);
});

test("real KO, points TKO, draw and forfeit settle once and reset the current streak",()=>{
  const db=new Map(),h=harness(db);
  h.run(start+win+start+"player.score=10;finish();"+start+
    "time=0;player.hp=enemy.hp;finish();"+start+'finish("loss");finish("loss");');
  const p=read(db).gon,r=p.rankedRecord;
  assert.deepEqual([r.wins,r.losses,r.draws,r.ko,r.tko,r.streak,r.best],[2,1,1,1,1,0,2]);
  assert.deepEqual(r.recent.map(b=>b.method),["Forfeit","Time expired","Technical knockout","Knockout"]);
  assert.equal(r.earned,50152);
  assert.equal(p.peak,60);
  assert.equal(p.floor,50);
  const reload=harness(db);
  assert.equal(reload.el("#record-wld").textContent,"2 W · 1 L · 1 D");
  assert.match(reload.el("#record-peak").textContent,/60/);
  assert.match(reload.el("#record-recent").textContent,/^Loss .*Forfeit/);
});

test("repeated encounters aggregate beyond the eight newest bouts",()=>{
  const db=new Map(),h=harness(db);
  for(let i=0;i<12;i++)h.run(start+'finish("loss")');
  const r=read(db).gon.rankedRecord;
  assert.equal(r.recent.length,8);
  assert.equal(r.losses,12);
  assert.equal(r.earned,0);
  assert.equal(r.rivals.reduce((n,o)=>n+o.losses,0),12);
  assert.ok(r.rivals.some(t=>t.losses>1));
});

test("earned Jenny survives spending and hunters keep distinct records",()=>{
  const db=new Map(),h=harness(db);
  h.run(start+win+'saveCareer({...careerFor(selected),jenny:52});selected="killua";'+start+'time=0;finish()');
  const {gon,killua}=read(db);
  assert.equal(gon.jenny,52);
  assert.equal(gon.rankedRecord.earned,152);
  assert.equal(killua.rankedRecord.draws,1);
  assert.equal(killua.rankedRecord.earned,152);
  assert.equal(killua.rankedRecord.wins,0);
});

test("techniques count accepted starts only, including a channel but no rival casts",()=>{
  const db=new Map(),h=harness(db);
  h.run('saveCareer({...careerFor(selected),floor:100,nen:true});'+start+
    'channel("g");channel("g");ability(player,0);ability(player,1);ability(enemy,0);'+win);
  assert.deepEqual(read(db).gon.rankedRecord.uses,{k:1,l:0,i:0,g:1,h:0,b:0,n:0});
  assert.match(harness(db).el("#record-uses").textContent,/Rock × 1.*Gyo × 1/);
});

test("training and exhibition do not add a ranked result",()=>{
  const db=new Map(),h=harness(db);
  h.run(start+win);
  const raw=db.get(key);
  h.run('$("#spar").onclick();ability(player,0);$("#reset").onclick();practice=false;careerMode=false;'+start+win);
  assert.equal(db.get(key),raw);
});

test("winning a seat preserves the real floor beyond the qualification cap",()=>{
  const db=new Map(),h=harness(db);
  h.run('saveCareer({...careerFor(selected),floor:200,registered:true,wins:10});masterSeat=246;'+start+win);
  assert.equal(read(db).gon.rankedRecord.recent[0].floor,246);
  assert.match(harness(db).el("#record-peak").textContent,/246/);
});

test("malformed or newer records are protected without overwriting bytes",()=>{
  const seed=new Map();
  harness(seed).run(start+win);
  for(const patch of [{version:2},{wins:-1},{recent:[null]},{uses:{}},{rivals:[]},{best:100}]){
    const data=read(seed);
    Object.assign(data.gon.rankedRecord,patch);
    const raw=JSON.stringify(data), db=new Map([[key,raw]]),h=harness(db);
    h.run(start+win);
    assert.equal(h.el("#save-warning").hidden,false);
    assert.equal(db.get(key),raw);
  }
});

test("retry after an interrupted checkpoint does not increment the record twice",async()=>{
  const db=new Map(),set=db.set.bind(db);
  db.set=(k,v)=>{if(k===key+"-recovery-gon")throw Error("quota");return set(k,v)};
  const h=harness(db);
  h.run(start+win);
  await Promise.resolve();
  db.set=set;
  h.el("#save-retry").onclick();
  assert.equal(read(db).gon.rankedRecord.wins,1);
  assert.equal(read(db).gon.jenny,152);
  assert.deepEqual(JSON.parse(db.get(key+"-recovery-gon")),read(db).gon);
});

test("a bout on an older build breaks streak continuity without changing the old best",()=>{
  const db=new Map(),h=harness(db);
  h.run(start+win+start+win);
  const data=read(db);
  data.gon.bouts++;
  const raw=JSON.stringify(data);
  db.set(key,raw);
  db.set(key+"-recovery-gon",JSON.stringify(data.gon));
  const back=harness(db);
  assert.match(back.el("#record-streak").textContent,/Unknown now/);
  back.run(start+win);
  const r=read(db).gon.rankedRecord;
  assert.deepEqual([r.streak,r.best,r.wins,r.through],[1,2,3,4]);
});

test("a denied save and its retry never mutate the prior snapshot",async()=>{
  const db=new Map(),h=harness(db);
  h.run(start+win);
  const before=db.get(key),set=db.set.bind(db);
  db.set=()=>{throw Error("denied")};
  h.run(start+win);
  await Promise.resolve();
  assert.equal(db.get(key),before);
  assert.equal(h.run("baseline.gon.rankedRecord.wins"),1);
  db.set=set;
  h.el("#save-retry").onclick();
  assert.equal(read(db).gon.rankedRecord.wins,2);
});

test("a stale tab cannot erase or double count a rival result",()=>{
  const db=new Map(),a=harness(db),b=harness(db);
  a.run(start+win);
  b.run(start+'finish("loss")');
  assert.equal(b.run('conflicts.has("gon")'),true);
  assert.equal(read(db).gon.rankedRecord.wins,1);
  assert.equal(read(db).gon.rankedRecord.losses,0);
});

test("saved opponent strings render as text and unknown nested fields survive",()=>{
  const db=new Map();
  harness(db).run(start+win);
  const data=read(db), record=data.gon.rankedRecord;
  record.recent[0].name="<b>legacy</b>";
  record.future={label:"kept"};
  const h=harness(new Map([[key,JSON.stringify(data)]]));
  assert.match(h.el("#record-recent").textContent,/<b>legacy<\/b>/);
  assert.equal(h.el("#record-recent").innerHTML,"");
  h.run(start+win);
  assert.equal(h.run("profiles.gon.rankedRecord.future.label"),"kept");
});
