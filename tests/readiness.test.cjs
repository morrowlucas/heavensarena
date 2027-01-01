const test=require("node:test");
const assert=require("node:assert/strict");
const harness=require("./harness.cjs");

test("a suspended audio preview cannot play after app interruption",async()=>{
  const h=harness();
  h.el("#help-dialog").open=true;
  h.run(`let cues=0,complete;
    prepareCrowdSound=()=>new Promise(resolve=>complete=resolve);
    playSfx=playCrowd=()=>cues++;`);
  const pending=h.el("#test-audio").onclick();
  h.run('interruptSession();complete(true)');
  await pending;
  assert.equal(h.run("cues"),0);
});

test("two rapid Test sound clicks only play the latest preview",async()=>{
  const h=harness();
  h.el("#help-dialog").open=true;
  h.run(`let cues=0; crowdMuted=true; sfxMuted=false;
    prepareCrowdSound=async()=>true;playSfx=()=>cues++;`);
  const preview=h.el("#test-audio").onclick;
  await Promise.all([preview(),preview()]);
  assert.equal(h.run("cues"),1);
});

test("stationary portrait camera skips redundant inline style updates",()=>{
  const {run}=harness();
  run(`window.innerWidth=390;window.innerHeight=844;
    let writes=0; const props={};
    const surface={height:560,parentElement:{clientWidth:390,clientHeight:390},
      style:{getPropertyValue:k=>props[k],setProperty(k,v){writes++;props[k]=v}}};
    for(let i=0;i<120;i++)frameScene(surface,600,600)`);
  assert.equal(run("writes"),2);
  assert.equal(run("frameScene(surface,620,600);writes"),3);
});

test("jump kick spark follows the boot while height misses stay misses",()=>{
  const {run}=harness();
  run('selected="killua";$("#start").onclick();player.y=90;enemy.x=410;enemy.y=0;');
  assert.ok(run("strikeContactHeight(player,enemy)<366"));
  assert.equal(run('player.y=0;strikeContactHeight(player,enemy)'),366);
  assert.equal(run('player.y=111;hit(player,enemy,8,"strike")'),false);
  assert.equal(run("enemy.hp"),run("enemy.maxHp"));
  run('player.y=90;hit(player,enemy,8,"strike")');
  assert.ok(run('effects.find(e=>e.kind==="hit").y===strikeContactHeight(player,enemy)'));
});
