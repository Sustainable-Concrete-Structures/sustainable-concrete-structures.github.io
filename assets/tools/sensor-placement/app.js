/* Interface controller for the browser sensor-placement solver. */
(function(){
  'use strict';
  const IO=SensorPlacementIO,Charts=SensorPlacementCharts,Study=SensorPlacementStudy,Beam=SensorPlacementBeam,el=id=>document.getElementById(id);
  let mode='example',activeExample='beam',activeBeamScenario='normal',result=null,worker=null,revision=0,busy=false;
  const number=x=>new Intl.NumberFormat('en-US').format(x);
  const fmt=(x,d=3)=>Number(x).toFixed(d);
  const small=x=>Math.abs(x)>0&&(Math.abs(x)<.001||Math.abs(x)>=100000)?x.toExponential(3):Number(x.toPrecision(6)).toString();
  const label=s=>/^\s*[=+@-]/.test(String(s))?"'"+s:String(s);
  function exampleData(key){
    if(key==='beam')return Beam.example(activeBeamScenario);
    const small=key==='small';
    if(small){
      const predictions=[
        {name:'LT1',rows:IO.parseCSV('model_id,S1,S2,D1,F1\nM1,0,0,0,10\nM2,0,0,0,11\nM3,0,2,4,10\nM4,0,2,4,11\nM5,2,0,0,10\nM6,2,0,0,11\nM7,2,2,4,10\nM8,2,2,4,11')},
        {name:'LT2',rows:IO.parseCSV('model_id,S1,S2,D1,F1\nM1,0,0,0,10\nM2,0,0,0,11\nM3,2,2,4,10\nM4,2,2,4,11\nM5,0,0,0,10\nM6,0,0,0,11\nM7,2,2,4,10\nM8,2,2,4,11')}
      ];
      const uncertainties=IO.parseCSV('sensor,sensor_type,role,distribution,a,b\nS1,strain,model,uniform,-0.2,0.2\nS1,strain,measurement,uniform,-0.1,0.1\nS2,strain,model,uniform,-0.2,0.2\nS2,strain,measurement,uniform,-0.1,0.1\nD1,deflection,model,uniform,-0.4,0.4\nD1,deflection,measurement,uniform,-0.2,0.2\nF1,frequency,model,normal,0,0.05\nF1,frequency,measurement,normal,0,0.02');
      return {predictions,uncertainties};
    }
    // Artificial model population. No real bridge predictions or monitoring data.
    const sensors=['SG1','SG2','SG3','SG4','SG5','SG6','D1','D2','D3','D4','I1','I2'],
      types=sensors.map(s=>s.startsWith('SG')?'strain':s.startsWith('D')?'deflection':'rotation');
    const params=[];for(let i=0;i<8;i++)for(let j=0;j<8;j++)for(let k=0;k<8;k++)params.push([i/7,j/7,k/7]);
    const scales=types.map(t=>t==='strain'?70:t==='deflection'?4:18);
    const predictions=Array.from({length:5},(_,l)=>({name:'LT'+(l+1),rows:[['model_id',...sensors],
      ...params.map((p,i)=>['M'+(i+1),...sensors.map((_,s)=>{
        // Independent response mixtures and variations in excitation.
        const a=1+(s+2*l)%5,b=1+(2*s+l)%6,c=1+(3*s+3*l)%7;
        return Number((scales[s]*(.1+(a*p[0]+b*p[1]+c*p[2])/(a+b+c)*(.52+.06*((s+l)%7)))).toFixed(9));
      })])]}));
    const uncertainties=[['sensor','sensor_type','role','distribution','a','b']];
    sensors.forEach((s,i)=>{
      const model=scales[i]*(.08+.023*(i%5)),measurement=scales[i]*(.018+.012*(i%3));
      uncertainties.push([s,types[i],'model','uniform',-model,model],[s,types[i],'measurement','uniform',-measurement,measurement]);
    });
    return {predictions,uncertainties};
  }
  function fileList(id,out){
    const files=[...el(id).files];el(out).replaceChildren();
    if(!files.length)el(out).textContent='No files selected.';
    for(const [i,file] of files.entries()){const d=document.createElement('div');d.textContent=(i+1)+'. '+file.name+' · '+(file.size/1024).toFixed(1)+' KB';el(out).append(d);}
    return files;
  }
  function setModeText(){
    el('source').replaceChildren();
    const dot=document.createElement('span');dot.className='source-dot';
    el('source').append(dot,mode==='example'?(activeExample==='beam'?'Theoretical beam · 961 models · 9 sensors':activeExample==='multi'?'Example: 5 load tests · 12 sensors':'Example: 2 load tests · 4 sensors'):el('input-mode').value==='combined'?'Your load-test workbooks':'Your prediction and uncertainty files');
  }
  function updatePairing(){
    const p=fileList('prediction','prediction-list'),u=fileList('uncertainty','uncertainty-list');
    if(el('input-mode').value==='combined')el('pairing').textContent=p.length?p.length+' load-test workbook'+(p.length===1?'':'s')+' selected. Each contains its own uncertainty definitions.':'';
    else if(!p.length&&!u.length)el('pairing').textContent='';
    else if(u.length===1&&p.length)el('pairing').textContent='Shared uncertainty: '+u[0].name+' → '+p.length+' load test'+(p.length===1?'':'s')+'.';
    else if(p.length===u.length&&p.length)el('pairing').textContent='Paired by listed order: '+p.map((x,i)=>x.name+' ↔ '+u[i].name).join(' · ');
    else el('pairing').textContent='Choose one shared uncertainty file or as many uncertainty files as prediction files.';
    setModeText();
  }
  function updateExampleOptions(){
    const beam=el('example').value==='beam';
    el('beam-example-panel').hidden=!beam;
    el('download-example').textContent=beam?'Excel beam example ↓':'CSV example files ↓';
  }
  function updateInputMode(){
    const combined=el('input-mode').value==='combined';
    el('uploads').classList.toggle('combined',combined);
    el('prediction-title').textContent=combined?'Load-test workbooks':'Prediction files';
    el('prediction-help').textContent=combined?'Select one XLSX per load test, with Predictions, Sensors and Uncertainties sheets.':'One XLSX or CSV per load test. Each row is one model; each column is one candidate sensor.';
    el('prediction-label').textContent=combined?'Select load-test workbook(s)':'Select prediction file(s)';
    el('prediction').accept=combined?'.xlsx':'.xlsx,.csv,.tsv';
    el('uncertainty-card').hidden=combined;el('legacy-options').hidden=combined;
    el('study-scenario-panel').hidden=!combined;
  }
  function setStudyOptions(options){
    const selected=el('study-scenario').value;
    selectOptions('study-scenario',[['auto','Auto (normal if available)'],...options.map(x=>[x,x])]);
    el('study-scenario').value=options.includes(selected)?selected:'auto';
    el('study-scenario-note').textContent=options.length?'Available across all selected load tests: '+options.join(', ')+'.':'Select the workbook(s) to discover available scenarios.';
  }
  async function inspectScenarios(){
    const v=revision,files=[...el('prediction').files];
    if(el('input-mode').value!=='combined'||!files.length){setStudyOptions([]);return;}
    el('study-scenario-note').textContent='Reading available scenarios…';
    try{
      const lists=await Promise.all(files.map(async f=>Study.scenariosFromRows(await IO.readFile(f,'Uncertainties'))));
      if(v===revision)setStudyOptions(Study.chooseScenario(lists).options);
    }catch(error){if(v===revision){setStudyOptions([]);el('study-scenario-note').textContent=error.message;}}
  }
  function clearResult(){
    result=null;el('results').hidden=true;el('jump-results').hidden=true;el('error').hidden=true;
  }
  function stopRun(){
    revision++;if(worker){worker.terminate();worker=null;}
    busy=false;el('run').disabled=false;el('cancel').hidden=true;el('progress-box').hidden=true;
  }
  function fail(message){
    stopRun();el('error').textContent=message;el('error').hidden=false;
  }
  function settings(){
    const integer=(id,optional=false)=>{const t=el(id).value;if(optional&&t==='')return null;const n=Number(t);if(!t||!Number.isInteger(n)||n<(id==='seed'?0:1))throw Error('Check the '+id+' setting.');return n;};
    const confidence=Number(el('confidence').value)/100;
    if(!(confidence>0&&confidence<1))throw Error('Target confidence must be between 0 and 100%.');
    const samples=integer('samples'),seed=integer('seed');
    if(samples>5000000||seed>4294967295)throw Error('Use at most 5 million samples and a 32-bit nonnegative seed.');
    return {budget:integer('budget',true),confidence,method:el('method').value,
      sidakCount:integer('sidak',true),samples,seed,tieBreak:el('tie').value,stopNoGain:el('stop').checked};
  }
  async function readInput(){
    if(mode==='example'&&activeExample==='beam'){
      const w=Beam.study(),pred=IO.readPrediction(w.predictionRows,{name:w.name});
      const resolved=Study.resolve([{prediction:pred,sensorRows:w.sensorRows,uncertaintyRows:w.uncertaintyRows}],activeBeamScenario);
      return {...IO.align([pred],resolved.uncertainties),uncertaintyScenario:resolved.selected};
    }
    if(mode==='example'){
      const dataset=exampleData(activeExample),preds=dataset.predictions.map(x=>IO.readPrediction(x.rows,{name:x.name}));
      const u=IO.readUncertainty(dataset.uncertainties,preds[0].sensors,{format:'components'});
      return IO.align(preds,preds.map(()=>u));
    }
    const p=[...el('prediction').files],u=[...el('uncertainty').files];
    if(el('input-mode').value==='combined'){
      if(!p.length)throw Error('Select at least one load-test XLSX workbook.');
      const inputs=[];
      for(const f of p){
        if(!/\.xlsx$/i.test(f.name))throw Error('The combined format requires one XLSX workbook per load test.');
        const rows=await IO.readFile(f,'Predictions');
        const prediction=IO.readPrediction(rows,{name:f.name.replace(/\.xlsx$/i,'')});
        inputs.push({prediction,sensorRows:await IO.readFile(f,'Sensors'),uncertaintyRows:await IO.readFile(f,'Uncertainties')});
      }
      const resolved=Study.resolve(inputs,el('study-scenario').value);
      setStudyOptions(resolved.options);
      return {...IO.align(inputs.map(x=>x.prediction),resolved.uncertainties),uncertaintyScenario:resolved.selected};
    }
    if(!p.length||!(u.length===1||u.length===p.length))throw Error('Select prediction files and one shared uncertainty file (or one uncertainty file per test).');
    const blocks=el('blocks').value.trim().split(/[\s,;]+/).filter(Boolean);
    if(blocks.length&&blocks.length!==p.length)throw Error('Provide one uncertainty column block per prediction file.');
    const headerRow=Number(el('header-row').value);
    if(!Number.isInteger(headerRow)||headerRow<1)throw Error('Prediction header row must be a positive integer.');
    const options={format:el('format').value,modelRows:el('model-rows').value,measurementRows:el('measurement-rows').value,modelNormalRows:el('model-normal-rows').value,measurementNormalRows:el('measurement-normal-rows').value};
    const pSheet=el('prediction-sheet').value.trim(),uSheet=el('uncertainty-sheet').value.trim(),preds=[];
    for(const f of p)preds.push(IO.readPrediction(await IO.readFile(f,pSheet),{headerRow,modelColumn:el('model-id').value.trim(),name:f.name.replace(/\.(xlsx|csv|tsv)$/i,'')}));
    const us=[];
    const cache=new Map();
    for(let i=0;i<p.length;i++){
      const file=u[u.length===1?0:i];
      if(!cache.has(file))cache.set(file,await IO.readFile(file,uSheet));
      const order=u.length===1&&!blocks.length?preds[0].sensors:preds[i].sensors;
      try{us.push(IO.readUncertainty(cache.get(file),order,{...options,block:blocks[i]}));}
      catch(error){throw Error(file.name+' / '+preds[i].name+': '+error.message);}
    }
    const para=el('parameters').files[0],types=para?IO.readTypes(await IO.readFile(para),preds[0].sensors,p.length):undefined;
    return IO.align(preds,us,types);
  }
  function progress(text,done,total){
    el('progress-box').hidden=false;el('progress-label').textContent=text;
    el('progress').value=total?done/total:0;
  }
  async function run(){
    stopRun();clearResult();const v=revision;
    const start=performance.now();let opts;
    try{opts=settings();}catch(error){fail(error.message);return;}
    busy=true;el('run').disabled=true;el('cancel').hidden=false;progress('Reading input files…',0,1);
    try{
      const data=await readInput();
      if(v!==revision)return;
      const inputSeconds=(performance.now()-start)/1000;
      if(data.uncertaintyScenario)opts.uncertaintyScenario=data.uncertaintyScenario;
      if(opts.budget!==null&&opts.budget>data.sensors.length)throw Error('Maximum selected sensors exceeds '+data.sensors.length+' candidates.');
      if(data.sensors.length>300)throw Error('The browser interface supports up to 300 candidate sensors. Use the Python implementation for larger designs.');
      progress('Preparing uncertainty intervals…',0,data.sensors.length*data.cases.length);
      function onResult(r){
        if(v!==revision)return;
        r.timing.inputSeconds=inputSeconds;r.timing.totalSeconds=(performance.now()-start)/1000;
        result=r;stopRun();render();
      }
      try{worker=new Worker('worker.js?v=validation-1');}
      catch(error){
        // Standalone local file opening may block Worker creation. Computation
        // remains local; the ordinary GitHub Pages path uses the worker.
        setTimeout(()=>{if(v!==revision)return;try{onResult(SensorPlacementEngine.analyse(data,opts));}catch(e){fail(e.message);}},20);return;
      }
      worker.onmessage=event=>{
        if(v!==revision)return;const msg=event.data;
        if(msg.kind==='progress')progress(msg.phase+' · '+msg.done+' / '+msg.total,msg.done,msg.total);
        else if(msg.kind==='error')fail(msg.message);
        else if(msg.kind==='result')onResult(msg.result);
      };
      worker.onerror=event=>{if(v===revision)fail('The calculation worker could not complete. '+(event.message||'Reload the page and try again.'));};
      worker.postMessage({data,options:opts});
    }catch(error){if(v===revision)fail(error.message||String(error));}
  }
  function appendRow(t,values){
    const row=document.createElement('tr');
    values.forEach((v,i)=>{const c=document.createElement('td');c.textContent=v;if(i===0)c.className='rank-cell';row.append(c);});
    t.append(row);
  }
  function selectOptions(id,items){const s=el(id);s.replaceChildren(...items.map(([v,t])=>new Option(t,v)));}
  function renderEntropy(){
    if(!result)return;
    const c=el('entropy-case').value;
    const rows=c==='all'?result.single:result.channel.filter(x=>x.caseIndex===Number(c)).map(x=>({...x,type:result.types[x.sensorIndex]}));
    const colors=Charts.typeColors(result.types);
    const chart=el('entropy-orientation').value==='vertical'?Charts.verticalBarChart:Charts.barChart;
    chart(el('entropy-chart'),rows,{colors,sort:el('entropy-order').value==='desc'});
    const legend=el('entropy-key');legend.replaceChildren();
    for(const [key,color] of colors){const item=document.createElement('span');item.className='legend-item';const sw=document.createElement('i');sw.style.background=color;item.append(sw,key);legend.append(item);}
    const detail=document.createElement('span');detail.textContent=c==='all'?'Each sensor combines all load tests.':result.caseNames[Number(c)]+' only.';legend.append(detail);
  }
  function renderRadar(){
    if(!result)return;const info=Charts.radarChart(el('radar-chart'),result,Number(el('radar-limit').value),el('radar-basis').value);
    el('radar-note').textContent=info.shown?'Showing '+info.shown+' of '+info.total+' ranked sensors · input order, counterclockwise':'No sensor selected.';
  }
  function renderChannels(){
    if(!result)return;
    const table=el('channel-rows');table.replaceChildren();
    for(const r of result.channel.filter(x=>x.caseIndex===Number(el('detail-case').value)))
      appendRow(table,[r.sensor,result.types[r.sensorIndex]||'—',small(r.lower),small(r.upper),small(r.width),r.method,r.bins,fmt(r.entropy,5)]);
  }
  function render(){
    const r=result,n=r.modelCount,last=r.steps.at(-1),h=last?.entropy??0,groups=last?.groups??1;
    el('results').hidden=false;el('jump-results').hidden=false;el('result-status').textContent=(mode==='example'?(activeExample==='beam'?'Theoretical beam (2021)':'Synthetic example'):'Your uploaded data')+' · '+r.caseNames.join(' · ')+(r.settings.uncertaintyScenario?' · Scenario: '+r.settings.uncertaintyScenario:'');
    el('metric-models').textContent=number(n);el('metric-sensors').textContent=number(r.sensors.length);
    el('metric-cases').textContent=r.caseNames.length+' load test'+(r.caseNames.length===1?'':'s');
    el('metric-entropy').textContent=fmt(h)+' bits';el('metric-bound').textContent=r.maxEntropy?fmt(h/r.maxEntropy*100,1)+'% of '+fmt(r.maxEntropy)+' bits':'Theoretical maximum: 0 bits';
    el('metric-selected').textContent=r.steps.length+' / '+r.settings.budget;
    el('metric-groups').textContent=number(groups)+' distinct groups';
    el('metric-time').textContent=fmt(r.timing.totalSeconds)+' s';el('metric-rank-time').textContent=fmt(r.timing.rankingSeconds)+' s ranking';
    selectOptions('entropy-case',[['all','All tests · joint per sensor'],...r.caseNames.map((s,i)=>[String(i),s])]);
    selectOptions('detail-case',r.caseNames.map((s,i)=>[String(i),s]));
    renderEntropy();Charts.jointChart(el('joint-chart'),r);renderRadar();renderChannels();
    const table=el('ranking-rows');table.replaceChildren();
    for(const d of r.steps)appendRow(table,[d.step,r.sensors[d.sensorIndex],r.types[d.sensorIndex]||'—',fmt(r.single[d.sensorIndex].entropy,4),fmt(d.entropy,4),fmt(d.gain,4),number(d.groups),number(d.ambiguous),fmt(d.seconds,4)]);
    const plateau=r.steps.filter(x=>x.gain<=1e-12).length;
    el('ranking-note').textContent=plateau?plateau+' selected sensor'+(plateau===1?' adds':'s add')+' no further information (the cumulative entropy has plateaued).':r.steps.length<r.settings.budget?'Ranking stopped when no further information could be gained.':'The sensor-count limit has been reached.';
    const times=el('timing-rows');times.replaceChildren();
    for(const [name,sec] of [['Reading inputs',r.timing.inputSeconds],['Combining uncertainties',r.timing.uncertaintySeconds],['Binning and preparing partitions',r.timing.preparationSeconds],['Hierarchical ranking',r.timing.rankingSeconds],['Total analysis',r.timing.analysisSeconds],['Total including input',r.timing.totalSeconds]])appendRow(times,[name,fmt(sec,5)]);
  }
  function filesForResult(){
    const r=result;
    const single=[['sensor_index','sensor','sensor_type','entropy_bits','occupied_groups'],...r.single.map(s=>[s.sensorIndex+1,label(s.sensor),label(s.type),s.entropy,s.groups])];
    const channel=[['sensor','sensor_type','load_case','uncertainty_lower','uncertainty_upper','interval_width','uncertainty_method','minimum_prediction','maximum_prediction','occupied_bins','entropy_bits'],
      ...r.channel.map(s=>[label(s.sensor),label(r.types[s.sensorIndex]),label(s.loadCase),s.lower,s.upper,s.width,s.method,s.min,s.max,s.bins,s.entropy])];
    const ranking=[['step','sensor_index','sensor','sensor_type','joint_entropy_bits','gain_bits','groups','largest_group','smallest_group','ambiguous_models','wall_seconds'],
      ...r.steps.map(s=>[s.step,s.sensorIndex+1,label(r.sensors[s.sensorIndex]),label(r.types[s.sensorIndex]),s.entropy,s.gain,s.groups,s.largest,s.smallest,s.ambiguous,s.seconds])];
    const candidates=[['step','sensor_index','sensor','joint_entropy_bits'],...r.candidates.flatMap((a,i)=>a.map(s=>[i+1,s.sensorIndex+1,label(r.sensors[s.sensorIndex]),s.entropy]))];
    const timing=[['stage','wall_seconds'],...Object.entries(r.timing)];
    const meta={models:r.modelCount,sensors:r.sensors.length,loadCases:r.caseNames,settings:r.settings,theoreticalMaximumBits:r.maxEntropy};
    return {'sensor_entropy.csv':IO.csv(single),'channel_entropy.csv':IO.csv(channel),'hierarchical_entropy.csv':IO.csv(ranking),
      'candidate_joint_entropy.csv':IO.csv(candidates),'computational_time.csv':IO.csv(timing),'metadata.json':JSON.stringify(meta,null,2)+'\n'};
  }
  function download(name,content,type='text/csv;charset=utf-8'){
    const blob=content instanceof Blob?content:new Blob([content],{type}),href=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=href;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),30000);
  }
  // Store-only ZIP export. Each entry has CRC-32 and a central directory record.
  function zipFiles(files){
    const encoder=new TextEncoder(),pieces=[],central=[];let offset=0,size=0;
    const crc32=data=>{let crc=~0;for(const byte of data){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (~crc)>>>0;};
    const header=(len,write)=>{const b=new Uint8Array(len),v=new DataView(b.buffer);write(v);return b;};
    for(const [name,content] of Object.entries(files)){
      const filename=encoder.encode(name),data=encoder.encode(content),crc=crc32(data);
      const local=header(30,v=>{v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,filename.length,true);});
      const ch=header(46,v=>{v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint16(8,0x800,true);v.setUint32(16,crc,true);v.setUint32(20,data.length,true);v.setUint32(24,data.length,true);v.setUint16(28,filename.length,true);v.setUint32(42,offset,true);});
      pieces.push(local,filename,data);central.push(ch,filename);offset+=local.length+filename.length+data.length;size+=ch.length+filename.length;
    }
    const end=header(22,v=>{v.setUint32(0,0x06054b50,true);v.setUint16(8,Object.keys(files).length,true);v.setUint16(10,Object.keys(files).length,true);v.setUint32(12,size,true);v.setUint32(16,offset,true);});
    return new Blob([...pieces,...central,end],{type:'application/zip'});
  }
  el('download-templates').onclick=()=>download('sensor-placement-excel-templates.zip',SensorPlacementTemplates.studyTemplatePack(),'application/zip');
  el('download-legacy-templates').onclick=()=>download('sensor-placement-legacy-templates.zip',SensorPlacementTemplates.templatePack(),'application/zip');
  el('download-template').onclick=()=>{const name=el('template-file').value;download(name,(SensorPlacementTemplates.studyTemplateFiles()[name]||SensorPlacementTemplates.templateFiles()[name]),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');};
  el('download-example').onclick=()=>{
    if(el('example').value==='beam'){download('theoretical-beam-2021.zip',Beam.pack(),'application/zip');return;}
    const x=exampleData(el('example').value),files=Object.fromEntries(x.predictions.map(p=>[p.name+'.csv',IO.csv(p.rows)]));
    files['uncertainties.csv']=IO.csv(x.uncertainties);
    download('sensor-placement-example.zip',zipFiles(files),'application/zip');
  };
  el('load-example').onclick=()=>{
    stopRun();mode='example';activeExample=el('example').value;activeBeamScenario=el('beam-scenario').value;
    ['prediction','uncertainty','parameters','budget'].forEach(id=>el(id).value='');
    setStudyOptions([]);updatePairing();run();
  };
  el('example').onchange=updateExampleOptions;
  el('beam-scenario').onchange=()=>{if(mode==='example'&&activeExample==='beam'&&el('example').value==='beam'){activeBeamScenario=el('beam-scenario').value;run();}};
  el('input-mode').onchange=()=>{stopRun();clearResult();updateInputMode();updatePairing();inspectScenarios();};
  el('study-scenario').onchange=()=>{if(mode==='files'){stopRun();clearResult();}};
  for(const id of ['prediction','uncertainty','parameters'])el(id).onchange=()=>{stopRun();mode='files';clearResult();updatePairing();if(id==='prediction')inspectScenarios();};
  for(const id of ['format','header-row','model-id','prediction-sheet','uncertainty-sheet','model-rows','measurement-rows','model-normal-rows','measurement-normal-rows','blocks','budget','confidence','method','sidak','samples','seed','tie','stop'])
    el(id).addEventListener('change',()=>{stopRun();clearResult();});
  el('cancel').onclick=()=>{stopRun();el('error').hidden=false;el('error').textContent='Analysis cancelled. You can change the settings and run again.';};
  el('run').onclick=run;
  el('entropy-case').onchange=renderEntropy;el('entropy-order').onchange=renderEntropy;el('entropy-orientation').onchange=renderEntropy;
  el('radar-limit').onchange=renderRadar;el('radar-basis').onchange=renderRadar;el('detail-case').onchange=renderChannels;
  el('export-all').onclick=()=>{if(result)download('sensor-placement-results.zip',zipFiles(filesForResult()),'application/zip');};
  for(const [id,file] of Object.entries({'export-ranking':'hierarchical_entropy.csv','export-single':'sensor_entropy.csv','export-channels':'channel_entropy.csv','export-candidates':'candidate_joint_entropy.csv','export-timing':'computational_time.csv'}))
    el(id).onclick=()=>{if(result)download(file,filesForResult()[file]);};
  document.querySelectorAll('[data-chart]').forEach(button=>button.onclick=()=>{
    const svg=el(button.dataset.chart).querySelector('svg');if(svg)download(button.dataset.chart+'.svg',new XMLSerializer().serializeToString(svg),'image/svg+xml');
  });
  updateInputMode();updateExampleOptions();updatePairing();run();
})();
