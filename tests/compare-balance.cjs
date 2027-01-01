// Run with two trusted local project directories, e.g. rc.2 then M3e.
const assert = require("node:assert/strict");
const path = require("node:path");
const [before,after]=process.argv.slice(2);
if(!before || !after)throw Error("Expected two trusted project directories");
const [baseline,current]=[before,after].map(dir=>require(path.resolve(dir,"tests/matrix.cjs")));
const seeds=Array.from({length:8},(_,i)=>73+271*i);
const cases=baseline.scenarios(seeds);
assert.deepEqual(current.scenarios(seeds),cases);
const winners=new Set(["Victory","You earned your place.","Exhibition complete."]);
let total=0;
for(const [cadence,jitter] of [[18,0],[30,10],[48,0]]){
  for(const master of [false,true]){
    const times=[],wins={gon:0,killua:0,hisoka:0};
    for(const scenario of cases.filter(s=>!!s.seat===master)){
      const input={...scenario,cadence,jitter};
      const old=baseline.runCase(input),next=current.runCase(input);
      assert.deepEqual(next,old,JSON.stringify(input));
      if(winners.has(next.result))wins[next.id]++;
      times.push(next.seconds);
      total+=2;
    }
    times.sort((a,b)=>a-b);
    const mid=times.length/2;
    console.log({cadence,jitter,master,pairs:times.length,wins,median:(times[mid-1]+times[mid])/2});
  }
}
console.log(total+" simulated bouts, all paired outputs match");
