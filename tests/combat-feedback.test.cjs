const test=require("node:test");
const assert=require("node:assert/strict");
const harness=require("./harness.cjs");

function bout(id="gon",floor=100,reduced=true){
  const h=harness(new Map(),reduced);
  h.run(`selected="${id}";saveCareer({...careerFor(selected),floor:${floor},nen:true});$("#start").onclick();enemy.x=420`);
  return h;
}
const moves={gon:["rock","scissors","paper"],killua:["palm","bolt","godspeed"],hisoka:["gum","card","recoil"]};
for(const [id,cues] of Object.entries(moves)){
  cues.forEach((cue,i)=>test(id+" "+cue+" plays cast and release in order",()=>{
    const h=bout(id,200);
    h.run(`let heard=[];playSfx=(name,phase)=>heard.push([name,phase]);ability(player,${i})`);
    assert.equal(h.run("JSON.stringify(heard)"),JSON.stringify([[cue,"cast"]]));
    h.run("updateFighter(player,player.attack.total+.001)");
    assert.equal(h.run("JSON.stringify(heard.slice(0,2))"),JSON.stringify([[cue,"cast"],[cue,"release"]]));
    assert.equal(h.run("heard.every(([name])=>!!soundShapes[name])"),true);
    if(cue==="godspeed")assert.equal(h.run("heard.length"),2);
  }));
}
test("interrupt cancels the release and identifies the hit",()=>{
  const h=bout();
  h.run("let cues=[];playSfx=(name,phase)=>cues.push(phase);ability(player,0);hit(enemy,player,8,'strike');updateFighter(player,1.2)");
  assert.ok(h.run("effects.at(-1).interrupted"));
  assert.equal(h.run("cues.includes('release')"),false);
  assert.equal(h.run("player.attack"),null);
});
test("counter guard, dodge, post-hit protection and airborne evasion never score",()=>{
  for(const [state,label] of [["enemy.attack={kind:'strike',counter:true,t:.32,damage:12}","BLOCKED"],["enemy.inv=enemy.evading=.3","DODGED"],["enemy.inv=.5","PROTECTED"],["enemy.y=140","EVADED"]]){
    const h=bout();
    h.run(state+";hit(player,enemy,22,'strike');hud()");
    assert.equal(h.run("enemy.defenseCue.label"),label);
    assert.equal(h.run("enemy.hp===enemy.maxHp && player.score===0 && !effects.length"),true);
    assert.ok(h.el("#enemy-protection").textContent.length);
  }
});
test("clean, critical and down scores are distinct from rounded damage",()=>{
  for(const [base,label,score,hp] of [[8,"CLEAN HIT +1",1,6],[20,"CRITICAL HIT +2",2,16],[31,"CRITICAL +2 · DOWN +1",3,24]]){
    const h=bout();
    h.run(`hit(player,enemy,${base},"strike")`);
    assert.equal(h.run("effects.at(-1).text"),label);
    assert.equal(h.run("effects.at(-1).damage"),hp);
    assert.equal(h.run("player.score"),score);
  }
});
test("winning charge reports attack, time, HP, point result, floor and payout",()=>{
  const h=bout();
  h.run("player.hp=42;player.score=8;enemy.score=6;boutElapsed=34;ability(player,0);updateFighter(player,1.11);tick(0)");
  assert.equal(h.el("#bout-method").textContent,"Technical knockout");
  assert.match(h.el("#bout-stats").textContent,/11–6.*42%.*0:34/);
  assert.match(h.el("#bout-move").textContent,/Jajanken: Rock/);
  assert.match(h.el("#overlay p").textContent,/100 → 110.*85.000/);
  assert.match(h.run("careerFor(selected).lastReport"),/Jajanken: Rock/);
});
test("projectile keeps its original move even when the caster starts a different attack",()=>{
  const h=bout();
  h.run("enemy.hp=5;ability(player,2);updateFighter(player,.71);player.lastMove=0;tick(.01)");
  assert.equal(h.el("#bout-method").textContent,"Knockout");
  assert.match(h.el("#bout-move").textContent,/Paper/);
});
test("no false decisive blow for a draw, decision, or forfeit",()=>{
  for(const [setup,method] of [["time=0;enemy.hp=player.hp","Time expired"],["time=0;player.score=3","Points decision"],["time=0;player.hp=50","Health decision"],["","Forfeit"]]){
    const h=bout();
    h.run(`player.lastContact="Strike";${setup};finish(${setup?"false":"true"})`);
    assert.equal(h.el("#bout-method").textContent,method);
    assert.equal(h.el("#bout-move").textContent,"");
  }
});
test("defeat identifies the rival counter and the next bout clears it",()=>{
  const h=bout();
  h.run("player.hp=4;resolve(enemy,{kind:'strike',range:155,counter:true,damage:20});tick(0)");
  assert.equal(h.el("#bout-move").textContent,"Rival · Heavy counter");
  h.el("#start").onclick();
  assert.equal(h.run("enemy.lastContact"),undefined);
});
test("sound preference is independent from crowd mute and survives reload",()=>{
  const storage=new Map(),h=harness(storage);
  h.el("#sfx-volume").onclick();
  assert.ok(harness(storage).run("sfxMuted && !crowdMuted"));
});
test("sprite drawing supports guard, run, jump, casts, punches and Godspeed trails",()=>{
  for(const id of ["hisoka","killua"]){
    const h=bout(id,200,false);
    h.run("class Path2D{};ctx.getTransform=()=>({transformPoint:p=>p});art[selected]={};player.runBlend=.96;player.walk=1.3;drawFighter(player);player.y=90;drawFighter(player);player.punch=.14;drawFighter(player);player.punch=0;ability(player,0);drawFighter(player)");
    if(id==="killua")h.run("player.god=5;player.ghosts=[{x:200,y:0,face:1,life:.15}];drawFighter(player)");
    assert.ok(h.run("celPaths.size>10"));
  }
});
test("blocked Gum shows both the block and counter warning without a false tether",()=>{
  const h=bout("hisoka",200);
  h.run("enemy.attack={kind:'strike',counter:true,t:.4,damage:12};ability(player,0);updateFighter(player,.46);hud()");
  assert.equal(h.run("effects.find(e=>e.kind==='gum').connected"),false);
  assert.equal(h.run("enemy.pull"),null);
  assert.match(h.el("#enemy-protection").textContent,/BLOCKED.*DODGE/);
});
test("clock and recovery report agree on elapsed whole seconds",()=>{
  const h=bout("hisoka",200);
  h.run("boutElapsed=24.6;time=155.4;enemy.score=11;tick(0)");
  assert.equal(h.el("#timer").textContent,"2:36");
  assert.match(h.el("#bout-stats").textContent,/0:24/);
  assert.match(h.run("careerFor(selected).lastReport"),/24s$/);
});
