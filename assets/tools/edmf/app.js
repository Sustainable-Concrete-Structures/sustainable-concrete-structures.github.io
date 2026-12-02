(function(){
  'use strict';
  const I=EDMFInput,C=EDMFCore,H=EDMFCharts,T=SensorPlacementTemplates,IO=SensorPlacementIO,el=id=>document.getElementById(id),fmt=(v,d=4)=>v===null||v===undefined?'—':H.fmt(v,d);
  const pct=v=>fmt(100*v,2)+'%',tag=(name,text)=>{const x=document.createElement(name);if(text!==undefined)x.textContent=String(text);return x;};
  let study=null,resolved=null,result=null,worker=null,busy=false,runToken=0;
  function setText(id,value){el(id).textContent=String(value);}
  function rows(id,data){const tbody=el(id).querySelector('tbody');tbody.replaceChildren(...data.map(row=>{const tr=tag('tr');row.forEach(v=>{const td=tag('td');if(v&&typeof v==='object'&&v.nodeType)td.append(v);else td.textContent=String(v??'—');tr.append(td);});return tr;}));}
  function opts(select,values){select.replaceChildren(...values.map(v=>new Option(v.label,v.value)));select.disabled=!values.length;}
  function setBusy(v,canCancel=false){busy=v;['load','example','run','files','confidence','scenario','method','samples','sidak','seed','all-fit','all-holdout'].forEach(id=>el(id).disabled=v);el('cancel').hidden=!canCancel;el('export').disabled=v||!result;
    el('measurement-table').querySelectorAll('input, select').forEach(x=>x.disabled=v);}
  function markDirty(){if(result){el('export').disabled=true;setText('run-status','Inputs changed. Run EDMF again to refresh the displayed results.');}}
  function renderInput(){
    opts(el('scenario'),study.scenarios.map(s=>({label:s,value:s})));
    if(study.scenarios.includes('normal'))el('scenario').value='normal';
    setText('data-status',study.ids.length.toLocaleString()+' model instances · '+study.cases.length+' load test(s) · '+study.cases.reduce((n,c)=>n+c.channels.length,0)+' channels.');
    renderMeasurements();
  }
  function renderMeasurements(){
    const table=[];
    for(const c of study.cases)for(const ch of c.channels){
      const input=tag('input');input.type='number';input.step='any';input.value=ch.value===null?'':String(ch.value);input.className='meas-value';input.setAttribute('aria-label',c.name+' '+ch.sensor+' observation');
      const select=tag('select');select.className='meas-use';opts(select,[{label:'Fit',value:'fit'},{label:'Holdout',value:'holdout'},{label:'Predict only',value:'predict'}]);select.value=ch.use;select.setAttribute('aria-label',c.name+' '+ch.sensor+' use');
      input.addEventListener('change',()=>{ch.value=input.value.trim()===''?null:Number(input.value);markDirty();});
      select.addEventListener('change',()=>{ch.use=select.value;markDirty();});
      table.push([c.name,ch.sensor,ch.type,ch.unit,input,select]);
    }
    rows('measurement-table',table);
  }
  function useAll(mode){for(const c of study.cases)for(const ch of c.channels)if(Number.isFinite(ch.value))ch.use=mode;renderMeasurements();markDirty();}
  function welcome(){study=EDMFExample.study();result=null;el('sidak').value='';renderInput();run();}
  function error(message){setText('run-status',message);setText('result-message',message);el('result-message').className='notice error';setBusy(false);el('export').disabled=true;}
  function run(){
    if(busy||!study)return;
    let data,options;try{
      const scenario=el('scenario').value;data=I.resolve(study,scenario);
      const confidence=Number(el('confidence').value)/100,seed=Number(el('seed').value),samples=Number(el('samples').value);
      if(!(confidence>0&&confidence<1)||!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Enter valid confidence and a 32-bit nonnegative integer seed.');
      options={scenario,confidence,method:el('method').value,samples,seed};
      if(el('sidak').value.trim())options.sidakCount=Number(el('sidak').value);
    }catch(e){error(e.message);return;}
    result=null;resolved=data;setBusy(true,true);setText('run-status','Computing uncertainty intervals…');setText('result-message','Analysis running…');el('result-message').className='notice';
    const token=++runToken;
    const done=r=>{if(token!==runToken)return;result=r;setBusy(false);setText('run-status','EDMF completed.');renderResult();};
    const fail=e=>{if(token!==runToken)return;error(e);};
    const progress=p=>{if(token===runToken)setText('run-status',p.phase+' · '+p.done+'/'+p.total);};
    if('Worker' in globalThis){
      try{
        worker=new Worker('worker.js?v=1');
        worker.onmessage=e=>{if(e.data.progress)progress(e.data.progress);else{worker?.terminate();worker=null;if(e.data.error)fail(e.data.error);else done(e.data.result);}};
        worker.onerror=e=>{worker?.terminate();worker=null;fail(e.message||'Worker failed.');};
        worker.postMessage({data,options});return;
      }catch(e){worker=null;}
    }
    setTimeout(()=>{if(token!==runToken)return;try{done(C.analyse(data,options,progress));}catch(e){fail(e.message);}},25);
  }
  function cancel(){++runToken;worker?.terminate();worker=null;result=null;setBusy(false);setText('run-status','Calculation cancelled.');setText('result-message','Calculation cancelled; run again when ready.');}
  function name(ch){return ch.caseName+' / '+ch.sensor;}
  function displayRange(r){return r?fmt(r.min,5)+' to '+fmt(r.max,5):'—';}
  function renderResult(){
    const r=result,n=r.n,c=r.candidateCount,fit=r.channels.filter(x=>x.use==='fit');
    setText('ims',fmt(n,0));setText('cms',fmt(c,0));setText('rate',pct(1-c/n));setText('fit',fmt(r.fit,0));setText('runtime',fmt(r.timing,3)+' s');
    const message=c===0?'No model satisfies all fit measurements. Revisit the model class, observations and uncertainty assumptions.':c===n?'No models were falsified. The current measurements and uncertainty model do not narrow this ensemble.':fmt(c,0)+' of '+fmt(n,0)+' models remain compatible with all fit measurements.';
    el('result-message').className='notice'+(c===0||c===n?' warn':'');
    setText('result-message',message+' · Global confidence '+pct(r.confidence)+' · Šidák count '+r.sidak+' · Channel confidence '+pct(r.perChannelConfidence)+'.');
    H.lineChart(el('reduction'),[n,...r.cumulative.map(x=>x.survivors)],{title:'Initial to candidate model set',yTitle:'Surviving models',max:n,labels:r.cumulative.map(x=>name(r.channels[x.channelIndex]))});
    H.bars(el('reject-bars'),fit.map(ch=>({name:name(ch),value:100*ch.individualFalsified/n,second:100*ch.uniqueFalsified/n})),{title:'Model falsification by channel',yTitle:'Falsified [% of IMS]',max:100,color:H.C.amber,second:H.C.teal});
    rows('threshold-table',r.channels.map(ch=>[name(ch),ch.use,fmt(ch.lower,6),fmt(ch.upper,6),ch.individualFalsified===null?'—':pct(ch.individualFalsified/n),ch.leaveOneOut===null?'—':fmt(ch.leaveOneOut,0),ch.use==='holdout'?fmt(ch.compatible,0)+' / '+fmt(c,0):'—']));
    opts(el('response-select'),r.channels.map((ch,i)=>({label:name(ch)+' · '+ch.unit,value:String(i)})));renderResponse();
    opts(el('parameter-select'),r.parameters.map((p,i)=>({label:p.name,value:String(i)})));renderParameter();
    rows('parameter-table',r.parameters.map(p=>[p.name,fmt(p.initial.min,5),fmt(p.initial.max,5),fmt(p.candidate?.min,5),fmt(p.candidate?.max,5),p.reduction===null?'—':pct(p.reduction)]));
    H.parallel(el('parallel-plot'),resolved.parameters,resolved.ids,r.candidates);
    const publicLike={n,channels:fit.map(ch=>({label:name(ch),entropy:ch.entropy,falsified:ch.individualFalsified})),comparison:r.comparison.map(s=>({...s,label:name(r.channels[s.channelIndex])}))};
    H.compare(comparisonHost('own'),publicLike);
  }
  function renderResponse(){
    if(!result)return;const i=Number(el('response-select').value),r=result.channels[i],data=resolved.channels[i];if(!r||!data)return;
    const hist=C.histogram(data.predictions,result.candidates),accept=r.measurement===null||r.use==='predict'?null:{min:r.measurement+r.lower,max:r.measurement+r.upper};
    setText('response-range','IMS: '+displayRange(r.initial)+' '+r.unit+' · CMS: '+displayRange(r.candidate)+' '+r.unit+(r.expanded?' · uncertainty-expanded '+(r.use==='predict'?'response':'observation')+' range: '+displayRange(r.expanded)+' '+r.unit:''));
    H.histogram(el('response-plot'),hist,{title:name(r)+' predictions',label:r.sensor+' ['+r.unit+']',accept,observed:r.use==='predict'?null:r.measurement});
  }
  function renderParameter(){
    if(!result)return;const p=result.parameters[Number(el('parameter-select').value)];
    if(!p){setText('parameter-range','No optional Parameters sheet supplied.');H.empty(el('parameter-plot'),'Parameter distributions require the optional Parameters sheet.');return;}
    setText('parameter-range','Initial: '+displayRange(p.initial)+' · CMS: '+displayRange(p.candidate)+(p.reduction===null?'':' · range reduction '+pct(p.reduction)));
    H.histogram(el('parameter-plot'),p.hist,{title:p.name,label:p.name});
  }
  function download(name,content,type='application/zip'){const b=content instanceof Blob?content:new Blob([content],{type}),url=URL.createObjectURL(b),a=tag('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
  function safe(v){if(typeof v==='string'&&/^[=+\-@\t\r]/.test(v))return "'"+v;return v??'';}
  function csv(rows){return IO.csv(rows.map(row=>row.map(safe)));}
  function exportResults(){
    if(!result||el('export').disabled)return;
    const r=result,data=resolved,params=data.parameters,header=['model_id',...(params?params.names:[]),...data.channels.map(name)];
    const a=[header,...r.candidates.map(i=>[data.ids[i],...(params?params.values.map(v=>v[i]):[]),...data.channels.map(ch=>ch.predictions[i])])];
    const b=[['model_id','status','fit_failures'],...data.ids.map((id,i)=>[id,r.failCount[i]?'falsified':'candidate',r.failCount[i]])];
    const d=[['load_test','sensor','use','unit','measurement','lower_residual','upper_residual','pretest_entropy_width','method','individual_falsified','unique_falsified','CMS_without_channel','holdout_compatible','information_entropy'],...r.channels.map(ch=>[ch.caseName,ch.sensor,ch.use,ch.unit,ch.measurement,ch.lower,ch.upper,ch.predictionWidth,ch.method,ch.individualFalsified,ch.uniqueFalsified,ch.leaveOneOut,ch.compatible,ch.entropy])];
    const h=[['step','load_test','sensor','joint_entropy_bits','cumulative_falsified','falsification_rate'],...r.comparison.map(x=>[x.step,r.channels[x.channelIndex].caseName,r.channels[x.channelIndex].sensor,x.entropy,x.falsified,x.rate])];
    const p=[['parameter','initial_min','initial_max','candidate_min','candidate_max','range_reduction'],...r.parameters.map(q=>[q.name,q.initial.min,q.initial.max,q.candidate?.min,q.candidate?.max,q.reduction])];
    download('EDMF-results.zip',T.archive({'candidate-models.csv':csv(a),'model-classification.csv':csv(b),'thresholds-and-falsification.csv':csv(d),'predicted-observed.csv':csv(h),'identified-parameters.csv':csv(p),'run-settings.json':JSON.stringify({models:r.n,candidateModels:r.candidateCount,confidence:r.confidence,sidakCount:r.sidak,scenario:r.scenario,seconds:r.timing},null,2)}));
  }
  function comparisonHost(prefix){return {indH:el(prefix+'-ind-h'),indF:el(prefix+'-ind-f'),joint:el(prefix+'-joint'),fals:el(prefix+'-fals')};}
  const bench=globalThis.EDMFBenchmarks?.cases||[],historical=globalThis.EDMFBenchmarks?.validation||[],additional=globalThis.EDMFBenchmarks?.additionalValidation||[],validation=[...historical,...additional];
  function renderBenchmark(){
    const b=bench.find(c=>c.id===el('benchmark-select').value);
    if(!b)return;
    setText('benchmark-note',b.note);setText('bench-n',fmt(b.n,0));setText('bench-cms',fmt(b.cms,0));setText('bench-rate',pct(1-b.cms/b.n));setText('bench-fit',b.fit);
    H.bars(el('bench-bars'),b.channels.map(ch=>({name:ch.label,value:100*ch.falsified/b.n})),{title:'Individual observed falsification',yTitle:'Falsified [%]',max:100,color:H.C.amber});
    H.lineChart(el('bench-reduction'),[b.n,...b.reduction.map(s=>s.survivors)],{title:'Cumulative candidate model count',yTitle:'Surviving models',max:b.n,labels:b.reduction.map(s=>s.label)});
    opts(el('bench-param-select'),b.parameters.map((p,i)=>({label:p.name,value:String(i)})));renderBenchmarkParam();
    rows('bench-param-table',b.parameters.map(p=>[p.name,p.reduction===null?'—':pct(p.reduction)]));
  }
  function renderBenchmarkParam(){
    const b=bench.find(c=>c.id===el('benchmark-select').value),p=b?.parameters[Number(el('bench-param-select').value)];
    if(!p)return H.empty(el('bench-param'),'Parameter distributions are unavailable for this archive.');
    H.histogram(el('bench-param'),{...p.hist,min:0,max:100},{title:p.name,label:'Normalized initial parameter interval [%]'});
  }
  function renderValidation(){
    const b=validation.find(c=>c.id===el('validation-select').value);if(!b)return;
    setText('validation-note',b.note);H.compare(comparisonHost('val'),b);
  }
  el('load').addEventListener('click',async()=>{
    const files=Array.from(el('files').files||[]);if(!files.length)return setText('data-status','Choose one or more .xlsx workbooks.');
    result=null;setBusy(true);try{study=await I.load(files,(i,n,name)=>setText('data-status','Reading '+i+'/'+n+' · '+name));renderInput();setBusy(false);run();}
    catch(e){setText('data-status',e.message);setBusy(false);}
  });
  el('example').addEventListener('click',welcome);el('run').addEventListener('click',run);el('cancel').addEventListener('click',cancel);
  el('all-fit').addEventListener('click',()=>useAll('fit'));el('all-holdout').addEventListener('click',()=>useAll('holdout'));
  ['confidence','scenario','method','samples','sidak','seed'].forEach(id=>el(id).addEventListener('change',markDirty));
  el('response-select').addEventListener('change',renderResponse);el('parameter-select').addEventListener('change',renderParameter);
  el('export').addEventListener('click',exportResults);
  el('download-example').addEventListener('click',()=>download('EDMF-Excel-example.zip',T.archive(EDMFExample.files(T))));
  const requestedCase=new URLSearchParams(location.search).get('case');
  opts(el('benchmark-select'),bench.map(b=>({label:b.name,value:b.id})));if(bench.some(b=>b.id===requestedCase))el('benchmark-select').value=requestedCase;el('benchmark-select').addEventListener('change',renderBenchmark);el('bench-param-select').addEventListener('change',renderBenchmarkParam);renderBenchmark();
  opts(el('validation-select'),validation.map(b=>({label:b.name,value:b.id})));if(validation.some(b=>b.id===requestedCase))el('validation-select').value=requestedCase;el('validation-select').addEventListener('change',renderValidation);renderValidation();
  function legend(id,items){el(id).replaceChildren(...items.map(item=>{const span=tag('span');span.append(H.legendMarker(item),document.createTextNode(item.name.replace(' · 2020 comparison','')));return span;}));}
  function renderValidationScatters(){
    const original=el('validation-scope').value==='original',groups=original?historical:validation;
    if(!groups.length)return;
    const s=H.scatter(el('val-scatter'),groups);legend('val-scatter-legend',s.legend);
    setText('scatter-note','Each bridge is normalized by its maximum individual entropy and falsification. '+groups.length+' bridges · '+s.n+' points. Solid: least-squares fit through (0, 0). Dashed: equality. Centered R² = '+fmt(s.r2,3)+'. '+(original?'The 2020 paper reported R² = 0.867 for its original unconstrained regression.':'Expanded validation combines the three 2020 reconstructions with Girarde, Crêt de l’Anneau, the Slovenian bridge and Ferpècle, using matched pre-test predictions and field observations.'));
    const originalNew=globalThis.EDMFBenchmarks?.newInfo||[],g=original?originalNew:[...originalNew,...additional.map(H.newInfoForCase)];
    const m=H.scatter(el('new-info-scatter'),g,{title:'New information metric: predicted versus observed',xLabel:'Predicted new information (N entropy)',yLabel:'Observed new information (N fals)'});
    legend('new-info-legend',m.legend);setText('new-info-note',g.length+' bridges · '+m.n+' points · origin-constrained fit (centered R² = '+fmt(m.r2,3)+'). '+(original?'The published unconstrained fit gave R² = 0.984.':'The expanded dataset uses Eq. (7) on the same predicted hierarchy for the four added bridges.')+' Exeter’s historical observed sequence differs in order from its predicted sequence.');
  }
  el('validation-scope').addEventListener('change',renderValidationScatters);
  renderValidationScatters();
  welcome();
})();
