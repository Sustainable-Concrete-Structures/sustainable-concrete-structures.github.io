'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=process.argv[2]||path.resolve(__dirname,'../../../assets/tools/sensor-placement'),IO=require(path.resolve(dir,'io.js')),E=require(path.resolve(dir,'engine.js'));
require(path.resolve(dir,'charts.js'));const Charts=globalThis.SensorPlacementCharts;
const close=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<=tol,a+' != '+b);
const component=(role,distribution,a,b)=>({role,distribution,a,b});
function direct(channels,selected,n){
  const counts=new Map();
  for(let i=0;i<n;i++){const key=JSON.stringify(selected.flatMap(s=>channels[s].map(c=>c[i])));counts.set(key,(counts.get(key)||0)+1);}
  return -[...counts.values()].reduce((h,nc)=>h+(nc/n)*Math.log2(nc/n),0);
}
function checkOracle(channels){
  const n=channels[0][0].length,labels=channels.map(c=>E.combineCaseLabels(c,n).labels),r=E.rank(labels,labels.length),chosen=[];
  for(const [i,step] of r.steps.entries()){
    let scores=r.candidates[i].map(d=>[d.sensorIndex,direct(channels,[...chosen,d.sensorIndex],n)]);
    const max=Math.max(...scores.map(x=>x[1]));
    const best=scores.filter(x=>max-x[1]<=1e-12).at(-1);
    assert.equal(step.sensorIndex,best[0]);
    r.candidates[i].forEach((d,j)=>close(d.entropy,scores[j][1]));
    close(step.entropy,best[1]);chosen.push(best[0]);
  }
}
async function main(){
  const entropyRows=[{sensorIndex:0,entropy:1},{sensorIndex:1,entropy:3},{sensorIndex:2,entropy:2},{sensorIndex:3,entropy:3}];
  assert.deepEqual(Charts.selectEntropyRows(entropyRows,3).map(r=>r.sensorIndex),[1,3,2]);
  assert.deepEqual(Charts.selectEntropyRows(entropyRows,3,false).map(r=>r.sensorIndex),[1,2,3]);
  assert.deepEqual(Charts.selectEntropyRows(entropyRows,Infinity,false),entropyRows);
  close(E.tail(.95,13),(1-.95**(1/13))/2);
  const tri=E.interval([component('measurement','uniform',0,1),component('measurement','uniform',0,1)],.025);
  close(tri.lower,Math.sqrt(.05));close(tri.upper,2-Math.sqrt(.05));
  const normal=E.interval([component('model','normal',2,3),component('measurement','normal',5,4)],.025);
  close(normal.lower,3-5*1.959963984540054,1e-7);
  const highprecision=E.interval([component('measurement','uniform',-1,1),...Array(5).fill(component('measurement','uniform',-.0001,.0001))],.025);
  close(highprecision.lower,-.95,1e-8);
  const tiny=E.interval([component('measurement','uniform',-1,1),component('measurement','uniform',-1e-6,1e-6)],.025);
  assert.equal(tiny.method,'exact');close(tiny.lower,-.95,1e-10);close(tiny.upper,.95,1e-10);
  const mc=[component('model','uniform',-1,1),component('measurement','normal',0,.2)];
  const mcOptions={samples:10000,seed:2026};
  assert.deepEqual(E.interval(mc,.025,mcOptions),E.interval([...mc].reverse(),.025,mcOptions));
  assert.equal(E.intervalKey(mc),E.intervalKey([...mc].reverse()));
  const allUniform=[component('model','uniform',-1,1),component('measurement','uniform',-.2,.5)];
  assert.deepEqual(E.interval(allUniform,.025,{...mcOptions,method:'mc'}),E.interval([...allUniform].reverse(),.025,{...mcOptions,method:'mc'}));
  assert.notEqual(E.intervalKey(allUniform,'exact'),E.intervalKey([...allUniform].reverse(),'exact'));
  assert.throws(()=>E.interval(mc,.025,{method:'exact'}));
  assert.equal(E.bins([-2,-1,1,4],1).counts.length,4);
  assert.deepEqual([...E.bins([.1,.3,.5],.2).labels],[0,1,2]);
  assert.deepEqual([...E.bins([.1,.3-1e-12,.3,.3+1e-12,.5],.2).labels],[0,0,1,1,2]);
  assert.deepEqual([...E.bins([-.5,-.3,-.1],.2).labels],[0,1,2]);
  assert.deepEqual([...E.bins([0,1.4e-12,2e-12],1e-12).labels],[0,1,2]);
  assert.deepEqual([...E.bins([0,2**50+.25,2**50+.75],1).labels],[0,1,1]);
  assert.equal(E.bins([1,2,1,3],0).counts.length,3);
  assert.deepEqual(E.rank([[0,0,1,1],[0,0,1,1],[0,1,0,1]],3).steps.map(x=>x.sensorIndex),[2,1,0]);
  const rand=E.generator(17);
  for(let i=0;i<60;i++){
    const n=10+Math.floor(rand()*20),s=4+Math.floor(rand()*8),l=1+Math.floor(rand()*7);
    checkOracle(Array.from({length:s},()=>Array.from({length:l},()=>Array.from({length:n},()=>Math.floor(rand()*4)))));
  }
  const p=IO.readPrediction(IO.parseCSV('model_id,A,B\nM1,1,2\nM2,3,4'),{name:'LT1'});
  const q=IO.readPrediction(IO.parseCSV('model_id,B,A\nM2,5,4\nM1,3,2'),{name:'LT2'});
  const u=IO.readUncertainty(IO.parseCSV('sensor,width\nA,1\nB,2'),p.sensors);
  const data=IO.align([p,q],[u,u]);assert.deepEqual(data.cases[1].values,[[2,4],[3,5]]);
  close(E.analyse(data).steps.at(-1).entropy,1);
  assert.throws(()=>IO.readPrediction(IO.parseCSV('model,A\na,1\n\nb,2'),{name:'Empty row'}));
  assert.throws(()=>IO.readUncertainty(IO.parseCSV('sensor,width\nA,1'),p.sensors));
  console.log('PASS: uncertainty math, reproducible MC, missing-data validation, 60 independent joint-histogram checks across 1–7 load tests.');
  const folder=process.argv[3];
  if(folder){
    async function rows(name){const b=fs.readFileSync(path.join(folder,name));return (await IO.readXLSX(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))).rows;}
    const pred=IO.readPrediction(await rows('P-ZAG.xlsx'),{name:'ZAG'});
    const unc=IO.readUncertainty(await rows('Uncertainties-ZAG.xlsx'),pred.sensors);
    const types=IO.readTypes(await rows('Para-ZAG.xlsx'),pred.sensors,1);
    const r=E.analyse(IO.align([pred],[unc],types));
    const expected=[13,9,11,10,7,5,4,3,2,8,6,12,1],h=[1.9945966196686944,3.9719923835933724,5.933462322151611,7.625907350427484,9.22223046506809,9.44782181669307,9.634777050505694,9.796745235811942,9.94431172450572,9.984060199694639,9.984893185950366,9.984893185950366,9.984893185950366];
    assert.equal(r.modelCount,16807);assert.deepEqual(r.steps.map(x=>x.sensorIndex+1),expected);r.steps.forEach((x,i)=>close(x.entropy,h[i],1e-12));
    console.log('PASS: original XLSX format, 16,807 models, ZAG order 13/13, all deterministic entropy values agree with Python to 1e-12 bits.');
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
