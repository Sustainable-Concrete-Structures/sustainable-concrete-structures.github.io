(function(){
  'use strict';
  const I=EDMFInput,C=EDMFCore,H=EDMFCharts,T=SensorPlacementTemplates,IO=SensorPlacementIO,el=id=>document.getElementById(id),fmt=(v,d=4)=>v===null||v===undefined?'—':H.fmt(v,d);
  const pct=v=>fmt(100*v,2)+'%',tag=(name,text)=>{const x=document.createElement(name);if(text!==undefined)x.textContent=String(text);return x;};
  let study=null,resolved=null,result=null,worker=null,busy=false,runToken=0,ownOverviewRows=[],sourceLabel='';
  function setText(id,value){el(id).textContent=String(value);}
  function rows(id,data){const tbody=el(id).querySelector('tbody');tbody.replaceChildren(...data.map(row=>{const tr=tag('tr');row.forEach(v=>{const td=tag('td');if(v&&typeof v==='object'&&v.nodeType)td.append(v);else td.textContent=String(v??'—');tr.append(td);});return tr;}));}
  function opts(select,values){select.replaceChildren(...values.map(v=>new Option(v.label,v.value)));select.disabled=!values.length;}
  function setBusy(v,canCancel=false){
    busy=v;
    for(const id of ['load','example','files'])el(id).disabled=v;
    for(const id of ['run','confidence','scenario','method','samples','sidak','seed','all-fit','all-holdout'])el(id).disabled=v||!study;
    el('cancel').hidden=!canCancel;el('export').disabled=v||!result;
    // Do not leave results from a different study or settings on screen.
    el('results').hidden=!result;el('comparison').hidden=!result;
    el('measurement-table').querySelectorAll('input, select').forEach(x=>x.disabled=v||!study);
  }
  function markDirty(){if(result){result=null;resolved=null;setBusy(false);setText('run-status','Inputs changed. Run EDMF again to refresh the results.');}}
  function renderInput(){
    opts(el('scenario'),study.scenarios.map(s=>({label:s,value:s})));
    if(study.scenarios.includes('normal'))el('scenario').value='normal';
    setText('data-status','Active study: '+sourceLabel+' · '+study.ids.length.toLocaleString()+' model instances · '+study.cases.length+' load test(s) · '+study.cases.reduce((n,c)=>n+c.channels.length,0)+' channels.');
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
  function welcome(){study=EDMFExample.study();sourceLabel='Synthetic example';result=null;el('sidak').value='';renderInput();run();}
  function error(message){result=null;resolved=null;setText('run-status',message);setText('result-message',message);el('result-message').className='notice error';setBusy(false);el('export').disabled=true;}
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
        const active=new Worker('worker.js?v=platform-review-1');worker=active;
        function finish(){active.terminate();if(worker===active)worker=null;}
        active.onmessage=e=>{if(token!==runToken){finish();return;}if(e.data.progress)progress(e.data.progress);else{finish();if(e.data.error)fail(e.data.error);else done(e.data.result);}};
        active.onerror=e=>{finish();if(token===runToken)fail(e.message||'Worker failed.');};
        active.postMessage({data,options});return;
      }catch(e){worker?.terminate();worker=null;}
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
    setText('result-message',sourceLabel+' · '+message+' · Global confidence '+pct(r.confidence)+' · Šidák count '+r.sidak+' · Channel confidence '+pct(r.perChannelConfidence)+'.');
    H.lineChart(el('reduction'),[n,...r.cumulative.map(x=>x.survivors)],{title:'Initial to candidate model set',yTitle:'Surviving models',max:n,labels:r.cumulative.map(x=>name(r.channels[x.channelIndex]))});
    H.bars(el('reject-bars'),fit.map(ch=>({name:name(ch),value:100*ch.individualFalsified/n,second:100*ch.uniqueFalsified/n})),{title:'Model falsification by channel',yTitle:'Falsified [% of IMS]',max:100,color:H.C.amber,second:H.C.teal});
    rows('threshold-table',r.channels.map(ch=>[name(ch),ch.use,fmt(ch.lower,6),fmt(ch.upper,6),ch.individualFalsified===null?'—':pct(ch.individualFalsified/n),ch.leaveOneOut===null?'—':fmt(ch.leaveOneOut,0),ch.use==='holdout'?fmt(ch.compatible,0)+' / '+fmt(c,0):'—']));
    ownOverviewRows=H.responseOverviewData(resolved,r,name);renderOwnOverview();
    opts(el('response-select'),r.channels.map((ch,i)=>({label:name(ch)+' · '+ch.unit,value:String(i)})));renderResponse();
    opts(el('parameter-select'),r.parameters.map((p,i)=>({label:p.name,value:String(i)})));renderParameter();
    rows('parameter-table',r.parameters.map(p=>[p.name,fmt(p.initial.min,5),fmt(p.initial.max,5),fmt(p.candidate?.min,5),fmt(p.candidate?.max,5),p.reduction===null?'—':pct(p.reduction)]));
    renderOwnParallel();
    const publicLike={n,channels:fit.map(ch=>({label:name(ch),entropy:ch.entropy,falsified:ch.individualFalsified})),comparison:r.comparison.map(s=>({...s,label:name(r.channels[s.channelIndex])}))};
    H.compare(comparisonHost('own'),publicLike);
    el('own-comparison-status').hidden=r.settings.comparisonCalculated;
    el('own-joint').parentElement.hidden=!r.settings.comparisonCalculated;
    el('own-fals').parentElement.hidden=!r.settings.comparisonCalculated;
  }
  function renderOwnParallel(){
    if(!result)return;
    const r=result,n=r.n,c=r.candidateCount,plotted=EDMFParallel.render(el('parallel-plot'),resolved,r,name,el('own-parallel-scope').value);
    const note=plotted?'Showing '+fmt(plotted.shownAxes,0)+' of '+fmt(plotted.totalAxes,0)+' axes · '+fmt(plotted.rejected,0)+' of '+fmt(n-c,0)+' falsified models · '+fmt(plotted.candidate,0)+' of '+fmt(c,0)+' candidate models.'+(plotted.rejected<n-c||plotted.candidate<c?' Model lines are evenly sampled in each class for visualization only.':' All model instances shown.')+' Scroll horizontally to inspect all visible axes.':'No axes in this view. Select All axes or another group.';
    setText('own-parallel-note',note);
  }
  function renderOwnOverview(){H.responseOverview(el('own-response-overview'),ownOverviewRows,{focus:el('own-response-focus').checked});}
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
    download('EDMF-results.zip',T.archive({'candidate-models.csv':csv(a),'model-classification.csv':csv(b),'thresholds-and-falsification.csv':csv(d),'predicted-observed.csv':csv(h),'identified-parameters.csv':csv(p),'run-settings.json':JSON.stringify({models:r.n,candidateModels:r.candidateCount,confidence:r.confidence,sidakCount:r.sidak,scenario:r.scenario,source:sourceLabel,uncertaintyMethod:r.settings.method,monteCarloSamples:r.settings.samples,seed:r.settings.seed,comparisonCalculated:r.settings.comparisonCalculated,seconds:r.timing},null,2)}));
  }
  function comparisonHost(prefix){return {indH:el(prefix+'-ind-h'),indF:el(prefix+'-ind-f'),joint:el(prefix+'-joint'),fals:el(prefix+'-fals')};}
  const bench=(globalThis.EDMFBenchmarks?.cases||[]).filter(b=>b.id!=='exeter-archived');
  function renderBenchmark(){
    const b=bench.find(c=>c.id===el('benchmark-select').value);
    if(!b)return;
    setText('benchmark-note',b.note.replace(/archive-to-paper/gi,'source-to-paper').replace(/archived result/gi,'original result').replace(/archived/gi,'original').replace(/archive/gi,'dataset'));setText('bench-n',fmt(b.n,0));setText('bench-cms',fmt(b.cms,0));setText('bench-rate',pct(1-b.cms/b.n));setText('bench-fit',b.fit);
    H.bars(el('bench-bars'),b.channels.map(ch=>({name:ch.label,value:100*ch.falsified/b.n})),{title:'Individual observed falsification',yTitle:'Falsified [%]',max:100,color:H.C.amber});
    H.lineChart(el('bench-reduction'),[b.n,...b.reduction.map(s=>s.survivors)],{title:'Cumulative candidate model count',yTitle:'Surviving models',max:b.n,labels:b.reduction.map(s=>s.label)});
    renderBenchmarkOverview(b);
    const image=el('bench-parallel-image'),src='parallel-plots/'+b.id+'.webp?v=fit-2';
    image.src=src;image.alt=b.name+' · '+(b.n-b.cms)+' falsified models (gray), '+b.cms+' candidate models (blue), measured responses and EDMF thresholds';
    el('bench-parallel-open').href=src;
    setText('bench-parallel-note','All '+fmt(b.n,0)+' model instances shown: '+fmt(b.n-b.cms,0)+' falsified and '+fmt(b.cms,0)+' candidate models.'+(['rockingham','cret'].includes(b.id)?' The '+b.fit+' fitted channels are shown; holdout channels are excluded.':''));
    opts(el('bench-param-select'),b.parameters.map((p,i)=>({label:p.name,value:String(i)})));renderBenchmarkParam();
    rows('bench-param-table',b.parameters.map(p=>[p.name,p.reduction===null?'—':pct(p.reduction)]));
  }
  function renderBenchmarkOverview(b=bench.find(c=>c.id===el('benchmark-select').value)){
    const overview=globalThis.EDMFResponseOverviews?.[b?.id]||[];
    H.responseOverview(el('bench-response-overview'),['rockingham','cret'].includes(b?.id)?overview.filter(ch=>ch.use==='fit'):overview,{focus:el('bench-response-focus').checked});
  }
  function renderBenchmarkParam(){
    const b=bench.find(c=>c.id===el('benchmark-select').value),p=b?.parameters[Number(el('bench-param-select').value)];
    if(!p)return H.empty(el('bench-param'),'Parameter distributions are unavailable for this case study.');
    H.histogram(el('bench-param'),{...p.hist,min:0,max:100},{title:p.name,label:'Normalized initial parameter interval [%]'});
  }
  el('load').addEventListener('click',async()=>{
    const files=Array.from(el('files').files||[]);
    if(!files.length)return setText('data-status','Choose one or more .xlsx workbooks.'+(study?' Active study remains: '+sourceLabel+'.':''));
    result=null;resolved=null;study=null;sourceLabel='';ownOverviewRows=[];
    rows('measurement-table',[]);opts(el('scenario'),[]);setBusy(true);
    setText('run-status','Loading study…');
    try{
      study=await I.load(files,(i,n,name)=>setText('data-status','Reading '+i+'/'+n+' · '+name));
      sourceLabel=files.map(f=>f.name).join(', ');
      renderInput();setBusy(false);run();
    }catch(e){
      study=null;sourceLabel='';rows('measurement-table',[]);opts(el('scenario'),[]);
      setText('data-status','Load failed: '+e.message);
      setText('run-status','No active study. Load valid workbooks or reload the synthetic example.');
      setBusy(false);
    }
  });
  el('example').addEventListener('click',welcome);el('run').addEventListener('click',run);el('cancel').addEventListener('click',cancel);
  el('all-fit').addEventListener('click',()=>useAll('fit'));el('all-holdout').addEventListener('click',()=>useAll('holdout'));
  ['confidence','scenario','method','samples','sidak','seed'].forEach(id=>el(id).addEventListener('change',markDirty));
  el('own-parallel-scope').addEventListener('change',renderOwnParallel);el('own-response-focus').addEventListener('change',renderOwnOverview);el('bench-response-focus').addEventListener('change',()=>renderBenchmarkOverview());
  el('response-select').addEventListener('change',renderResponse);el('parameter-select').addEventListener('change',renderParameter);
  el('export').addEventListener('click',exportResults);
  el('download-example').addEventListener('click',()=>download('EDMF-Excel-example.zip',T.archive(EDMFExample.files(T))));
  const requestedCase=new URLSearchParams(location.search).get('case');
  opts(el('benchmark-select'),bench.map(b=>({label:b.name,value:b.id})));if(bench.some(b=>b.id===requestedCase))el('benchmark-select').value=requestedCase;el('benchmark-select').addEventListener('change',renderBenchmark);el('bench-param-select').addEventListener('change',renderBenchmarkParam);renderBenchmark();
  if(location.hash==='#validation-2020')location.replace('../sensor-placement/'+location.search+'#validation-2020');
  welcome();
})();
