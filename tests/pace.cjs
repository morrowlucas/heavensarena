const {scenarios,runCase}=require("./matrix.cjs");
const cadence=Number(process.argv[2]||48);
if(!Number.isInteger(cadence)||cadence<1)throw Error("Use a positive frame count");
const jitter=Number(process.argv[3]||0);
if(!Number.isInteger(jitter)||jitter<0||jitter>=cadence)throw Error("Use jitter below the decision interval");
console.log(JSON.stringify(scenarios().map(row=>runCase({...row,cadence,jitter}))));
