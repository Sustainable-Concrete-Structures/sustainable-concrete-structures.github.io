/* Study workbook: Predictions, Sensors and Uncertainties sheets per load test. */
(function(root){
  'use strict';
  const trim=v=>String(v??'').trim();
  function table(rows,required,title){
    const headings=(rows[0]||[]).map(v=>trim(v).toLowerCase()),h=new Map(headings.map((v,i)=>[v,i]));
    if(required.some(x=>!h.has(x)))throw Error(title+' sheet requires these headers: '+required.join(', ')+'.');
    if(new Set(headings.filter(Boolean)).size!==headings.filter(Boolean).length)throw Error(title+' sheet has duplicate headers.');
    const out=[];
    for(let i=1;i<rows.length;i++){const row=rows[i];if(!row||!row.some(x=>trim(x)))continue;const item={row:i+1};for(const [name,j] of h)if(name)item[name]=trim(row[j]);out.push(item);}
    return out;
  }
  const required=['scenario','target','source','role','distribution','basis','a','b','reference'];
  function scenariosFromRows(rows){
    const all=table(rows,required,'Uncertainties').map(x=>x.scenario||'*');return [...new Set(all.filter(x=>x!=='*'))];
  }
  function chooseScenario(lists,requested='auto'){
    const defined=lists.filter(x=>x.length);
    const common=defined.length?defined[0].filter(x=>defined.every(y=>y.includes(x))):['default'];
    if(!common.length)throw Error('The selected load-test workbooks have no common named uncertainty scenario.');
    const selected=requested&&requested!=='auto'?requested:common.includes('normal')?'normal':common[0];
    if(!common.includes(selected))throw Error('Scenario "'+selected+'" is not available in every selected workbook.');
    return {selected,options:common};
  }
  function numeric(value,where){
    if(!value||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/.test(value)||!Number.isFinite(Number(value)))throw Error(where+': enter a finite numeric value.');
    return Number(value);
  }
  function catalogue(rows,sensors){
    const items=table(rows,['sensor','sensor_type','unit'],'Sensors'),map=new Map();
    for(const v of items){
      if(!v.sensor||!v.sensor_type||!v.unit)throw Error('Sensors row '+v.row+': sensor, sensor_type and unit are required.');
      if(map.has(v.sensor))throw Error('Duplicate sensor '+v.sensor+' in Sensors sheet.');
      map.set(v.sensor,{type:v.sensor_type,unit:v.unit});
    }
    if(map.size!==sensors.length||sensors.some(s=>!map.has(s)))throw Error('Sensors sheet must list exactly the prediction sensor names, once each.');
    return map;
  }
  function rules(rows,catalog){
    const types=new Set([...catalog.values()].map(v=>v.type)),out=[];
    for(const v of table(rows,required,'Uncertainties')){
      const where='Uncertainties row '+v.row,scenario=v.scenario||'*',target=v.target,source=v.source,role=v.role.toLowerCase(),
        distribution=v.distribution.toLowerCase()==='gaussian'?'normal':v.distribution.toLowerCase(),basis=v.basis.toLowerCase();
      if(!source||!target)throw Error(where+': target and source are required.');
      if(target!=='*'&&!catalog.has(target)&&!(target.startsWith('type:')&&types.has(target.slice(5))))throw Error(where+': unknown target '+target+'.');
      if(!['model','measurement'].includes(role)||!['uniform','normal'].includes(distribution)||!['absolute','percent'].includes(basis))throw Error(where+': use model/measurement, uniform/normal, and absolute/percent.');
      const a=numeric(v.a,where+' a'),b=numeric(v.b,where+' b');
      if(distribution==='uniform'?a>b:b<0)throw Error(where+': invalid uniform bounds or normal standard deviation.');
      let reference=v.reference||'mean_abs';
      if(basis==='percent'&&!['mean_abs','max_abs'].includes(reference)){
        reference=numeric(reference,where+' reference');if(reference<0)throw Error(where+': reference magnitude must be nonnegative.');
      }
      if(basis==='absolute'&&v.reference&&v.reference!=='—'&&v.reference!=='none')throw Error(where+': leave reference blank for absolute uncertainties.');
      out.push({row:v.row,scenario,target,source,role,distribution,basis,a,b,reference});
    }
    return out;
  }
  function targetLevel(rule,sensor,type){return rule.target===sensor?2:rule.target==='type:'+type?1:rule.target==='*'?0:-1;}
  function selectComponents(sensor,type,predictions,all,scenario){
    const bySource=new Map();
    for(const v of all){
      const tl=targetLevel(v,sensor,type);if(tl<0||(v.scenario!=='*'&&v.scenario!==scenario))continue;
      const key=v.role+'\u0000'+v.source;if(!bySource.has(key))bySource.set(key,[]);
      bySource.get(key).push({rule:v,specificity:[v.scenario==='*'?0:1,tl]});
    }
    const selected=[];
    for(const candidates of bySource.values()){
      const maximal=candidates.filter(x=>!candidates.some(y=>y!==x&&y.specificity.every((a,i)=>a>=x.specificity[i])&&y.specificity.some((a,i)=>a>x.specificity[i])));
      if(maximal.length!==1)throw Error('Ambiguous uncertainty source for '+sensor+' in scenario '+scenario+' (rows '+maximal.map(x=>x.rule.row).join(', ')+'). Use one matching rule, or a more specific override.');
      selected.push(maximal[0].rule);
    }
    if(!selected.length)throw Error('No uncertainty source applies to '+sensor+' in scenario '+scenario+'.');
    return selected.sort((a,b)=>a.row-b.row).map(v=>{
      let factor=1;
      if(v.basis==='percent'){
        const ref=v.reference==='mean_abs'?predictions.reduce((sum,x)=>sum+Math.abs(x),0)/predictions.length:
          v.reference==='max_abs'?predictions.reduce((m,x)=>Math.max(m,Math.abs(x)),0):v.reference;
        if(!Number.isFinite(ref))throw Error('Invalid reference for '+sensor+'.');
        factor=ref/100;
      }
      return {role:v.role,distribution:v.distribution,a:v.a*factor,b:v.b*factor};
    });
  }
  function resolve(inputs,requested='auto'){
    const {selected,options}=chooseScenario(inputs.map(x=>scenariosFromRows(x.uncertaintyRows)),requested);
    const uncertainties=inputs.map(x=>{
      const p=x.prediction,c=catalogue(x.sensorRows,p.sensors),all=rules(x.uncertaintyRows,c);
      return {byName:new Map(p.sensors.map((s,i)=>[s,{components:selectComponents(s,c.get(s).type,p.values[i],all,selected)}])),
        types:new Map([...c].map(([s,v])=>[s,v.type])),units:new Map([...c].map(([s,v])=>[s,v.unit]))};
    });
    const base=uncertainties[0];
    for(const u of uncertainties)for(const [s,unit] of base.units){
      if(u.units.get(s)!==unit||u.types.get(s)!==base.types.get(s))throw Error('Sensor '+s+' has inconsistent type or unit across load tests.');
    }
    return {selected,options,uncertainties};
  }
  const api={scenariosFromRows,chooseScenario,catalogue,rules,resolve};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.SensorPlacementStudy=api;
})(globalThis);
