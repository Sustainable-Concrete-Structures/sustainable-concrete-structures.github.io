'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const tools=path.resolve(__dirname,'../assets/tools');
const load=name=>require(path.join(tools,name));
const IO=load('sensor-placement/io.js');
const Study=load('sensor-placement/study.js');
const E=load('sensor-placement/engine.js');
const T=load('sensor-placement/templates.js');
const Input=load('edmf/input.js');
const Example=load('edmf/example.js');
const Network=load('uhpfrc-network-core.js');
const NetworkPython=load('uhpfrc-network-python.js');
const Decision=load('monitoring-decision-core.js');
const Floor=load('reuse-floor-core.js');
const Mix=load('uhpfrc-mix/core.js');
const text=name=>fs.readFileSync(path.join(tools,name),'utf8');
const close=(a,b)=>assert.ok(Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(b)),a+' != '+b);

test('sparse Excel headers and duplicate structured headers',()=>{
  assert.deepEqual(IO.table([['sensor',,'unit'],['S1',,'mm']],['sensor','unit']),
    [{sensor:'S1',unit:'mm',row:2}]);
  assert.throws(()=>IO.readUncertainty([['sensor','width','width'],['S1',1,2]],['S1']),/duplicate/i);
  assert.throws(()=>IO.readTypes([['type','n'],['strain',3]],['S1'],1),/count/i);
  assert.throws(()=>Study.resolve([]),/at least one/i);
});

test('workbook sheets read from one buffer; shared rules preserve multi-load example',async()=>{
  const inputs=[];
  for(const [name,bytes] of Object.entries(T.studyTemplateFiles())){
    let calls=0;
    const sheets=await IO.readWorkbook({name,size:bytes.length,arrayBuffer:async()=>{
      calls++;return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
    }},['Predictions','Sensors','Uncertainties'],['Parameters']);
    assert.equal(calls,1);
    inputs.push({prediction:IO.readPrediction(sheets.Predictions,{name}),sensorRows:sheets.Sensors,uncertaintyRows:sheets.Uncertainties});
  }
  const data=IO.align(inputs.map(x=>x.prediction),Study.resolve(inputs).uncertainties),r=E.analyse(data);
  assert.deepEqual(r.steps.map(s=>r.sensors[s.sensorIndex]),['SG1','F1','D1','SG2']);
  close(r.steps.at(-1).entropy,3);
});

test('EDMF alignment is non-mutating and repeatable with reversed model IDs',()=>{
  const a=Example.dataSheets(1),b=Example.dataSheets(2);
  b.Predictions=[b.Predictions[0],...b.Predictions.slice(1).reverse()];
  const cases=[Input.parseCase('A',a),Input.parseCase('B',b)],before=JSON.stringify(cases);
  const x=Input.assemble(cases),y=Input.assemble(cases);
  assert.equal(JSON.stringify(cases),before);
  assert.deepEqual(x.cases,y.cases);
  assert.deepEqual(x.cases[1].ids,x.ids);
  assert.equal(x.cases[1].channels[0].predictions[0],Example.dataSheets(2).Predictions[1][1]);
});

test('entropy solver rejects malformed shapes and supports extreme normal tails',()=>{
  assert.throws(()=>E.rank([],1),/nonempty/);
  assert.throws(()=>E.rank([[0,1]],1,{tieBreak:'bad'}),/tie-break/);
  const bound=E.interval([{role:'measurement',distribution:'normal',a:0,b:1}],1e-20);
  assert.ok(Number.isFinite(bound.upper));
  close(bound.lower,-bound.upper);
  const data={sensors:['A'],types:['strain'],ids:['1','2'],cases:[{name:'LT1',values:[[0,1]],uncertainties:[{width:2}]}]};
  const scaled=E.analyse(data,{scale:2});
  assert.equal(scaled.channel[0].width,4);
  assert.equal(scaled.channel[0].upper-scaled.channel[0].lower,4);
  data.cases[0].values=[[1]];
  assert.throws(()=>E.analyse(data),/Model-count/);
});

const publishedData=()=>load('uhpfrc-network-data.js');
const assumptions={gwpU:165,gwpRM:2250,gwpRB:1000,costU:2500,costR:10000,appR:.9975,dr:2,avgA:1005,budgetRPY:10,totalBridges:3903};

test('network reproduces the original published series exactly',()=>{
  const paper=publishedData(),r=Network.swissScenarios(paper,assumptions,80);
  assert.equal(r.allDefault,true);
  r.scenarios.forEach((scenario,i)=>{
    const key='s'+(i+1);
    assert.deepEqual(scenario.replacements,paper[key+'_repl']);
    assert.deepEqual(scenario.carbonMean,paper[key+'_carbon_mean']);
    assert.deepEqual(scenario.carbonBest,paper[key+'_carbon_best']);
    assert.deepEqual(scenario.cost,paper[key+'_cost_mean']);
  });
  assert.deepEqual(r.gap.map(x=>x.cumDem),paper.cbmg_demolition);
  assert.deepEqual(r.gap.map(x=>x.cumUhp),paper.cbmg_uhpfrc);
  close(r.scenarios[0].carbonMean.at(-1),7.7211646226);
  close(r.scenarios[0].cost.at(-1),14.8629074352);
});

