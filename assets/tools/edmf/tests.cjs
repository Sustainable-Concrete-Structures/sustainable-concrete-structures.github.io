function fieldCharts(){require('../sensor-placement/field-validation-charts.js');return globalThis.SensorPlacementFieldCharts;}
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const C=require('./core'),I=require('./input'),X=require('./example');
const T=require('../sensor-placement/templates');
const u=(role,a,b)=>({role,distribution:'uniform',a,b});
function ch(sensor,predictions,value,components,use='fit'){return {sensor,caseName:'LT1',type:'deflection',unit:'mm',use,value,predictions,components}}
test('asymmetric residual convention and inclusive threshold',()=>{
 const r=C.analyse({ids:['1','2','3','4','5'],channels:[ch('D',[7,8,9,10,11],10,[u('model',1,1),u('measurement',-1,-1)])]});
 assert.equal(r.channels[0].lower,-2);assert.equal(r.channels[0].upper,-2);assert.deepEqual(r.candidates,[1]);
});
test('parallel-coordinate views filter axes without filtering model rows',()=>{
 const P=require('./parallel.js'),spec={axes:[{kind:'parameter',label:'K'},{kind:'response',use:'fit',label:'D1'},{kind:'response',use:'holdout',label:'D2'},{kind:'response',use:'predict',label:'D3'}],candidate:[0],rejected:[1,2],n:3};
 assert.deepEqual(P.filterAxes(spec,'all').axes,spec.axes);
 for(const [scope,label] of [['parameters','K'],['fit','D1'],['holdout','D2'],['predict','D3']]){
   const view=P.filterAxes(spec,scope);assert.deepEqual(view.axes.map(a=>a.label),[label]);assert.deepEqual(view.candidate,spec.candidate);assert.deepEqual(view.rejected,spec.rejected);
 }
 assert.equal(spec.axes.length,4);
});
test('decimal residual boundaries are inclusive, but not nearby incompatible models',()=>{
 const values=[.3,.300000000001,.299999999999];
 const data={ids:['M1','M2','M3'],channels:[ch('D',values,.1,[u('model',-.2,-.2)])]};
 assert.deepEqual(C.analyse(data).candidates,[0]);
 const neg={ids:['M1','M2','M3'],channels:[ch('D',values.map(v=>-v),-.1,[u('model',.2,.2)])]};
 assert.deepEqual(C.analyse(neg).candidates,[0]);
 const zero={ids:['M1','M2'],channels:[ch('D',[1,1+Number.EPSILON],1,[u('model',0,0)])]};
 assert.deepEqual(C.analyse(zero).candidates,[0]);
 const options={method:'mc',samples:10000,seed:123,scenario:'example'};
 assert.deepEqual(C.analyse(data,options).settings,{method:'mc',samples:10000,seed:123,comparisonCalculated:true});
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
 require('../sensor-placement/field-validation-data.js');const points=SensorPlacementFieldValidation.newInfo.flatMap(c=>c.channels.map(x=>[x.entropy,x.falsified])),n=points.length,mx=points.reduce((s,p)=>s+p[0],0)/n,my=points.reduce((s,p)=>s+p[1],0)/n,xx=points.reduce((s,p)=>s+(p[0]-mx)**2,0),yy=points.reduce((s,p)=>s+(p[1]-my)**2,0),xy=points.reduce((s,p)=>s+(p[0]-mx)*(p[1]-my),0);
 assert.ok(Math.abs(xy**2/(xx*yy)-.984)<.001);
});

