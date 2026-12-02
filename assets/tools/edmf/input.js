/* One workbook per load case; no network access. */
(function(root){
  'use strict';
  const IO=typeof module==='object'&&module.exports?(()=>{try{return require('../sensor-placement/io.js')}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;return require('../sensor-web-work/io.js')}})():root.SensorPlacementIO;
  const trim=v=>String(v??'').trim();
  function num(v,where){const s=trim(v);if(!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/.test(s)||!Number.isFinite(Number(s)))throw Error(where+': expected a finite number.');return Number(s);}
  function table(rows,required,title){
    const heads=(rows[0]||[]).map(v=>trim(v).toLowerCase());
    if(new Set(heads.filter(Boolean)).size!==heads.filter(Boolean).length||required.some(x=>!heads.includes(x)))throw Error(title+': expected unique headers '+required.join(', ')+'.');
    return rows.slice(1).flatMap((row,i)=>{
      if(!row||!row.some(v=>trim(v)))return [];
      return [{row:i+2,...Object.fromEntries(heads.flatMap((key,j)=>key?[[key,trim(row[j])]]:[]))}];
    });
  }
  function parseCase(name,sheets){
    const p=IO.readPrediction(sheets.Predictions,{name,modelColumn:'model_id'});
    const cat=new Map(),obs=new Map();
    for(const x of table(sheets.Sensors,['sensor','sensor_type','unit'],name+' / Sensors')){
      if(!x.sensor||!x.sensor_type||!x.unit||cat.has(x.sensor))throw Error(name+': every sensor needs a unique name, type and unit.');
      cat.set(x.sensor,{type:x.sensor_type,unit:x.unit});
    }
    for(const x of table(sheets.Measurements,['sensor','value','use'],name+' / Measurements')){
      if(obs.has(x.sensor)||!cat.has(x.sensor))throw Error(name+': duplicate/unknown measurement '+x.sensor+'.');
      const use=(x.use||'fit').toLowerCase(),value=x.value===''?null:num(x.value,name+' measurement '+x.sensor);
      if(!['fit','holdout','predict'].includes(use)||(use!=='predict'&&value===null))throw Error(name+': use = fit, holdout or predict; fit/holdout needs a value.');
      obs.set(x.sensor,{use,value});
    }
    if(p.sensors.length!==cat.size||p.sensors.length!==obs.size||p.sensors.some(s=>!cat.has(s)||!obs.has(s)))throw Error(name+': Predictions, Sensors and Measurements must contain the same unique sensor names.');
    const types=new Set([...cat.values()].map(x=>x.type)),rules=[];
    for(const x of table(sheets.Uncertainties,['scenario','target','source','role','distribution','basis','a','b','reference'],name+' / Uncertainties')){
      const q={row:x.row,scenario:x.scenario||'*',target:x.target,source:x.source,role:x.role.toLowerCase(),distribution:x.distribution.toLowerCase(),basis:x.basis.toLowerCase(),a:num(x.a,'Uncertainty row '+x.row),b:num(x.b,'Uncertainty row '+x.row),reference:x.reference||'mean_abs'};
      if(q.distribution==='gaussian')q.distribution='normal';
      if(!q.source||!(q.target==='*'||cat.has(q.target)||q.target.startsWith('type:')&&types.has(q.target.slice(5)))||!['model','measurement'].includes(q.role)||!['uniform','normal'].includes(q.distribution)||!['absolute','percent'].includes(q.basis)|| (q.distribution==='uniform'?q.a>q.b:q.b<0))throw Error(name+': invalid uncertainty rule on row '+x.row+'.');
      if(q.basis==='percent'&&!['mean_abs','max_abs','measured_abs'].includes(q.reference)){q.reference=num(q.reference,'Uncertainty reference row '+x.row);if(q.reference<0)throw Error('Reference magnitude cannot be negative.');}
      if(q.basis==='absolute'&&x.reference&&x.reference!=='—'&&x.reference!=='none')throw Error('Absolute uncertainty reference must be empty (row '+x.row+').');
      rules.push(q);
    }
    const channels=p.sensors.map((s,i)=>({sensor:s,...cat.get(s),...obs.get(s),predictions:p.values[i]}));
    const parameters=sheets.Parameters?IO.readPrediction(sheets.Parameters,{name:name+' / Parameters',modelColumn:'model_id'}):null;
    return {name,ids:p.ids,channels,rules,parameters};
  }
  function assemble(cases){
    if(!cases.length)throw Error('Select at least one load-test workbook.');
    const ids=cases[0].ids,n=ids.length,names=new Set();
    let param=null,cells=0,measurements=0;
    for(const c of cases){
      if(names.has(c.name))throw Error('Use different filenames for each load case.');names.add(c.name);
      const pos=new Map(c.ids.map((id,i)=>[id,i]));
      if(pos.size!==n||ids.some(id=>!pos.has(id)))throw Error(c.name+': model IDs must match the first load case exactly.');
      for(const ch of c.channels){ch.predictions=ids.map(id=>ch.predictions[pos.get(id)]);cells+=n;measurements++;}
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
    const sets=cases.map(c=>[...new Set(c.rules.map(q=>q.scenario).filter(s=>s!=='*'))]).filter(x=>x.length),scenarios=sets.length?sets[0].filter(s=>sets.every(x=>x.includes(s))):['default'];
    if(!scenarios.length)throw Error('The workbooks have no common uncertainty scenario.');
    return {ids,parameters:param,cases,scenarios};
  }
  function resolve(study,scenario){
    if(!study.scenarios.includes(scenario))throw Error('Select a common uncertainty scenario.');
    const channels=[];
    for(const c of study.cases)for(const ch of c.channels){
      if(!['fit','holdout','predict'].includes(ch.use)||(ch.use!=='predict'&&!Number.isFinite(ch.value)))throw Error(c.name+' / '+ch.sensor+': fit and holdout channels need a finite measurement.');
      const bySource=new Map();
      for(const q of c.rules){
        const tl=q.target===ch.sensor?2:q.target==='type:'+ch.type?1:q.target==='*'?0:-1;
        if(tl<0||(q.scenario!=='*'&&q.scenario!==scenario))continue;
        const key=q.role+'\u0000'+q.source;if(!bySource.has(key))bySource.set(key,[]);
        bySource.get(key).push({q,level:[q.scenario==='*'?0:1,tl]});
      }
      const chosen=[];
      for(const candidates of bySource.values()){
        const top=candidates.filter(x=>!candidates.some(y=>x!==y&&y.level.every((v,i)=>v>=x.level[i])&&y.level.some((v,i)=>v>x.level[i])));
        if(top.length!==1)throw Error(c.name+' / '+ch.sensor+': overlapping rules for the same uncertainty source.');
        chosen.push(top[0].q);
      }
      if(!chosen.length)throw Error(c.name+' / '+ch.sensor+': no uncertainty components apply.');
      chosen.sort((a,b)=>a.row-b.row);
      const componentsFor=preTest=>chosen.map(q=>{
        let factor=1;
        if(q.basis==='percent'){
          let ref=preTest&&q.reference==='measured_abs'?'mean_abs':q.reference;
          if(ref==='mean_abs')ref=ch.predictions.reduce((a,v)=>a+Math.abs(v),0)/ch.predictions.length;
          else if(ref==='max_abs')ref=ch.predictions.reduce((a,v)=>Math.max(a,Math.abs(v)),0);
          else if(ref==='measured_abs'){if(!Number.isFinite(ch.value))throw Error(c.name+' / '+ch.sensor+': measured_abs requires an observed value.');ref=Math.abs(ch.value);}
          factor=ref/100;
        }
        return {role:q.role,distribution:q.distribution,a:q.a*factor,b:q.b*factor};
      });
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
      const buf=await f.arrayBuffer(),first=await IO.readXLSX(buf,'Predictions'),sheets={Predictions:first.rows};
      for(const name of ['Sensors','Measurements','Uncertainties','Parameters']){
        if(name==='Parameters'&&!first.sheets.includes(name))continue;
        sheets[name]=(await IO.readXLSX(buf,name)).rows;
      }
      cases.push(parseCase(f.name.replace(/\.xlsx$/i,''),sheets));
    }
    return assemble(cases);
  }
  const api={parseCase,assemble,resolve,load,num};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.EDMFInput=api;
})(globalThis);
