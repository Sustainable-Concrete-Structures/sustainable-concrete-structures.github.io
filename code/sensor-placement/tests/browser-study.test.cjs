'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const dir=process.argv[2]||path.resolve(__dirname,'../../../assets/tools/sensor-placement');
const IO=require(path.resolve(dir,'io.js')),E=require(path.resolve(dir,'engine.js')),T=require(path.resolve(dir,'templates.js')),B=require(path.resolve(dir,'beam-example.js')),S=require(path.resolve(dir,'study.js'));
async function parse(name,binary){
  const wb=await IO.readXLSX(binary.buffer,'Predictions');
  assert.deepEqual(wb.sheets,['Predictions','Sensors','Uncertainties','Instructions']);
  return {prediction:S.readPrediction(wb.rows,name),sensorRows:(await IO.readXLSX(binary.buffer,'Sensors')).rows,uncertaintyRows:(await IO.readXLSX(binary.buffer,'Uncertainties')).rows};
}
const solve=(xs,scenario)=>E.analyse(IO.align(xs.map(x=>x.prediction),S.resolve(xs,scenario).uncertainties));
async function main(){
  assert.throws(()=>S.readPrediction([['A'],[1],[2]],'Combined'),/model ID column not found/);
  assert.throws(()=>S.readPrediction([['model_id','A'],['M1',1],['M1',2]],'Combined'),/duplicate model IDs/);
  assert.deepEqual(IO.readPrediction([['A'],[1],[2]],{name:'Legacy'}).ids,['1','2']);
  const first=S.readPrediction([['model_id','A'],['M1',1],['M2',2]],'LT1');
  const reversed=S.readPrediction([['model_id','A'],['M2',20],['M1',10]],'LT2');
  const zero=IO.readUncertainty([['sensor','width'],['A',0]],first.sensors);
  assert.deepEqual(IO.align([first,reversed],[zero,zero]).cases[1].values,[[10,20]]);
  const fs2=T.studyTemplateFiles(),xs=await Promise.all(Object.entries(fs2).map(([name,bin])=>parse(name,bin)));
  const t=solve(xs);
  assert.equal(t.modelCount,8);assert.equal(t.caseNames.length,2);assert.equal(t.steps.at(-1).entropy,3);
  assert.deepEqual(t.steps.map(x=>t.sensors[x.sensorIndex]),['SG1','F1','D1','SG2']);
  const a=S.resolve(xs).uncertainties[0].byName.get('D1').components[0];assert.equal(a.a,-.4);assert.equal(a.b,.4);
  const beam=await parse('Beam-LT1',B.files()['Beam-LT1.xlsx']);
  assert.equal(beam.prediction.ids.length,961);assert.equal(beam.prediction.sensors.length,9);
  assert.deepEqual(S.chooseScenario([S.scenariosFromRows(beam.uncertaintyRows)]),{selected:'normal',options:['no','normal','large','very-large','no-table']});
  const expected={'no':6.766518433926654,'no-table':6.155840720887838,'normal':5.132224422192342,'large':3.4780961516334985,'very-large':.5576379173373521};
  for(const [id,h] of Object.entries(expected)){
    const r=solve([beam],id);
    assert.ok(Math.abs(r.steps.at(-1).entropy-h)<1e-11,id+': '+r.steps.at(-1).entropy);
    const abs=IO.readUncertainty(B.uncertaintyRows(id),beam.prediction.sensors,{format:'components'});
    const old=E.analyse(IO.align([beam.prediction],[abs]));
    assert.deepEqual(r.steps.map(x=>x.sensorIndex),old.steps.map(x=>x.sensorIndex));
    console.log(id,r.steps.at(-1).entropy,r.steps.map(x=>r.sensors[x.sensorIndex]).join(','));
  }
  const modified=structuredClone(xs[0]);
  modified.uncertaintyRows.push(['*','SG1','Model variability','model','uniform','absolute',-.3,.5,'']);
  assert.deepEqual(S.resolve([modified]).uncertainties[0].byName.get('SG1').components.map(x=>[x.a,x.b]),[[-.1,.1],[-.3,.5]]);
  modified.uncertaintyRows.push(['*','SG1','Model variability','model','uniform','absolute',-.4,.5,'']);
  assert.throws(()=>S.resolve([modified]),/Ambiguous/);
  const mismatched=structuredClone(xs[1]);mismatched.sensorRows[1][2]='mm';
  assert.throws(()=>S.resolve([xs[0],mismatched]),/inconsistent/);
  assert.throws(()=>S.resolve([beam],'unknown'),/not available/);
  if(process.argv[3]){
    const input=fs.readFileSync(path.join(process.argv[3],'Prediction_beam.xlsx'));
    const raw=IO.readPrediction((await IO.readXLSX(input.buffer.slice(input.byteOffset,input.byteOffset+input.byteLength))).rows);
    let max=0;
    for(let i=0;i<9;i++)for(let j=0;j<961;j++)max=Math.max(max,Math.abs(raw.values[i][j]-beam.prediction.values[i][j]));
    assert.ok(max<1e-11);console.log('Original theoretical prediction maximum absolute error:',max);
  }
  console.log('PASS: combined two-LT template, rules, all four theoretical beam scenarios, compatibility and validation.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
