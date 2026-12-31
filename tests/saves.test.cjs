const test = require("node:test");
const assert = require("node:assert/strict");
const harness = require("./harness.cjs");
const key = "nen-arena-careers-v1";
const read = db => JSON.parse(db.get(key));
const change = (h,id,fields) => h.run(`selected="${id}";saveCareer({...careerFor(selected),...${JSON.stringify(fields)}})`);

test("stale tabs writing different hunters preserve both careers",()=>{
  const db=new Map(),a=harness(db),b=harness(db);
  change(a,"gon",{floor:100,jenny:500});
  change(b,"killua",{floor:30});
  assert.equal(read(db).gon.floor,100);
  assert.equal(read(db).killua.floor,30);
});
test("unreadable or incompatible storage stays byte identical",()=>{
  for(const raw of ["{bad","null","[]",'{"version":2,"gon":{}}','{"gon":null}','{"gon":{"floor":"100"}}','{"gon":{"jenny":-5}}']){
    const db=new Map([[key,raw]]), h=harness(db);
    change(h,"gon",{floor:50});
    assert.equal(db.get(key),raw);
    assert.equal(h.el("#save-warning").hidden,false);
  }
});
function limited(db=new Map()){
  let failRead=false, failWrite=false;
  return {
    get(k){ if(failRead)throw Error("Storage blocked");return db.get(k); },
    set(k,v){ if(failWrite)throw Error("Quota exceeded");db.set(k,v); },
    block(read,write){failRead=read;failWrite=write;},
    db
  };
}
const click=(h,id)=>h.el("#"+id).onclick();
test("legacy funds, all three profiles, unknown fields and original bytes survive upgrade",()=>{
  const old=JSON.stringify({
    gon:{floor:190,jenny:18000000,owned:["ember"],color:"ember",training:3,extra:{value:8}},
    killua:{floor:90,peak:190,nen:true,lessons:31,mastery:1,owned:["glacier"],color:"glacier"},
    hisoka:{floor:200,wins:10,master:true,masterFloor:246,prestige:15,owned:["rings"],trail:"rings"}
  },null,2);
  const db=new Map([[key,old]]),h=harness(db);
  change(h,"gon",{bouts:4});
  const next=harness(db);
  assert.equal(db.get(key+"-recovery-original"),old);
  assert.deepEqual(read(db).gon.extra,{value:8});
  assert.equal(next.run("careerFor('gon').jenny"),18000000);
  assert.equal(next.run("careerFor('gon').color"),"ember");
  assert.equal(next.run("careerFor('killua').lessons"),31);
  assert.equal(next.run("careerFor('killua').peak"),190);
  assert.equal(next.run("careerFor('hisoka').masterFloor"),246);
  assert.equal(next.run("careerFor('hisoka').trail"),"rings");
});
test("a denied read cannot erase the prior hunter on retry",()=>{
  const store=limited();
  change(harness(store),"gon",{floor:90});
  store.block(true,true);
  const h=harness(store);
  assert.match(h.el("#save-note").textContent,/unsaved/);
  change(h,"gon",{floor:10});
  store.block(false,false);
  click(h,"save-retry");
  assert.equal(read(store.db).gon.floor,90);
  assert.equal(h.el("#save-review").hidden,false);
  click(h,"save-review");click(h,"keep-disk");
  assert.equal(h.run("careerFor('gon').floor"),90);
  assert.equal(h.el("#save-warning").hidden,true);
});
test("failed placement and duplicate retries deliver one payout",()=>{
  const store=limited(),h=harness(store);
  store.block(false,true);
  click(h,"start");h.run("enemy.hp=0;tick(0)");
  assert.equal(h.run("careerFor(selected).jenny"),152);
  assert.equal(store.db.has(key),false);
  assert.equal(h.el("#save-retry").hidden,false);
  store.block(false,false);
  click(h,"save-retry");click(h,"save-retry");
  assert.equal(read(store.db).gon.bouts,1);
  assert.equal(read(store.db).gon.jenny,152);
  assert.equal(h.el("#save-warning").hidden,true);
});
test("retrying a failed lesson never charges twice",()=>{
  const store=limited(),h=harness(store);
  change(h,"gon",{floor:100,jenny:100000});
  store.block(false,true);
  h.run("study(0)");
  assert.equal(read(store.db).gon.jenny,100000);
  store.block(false,false);
  for(let i=0;i<2;i++)click(h,"save-retry");
  assert.equal(read(store.db).gon.jenny,60000);
  assert.equal(read(store.db).gon.lessons,1);
});
test("interleaved lock requests re-read disk and preserve queued purchases",()=>{
  const db=new Map(), a=harness(db), b=harness(db);
  for(const h of [a,b])h.run("let queue=[];navigator.locks.request=(name,fn)=>{queue.push(fn);return Promise.resolve()}");
  change(a,"gon",{floor:100,jenny:100000});
  a.run("study(0);study(1)");
  change(b,"killua",{floor:50});
  b.run("queue.shift()()");a.run("queue.shift()()");
  assert.equal(read(db).killua.floor,50);
  assert.equal(read(db).gon.lessons,3);
  assert.equal(read(db).gon.jenny,20000);
});
test("same-hunter conflict requires a current choice and archives both versions",()=>{
  const db=new Map(), a=harness(db), b=harness(db);
  change(a,"gon",{floor:50});
  change(b,"gon",{floor:30});
  assert.equal(read(db).gon.floor,50);
  click(b,"save-review");
  change(a,"gon",{floor:60});
  click(b,"keep-local");
  assert.equal(read(db).gon.floor,60);
  assert.equal(b.el("#save-review").hidden,false);
  click(b,"save-review");click(b,"keep-local");
  assert.equal(read(db).gon.floor,30);
  const archive=[...db.keys()].find(k=>k.startsWith(key+"-recovery-choice-"));
  const copies=JSON.parse(db.get(archive));
  assert.equal(copies.disk.floor,60);
  assert.equal(copies.local.floor,30);
  assert.equal(harness(db).el("#save-warning").hidden,true);
});
test("an older tab rewriting v1 leaves a recoverable checkpoint",()=>{
  const db=new Map();
  change(harness(db),"gon",{floor:180,lessons:31});
  db.set(key,JSON.stringify({gon:{floor:90}}));
  const h=harness(db);
  assert.equal(h.el("#save-review").hidden,false);
  click(h,"save-review");click(h,"keep-local");
  assert.equal(read(db).gon.lessons,31);
  assert.equal(read(db).gon.floor,180);
});
test("a missing lock manager cannot silently overwrite progress",()=>{
  const db=new Map(),h=harness(db);
  h.run("navigator.locks=undefined");
  change(h,"gon",{floor:50});
  assert.equal(db.has(key),false);
  assert.match(h.el("#save-note").textContent,/unavailable/);
});
test("preference failure alone does not mark career data lost",()=>{
  const store=limited(),h=harness(store);
  store.block(false,true);h.run("selected='hisoka';saveLobby()");
  assert.match(h.el("#save-note").textContent,/Settings/);
  store.block(false,false);click(h,"save-retry");
  assert.equal(harness(store).run("selected"),"hisoka");
});
test("recovering from a blocked startup restores untouched fighters too",()=>{
  const store=limited();
  change(harness(store),"hisoka",{floor:170,lessons:7});
  store.block(true,true);
  const h=harness(store);
  change(h,"gon",{floor:50});
  store.block(false,false);
  click(h,"save-retry");
  assert.equal(h.run("careerFor('hisoka').lessons"),7);
  assert.equal(read(store.db).hisoka.floor,170);
  assert.equal(read(store.db).gon.floor,50);
});
test("a partial checkpoint failure after a victory can be retried safely",()=>{
  const db=new Map(),store=limited(db),h=harness(store);
  const write=store.set;
  store.set=(k,v)=>{if(k===key+"-recovery-gon")throw Error("quota");write(k,v)};
  click(h,"start");h.run("enemy.hp=0;tick(0)");
  assert.equal(read(db).gon.jenny,152);
  assert.equal(h.el("#save-warning").hidden,false);
  store.set=write;
  click(h,"save-retry");click(h,"save-retry");
  assert.equal(read(db).gon.bouts,1);
  assert.equal(read(db).gon.jenny,152);
  assert.equal(harness(db).el("#save-warning").hidden,true);
});
test("using the device career exits the stale result screen immediately",()=>{
  const db=new Map(), a=harness(db), b=harness(db);
  change(a,"gon",{floor:130,jenny:4567});
  click(b,"start");b.run("enemy.hp=0;tick(0)");
  click(b,"save-review");click(b,"keep-disk");
  assert.equal(b.run("inRing"),false);
  assert.equal(b.el("#career").hidden,false);
  assert.equal(b.run("careerFor(selected).floor"),130);
  assert.equal(b.el("#wallet").textContent,(4567).toLocaleString()+" Jenny");
});
