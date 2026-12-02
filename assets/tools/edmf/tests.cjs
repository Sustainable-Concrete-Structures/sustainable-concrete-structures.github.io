'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const C=require('./core'),I=require('./input'),X=require('./example');
let T;try{T=require('../sensor-placement/templates')}catch(e){T=require('../sensor-web-work/templates')}
const u=(role,a,b)=>({role,distribution:'uniform',a,b});
function ch(sensor,predictions,value,components,use='fit'){return {sensor,caseName:'LT1',type:'deflection',unit:'mm',use,value,predictions,components}}
test('asymmetric residual convention and inclusive threshold',()=>{
 const r=C.analyse({ids:['1','2','3','4','5'],channels:[ch('D',[7,8,9,10,11],10,[u('model',1,1),u('measurement',-1,-1)])]});
 assert.equal(r.channels[0].lower,-2);assert.equal(r.channels[0].upper,-2);assert.deepEqual(r.candidates,[1]);
});
test('fixed simultaneous intervals, holdouts, unique and cumulative counts',()=>{
 const d={ids:['A','B','C','D'],parameters:{names:['K'],values:[[1,2,3,4]]},channels:[ch('A',[0,0,3,3],0,[u('measurement',-1,1)]),ch('B',[0,3,0,3],0,[u('model',-1,1)]),ch('C',[3,0,0,0],0,[u('measurement',-1,1)],'holdout')]};
 const r=C.analyse(d,{confidence:.95});assert.equal(r.sidak,2);assert.deepEqual(r.candidates,[0]);assert.equal(r.channels[2].compatible,0);assert.equal(r.channels[0].uniqueFalsified,1);assert.equal(r.channels[1].leaveOneOut,2);assert.deepEqual(r.cumulative.map(v=>v.survivors),[2,1]);assert.equal(r.parameters[0].reduction,1);assert.ok(Math.abs(r.perChannelConfidence-Math.sqrt(.95))<1e-12);assert.throws(()=>C.analyse(d,{sidakCount:1}),/at least/);
});
test('empty and complete candidate sets',()=>{
 const a=C.analyse({ids:['1','2'],channels:[ch('A',[1,2],10,[u('measurement',0,0)])]}); assert.equal(a.candidateCount,0);assert.equal(a.channels[0].candidate,null);
 const b=C.analyse({ids:['1','2'],channels:[ch('A',[1,1],1,[u('measurement',0,0)])]});assert.equal(b.candidateCount,2);
});
test('XLSX example roundtrip and independent holdout',async()=>{
 const files=X.files(T),list=Object.entries(files).filter(([n])=>n.endsWith('.xlsx')).map(([name,bytes])=>({name,size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)}));
 const s=await I.load(list);assert.equal(s.ids.length,625);assert.equal(s.cases.length,2);assert.equal(s.parameters.names.length,2);
 const r=C.analyse(I.resolve(s,'default'),{confidence:.95,samples:100000,seed:2026});assert.equal(r.fit,5);assert.equal(r.candidateCount,44);assert.equal(r.comparison.at(-1).falsified,581);assert.equal(r.channels[5].use,'holdout');
});
test('measured reference and input model ID alignment',()=>{
 const s=X.dataSheets(1);s.Uncertainties[1][8]='measured_abs';const d=I.resolve(I.assemble([I.parseCase('A',s)]),'default');
 assert.ok(Math.abs(d.channels[0].components[0].a+.04*Math.abs(d.channels[0].value))<1e-12);
 const priorMean=d.channels[0].predictions.reduce((a,v)=>a+Math.abs(v),0)/d.ids.length;
 assert.ok(Math.abs(d.channels[0].predictionComponents[0].a+.04*priorMean)<1e-12);
 const q=C.analyse(d,{confidence:.95,samples:100000,seed:2026});
 assert.notEqual(q.channels[0].width,q.channels[0].predictionWidth);
 s.Measurements[1][1]='';s.Measurements[1][2]='predict';
 const p=I.resolve(I.assemble([I.parseCase('P',s)]),'default');assert.deepEqual(p.channels[0].components,p.channels[0].predictionComponents);
 const a=X.dataSheets(1),b=X.dataSheets(2);b.Predictions=[b.Predictions[0],...b.Predictions.slice(1).reverse()];
 const study=I.assemble([I.parseCase('A',a),I.parseCase('B',b)]);assert.equal(study.cases[1].channels[0].predictions[0],X.dataSheets(2).Predictions[1][1]);
 const bad=X.dataSheets(2);bad.Predictions[1][0]='wrong';assert.throws(()=>I.assemble([I.parseCase('A',a),I.parseCase('B',bad)]),/model IDs/);
});
test('archival summaries and Eq 7 reproduction',()=>{
 require('./benchmarks.js');const b=globalThis.EDMFBenchmarks;
 for(const c of b.cases){assert.equal(c.reduction.at(-1).survivors,c.cms);assert.equal(c.comparison.at(-1).falsified,c.n-c.cms);for(const p of c.parameters){assert.equal(p.hist.initial.reduce((a,x)=>a+x,0),c.n);assert.equal(p.hist.candidate.reduce((a,x)=>a+x,0),c.cms);}}
 const points=b.newInfo.flatMap(c=>c.channels.map(x=>[x.entropy,x.falsified])),n=points.length,mx=points.reduce((s,p)=>s+p[0],0)/n,my=points.reduce((s,p)=>s+p[1],0)/n,xx=points.reduce((s,p)=>s+(p[0]-mx)**2,0),yy=points.reduce((s,p)=>s+(p[1]-my)**2,0),xy=points.reduce((s,p)=>s+(p[0]-mx)*(p[1]-my),0);
 assert.ok(Math.abs(xy**2/(xx*yy)-.984)<.001);
});
