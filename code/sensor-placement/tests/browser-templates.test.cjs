'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const dir=process.argv[2]||path.resolve(__dirname,'../../../assets/tools/sensor-placement');
const IO=require(path.resolve(dir,'io.js')),E=require(path.resolve(dir,'engine.js')),T=require(path.resolve(dir,'templates.js'));
async function main(){
  const files=T.templateFiles();
  assert.equal(Object.keys(files).length,6);
  const predictions=[];
  for(const name of ['P-LT1.xlsx','P-LT2.xlsx']){
    const wb=await IO.readXLSX(files[name].buffer);
    assert.deepEqual(wb.sheets,['Predictions','Instructions']);
    predictions.push(IO.readPrediction(wb.rows,{name}));
    const help=await IO.readXLSX(files[name].buffer,'Instructions');
    assert.ok(help.rows.length>5);
  }
  const para=IO.readTypes((await IO.readXLSX(files['Para-two-load-tests.xlsx'].buffer)).rows,predictions[0].sensors,2);
  for(const name of ['U-components.xlsx','U-widths.xlsx','U-legacy.xlsx']){
    const wb=await IO.readXLSX(files[name].buffer);
    assert.equal(wb.sheets[1],'Instructions');
    const u=IO.readUncertainty(wb.rows,predictions[0].sensors),r=E.analyse(IO.align(predictions,[u,u],para));
    assert.equal(r.modelCount,8);
    assert.equal(r.sensors.length,4);
    assert.equal(r.caseNames.length,2);
    assert.deepEqual(r.steps.map(x=>r.sensors[x.sensorIndex]),['SG1','F1','D1','SG2']);
    assert.equal(r.steps.at(-1).entropy,3);
  }
  const pack=T.templatePack();
  assert.ok(pack instanceof Uint8Array&&pack.length>Object.values(files).reduce((a,b)=>a+b.length,0));
  console.log('PASS: all six Excel templates, both instruction sheets, all three uncertainty formats, and identical validated 3-bit result.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
