// Runs inside harness.cjs. No storage shared across scenarios.
const harness=require("./harness.cjs");
const assert=require("node:assert/strict");
const hunters=["gon","killua","hisoka"];
function scenarios(seeds=[73,344,615]){
  return seeds.flatMap(seed=>hunters.flatMap(id=>[
    ...hunters.filter(other=>other!==id).map(other=>({seed,id,other})),
    ...Array.from({length:21},(_,i)=>({seed,id,seat:230+i}))
  ]));
}
function simulate({seed,id,other,seat,cadence=18,jitter=0}){
  let rng=seed;
  Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);
  selected=id;
  if(seat){
    saveCareer({...careerFor(id),floor:200,peak:200,nen:true,registered:true,wins:10,prestige:10});
    $("#master-floor").value=String(seat);
    $("#master-floor").onchange();
  }else{
    $("#career-toggle").onclick();
    round=["hisoka","killua","gon"].filter(x=>x!==id).indexOf(other)+1;
  }
  $("#start").onclick();
  const rival=enemy.rival?.name||enemy.id;
  const trace=[], rejected={};
  // Keep timing noise separate from the simulation's RNG.
  let frame=0,nextDecision=0,clockSeed=seed;
  function delay(){
    clockSeed=(Math.imul(1664525,clockSeed)+1013904223)>>>0;
    return cadence+Math.floor(clockSeed/4294967296*(2*jitter+1))-jitter;
  }
  function press(key){
    const old=player.attack;
    action(key);
    const ok=key===" "?player.dodge>0:!!player.attack && player.attack!==old;
    trace.push([frame,key,ok]);
    if(!ok)rejected[key]=(rejected[key]||0)+1;
  }
  for(;frame<120*550 && mode==="playing";frame++){
    if(frame===nextDecision){
      nextDecision+=delay();
      keys.clear();
      const d=Math.abs(player.x-enemy.x);
      if(d>79)keys.add(enemy.x>player.x?"d":"a");
      if(!intro&&!intermission&&!player.pull&&!enemy.pull&&player.stun<=0&&player.dodge<=0){
        if(enemy.attack?.counter){
          if(d<154&&enemy.attack.t<=.32&&player.inv<=0&&player.aura>=dodgeCost(player))press(" ");
        }else if(!player.attack && enemy.inv<.14){
          const slot=[0,1,2].find(i=>{
            const m=effectiveAbility(player,i);
            return !abilityAvailability(player,i).locked &&
              (m.range?d<m.range:m.duration>0&&player.god<=0);
          });
          if(slot!==undefined)press("kli"[slot]);
          else if(d<105&&player.attackCool<=0)press("j");
        }
      }
    }
    tick(1/120,false);
  }
  return {cadence,jitter,seed,id,rival,seat:careerMatch?.seat,mode,seconds:boutElapsed,
    hp:player.hp,score:[player.score,enemy.score],result:$("#overlay h2").textContent,
    attempts:trace.length,rejected,trace};
}
function runCase(input){
  const h=harness();
  const result=h.run('('+simulate.toString()+')('+JSON.stringify(input)+')');
  assert.equal(result.mode,"over");
  assert.ok(Number.isFinite(result.hp)&&Number.isFinite(result.seconds));
  if(input.seat){
    assert.equal(result.seat,input.seat);
    assert.equal(result.rival,h.run("FLOOR_MASTERS[masterSeat-230].name"));
    assert.equal(h.run("careerFor(selected).jenny"),0);
  }else assert.equal(result.rival,input.other);
  return JSON.parse(JSON.stringify(result));
}
function matrix(){
  console.log(JSON.stringify(scenarios().map(runCase)));
}
module.exports={scenarios,runCase,matrix};