test('editable Excel template imports and runs',async()=>{
 const fs=require('node:fs'),path=require('node:path'),bytes=fs.readFileSync(path.join(__dirname,'EDMF-template.xlsx'));
 const study=await I.load([{name:'EDMF-template.xlsx',size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)}]);
 const r=C.analyse(I.resolve(study,'default'),{confidence:.95,samples:1000000,seed:2026});
 assert.equal(r.n,9);assert.equal(r.fit,2);assert.equal(r.candidateCount,2);assert.equal(r.channels[2].use,'holdout');assert.equal(r.channels[2].compatible,1);assert.equal(r.parameters.length,2);
});
test('validation regression through origin and seven matched bridges',()=>{
 require('./benchmarks.js');const b={...globalThis.EDMFBenchmarks,...globalThis.SensorPlacementFieldValidation};const H=fieldCharts();
 const normalized=groups=>groups.flatMap(g=>{const mx=Math.max(...g.channels.map(c=>c.entropy)),my=Math.max(...g.channels.map(c=>c.falsified));return g.channels.map(c=>({x:c.entropy/mx,y:c.falsified/my}))});
 const fit=H.fitThroughOrigin([{x:0,y:0},{x:1,y:2},{x:2,y:4}]);assert.equal(fit.slope,2);assert.equal(fit.r2,1);
 for(const c of b.additionalValidation){
   const original=b.cases.find(a=>a.id===c.id);assert.equal(c.comparison.at(-1).falsified,c.n-original.cms);
   for(const ch of c.channels)assert.equal(ch.falsified,original.channels.find(a=>a.label===ch.label).falsified);
   const newInfo=H.newInfoForCase(c);assert.equal(newInfo.channels[0].entropy,1);assert.equal(newInfo.channels[0].falsified,1);
   assert.ok(newInfo.channels.every(ch=>ch.entropy>=0&&ch.entropy<=1.000001&&ch.falsified>=0&&ch.falsified<=1.000001));
 }
 const all=[...b.validation,...b.additionalValidation],metrics=[...b.newInfo,...b.additionalValidation.map(H.newInfoForCase)];
 assert.equal(all.length,7);assert.equal(metrics.length,7);
 const individual=H.fitThroughOrigin(normalized(all)),configuration=H.fitThroughOrigin(normalized(metrics));
 assert.equal(individual.n,56);assert.ok(Math.abs(individual.slope-.8451949151)<1e-9);assert.ok(Math.abs(individual.r2-.5922654059)<1e-9);
 assert.equal(configuration.n,48);assert.ok(Math.abs(configuration.slope-.9224461787)<1e-9);assert.ok(Math.abs(configuration.r2-.8847047582)<1e-9);
 const f=b.additionalValidation.find(c=>c.id==='ferpecle');assert.equal(f.n,97);assert.equal(f.cms,17);assert.equal(f.comparison[5].entropy,f.comparison[6].entropy);assert.equal(f.comparison[6].falsified-f.comparison[5].falsified,29);
});
test('validation scatter plots use distinct matching case markers',()=>{
 require('./benchmarks.js');
 const b={...globalThis.EDMFBenchmarks,...globalThis.SensorPlacementFieldValidation},H=fieldCharts();
 function element(tag){return {tag,attrs:{},children:[],style:{},setAttribute(k,v){this.attrs[k]=String(v)},append(...children){this.children.push(...children)},replaceChildren(...children){this.children=children}};}
 const originalDocument=globalThis.document;
 globalThis.document={createElementNS:(namespace,tag)=>element(tag)};
 try{
   const all=[...b.validation,...b.additionalValidation];
   const metrics=[...b.newInfo,...b.additionalValidation.map(H.newInfoForCase)];
   const a=element('div'),d=element('div'),first=H.scatter(a,all),second=H.scatter(d,metrics);
   const shapes=first.legend.map(x=>x.shape);
   assert.equal(new Set(shapes).size,all.length);
   assert.deepEqual(first.legend,second.legend);
   assert.deepEqual(H.scatter(element('div'),b.validation).legend,first.legend.slice(0,b.validation.length));
   for(const [host,result,groups] of [[a,first,all],[d,second,metrics]]){
     const markers=host.children[0].children.filter(x=>x.attrs['data-marker-shape']);
     assert.equal(markers.length,result.n);
     for(const [i,g] of groups.entries()){
       const matching=markers.filter(x=>x.attrs['data-marker-shape']===result.legend[i].shape);
       assert.equal(matching.length,g.channels.length);
       const icon=H.legendMarker(result.legend[i]);assert.equal(icon.children[0].tag,matching[0].tag);
       assert.equal(icon.children[0].attrs.stroke,matching[0].attrs.stroke);
     }
   }
 }finally{if(originalDocument===undefined)delete globalThis.document;else globalThis.document=originalDocument;}
});
test('response overview compares measurements, model ranges and fixed EDMF thresholds',()=>{
 require('./charts');require('./benchmarks');require('./response-overviews');
 const H=EDMFCharts;
 const a=H.responseSummary([-2,0,1,2,4],[1,2],{use:'fit',measurement:1,lower:-2,upper:1});
 assert.deepEqual(a.bounds,{lower:-1,upper:.5});assert.deepEqual(a.initial,{min:-1.5,q1:-.5,median:0,q3:.5,max:1.5});assert.deepEqual(a.candidate,{min:-.5,q1:-.375,median:-.25,q3:-.125,max:0});assert.equal(a.fallback,false);
 assert.equal(H.responseSummary([5,6],[],{use:'fit',measurement:5,lower:0,upper:0}).candidate,null);
 assert.equal(H.responseSummary([5,6],[],{use:'fit',measurement:5,lower:0,upper:0}).fallback,true);
 assert.equal(H.responseSummary([5,6],[],{use:'predict',measurement:null,lower:0,upper:0}),null);
 for(const c of EDMFBenchmarks.cases){
   const rows=EDMFResponseOverviews[c.id];assert.ok(rows.length>=c.fit);assert.equal(rows.filter(r=>r.use==='fit').length,c.fit);
   for(const r of rows){
    for(const v of [r.initial,r.candidate].filter(Boolean)){
     assert.ok([v.min,v.q1,v.median,v.q3,v.max].every(Number.isFinite));assert.ok(v.min<=v.q1&&v.q1<=v.median&&v.median<=v.q3&&v.q3<=v.max);
    }
    if(r.use==='fit'&&r.candidate){assert.ok(r.candidate.min>=r.bounds.lower-.0001);assert.ok(r.candidate.max<=r.bounds.upper+.0001);}
    assert.ok(!('prediction' in r)&&!('measurement' in r)&&!('scale' in r));
   }
 }
 function element(tag){return {tag,attrs:{},children:[],style:{},setAttribute(k,v){this.attrs[k]=String(v)},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x}};}
 const prev=globalThis.document;globalThis.document={createElementNS:(ns,tag)=>element(tag)};
 try{
   const host=element('div');
   function valid(e){for(const v of Object.values(e.attrs||{}))assert.ok(!/NaN|Infinity/.test(v));for(const q of e.children||[])valid(q);}
   for(const rows of Object.values(EDMFResponseOverviews)){for(const focus of [false,true]){H.responseOverview(host,rows,{focus});assert.equal(host.children[0].tag,'svg');valid(host);}}
 }finally{if(prev===undefined)delete globalThis.document;else globalThis.document=prev;}
});
