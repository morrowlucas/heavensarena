const test=require("node:test");
const assert=require("node:assert/strict");
const harness=require("./harness.cjs");

test("simultaneous pointers and keyboard keep independent holds across cancellation",()=>{
  const {run}=harness();
  run('holdControl(1,"a");holdControl(2,"a");holdControl("key:KeyA","a");holdControl(3,"j");releaseControl(1);releaseControl(1)');
  assert.ok(run('keys.has("a")&&keys.has("j")'));
  run('releaseControl(2);releaseControl(3)');
  assert.equal(run('Array.from(keys).join()'),"a");
  run('mode="playing";togglePause()');
  assert.equal(run('heldInputs.size+keys.size'),0);
  run('togglePause();holdControl(4,"d");releaseControl(2)');
  assert.ok(run('keys.has("d")'));
});

test("room artwork shares requests across paired rooms and retries after failure",async()=>{
  const {run}=harness();
  run('let calls=[];readArtwork=async url=>{calls.push(url);if(calls.length===1)throw Error();return {url}}');
  await run('loadInterior("desk")');
  assert.equal(run("interiorArt.desk"),undefined);
  await run('Promise.all([loadInterior("desk"),loadInterior("dojo")])');
  run('loadInterior("dojo")');
  assert.equal(run("calls.join()"),"assets/images/rooms-east.png,assets/images/rooms-east.png");
  assert.ok(run("interiorArt.desk.image===interiorArt.dojo.image&&interiorArt.dojo.bottom&&!interiorArt.desk.bottom"));
});

test("counter label follows the dodge window without relying on color",()=>{
  const {run}=harness();
  assert.equal(run("counterPrompt({t:.351})"),"GUARDED");
  assert.equal(run("counterPrompt({t:.35})"),"DODGE NOW");
});
