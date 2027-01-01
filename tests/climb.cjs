// Headless playthrough using game actions and real career payouts. No browser storage.
const harness = require("./harness.cjs");
const assert = require("node:assert/strict");
function climb(id,style,seed){
  const storage=new Map();
  let h=harness(storage);
  h.run("selected="+JSON.stringify(id)+"; saveLobby()");
  const fights=[], purchases=[];
  let spent=0;
  for(let i=0;i<70;i++){
    const before=h.run("careerFor(selected)");
    if(before.master)break;
    if(before.nen && style.startsWith("trained")){
      for(const n of [0,1,2,3,4]){
        if(before.lessons & (1<<n))continue;
        const cost=h.run("study("+n+");careerFor(selected).jenny");
        const paid=before.jenny-cost;
        if(paid>0 && !purchases[n] && h.run("careerFor(selected).lessons & "+(1<<n))){
          purchases[n]=before.floor;
        }
      }
    }
    const ready=h.run("careerFor(selected)");
    spent+=before.jenny-ready.jenny;
    if(before.floor===200 && !fights.some(f=>f.floor===200)){
      h=harness(storage);
      assert.equal(h.run("careerFor(selected).lessons"),ready.lessons);
      assert.equal(h.run("selected"),id);
    }
    const result=h.run(`(()=>{
      let seed=${seed}+101*${i};
      Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      $("#start").onclick();
      const advanced=${/^(advanced|trained)/.test(style)};
      const held=${style==="held"};
      const reactive=${style==="trained-reactive"};
      const patient=${style.endsWith("-slow")};
      const cadence=patient?48:18;
      let uses=0,arts=0,attacks=0,enemyHits=0,dodges=0;
      for(let frame=0;frame<120*550 && mode==="playing";frame++){
        if(frame%cadence===0){
          keys.clear();
          const d=Math.abs(enemy.x-player.x);
          if(held)keys.add("j");
          if(reactive && enemy.attack?.counter && enemy.attack.t<=.32 && Math.abs(player.x-enemy.x)<154){
            action(" ");
            if(player.dodge>0)dodges++;
          }else if(patient && (frame<360 || (Math.floor(frame/cadence)+seed)%6===0)){
            // Let the opponent initiate, then occasionally miss a decision.
          }else{
          if(d>79)keys.add(enemy.x>player.x?"d":"a");
          if(advanced && player.nen && !player.attack && player.stun<=0){
            const prior=player.artKey;
            if(enemy.attack && enemy.attack.t<.34 && !player.artKey)action("b");
            else if(!player.artKey && d<90 && enemy.inv<=.15 && player.attackCool<=0)action("h");
            else if(!player.artKey && d>340 && player.aura>75)action("g");
            if(player.artKey && player.artKey!==prior)arts++;
            if(player.artKey!=="h" && enemy.inv<.22){
              const slot=selected==="gon"?(d>235?2:d>105?1:0):selected==="killua"?(d>320?2:d>110?1:0):(d>240?0:d>100?2:1);
              if(d<FIGHTERS[selected].moves[slot][5] || selected==="killua"&&slot===2)action("kli"[slot]);
              if(player.attack)uses++;
            }
          }
          if(!held && d<114 && (patient || enemy.inv<.14))action("j");
          }
        }
        const wasAttacking=!!enemy.attack,hp=player.hp;
        tick(1/120,false);
        if(!wasAttacking && enemy.attack)attacks++;
        if(player.hp<hp)enemyHits++;
      }
      return {mode,seconds:boutElapsed,hp:player.hp,win:careerMatch.floor===1 ? careerFor(selected).floor>1 : $("#overlay h2").textContent==="Victory",floor:careerMatch.floor,uses,arts,attacks,enemyHits,dodges};
    })()`);
    const next=h.run("careerFor(selected)");
    assert.equal(result.mode,"over");
    assert.equal(next.bouts,before.bouts+1);
    assert.ok(Number.isFinite(result.hp));
    if(before.floor===200)assert.equal(next.jenny,ready.jenny);
    fights.push(result);
  }
  const last=h.run("careerFor(selected)");
  return {id,style,seed,bouts:fights.length,losses:fights.filter(f=>!f.win).length,master:last.master,prestige:last.prestige,spent,purchases,balance:last.jenny,fights};
}
if(process.argv[2]==="matrix"){
  require("./matrix.cjs").matrix();
}else{
const results=[];
for(const id of ["gon","killua","hisoka"])for(const style of process.argv[3]==="reactive"?["trained-reactive"]:["held","basic","advanced","trained","basic-slow","advanced-slow","trained-slow"])
  for(let i=0;i<Number(process.argv[2]||1);i++)results.push(climb(id,style,73+i*271));
console.log(JSON.stringify(results));

}
