// Run from the same directory on both revisions with identical inputs.
const harness=require("./harness.cjs");
function bout(id,floor,seed){
  Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  selected=id;
  saveCareer({...careerFor(id),floor:Math.min(200,floor),nen:floor>=100,registered:floor>=200,wins:floor===230?10:0});
  $("#start").onclick();
  let attempts=0,dodged=0;
  const original=defended;
  defended=(target,label)=>{
    if(target===enemy&&label==="DODGED")dodged++;
    return original(target,label);
  };
  for(let frame=0;frame<66000&&mode==="playing";frame++){
    if(frame%18===0){
      keys.clear();
      const d=Math.abs(player.x-enemy.x);
      if(d>76)keys.add(player.x<enemy.x?"d":"a");
      if(!player.attack && d<100 && !intermission && player.stun<=0){
        if(player.nen&&player.cool[0]<=0)action("k");
        if(!player.attack)action("j");
        if(player.attack)attempts++;
      }
    }
    tick(1/120,false);
  }
  if(mode!=="over")throw Error("Unfinished bout");
  return {id,floor,attempts,dodged,seconds:boutElapsed};
}
const rows=[];
for(const id of ["gon","killua","hisoka"])
 for(const floor of [1,100,150,200,230])
  for(let seed=1;seed<=40;seed++)
   rows.push(harness().run("("+bout.toString()+")("+JSON.stringify(id)+","+floor+","+seed+")"));
for(const id of ["gon","killua","hisoka","all"]){
 const group=rows.filter(r=>id==="all"||r.id===id);
 const sum=k=>group.reduce((a,r)=>a+r[k],0);
 console.log(id,sum("dodged"),sum("attempts"),(100*sum("dodged")/sum("attempts")).toFixed(3),group.map(r=>r.seconds).sort((a,b)=>a-b)[group.length/2].toFixed(2));
}
