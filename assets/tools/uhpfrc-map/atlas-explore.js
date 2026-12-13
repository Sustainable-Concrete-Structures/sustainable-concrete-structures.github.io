'use strict';
// Selected projects are independent of the shared filters. Public Atlas IDs
// keep comparisons reproducible when the register is sorted or filtered.
const comparisonLimit=4;
let comparison=[];
const benchFields=['type','role','length','width','volume','range'];
const benchDefaults={type:'road',role:'strengthening',length:'50',width:'9',volume:'',range:'double'};
const preciseNumber=new Intl.NumberFormat('en-CH',{maximumFractionDigits:4});
function exploreNumber(value){
  return Number.isFinite(value)?preciseNumber.format(value):'—';
}
function readExploreUrl(u){
  const ids=(u.searchParams.get('compare')||'').split(',');
  comparison=[...new Set(ids.filter(id=>/^\d+$/.test(id)).map(id=>index.get(id)).filter(Boolean))].slice(0,comparisonLimit);
  $('heat-mode').value=u.searchParams.get('heat')||'count';
  if(!$('heat-mode').value)$('heat-mode').value='count';
  for(const key of benchFields){
    const input=$('bench-'+key);
    const value=u.searchParams.get('bench-'+key)??benchDefaults[key];
    input.value=value;
    if(input.tagName==='SELECT' && input.selectedIndex<0)input.value=benchDefaults[key];
  }
}
function writeExploreUrl(u){
  if(comparison.length)u.searchParams.set('compare',comparison.map(p=>p.atlasId).join(','));
  if($('heat-mode').value!=='count')u.searchParams.set('heat',$('heat-mode').value);
  for(const key of benchFields){
    const value=$('bench-'+key).value;
    if(value!==benchDefaults[key])u.searchParams.set('bench-'+key,value);
  }
}
function compareButton(p){
  const button=el('button','pick-project');
  button.type='button';
  button.dataset.pick=p.atlasId;
  button.onclick=()=>toggleCompare(p);
  setCompareButton(button,p);
  return button;
}
function setCompareButton(button,p){
  const picked=comparison.includes(p);
  button.disabled=!picked&&comparison.length>=comparisonLimit;
  button.setAttribute('aria-pressed',String(picked));
  button.textContent=picked?'✓ Selected':button.disabled?'Limit reached':'+ Compare';
  button.title=button.disabled?'Remove a project to add another':picked?'Remove from comparison':'Add to comparison';
  button.setAttribute('aria-label',button.title+' · '+p.name);
}
function updateCompareControls(){
  const n=comparison.length;
  for(const btn of document.querySelectorAll('[data-pick]'))setCompareButton(btn,index.get(btn.dataset.pick));
  $('tab-compare').textContent=n?'Compare ('+n+')':'Compare';
  $('compare-tray').hidden=!n||(!profileId&&['compare','documentation','lca'].includes(activeView));
  $('tray-summary').textContent=n+' of '+comparisonLimit+' selected';
}
function toggleCompare(p){
  if(comparison.includes(p))comparison=comparison.filter(x=>x!==p);
  else if(comparison.length<comparisonLimit)comparison.push(p);
  else return;
  updateCompareControls();
  if(activeView==='compare'&&!profileId)renderComparison();
  syncUrl();
}
function updatePicker(){
  const q=$('compare-query').value.trim(),tokens=searchWords(q);
  const number=q.match(/^(?:(?:atlas\s*)?id\s*)?#?(\d+)$/i);
  const choices=records.filter(p=>!comparison.includes(p)&&(number?p.atlasId===Number(number[1]):
    tokens.every(word=>searchTokens.get(p.id).some(t=>t.startsWith(word))))).sort((a,b)=>a.name.localeCompare(b.name));
  const select=$('compare-choice'),full=comparison.length===comparisonLimit;
  select.replaceChildren();
  if(full||!choices.length)select.append(option('',full?'Four projects selected':'No matching projects'));
  else for(const p of choices)select.append(option(p.atlasId,p.name+' · '+[p.canton,p.interventionYear,'#'+p.atlasId].filter(Boolean).join(' · ')));
  select.disabled=full||!choices.length;
  $('compare-query').disabled=full;
  $('compare-add').disabled=select.disabled;
  $('compare-status').textContent=comparison.length+' of 4 selected. '+(full?'Remove a project to add another.':choices.length+' available matches.');
}
function compareFields(p){
  const h=atlasStructureHistory(p),g=atlasBridgeGeometry(p.id)||{},m=ATLAS_PROJECT_METRICS[p.id]||{};
  const date=y=>y?(h.estimatedYear?'≈':'')+y:'—';
  return [
    ['Structure',byType[p.type].name],['Intervention',interventionOf(p).name],
    ['Location',locationText(p)],['Construction',date(h.constructionYear)],['Intervention year',date(h.interventionYear)],
    ['Length (m)',exploreNumber(g.length)],['Width (m)',exploreNumber(g.width)],['Max. span (m)',exploreNumber(h.maxSpan)],
    ['Area (m²)',exploreNumber(g.area)],['UHPFRC volume',volumeLabel(p)],['Reported thickness',p.details.thickness],
    ['Equivalent deck layer (mm)',fmtOrDash(atlasDeckThickness(p)?.mm)],
    ['GWP (kg CO₂e/m²)',fmtOrDash(m.lca?.value)],['Total cost (CHF/m²)',fmtOrDash(m.total?.value)],
    ['Application',p.details.application.join(', ')],['Material',[p.details.materialClass,p.details.product].filter(Boolean).join(' · ')],
    ['Supplier',p.details.supplier],['Dimensions',g.basis],['Emissions scope',m.lca?.scope],['Cost scope',m.total?.scope]
  ];
}
function fmtOrDash(x){return Number.isFinite(x)?fmt(x):'—'}
function renderComparison(){
  updatePicker();
  const table=$('compare-table'),n=comparison.length;
  $('compare-clear').disabled=$('compare-export').disabled=!n;
  $('compare-empty').hidden=!!n;
  $('compare-wrap').hidden=$('compare-note').hidden=!n;
  table.replaceChildren();
  if(!n)return;
  table.style.setProperty('--projects',n);
  const top=table.createTHead().insertRow();
  top.append(el('th','','Project'));
  for(const p of comparison){
    const th=el('th','compare-project');
    th.scope='col';
    const remove=el('button','text-button','Remove');
    remove.setAttribute('aria-label','Remove '+p.name);
    remove.onclick=()=>{toggleCompare(p);$('compare-query').focus({preventScroll:true})};
    const tools=el('div','compare-tools');
    tools.append(el('span','small',atlasIdLabel(p)),remove);
    th.append(tools,photoBox(p),makeLink(p,p.name));
    top.append(th);
  }
  const body=table.createTBody(),columns=comparison.map(compareFields);
  columns[0].forEach(([name],i)=>{
    const row=body.insertRow(),th=el('th','',name);
    th.scope='row';row.append(th);
    for(const column of columns)row.append(el('td','',column[i][1]||'—'));
  });
}

// Keep five mutually exclusive functions here so each cell maps to a single
// register filter. Existing charts merge combined work with strengthening.
function heatCells(rows){
  const cells=new Map();
  for(const type of TYPES)for(const role of INTERVENTIONS)cells.set(type.id+'/'+role.id,[]);
  for(const p of rows)cells.get(p.type+'/'+interventionOf(p).id).push(p);
  return cells;
}
function openHeatCell(type,role){
  $('structure').value=type;
  $('intervention').value=role;
  activeView='list';
  refresh(false);syncUrl(true);
  $('tab-list').focus({preventScroll:true});
  $('view-list').scrollIntoView({block:'start'});
}
function renderHeatmap(rows){
  const table=$('atlas-heat'),mode=$('heat-mode').value,cells=heatCells(rows);
  const value=(group,total)=>mode==='count'?group.length:mode==='share'?
    (total?100*group.length/total:null):group.some(hasVolume)?sumVolume(group):null;
  const display=x=>x==null?'—':fmt(x)+(mode==='share'?'%':'');
  const groups=TYPES.map(type=>{
    const row=INTERVENTIONS.map(role=>cells.get(type.id+'/'+role.id));
    const all=row.flat();
    return {type,row,all,values:row.map(group=>value(group,all.length))};
  });
  const max=mode==='share'?100:Math.max(0,...groups.flatMap(d=>d.values).filter(Number.isFinite));
  table.replaceChildren();
  const head=table.createTHead().insertRow();
  for(const label of ['Structure','Strengthening only','Protection only','Strengthening + protection','New construction','Not classified','Total']){
    const th=el('th','',label);th.scope='col';head.append(th);
  }
  const body=table.createTBody();
  for(const {type,row,all,values} of groups){
    const tr=body.insertRow(),label=el('th');
    label.scope='row';label.append(dot(type),document.createTextNode(type.name));tr.append(label);
    row.forEach((projects,i)=>{
      const x=values[i],td=tr.insertCell(),role=INTERVENTIONS[i];
      if(!projects.length){td.textContent=display(x);td.className='heat-empty';return}
      const btn=el('button','heat-cell',display(x));
      btn.dataset.cell=type.id+'-'+role.id;
      const intensity=max&&x!=null?Math.sqrt(x/max):0;
      const rgb=[237,246,242].map((v,j)=>Math.round(v+([9,93,82][j]-v)*intensity));
      btn.style.backgroundColor='rgb('+rgb.join(',')+')';
      btn.style.color=intensity>0.65?'white':'#102e2a';
      const unit=mode==='volume'?' m³':'';
      const desc=type.name+' · '+(role.id==='strengthening'?'Strengthening only':role.name)+' · '+(x==null?'No volume reported':display(x)+unit)+' · '+projects.length+' applications, '+projects.filter(hasVolume).length+' with volume';
      btn.title=desc;btn.setAttribute('aria-label','Open register · '+desc);
      btn.onclick=()=>openHeatCell(type.id,role.id);
      td.append(btn);
    });
    tr.append(el('td','heat-total',display(value(all,all.length))));
  }
  const foot=table.createTFoot().insertRow();
  foot.append(el('th','','All structures'));
  for(const role of INTERVENTIONS)foot.append(el('td','',display(value(rows.filter(p=>interventionOf(p).id===role.id),rows.length))));
  foot.append(el('td','',display(value(rows,rows.length))));
  $('heat-range').textContent='0 – '+display(max)+(mode==='volume'?' m³':'');
  $('heat-note').textContent=(!rows.length?'No applications match these filters. ':rows.length+' applications including undated records. ')+
    (mode==='volume'?rows.filter(hasVolume).length+' with volume, including estimates and grouped totals. A dash means no volume data.':
    mode==='share'?'Percentages use each row total. The last row uses all selected applications.':'Colour intensity is relative to the largest cell.');
}

// Use the same evidence rules as the existing deck thickness and LCA charts.
// Never back-calculate an area from a volume or assume a missing value is zero.
function benchmarkPeers(type,role,area,range){
  const [low,high]=range==='near'?[0.75,1.25]:range==='double'?[0.5,2]:[0,Infinity];
  const candidates=records.filter(p=>p.type===type&&(!role||statisticsInterventionOf(p)===role));
  const eligible=candidates.filter(p=>{
    const g=atlasBridgeGeometry(p.id);
    return Number.isFinite(g?.area)&&g.area>0&&!/upper bound/i.test(g.basis||'');
  });
  const matches=eligible.filter(p=>{
    const a=atlasBridgeGeometry(p.id).area;
    return a>=low*area&&a<=high*area;
  });
  const evidence=strengtheningEvidence(matches);
  const rates=key=>new Map(evidence[key].map(d=>[d.p.id,d.value]));
  const carbon=rates('carbon'),cost=rates('cost');
  const peers=matches.map(p=>{
    const a=atlasBridgeGeometry(p.id).area;
    return {p,area:a,difference:(a-area)/area,layer:atlasDeckThickness(p)?.mm,carbon:carbon.get(p.id),cost:cost.get(p.id)};
  }).sort((a,b)=>Math.abs(a.difference)-Math.abs(b.difference)||a.p.atlasId-b.p.atlasId);
  return {peers,eligible:eligible.length,total:candidates.length};
}
function benchmarkSummary(peers,key){
  const values=peers.map(d=>d[key]).filter(Number.isFinite).sort((a,b)=>a-b);
  return {n:values.length,median:values.length>=3?quantile(values,0.5):null};
}
function renderBenchmark(){
  const input=key=>$('bench-'+key);
  const length=input('length').valueAsNumber,width=input('width').valueAsNumber;
  const volume=input('volume').valueAsNumber,area=length*width;
  const status=$('bench-status'),results=$('bench-results'),body=$('bench-rows'),summary=$('bench-summary');
  results.hidden=true;body.replaceChildren();summary.replaceChildren();
  $('bench-export').onclick=null;
  if(!(length>0&&width>0&&Number.isFinite(area)&&area>0)){
    status.textContent='Enter a positive length and width in metres.';return;
  }
  if(input('volume').validity.badInput||input('volume').value!==''&&!(volume>0&&Number.isFinite(1000*volume/area))){
    status.textContent='Enter a positive deck layer volume or leave it blank.';return;
  }
  const {peers,eligible,total}=benchmarkPeers(input('type').value,input('role').value,area,input('range').value);
  status.textContent=peers.length+' matches for '+exploreNumber(area)+' m². '+eligible+' of '+total+' applications in this group have an eligible area.';
  if(!peers.length){
    status.textContent+=eligible?' Try a wider area range.':' Try another structure or intervention.';
    return;
  }
  results.hidden=false;
  const ownLayer=Number.isFinite(volume)?1000*volume/area:null;
  function stat(label,main,note){
    const block=el('div');
    block.append(el('span','',label),el('strong','',main),el('small','',note));summary.append(block);
  }
  stat('Your deck',exploreNumber(area)+' m²',ownLayer==null?'Enter volume to compare thickness':fmt(ownLayer)+' mm equivalent layer');
  for(const [key,label,unit] of [['area','Median deck','m²'],['layer','Median layer','mm'],['carbon','Median GWP','kg CO₂e/m²'],['cost','Median cost','CHF/m²']]){
    const {n,median}=benchmarkSummary(peers,key);
    let note=n+' of '+peers.length+' matches';
    if(median==null)note+=n?' · fewer than 3 values':' · no data';
    else if(key==='layer'&&ownLayer!=null){
      const diff=100*(ownLayer/median-1);
      note+=' · yours '+(diff>0?'+':'')+fmt(diff)+'%';
    }
    stat(label,median==null?'—':fmt(median)+' '+unit,note);
  }
  const max=Math.max(area,...peers.map(d=>d.area));
  for(const d of peers){
    const tr=body.insertRow(),p=d.p,name=tr.insertCell();
    name.append(makeLink(p,p.name),el('div','small',[p.canton,p.interventionYear,interventionOf(p).name].filter(Boolean).join(' · ')));
    const size=tr.insertCell(),bar=el('div','bench-bar'),fill=el('i'),target=el('b');
    fill.style.width=100*d.area/max+'%';target.style.left=100*area/max+'%';
    bar.setAttribute('aria-hidden','true');bar.append(fill,target);
    size.append(document.createTextNode(exploreNumber(d.area)),bar);
    size.title=atlasBridgeGeometry(p.id).basis||'';
    tr.insertCell().textContent=(d.difference>0?'+':'')+fmt(100*d.difference)+'%';
    for(const key of ['layer','carbon','cost'])tr.insertCell().textContent=fmtOrDash(d[key]);
    tr.insertCell().append(compareButton(p));
  }
  $('bench-export').onclick=()=>downloadAtlasExcel(peers.map(d=>d.p),'-benchmark');
}
function initExplore(){
  $('tray-open').onclick=()=>{
    switchView('compare');$('tab-compare').focus({preventScroll:true});
    $('tab-compare').scrollIntoView({block:'start'});
  };
  $('compare-query').oninput=updatePicker;
  $('compare-query').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('compare-add').click()};
  $('compare-add').onclick=()=>{
    const p=index.get($('compare-choice').value);
    if(p){$('compare-query').value='';toggleCompare(p)}
  };
  $('compare-example').onclick=()=>{
    comparison=['CH-085','CH-307','CH-375'].map(id=>index.get(id)).filter(Boolean);
    $('compare-query').value='';renderComparison();updateCompareControls();syncUrl();
  };
  $('compare-export').onclick=()=>downloadAtlasExcel(comparison,'-comparison');
  $('compare-clear').onclick=()=>{
    comparison=[];$('compare-query').value='';renderComparison();updateCompareControls();syncUrl();
  };
  $('heat-mode').onchange=()=>{renderHeatmap(current);syncUrl()};
  $('bench-inputs').oninput=()=>{renderBenchmark();syncUrl()};
  $('bench-reset').onclick=()=>{
    for(const key of benchFields)$('bench-'+key).value=benchDefaults[key];
    renderBenchmark();syncUrl();
  };
}
