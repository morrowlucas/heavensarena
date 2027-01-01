// Read-only planning exercise. Use the actual career settlement and trial eligibility.
const assert=require("node:assert/strict");
const harness=require("./harness.cjs");
function audit(id,route,health){
  selected=id;
  const priorities={
    technique:["training","flow","lesson0","lesson2"],
    mobility:["footwork","breath","lesson1","lesson3"],
    specialist:["lesson0","lesson1","lesson2","lesson3","lesson4"]
  };
  let p=careerFor(id);
  const checkpoints=[];
  for(let i=0;i<21;i++){
    if([100,150,190,200].includes(p.floor)){
      for(const key of priorities[route]){
        while(true){
          const option=[...trialOptions("shared",p),...trialOptions("unique",p)].find(o=>o.key===key);
          if(!option||option.price>p.jenny)break;
          p={...option.loadout,jenny:p.jenny-option.price};
        }
      }
      checkpoints.push({floor:p.floor,wallet:p.jenny,training:p.training,footwork:p.footwork,
        flow:p.flow,breath:p.breath,lessons:p.lessons});
    }
    if(p.floor===200)break;
    p=careerResult(p,towerBout(p),"win",{health,seconds:15}).next;
    p.peak=Math.max(p.peak,p.floor);
  }
  const before=p.jenny;
  p=careerResult(p,towerBout(p),"win",{health,seconds:15}).next;
  const skills=Object.values(SKILLS).flatMap(s=>s.costs).concat(tuition).reduce((a,b)=>a+b,0);
  const gear=Object.values(SHOP_ITEMS).reduce((n,item)=>n+item.price,0);
  return {id,route,checkpoints,prizeAt200:p.jenny-before,skills,gear};
}
function review(){
  const rows=[];
  for(const id of ["gon","killua","hisoka"]){
    for(const route of ["technique","mobility","specialist"]){
      for(const hp of [30,60,90]){
        const result=harness().run("("+audit.toString()+")("+JSON.stringify(id)+","+JSON.stringify(route)+","+hp+")");
        const row=JSON.parse(JSON.stringify(result));
        assert.equal(row.prizeAt200,0);
        assert.deepEqual(row.checkpoints.map(c=>c.floor),[100,150,190,200]);
        assert.ok(row.checkpoints.every(c=>c.wallet>=0));
        rows.push({...row,placement:hp===90?50:hp===60?30:10});
      }
    }
  }
  return rows;
}
module.exports=review;
if(require.main===module){
  const rows=review();
  for(const row of rows)console.log(row.id,row.route,row.placement,...row.checkpoints.map(c=>c.wallet));
  console.log("All training",rows[0].skills,"All cosmetics",rows[0].gear);
}
