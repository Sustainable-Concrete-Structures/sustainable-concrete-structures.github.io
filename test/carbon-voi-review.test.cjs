'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const Network=require('../assets/tools/uhpfrc-network-core.js');
const Paper=require('../assets/tools/uhpfrc-network-data.js');
const Python=require('../assets/tools/uhpfrc-network-python.js');
const Mix=require('../assets/tools/uhpfrc-mix/core.js');
const Floor=require('../assets/tools/reuse-floor-core.js');
const Decision=require('../assets/tools/monitoring-decision-core.js');
const assumptions={gwpU:165,gwpRM:2250,gwpRB:1000,costU:2500,costR:10000,appR:.9975,dr:2,avgA:1005,budgetRPY:10,totalBridges:3903};
const sum=rows=>rows.reduce((a,b)=>a+b,0);
const close=(a,b)=>assert.ok(Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(b)),a+' != '+b);

test('network scaling preserves the rounded total at every year, including small networks',()=>{
  const totals=n=>Network.swissScenarios(Paper,{...assumptions,totalBridges:n},80).scenarios.map(s=>sum(s.replacements));
  assert.deepEqual(totals(10),[10,8,2]);
  assert.deepEqual(totals(100),[99,78,20]);
  for(const totalBridges of [10,11,17,100,250,1000,3903,7806,50000]){
    const r=Network.swissScenarios(Paper,{...assumptions,totalBridges},80);
    r.scenarios.forEach((scenario,i)=>{
      const original=Paper['s'+(i+1)+'_repl'];
      let cumulative=0,originalCumulative=0;
      scenario.replacements.forEach((n,year)=>{
        assert.ok(Number.isSafeInteger(n)&&n>=0);
        cumulative+=n;originalCumulative+=original[year];
        assert.equal(cumulative,Math.round(originalCumulative*totalBridges/3903));
      });
      for(const years of [10,30,55,79]){
        assert.deepEqual(Network.swissScenarios(Paper,{...assumptions,totalBridges},years).scenarios[i].replacements,scenario.replacements.slice(0,years));
      }
    });
  }
});

test('published Swiss benchmark is preserved; modified inputs affect only relevant curves',()=>{
  const published=Network.swissScenarios(Paper,assumptions,80);
  assert.equal(published.allDefault,true);
  published.scenarios.forEach((scenario,i)=>{
    const key='s'+(i+1);
    assert.deepEqual(scenario.replacements,Paper[key+'_repl']);
    assert.deepEqual(scenario.carbonMean,Paper[key+'_carbon_mean']);
    assert.deepEqual(scenario.carbonBest,Paper[key+'_carbon_best']);
    assert.deepEqual(scenario.cost,Paper[key+'_cost_mean']);
  });
  const modified=Network.swissScenarios(Paper,{...assumptions,gwpRM:2249},80);
  assert.equal(modified.publishedMean,false);
  assert.equal(modified.publishedBest,true);
  assert.equal(modified.publishedCost,true);
  assert.equal(modified.publishedGap,true);
  modified.scenarios.forEach((scenario,i)=>{
    assert.deepEqual(scenario.carbonBest,published.scenarios[i].carbonBest);
    assert.deepEqual(scenario.cost,published.scenarios[i].cost);
    close(scenario.carbonMean.at(-1),(2249-165)*.9975*1005*sum(scenario.replacements)/1e9);
  });
});

test('generated Python scales full paper arrays at runtime, matching the browser',()=>{
  const code=Python.generatePython(Paper,{...assumptions,totalBridges:10},10);
  // Execute the generated pure scaling function and literal reference arrays
  // without requiring the plotting libraries. Also syntax-check the whole script.
  const python=[
    'import ast, json, sys',
    'tree=ast.parse(sys.stdin.read())',
    'nodes=[n for n in tree.body if (isinstance(n, ast.FunctionDef) and n.name=="scale_replacements") or (isinstance(n, ast.Assign) and any(isinstance(t, ast.Name) and t.id=="PUBLISHED" for t in n.targets))]',
    'scope={}',
    'exec(compile(ast.Module(body=nodes,type_ignores=[]), "<generated>", "exec"), scope)',
    'sizes=[10,100,3903,7806,50000]',
    'horizons=[10,35,80]',
    'print(json.dumps([[scope["scale_replacements"](r["repl"],size,horizon) for r in scope["PUBLISHED"].values()] for size in sizes for horizon in horizons]))'
  ].join('\n');
  const run=spawnSync('python3',['-c',python],{input:code,encoding:'utf8'});
  assert.equal(run.status,0,run.stderr||String(run.error||'Generated script check failed'));
  const expected=[10,100,3903,7806,50000].flatMap(totalBridges=>[10,35,80].map(years=>
    Network.swissScenarios(Paper,{...assumptions,totalBridges},years).scenarios.map(s=>s.replacements)));
  assert.deepEqual(JSON.parse(run.stdout),expected);
  assert.match(code,/scenarios = \{name: scale_replacements/);
});

test('mix comparison distinguishes an empty inventory from a positive-mass zero-GWP mix',()=>{
  const evaluate=rows=>Mix.includeTransport(Mix.evaluateMix(rows),10);
  const ref=evaluate([{quantity:2600,factor:1}]);
  for(const rows of [[],[{quantity:0,factor:2}]]){
    assert.deepEqual(Mix.compareMixes(evaluate(rows),ref),{comparable:false,difference:null,relativeDifference:null});
  }
  const zero=evaluate([{quantity:2600,factor:0}]);
  assert.deepEqual(Mix.compareMixes(zero,ref),{comparable:true,difference:-2860,relativeDifference:-1});
  const half=evaluate([{quantity:1300,factor:1}]);
  close(half.total/half.mass,ref.total/ref.mass);
  close(Mix.compareMixes(half,ref).relativeDifference,-.5);
  const credit=evaluate([{quantity:2600,factor:-.1}]);
  assert.equal(credit.transport,0);
  assert.equal(Mix.compareMixes(credit,ref).comparable,true);
});

test('a positive short freight threshold cannot display as zero',()=>{
  const project={area:1,reuse:{processes:[],routes:[{id:1,name:'Freight',tonnes:10,km:1,factor:1}]},
    reference:{processes:[{id:2,name:'Reference',group:'supply',qty:1,factor:.4}],routes:[]}};
  const comparison=Floor.compare(project);
  const threshold=Floor.breakEven(project,comparison.reference,project.reuse.routes[0]);
  close(threshold.km,.04);
  assert.equal(Floor.formatDistance(threshold.km),'40 m');
  assert.equal(Floor.formatDistance(0),'0 km');
  assert.notEqual(Floor.formatDistance(1e-12),'0 m');
});

test('VoI costs decompose into expected decisions plus monitoring price',()=>{
  const costs=[[0,300000],[90000,90000]];
  const A=Decision.evaluateDecision(.25,.8,.1,costs,12000);
  const B=Decision.evaluateDecision(.25,.95,.05,costs,25000);
  close(A.base.minimum,75000);
  close(A.after,39750);close(A.total,51750);close(A.net,23250);
  close(B.after,28500);close(B.total,53500);close(B.net,21500);
  for(const plan of [A,B]){
    close(plan.after,plan.results.reduce((total,result)=>total+result.probability*(result.minimum??0),0));
    close(plan.base.minimum-plan.total,plan.net);
  }
});
