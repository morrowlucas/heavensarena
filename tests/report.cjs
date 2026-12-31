// Compare traces without modifying the test profiles or game.
const fs=require("node:fs");
function report(rows){
  const seconds=rows.map(row=>row.seconds).sort((a,b)=>a-b);
  const mid=Math.floor(seconds.length/2);
  const total=read=>rows.reduce((n,row)=>n+read(row),0);
  return {
    bouts:rows.length,
    wins:total(row=>Number(["Victory","You earned your place.","Exhibition complete."].includes(row.result))),
    medianSeconds:+((seconds[mid]+seconds[seconds.length-1-mid])/2).toFixed(2),
    rivalPoints:+(total(row=>row.score[1])/rows.length).toFixed(2),
    attempts:total(row=>row.attempts),
    rejected:total(row=>Object.values(row.rejected).reduce((n,v)=>n+v,0))
  };
}
for(const path of process.argv.slice(2)){
  const all=JSON.parse(fs.readFileSync(path,"utf8"));
  for(const seat of [false,true]){
    const rows=all.filter(row=>!!row.seat===seat);
    console.log(path,seat?"Masters":"Exhibition",JSON.stringify(report(rows)),
      ...["gon","killua","hisoka"].map(id=>report(rows.filter(row=>row.id===id)).wins));
  }
}