test('network results respond only to relevant inputs and use the actual annual budget',()=>{
  const paper=publishedData(),base=Network.swissScenarios(paper,assumptions,80);
  const cost=Network.swissScenarios(paper,{...assumptions,costU:3000},80);
  const carbon=Network.swissScenarios(paper,{...assumptions,gwpRM:2000},80);
  base.scenarios.forEach((s,i)=>{
    assert.deepEqual(cost.scenarios[i].carbonMean,s.carbonMean);
    assert.deepEqual(carbon.scenarios[i].cost,s.cost);
    assert.deepEqual(carbon.scenarios[i].carbonBest,s.carbonBest);
    assert.notEqual(cost.scenarios[i].cost.at(-1),s.cost.at(-1));
  });
  const large=Network.swissScenarios(paper,{...assumptions,totalBridges:7806,budgetRPY:15},10);
  assert.equal(large.gap[0].cumDem,15-large.scenarios[1].replacements[0]);
});
test('downloaded Python script contains exact reference and active custom schedule',()=>{
  const code=NetworkPython.generatePython(publishedData(),assumptions,10,[1,2,3,0,0,0,0,0,0,0]);
  assert.ok(code.includes('CUSTOM_REPL = [1,2,3,0,0,0,0,0,0,0]'));
  assert.ok(code.includes('PUBLISHED = '));
  // The applet CI also installs Python; syntax-check the actual generated file
  // without adding numpy/matplotlib dependencies to the test environment.
  const {spawnSync}=require('node:child_process');
  const check=spawnSync('python3',['-c','import ast, sys; ast.parse(sys.stdin.read())'],{input:code,encoding:'utf8'});
  assert.equal(check.status,0,check.stderr||String(check.error||'Python syntax check failed'));
});

test('schedule upload rejects missing years and malformed counts',()=>{
  assert.deepEqual(Network.parseSchedule('year,count\n2026,10\n2027,0\n2028,12'),[10,0,12]);
  assert.deepEqual(Network.parseSchedule('count\n# example\n3\n0\n5'),[3,0,5]);
  for(const input of ['2026,1\n2028,1','1.5\n2','1\n-2','2026,1\nbad','year,count\n2026,','2027,1',''])assert.throws(()=>Network.parseSchedule(input));
  assert.equal(Network.customSchedule('file',null,12,10),null);
  assert.deepEqual(Network.customSchedule('file',[2,3],12,4),[2,3,0,0]);
  assert.equal(Network.validNumber('',{min:0,max:10}),null);
  assert.equal(Network.validNumber('0',{min:1,max:10}),null);
  assert.equal(Network.validNumber('0.9975',{min:0,max:1}),.9975);
});

test('VoI: perfect and uninformative measurements, including degenerate priors',()=>{
  const costs=[[0,300000],[90000,90000]];
  const perfect=Decision.evaluateDecision(.25,1,0,costs,12000);
  close(perfect.base.minimum,75000);
  close(perfect.after,22500);
  close(perfect.gross,52500);
  close(perfect.net,40500);
  assert.equal(Decision.evaluateDecision(.25,.4,.4,costs,100).gross,0);
  assert.equal(Decision.evaluateDecision(0,1,0,costs,0).gross,0);
  assert.throws(()=>Decision.evaluateDecision(-.1,1,0,costs,0));
});

test('reuse inventory and freight break-even, including mass-unit conversions',()=>{
  const project={area:100,reuse:{processes:[{id:1,name:'Process',group:'site',qty:10,factor:2}],routes:[{id:2,name:'Transport',tonnes:1,km:10,factor:2}]},
    reference:{processes:[{id:3,name:'New floor',group:'supply',qty:10,factor:10}],routes:[]}};
  const result=Floor.compare(project);
  close(result.reuse.total,40);close(result.reference.total,100);close(result.saving,60);
  assert.deepEqual(Floor.breakEven(project,result.reference,project.reuse.routes[0]),{kind:'distance',km:40});
  const converted=Floor.convertUnit({qty:1000,factor:.25,unit:'kg'},'t');
  assert.deepEqual(converted,{qty:1,factor:250,unit:'t'});
  close(converted.qty*converted.factor,250);
  assert.throws(()=>Floor.compare({...project,area:0}));
});

test('UB and UA reference GWP, zero mass and overflow handling',()=>{
  const quantities=[1000,1000,100,300,150,50],factors=[.7565,.003,.02,2.68,0,.75];
  const evaluate=qs=>Mix.includeTransport(Mix.evaluateMix(qs.map((quantity,i)=>({quantity,factor:factors[i]}))),10);
  const ub=evaluate(quantities),ua=evaluate([700,1350,100,250,150,50]);
  close(ub.mass,2600);close(ub.total,1763.3);
  close(ua.mass,2600);close(ua.production,1243.1);close(ua.total,1367.41);
  assert.equal(Mix.evaluateMix([]).mass,0);
  assert.equal(Mix.evaluateMix([{quantity:1e308,factor:0},{quantity:1e308,factor:0}]).valid,false);
  assert.equal(Mix.evaluateMix([{quantity:-1,factor:1}]).valid,false);
});

test('all local inline JavaScript scripts parse without loading the UI',()=>{
  for(const file of ['sensor-placement-preview.html','monitoring-value-of-information.html','reuse-floor-carbon.html','uhpfrc-assessment.html']){
    for(const [,attributes,source] of text(file).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
      if(!/src=|type="text\/babel"/.test(attributes)&&source.trim())new vm.Script(source,{filename:file});
    }
  }
});
