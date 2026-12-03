/* One workbook per load case; no network access. */
(function(root){
  'use strict';
  const IO=typeof module==='object'&&module.exports?require('../sensor-placement/io.js'):root.SensorPlacementIO;
  const Study=typeof module==='object'&&module.exports?require('../sensor-placement/study.js'):root.SensorPlacementStudy;
  const {num,table}=IO;
  function parseCase(name,sheets){
    const p=IO.readPrediction(sheets.Predictions,{name,modelColumn:'model_id'});
    const cat=Study.catalogue(sheets.Sensors,p.sensors),obs=new Map();
    for(const x of table(sheets.Measurements,['sensor','value','use'],name+' / Measurements')){
      if(obs.has(x.sensor)||!cat.has(x.sensor))throw Error(name+': duplicate/unknown measurement '+x.sensor+'.');
      const use=(x.use||'fit').toLowerCase(),value=x.value===''?null:num(x.value,name+' measurement '+x.sensor);
      if(!['fit','holdout','predict'].includes(use)||(use!=='predict'&&value===null))throw Error(name+': use = fit, holdout or predict; fit/holdout needs a value.');
      obs.set(x.sensor,{use,value});
    }
    if(p.sensors.length!==cat.size||p.sensors.length!==obs.size||p.sensors.some(s=>!cat.has(s)||!obs.has(s)))throw Error(name+': Predictions, Sensors and Measurements must contain the same unique sensor names.');
    const rules=Study.rules(sheets.Uncertainties,cat,{allowMeasured:true});
    const channels=p.sensors.map((s,i)=>({sensor:s,...cat.get(s),...obs.get(s),predictions:p.values[i]}));
    const parameters=sheets.Parameters?IO.readPrediction(sheets.Parameters,{name:name+' / Parameters',modelColumn:'model_id'}):null;
    return {name,ids:p.ids,channels,rules,parameters};
  }
  function assemble(cases){
    if(!cases.length)throw Error('Select at least one load-test workbook.');
    const ids=cases[0].ids,n=ids.length,names=new Set();
    let param=null,cells=0,measurements=0;
    const alignedCases=[];
    for(const c of cases){
      if(names.has(c.name))throw Error('Use different filenames for each load case.');names.add(c.name);
      const pos=new Map(c.ids.map((id,i)=>[id,i]));
      if(pos.size!==n||ids.some(id=>!pos.has(id)))throw Error(c.name+': model IDs must match the first load case exactly.');
      const channels=c.channels.map(ch=>({...ch,predictions:ids.map(id=>ch.predictions[pos.get(id)])}));
      cells+=n*channels.length;measurements+=channels.length;
      alignedCases.push({...c,ids,channels});
      if(c.parameters){
        const pp=c.parameters,pi=new Map(pp.ids.map((id,i)=>[id,i]));
        if(pi.size!==n||ids.some(id=>!pi.has(id)))throw Error(c.name+': parameter model IDs do not align.');
        const aligned={names:pp.sensors,values:pp.values.map(v=>ids.map(id=>v[pi.get(id)]))};
        if(param){
          const mi=new Map(aligned.names.map((s,i)=>[s,i]));
          if(mi.size!==param.names.length||param.names.some((s,j)=>!mi.has(s)||param.values[j].some((v,i)=>v!==aligned.values[mi.get(s)][i])))throw Error(c.name+': parameter values differ across workbooks.');
        }else param=aligned;
      }
    }
    if(cells>2e6||measurements>500)throw Error('Limit: two million prediction cells across tests and 500 response channels.');
    const scenarios=Study.chooseScenario(cases.map(c=>[...new Set(c.rules.map(q=>q.scenario).filter(s=>s!=='*'))])).options;
    return {ids,parameters:param,cases:alignedCases,scenarios};
  }
  function resolve(study,scenario){
    if(!study.scenarios.includes(scenario))throw Error('Select a common uncertainty scenario.');
    const channels=[];
    for(const c of study.cases)for(const ch of c.channels){
      if(!['fit','holdout','predict'].includes(ch.use)||(ch.use!=='predict'&&!Number.isFinite(ch.value)))throw Error(c.name+' / '+ch.sensor+': fit and holdout channels need a finite measurement.');
      const chosen=Study.selectRules(ch.sensor,ch.type,c.rules,scenario);
      const componentsFor=preTest=>Study.componentsFor(ch.sensor,ch.predictions,chosen,{measurement:ch.value,preTest});
      const components=componentsFor(ch.use==='predict');
      const predictionComponents=chosen.some(q=>q.basis==='percent'&&q.reference==='measured_abs')?componentsFor(true):components;
      channels.push({...ch,caseName:c.name,components,predictionComponents});
    }
    return {ids:study.ids,parameters:study.parameters,channels};
  }
  async function load(files,onProgress=()=>{}){
    const cases=[];
    for(let i=0;i<files.length;i++){
      const f=files[i];if(!/\.xlsx$/i.test(f.name)||f.size>30*1024*1024)throw Error('Use .xlsx workbooks no larger than 30 MB.');
      onProgress(i+1,files.length,f.name);
      const sheets=await IO.readWorkbook(f,['Predictions','Sensors','Measurements','Uncertainties'],['Parameters']);
      cases.push(parseCase(f.name.replace(/\.xlsx$/i,''),sheets));
    }
    return assemble(cases);
  }
  const api={parseCase,assemble,resolve,load,num};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.EDMFInput=api;
})(globalThis);
