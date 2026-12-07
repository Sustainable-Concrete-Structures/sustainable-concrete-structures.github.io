'use strict';
const TYPES=[
 {id:'road',name:'Road bridges & infrastructure',short:'Road',color:'#e43d3d'},
 {id:'rail',name:'Railway bridges & infrastructure',short:'Rail',color:'#26aaa5'},
 {id:'footbridge',name:'Footbridges',short:'Footbridges',color:'#286f87'},
 {id:'building',name:'Buildings',short:'Buildings',color:'#a84946'},
 {id:'other',name:'Other',short:'Other',color:'#858b89'}
];
const byType=Object.fromEntries(TYPES.map(t=>[t.id,t]));
const INTERVENTIONS=[
 {id:'strengthening',name:'Strengthening',short:'Strengthening',color:'#be5b18'},
 {id:'protection',name:'Protective layer',short:'Protection',color:'#2773a6'},
 {id:'both',name:'Strengthening + protection',short:'Both',color:'#008773'},
 {id:'new',name:'New construction',short:'New construction',color:'#8655a3'},
 {id:'unknown',name:'Not classified',short:'Not classified',color:'#aab2b5'}
];
const byIntervention=Object.fromEntries(INTERVENTIONS.map(t=>[t.id,t]));
const interventionOf=p=>byIntervention[p.intervention]||byIntervention.unknown;
const $=id=>document.getElementById(id);
const nf=new Intl.NumberFormat('en-CH',{maximumFractionDigits:1});
const fmt=x=>nf.format(x);
const hasVolume=p=>Number.isFinite(p.volume);
const hasLocation=p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon);
const sumVolume=rows=>rows.reduce((s,p)=>s+(hasVolume(p)?p.volume:0),0);
const years=Array.from({length:Math.max(...PROJECTS.map(p=>p.year||0))-2003+1},(_,i)=>2003+i);
const NS='http://www.w3.org/2000/svg';
function svgEl(tag,attrs={},text){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function dot(t){const e=el('span','dot');e.style.background=t.color;return e}
function option(value,label){const e=el('option','',label);e.value=value;return e}
const cantonNames={AG:'Aargau',AI:'Appenzell Innerrhoden',AR:'Appenzell Ausserrhoden',BE:'Bern',BL:'Basel-Landschaft',BS:'Basel-Stadt',FR:'Fribourg',GE:'Geneva',GL:'Glarus',GR:'Graubünden',JU:'Jura',LU:'Lucerne',NE:'Neuchâtel',NW:'Nidwalden',OW:'Obwalden',SG:'St. Gallen',SH:'Schaffhausen',SO:'Solothurn',SZ:'Schwyz',TG:'Thurgau',TI:'Ticino',UR:'Uri',VD:'Vaud',VS:'Valais',ZG:'Zug',ZH:'Zurich'};
/* Only include photographs available in this published release. */
ATLAS_DETAILS['CH-244'].photos=ATLAS_DETAILS['CH-244'].photos.filter(photo=>photo.src!=='photos/taverne-2.jpg');
const records=PROJECTS.map(p=>({...p,details:ATLAS_DETAILS[p.id]||{photos:[],references:[],application:[],provenance:[]},intervention:ATLAS_DETAILS[p.id]?.intervention||p.intervention||'unknown'}));
const index=new Map(records.map(p=>[p.id,p]));
const grouping=()=>$('group-by').value==='intervention'?INTERVENTIONS:TYPES;
let current=[],annual=[],selected=null,activeView='map',sort='photo',pages={grid:0,list:0},profileId=null;
function projectPoint(lat,lon){return [(lon-5.8)*220+20,(47.85-lat)*320+18]}
function pathFor(polygons){return polygons.map(poly=>poly.map(ring=>ring.map(([lon,lat],i)=>{const [x,y]=projectPoint(lat,lon);return (i?'L':'M')+x.toFixed(2)+','+y.toFixed(2)}).join(' ')+'Z').join(' ')).join(' ')}
for(const c of CANTONS){const path=svgEl('path',{d:pathFor(c.polygons),class:'canton','data-canton':c.canton});path.append(svgEl('title',{},cantonNames[c.canton]||c.canton));$('boundaries').append(path)}
const cities=[['Geneva',46.204,6.143],['Lausanne',46.52,6.63],['Neuchâtel',46.99,6.93],['Bern',46.948,7.447],['Basel',47.56,7.59],['Zurich',47.38,8.54],['Lucerne',47.05,8.31],['St. Gallen',47.42,9.37],['Chur',46.85,9.53],['Sion',46.23,7.36],['Lugano',46.00,8.95],['Fribourg',46.80,7.15],['Bellinzona',46.19,9.02]];
for(const [name,lat,lon] of cities){const [x,y]=projectPoint(lat,lon);$('labels').append(svgEl('text',{x:x+8,y:y-9,class:'city-label'},name))}
for(const [name,lat,lon] of [['FRANCE',46.85,6.02],['GERMANY',47.77,8.0],['ITALY',45.87,9.55],['AUSTRIA',47.32,10.14]]){const [x,y]=projectPoint(lat,lon);$('labels').append(svgEl('text',{x,y,class:'country-label','text-anchor':'middle'},name))}
function renderSummary(rows){const n=rows.length,v=rows.filter(hasVolume).length,m=rows.filter(hasLocation).length,types=new Set(rows.map(p=>p.type)).size,dated=rows.filter(p=>p.year!==null).map(p=>p.year);
 $('total-count').textContent=fmt(n);$('total-volume').textContent=v?fmt(sumVolume(rows))+' m³':'—';$('mapped-count').textContent=fmt(m);$('photo-count').textContent=rows.filter(p=>p.details.photos.length).length;
 $('period').textContent=dated.length?Math.min(...dated)+'–'+Math.max(...dated)+(n-dated.length?' · '+(n-dated.length)+' undated':''):'No dated records';
 $('volume-coverage').textContent=v+' / '+n+' reported'+(n?' ('+(100*v/n).toFixed(0)+'%)':'');$('map-coverage').textContent=rows.filter(p=>hasLocation(p)&&p.approximate).length+' approximate · '+(n-m)+' without coordinates';
 function breakdown(id,categories,getCategory){const body=$(id);body.replaceChildren();
  for(const t of categories){const k=rows.filter(p=>getCategory(p)===t.id).length,r=el('div','break-row'),l=el('div','break-label'),s=el('span','');s.append(dot(t),document.createTextNode(t.name));l.append(s,el('b','',k+' · '+(n?(100*k/n).toFixed(1):'0.0')+'%'));const tr=el('div','bar-track'),f=el('div','bar-fill');f.style.width=(n?100*k/n:0)+'%';f.style.background=t.color;tr.append(f);r.append(l,tr);body.append(r)}
 }
 breakdown('breakdown',TYPES,p=>p.type);
 breakdown('intervention-breakdown',INTERVENTIONS,p=>interventionOf(p).id);

}
function groupStats(rows,categories,getCategory){return categories.map(t=>{const list=rows.filter(p=>getCategory(p)===t.id);return {count:list.length,volume:sumVolume(list),known:list.filter(hasVolume).length}})}
function summarize(rows){return years.map(year=>{const list=rows.filter(p=>p.year===year);return {year,count:list.length,known:list.filter(hasVolume).length,volume:sumVolume(list),byType:groupStats(list,TYPES,p=>p.type),byIntervention:groupStats(list,INTERVENTIONS,p=>interventionOf(p).id)}})}
function niceMax(value){if(value<=0)return 1;const pow=10**Math.floor(Math.log10(value)),scaled=value/pow;return (scaled<=1?1:scaled<=2?2:scaled<=5?5:10)*pow}
function chart(id,stats,key){
 const s=$(id);s.replaceChildren();const groups=grouping(),groupKey=$('group-by').value==='intervention'?'byIntervention':'byType';const w=1100,h=265,left=68,right=15,top=15,bottom=37,plotH=h-top-bottom,plotW=w-left-right,step=plotW/stats.length,barW=Math.min(step*.72,45),max=niceMax(Math.max(0,...stats.map(d=>d[key])));
 for(let i=0;i<=4;i++){const v=max*i/4,y=top+plotH*(1-i/4);s.append(svgEl('line',{x1:left,y1:y,x2:w-right,y2:y,class:'gridline'}),svgEl('text',{x:left-8,y:y+4,'text-anchor':'end'},fmt(v)))}
 stats.forEach((d,i)=>{const x=left+step*i+step/2;let y=top+plotH;
  d[groupKey].forEach((t,j)=>{const v=t[key];if(v>0){const hh=v/max*plotH;y-=hh;const r=svgEl('rect',{x:x-barW/2,y,width:barW,height:hh,fill:groups[j].color,rx:.7});r.append(svgEl('title',{},d.year+' · '+groups[j].name+': '+fmt(v)+(key==='volume'?' m³ ('+t.known+'/'+t.count+' volumes known)':' applications')));s.append(r)}});
  if(d.count>0&&key==='volume'&&d.known===0){const circ=svgEl('circle',{cx:x,cy:top+plotH-5,r:4,stroke:'#677875',fill:'none','stroke-width':1.4});circ.append(svgEl('title',{},d.year+': '+d.count+' applications, no volumes reported'));s.append(circ)}
  s.append(svgEl('text',{x,y:h-15,'text-anchor':'middle'},String(d.year)));
  if(d[key]>0)s.append(svgEl('text',{x,y:Math.max(top+1,y-4),'text-anchor':'middle','font-size':10},key==='count'?String(d[key]):Math.round(d[key]).toLocaleString('en-CH')));
 });
}

function roundedSavings(v){return fmt(Math.round(v))}
function savingMoney(v){return 'CHF '+roundedSavings(v)}
function savingAmount(v){return v>=1000000?fmt(v/1e6)+' million':roundedSavings(v)}
function renderSavings(rows){
  const total=atlasSavingsTotals(rows),groups=$('savings-group-table'),annualBody=$('savings-annual-table');
  $('savings-count').textContent=fmt(total.count);
  $('savings-coverage').textContent=fmt(total.known)+' / '+fmt(total.count)+' quantified';
  $('savings-area').textContent=total.known?roundedSavings(total.area)+' m²':'—';
  $('savings-area-note').textContent=total.documented+' documented areas · '+(total.known-total.documented)+' volume-derived';
  $('savings-carbon').textContent=total.known?roundedSavings(total.carbon)+' tCO₂e':'—';
  $('savings-cost').textContent=total.known?'CHF '+savingAmount(total.cost):'—';
  $('savings-note').textContent=total.missing+' bridge strengthening application(s) lack a reported positive volume or documented area. Only identified road, railway and pedestrian bridges are included; buildings and other infrastructure are excluded. These are model-based screening estimates, not verified project savings. Repeated interventions on the same bridge are not deduplicated.';
  groups.replaceChildren();
  for(const g of ATLAS_SAVINGS_GROUPS){
    const rr=rows.filter(p=>atlasSavings(p)?.scope===g.id),t=atlasSavingsTotals(rr),tr=el('tr','');
    const name=el('td','');name.append(el('b','',g.name),el('small','saving-scope-note',g.note));tr.append(name);
    for(const a of [t.known+' / '+t.count,t.known?roundedSavings(t.area):'—',t.known?roundedSavings(t.carbon):'—',t.known?savingMoney(t.cost):'—'])tr.append(el('td','',a));
    groups.append(tr);
  }
  const datasets=years.map(year=>({year,...atlasSavingsTotals(rows.filter(p=>p.year===year))}));
  const undated=atlasSavingsTotals(rows.filter(p=>p.year===null));
  annualBody.replaceChildren();
  for(const d of [...datasets.filter(x=>x.count>0),...(undated.count?[{year:'Unknown',...undated}]:[])]){
    const tr=el('tr','');for(const a of [d.year,d.known+' / '+d.count,d.known?roundedSavings(d.area):'—',d.known?roundedSavings(d.carbon):'—',d.known?savingMoney(d.cost):'—'])tr.append(el('td','',a));annualBody.append(tr);
  }
  if(!annualBody.children.length){const tr=el('tr','');const td=el('td','muted','No bridge strengthening applications in the selected inventory.');td.setAttribute('colspan','5');tr.append(td);annualBody.append(tr)}
  const s=$('savings-chart');s.replaceChildren();
  const w=1100,h=265,left=76,right=16,top=18,bottom=42,plotH=h-top-bottom,plotW=w-left-right,step=plotW/datasets.length,barW=Math.min(step*.72,43),max=niceMax(Math.max(0,...datasets.map(d=>d.carbon)));
  for(let i=0;i<=4;i++){const v=max*i/4,y=top+plotH*(1-i/4);s.append(svgEl('line',{x1:left,y1:y,x2:w-right,y2:y,class:'gridline'}),svgEl('text',{x:left-8,y:y+4,'text-anchor':'end'},fmt(v)))}
  datasets.forEach((d,i)=>{const x=left+step*i+step/2,y=top+plotH;if(d.known&&d.carbon>0){const hh=d.carbon/max*plotH,r=svgEl('rect',{x:x-barW/2,y:y-hh,width:barW,height:hh,fill:'#347a71',rx:1});r.append(svgEl('title',{},d.year+' · '+roundedSavings(d.carbon)+' tCO₂e; '+savingMoney(d.cost)+'; '+d.known+'/'+d.count+' estimated'));s.append(r)}else if(d.count){const r=svgEl('circle',{cx:x,cy:y-5,r:4,stroke:'#677875',fill:'none','stroke-width':1.4});r.append(svgEl('title',{},d.year+' · no usable area or volume'));s.append(r)}s.append(svgEl('text',{x,y:h-15,'text-anchor':'middle'},String(d.year)))});
}
function savingsProfile(p){
  const t=atlasSavings(p);if(!t)return null;
  const panel=el('section','profile-savings');panel.append(el('h3','','Indicative avoided replacement'));
  if(t.area===null){panel.append(el('p','muted','No quantitative estimate: neither positive UHPFRC volume nor documented deck area available.'))}
  else{
    const g=ATLAS_SAVINGS_GROUPS.find(x=>x.id===t.scope);
    panel.append(factGrid([['Screening scope',g.name],['Estimated / documented surface',fmt(t.area)+' m²'],['Avoided carbon',roundedSavings(t.carbon)+' tCO₂e'],['Avoided construction cost',savingMoney(t.cost)]]),el('p','small',t.basis));
    if(t.source!==ATLAS_SAVINGS_MODEL.url)panel.append(external(t.source,'Area source ↗'));
    panel.append(el('p','small',g.note+'. These are scenario estimates, not observed project results. For a project-specific LCA or LCC, consult its publications.'));
  }
  panel.append(external(ATLAS_SAVINGS_MODEL.url,'Bertola, Küpfer & Brühwiler (2026) · Nature Communications ↗'));
  return panel;
}

function renderAnnual(rows){renderSavings(rows);const legend=$('chart-legend');legend.replaceChildren();for(const t of grouping()){const l=el('span','');l.append(dot(t),document.createTextNode(t.name));legend.append(l)}annual=summarize(rows);chart('count-chart',annual,'count');chart('volume-chart',annual,'volume');const table=$('annual-table');table.replaceChildren();
 for(const d of annual){const tr=el('tr','');for(const v of [d.year,d.count,d.known?fmt(d.volume):'—',d.known+' / '+d.count,d.count?(100*d.known/d.count).toFixed(0)+'%':'—'])tr.append(el('td','',v));table.append(tr)}
 const undated=rows.filter(p=>p.year===null),missing=rows.filter(p=>!hasVolume(p)).length;$('annual-note').textContent='Hollow markers in the volume chart indicate years with applications but no reported volume. '+undated.length+' undated application(s) excluded from annual charts; '+missing+' selected application(s) lack a volume. Zero-height bars do not imply zero national consumption.';
}
const fieldIds=['search','canton','structure','intervention','from','to','photos-only'];
const urlKeys={search:'q',canton:'canton',structure:'type',intervention:'intervention',from:'from',to:'to','photos-only':'photos'};
for(const c of Object.keys(cantonNames).sort())$('canton').append(option(c,c+' · '+cantonNames[c]));
for(const y of years){$('from').append(option(y,y));$('to').append(option(y,y))}
for(const t of TYPES)$('structure').append(option(t.id,t.name));
for(const t of INTERVENTIONS)$('intervention').append(option(t.id,t.name));
const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function filtered(){
 const q=normalize($('search').value).trim().split(/\s+/).filter(Boolean),from=+$('from').value,to=+$('to').value;
 return records.filter(p=>{
 const d=p.details,hay=normalize([p.name,p.id,p.place,p.canton,cantonNames[p.canton],p.note,p.interventionNote,d.archiveNote,d.projectAuthor,d.contractor,d.supplier,d.client,d.product,d.materialClass].filter(Boolean).join(' '));
 return q.every(w=>hay.includes(w))&&(!$('canton').value||p.canton===$('canton').value)&&(!$('structure').value||p.type===$('structure').value)&&(!$('intervention').value||p.intervention===$('intervention').value)&&(!from||(p.year!==null&&p.year>=from))&&(!to||(p.year!==null&&p.year<=to))&&(!$('photos-only').checked||d.photos.length);
 });
}
function urlFor(id=null){const u=new URL(location.href);u.search='';u.hash='';if(activeView!=='map')u.searchParams.set('view',activeView);for(const field of fieldIds){const v=field==='photos-only'?($('photos-only').checked?'1':''):$(field).value;if(v)u.searchParams.set(urlKeys[field],v)}if(sort!=='photo')u.searchParams.set('sort',sort);if(id)u.searchParams.set('project',id);return u}
function syncUrl(push=false){const u=urlFor(profileId);if(u.href!==location.href)history[push?'pushState':'replaceState']({},'',u)}
function readUrl(){const u=new URL(location.href),v=u.searchParams.get('view');activeView=['map','grid','list','statistics','lca'].includes(v)?v:'map';sort=['photo','year','name','volume'].includes(u.searchParams.get('sort'))?u.searchParams.get('sort'):'photo';for(const id of fieldIds){const v=u.searchParams.get(urlKeys[id])||'';if(id==='photos-only')$(id).checked=v==='1';else $(id).value=v}profileId=index.has(u.searchParams.get('project'))?u.searchParams.get('project'):null;$('sort-grid').value=$('sort-list').value=sort;pages={grid:0,list:0};selected=null;refresh(false);if(profileId)renderProfile(index.get(profileId));else showBrowser()}
function makeLink(p,label,cls=''){const a=el('a',cls,label);a.href=urlFor(p.id).href;a.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();openProfile(p)};return a}
function external(url,label){const a=el('a','',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function tag(p){const t=interventionOf(p),s=el('span','tag');s.append(dot(t),document.createTextNode(t.name));return s}
function locationText(p){return [p.place,p.canton].filter(Boolean).join(' · ')||'Location not documented'}
function yearText(p){return p.year??'Year unknown'}
const PHOTO_DISPLAY_CREDITS = {"Supplied Numa Bertola research archive (photographer not stated)":"Numa Bertola","P. Schiltz / 2021 review project archive":"P. Schiltz","Brühwiler et al. (2015; individual photographer not stated)":"Brühwiler et al. (2015)","INGPHI – project archive":"INGPHI","INGPHI project archive (individual photographer not stated)":"INGPHI","Element AG / supplied project archive":"Element AG","KIBAG / AHADUR project archive":"KIBAG / AHADUR","Supplied building project archive (photographer not stated)":"Project documentation","Edgar Kälin / supplied project archive":"Edgar Kälin","Supplied research archive (photographer not stated)":"Research documentation","Edgar Kälin / KIBAG project archive":"Edgar Kälin / KIBAG","Supplied Coop Fribourg-Sud archive (photographer not stated)":"Coop Fribourg-Sud project documentation","Numa Bertola presentation (photographer not stated)":"Numa Bertola (presentation)","Edgar Kälin, Eugen Brühwiler & Numa Bertola (publication; individual photographer not stated)":"Kälin, Brühwiler & Bertola (2025)","Müller-Steinag Element AG (project archive; individual photographer not stated)":"Müller-Steinag Element AG"};
function photoDisplayCredit(photo){return PHOTO_DISPLAY_CREDITS[photo.credit]||photo.credit||'Project documentation'}
function photoDisplayLicence(photo){return String(photo.licence||'').match(/^CC BY(?:-SA)? [0-9.]+/)?.[0]||''}
function photoDisplayCaption(photo){return String(photo.caption||'').replace(/\s*; credit (?:retained|as stated on slide|as shown on slide)\.?$/i,'.').replace(/\s*(?:Photographer\/organisation credit supplied with image|Credit supplied with image)\.$/i,'').trim()}
function photoBox(p,photo=p.details.photos[0],credit=true){const box=el('div','photo');const placeholder=()=>{box.replaceChildren();const h=el('div','placeholder');const icon=svgEl('svg',{viewBox:'0 0 48 48','aria-hidden':'true',fill:'none',stroke:'currentColor','stroke-width':1.4});icon.append(svgEl('rect',{x:5,y:8,width:38,height:32,rx:4}),svgEl('path',{d:'M5 34 L17 23 L25 29 L33 19 L43 30'}),svgEl('circle',{cx:17,cy:17,r:3}));h.append(icon,el('span','',photo?'Photograph unavailable':'No project photograph'));box.append(h)};
 if(!photo){placeholder();return box}const img=el('img','');img.alt=photo.caption+' — '+p.name;img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.onerror=placeholder;img.onload=()=>{if(img.naturalHeight>img.naturalWidth)img.classList.add('portrait')};img.src=photo.src;box.append(img);if(credit)box.append(el('span','photo-source-mini','Source: '+photoDisplayCredit(photo)));return box}
function showBrowser(){profileId=null;$('profile').hidden=true;$('atlas-browser').hidden=false;document.title='Swiss UHPFRC Atlas · Sustainable Concrete Structures Laboratory';renderActive()}
function switchView(v,push=true){activeView=v;if(v==='statistics'&&$('photos-only').checked){$('photos-only').checked=false;refresh(false)}showBrowser();if(push)syncUrl(true)}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
function renderActive(){
 document.querySelectorAll('[data-view]').forEach(b=>{const a=b.dataset.view===activeView;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a))});
 document.querySelector('.filter-panel').hidden=activeView==='lca';
 document.querySelector('.metrics').hidden=activeView==='lca';
 $('export-projects').hidden=activeView==='lca';
 for(const v of ['map','grid','list','statistics','lca'])$('view-'+v).hidden=v!==activeView;
 if(activeView==='map'){renderMap();renderPreview()}else if(activeView==='grid')renderGrid();else if(activeView==='list')renderList();else if(activeView==='statistics')renderAnnual(current);
}
function refresh(updateURL=true){current=filtered();pages={grid:0,list:0};if(selected&&!current.some(x=>x.id===selected.id))selected=null;renderSummary(current);$('filter-count').textContent=fmt(current.length)+' of '+fmt(records.length)+' applications'+($('photos-only').checked?' · photographs-only filter active':'');if(!profileId)renderActive();if(updateURL)syncUrl();}
for(const id of fieldIds)$(id).addEventListener(id==='search'?'input':'change',()=>{if(+$('from').value>+$('to').value&&$('from').value&&$('to').value){if(id==='from')$('to').value=$('from').value;else $('from').value=$('to').value}refresh()});
$('reset').onclick=()=>{for(const id of fieldIds){if(id==='photos-only')$(id).checked=false;else $(id).value=''}selected=null;resetMap();refresh()};
for(const id of ['sort-grid','sort-list'])$(id).onchange=()=>{sort=$(id).value;$('sort-grid').value=$('sort-list').value=sort;pages={grid:0,list:0};renderActive();syncUrl()};
$('group-by').onchange=()=>renderAnnual(current);
// Editorial photo ordering: landmark case studies from Bertola et al. (2021), DOI 10.3389/fbuil.2021.769686, the 2024 building review (hdl:10993/64819), and subsequent laboratory case studies. Unranked projects retain year/name ordering.
const photoPriorityIds = ["CH-010","CH-068","CH-016","CH-084","CH-083","CH-222","CH-244","CH-117","CH-145","CH-375","CH-307","CH-430","CH-046","CH-221","CH-202","CH-310","CH-305","CH-287","CH-411","CH-085","CH-071","CH-HIRSCH","CH-343","CH-192","CH-239","CH-GLUR","CH-MUEHL-ST","CH-141","CH-142","CH-143","CH-183","CH-184","CH-185"];
const photoPriority = new Map(photoPriorityIds.map((id,i)=>[id,i]));
function sorted(){return [...current].sort((a,b)=>{const byYear=(b.year??-1)-(a.year??-1),byName=a.name.localeCompare(b.name);if(sort==='name')return byName||byYear;if(sort==='volume')return (b.volume??-Infinity)-(a.volume??-Infinity)||byYear||byName;if(sort==='photo')return Number(!!b.details.photos.length)-Number(!!a.details.photos.length)||(a.details.photos.length&&b.details.photos.length ? (photoPriority.get(a.id) ?? photoPriorityIds.length)-(photoPriority.get(b.id) ?? photoPriorityIds.length) : 0)||byYear||byName;return byYear||byName})}
function paginate(rows,mode,size){const n=Math.max(1,Math.ceil(rows.length/size));pages[mode]=Math.min(pages[mode],n-1);const panel=$(mode+'-pagination');panel.replaceChildren();const prev=el('button','','← Previous'),next=el('button','','Next →');prev.disabled=pages[mode]===0;next.disabled=pages[mode]===n-1;prev.onclick=()=>{pages[mode]--;renderActive();$('view-'+mode).scrollIntoView({block:'start'})};next.onclick=()=>{pages[mode]++;renderActive();$('view-'+mode).scrollIntoView({block:'start'})};panel.append(prev,el('span','','Page '+(pages[mode]+1)+' of '+n),next);return rows.slice(pages[mode]*size,(pages[mode]+1)*size)}
function renderGrid(){const grid=$('project-grid');grid.replaceChildren();for(const p of paginate(sorted(),'grid',24)){const card=makeLink(p,'','project-card');card.dataset.project=p.id;card.append(photoBox(p));const body=el('div','card-text');body.append(el('div','muted',[p.canton,yearText(p),byType[p.type]?.short].filter(Boolean).join(' · ')),el('h3','',p.name),el('div','muted',hasVolume(p)?fmt(p.volume)+' m³ recorded':'Volume not reported'),tag(p));card.append(body);grid.append(card)}if(!current.length)grid.append(el('p','empty','No applications match these filters.'))}
function renderList(){const body=$('project-table');body.replaceChildren();for(const p of paginate(sorted(),'list',30)){const tr=el('tr','');tr.dataset.project=p.id;const cell=el('td','');cell.append(makeLink(p,p.name),el('div','muted',p.id+' · '+(p.place||'Unknown locality')));tr.append(cell,el('td','',p.canton||'—'),el('td','',yearText(p)),el('td','',byType[p.type]?.short||'Other'));const t=el('td','');t.append(tag(p));tr.append(t,el('td','',hasVolume(p)?fmt(p.volume):'—'),el('td','',hasLocation(p)?(p.approximate?'Approximate':'Recorded'):'Unknown'));body.append(tr)}if(!current.length){const tr=el('tr'),td=el('td','empty','No matching applications.');td.colSpan=7;tr.append(td);body.append(tr)}$('results-count').textContent=fmt(current.length)+' matching applications'}
let mapView={x:0,y:0,w:1120,h:720};
const map=$('map');
function constrain(){mapView.x=Math.min(Math.max(mapView.x,0),1120-mapView.w);mapView.y=Math.min(Math.max(mapView.y,0),720-mapView.h)}
function setMap(w,x,y){w=Math.max(28,Math.min(1120,w));const h=w*720/1120;mapView={w,h,x:x-w/2,y:y-h/2};constrain();renderMap()}
function zoom(factor){if(osmActive()){osmMap.setZoom(osmMap.getZoom()+(factor<1?1:-1));return}setMap(mapView.w*factor,mapView.x+mapView.w/2,mapView.y+mapView.h/2)}
function resetMap(){mapView={x:0,y:0,w:1120,h:720};if(osmMap&&osmActive())fitSwitzerland();if(activeView==='map')renderMap()}
$('zoom-in').onclick=()=>zoom(.55);$('zoom-out').onclick=()=>zoom(1/.55);$('zoom-reset').onclick=resetMap;$('map-color').onchange=renderMap;
let drag=null;
map.addEventListener('pointerdown',e=>{if((e.pointerType==='touch'&&mapView.w>=1120)||e.target.closest('.marker,.cluster'))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,vx:mapView.x,vy:mapView.y};map.setPointerCapture(e.pointerId);map.classList.add('dragging')});
map.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const r=map.getBoundingClientRect();mapView.x=drag.vx-(e.clientX-drag.x)*mapView.w/r.width;mapView.y=drag.vy-(e.clientY-drag.y)*mapView.h/r.height;constrain();map.setAttribute('viewBox',[mapView.x,mapView.y,mapView.w,mapView.h].join(' '))});
for(const event of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(event,()=>{if(drag){drag=null;map.classList.remove('dragging');renderMap()}});
map.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();zoom(e.deltaY<0?.75:1/.75)}},{passive:false});
function activate(node,fn,label){node.setAttribute('tabindex','0');node.setAttribute('role','button');node.setAttribute('aria-label',label);node.addEventListener('click',fn);node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}})}
function renderOutline(){
 map.setAttribute('viewBox',[mapView.x,mapView.y,mapView.w,mapView.h].join(' '));map.style.touchAction=mapView.w<1120?'none':'pan-y';$('zoom-in').disabled=mapView.w<=28;$('zoom-out').disabled=mapView.w>=1120;
 const g=$('markers');g.replaceChildren();const scale=mapView.w/1120,cell=52*scale,groups=new Map();
 for(const p of current.filter(hasLocation)){const [x,y]=projectPoint(p.lat,p.lon);const key=Math.floor(x/cell)+','+Math.floor(y/cell);if(!groups.has(key))groups.set(key,[]);groups.get(key).push({p,x,y})}
 for(const pts of groups.values()){
  const n=pts.length,x=pts.reduce((a,b)=>a+b.x,0)/n,y=pts.reduce((a,b)=>a+b.y,0)/n;
  if(n===1){const p=pts[0].p,t=$('map-color').value==='type'?byType[p.type]:interventionOf(p);const node=svgEl('g',{class:'marker'+(p.approximate?' approx':'')+(selected?.id===p.id?' selected':''),'data-count':1,'data-project':p.id});node.append(svgEl('circle',{cx:x,cy:y,r:Math.max(0.16,6.5*scale),fill:t.color}),svgEl('title',{},p.name+' · '+yearText(p)+' · '+interventionOf(p).name));activate(node,()=>{selected=p;renderMap();renderPreview()},p.name+' · '+yearText(p));g.append(node)}
  else{const node=svgEl('g',{class:'cluster','data-count':n});const r=(12+Math.min(9,Math.log2(n)*2))*scale;node.append(svgEl('circle',{cx:x,cy:y,r}),svgEl('text',{x,y,'font-size':11*scale},n),svgEl('title',{},n+' applications — zoom to explore'));activate(node,()=>{const spread=Math.max(...pts.map(v=>Math.max(Math.abs(v.x-x),Math.abs(v.y-y))));if(mapView.w>28&&spread>.02){setMap(Math.max(28,Math.min(mapView.w*.5,spread*5)),x,y)}else{selected=null;renderCluster(pts.map(v=>v.p))}},n+' applications. Zoom or open projects.');g.append(node)}
 }

}
// Geographic basemap; the existing offline vector map remains available as a fallback.
const osmContainer=$('osm-map'),mapBase=$('map-base');
let osmMap=null,osmMarkers=null,osmTiles=null,osmFailed=false,tileFailures=0;
const osmActive=()=>mapBase.value!=='outline'&&!!window.L&&!osmFailed;
function fitSwitzerland(){osmMap.fitBounds([[45.80,5.90],[47.83,10.55]],{padding:[18,18],animate:false})}
function initOsm(){
 if(osmMap)return;
 const L=window.L;
 osmMap=L.map(osmContainer,{zoomControl:false,scrollWheelZoom:false,minZoom:5,maxZoom:19,zoomSnap:1,preferCanvas:false});
 osmMarkers=L.layerGroup().addTo(osmMap);
 osmTiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
   maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
 }).addTo(osmMap);
 osmTiles.on('tileerror',()=>{if(++tileFailures>=3&&osmActive()){$('map-tip').textContent='Some map tiles are unavailable. Choose Swiss outline to browse without the basemap.';$('map-tip').hidden=false}});
 osmTiles.on('tileload',()=>{tileFailures=0;$('map-tip').hidden=true});
 L.control.scale({position:'bottomleft',imperial:false}).addTo(osmMap);
 osmMap.on('zoomend moveend',()=>{if(osmActive()&&activeView==='map'&&!profileId)renderOsmMarkers()});
 fitSwitzerland();
}
function renderOsmMarkers(){
 if(!osmMap||!osmMarkers)return;
 const L=window.L,z=osmMap.getZoom(),groups=new Map(),cell=44;
 for(const p of current.filter(hasLocation)){
   const q=osmMap.project([p.lat,p.lon],z),key=Math.floor(q.x/cell)+','+Math.floor(q.y/cell);
   if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);
 }
 osmMarkers.clearLayers();
 for(const pts of groups.values()){
   const n=pts.length,lat=pts.reduce((s,p)=>s+p.lat,0)/n,lon=pts.reduce((s,p)=>s+p.lon,0)/n;
   const p=pts[0],t=$('map-color').value==='type'?byType[p.type]:interventionOf(p),isSelected=selected?.id===p.id;
   const size=n===1?18:Math.round(29+Math.min(13,Math.log2(n)*3));
   const markerIcon=L.divIcon({className:'atlas-leaflet-icon',iconSize:[size,size],iconAnchor:[size/2,size/2],
     html:n===1?'<span class="osm-point'+(p.approximate?' approx':'')+(isSelected?' selected':'')+'" style="--marker-color:'+t.color+'"></span>':'<span class="osm-cluster">'+n+'</span>'});
   const label=n===1?p.name+' · '+yearText(p):n+' applications — zoom or open projects';
   const mark=L.marker([lat,lon],{icon:markerIcon,keyboard:true,title:label,alt:label,riseOnHover:true}).addTo(osmMarkers);
   const node=mark.getElement();if(node){node.dataset.count=String(n);node.setAttribute('aria-label',label);node.classList.add(n===1?'marker':'cluster');if(n===1)node.dataset.project=p.id;}
   mark.on('click',()=>{
     if(n===1){selected=p;renderPreview();renderOsmMarkers();return}
     const spread=Math.max(...pts.map(v=>Math.hypot(v.lat-lat,v.lon-lon)));
     if(spread<0.000025||osmMap.getZoom()>=19){selected=null;renderCluster(pts);return}
     const bounds=L.latLngBounds(pts.map(v=>[v.lat,v.lon]));
     const target=Math.min(19,Math.max(osmMap.getZoom()+1,osmMap.getBoundsZoom(bounds,false,[100,100])));
     osmMap.setView([lat,lon],target);
   });
 }
 $('zoom-in').disabled=z>=19;$('zoom-out').disabled=z<=5;
}
function renderMap(){
 if(osmActive()){
   osmContainer.hidden=false;map.style.display='none';
   try{initOsm();osmMap.invalidateSize({pan:false,animate:false});renderOsmMarkers();}
   catch(error){console.warn('OpenStreetMap unavailable; using outline',error);osmFailed=true;mapBase.value='outline';osmContainer.hidden=true;map.style.display='';renderOutline();}
 }else{osmContainer.hidden=true;map.style.display='';renderOutline();if(!window.L&&mapBase.value!=='outline'){mapBase.value='outline';$('map-tip').textContent='OpenStreetMap could not load. Showing the Swiss outline.';$('map-tip').hidden=false;}}
  const mapped=current.filter(hasLocation);$('map-caption').textContent=fmt(mapped.length)+' mapped applications · '+fmt(mapped.filter(p=>p.approximate).length)+' approximate';const legend=$('map-legend');legend.replaceChildren();for(const t of $('map-color').value==='type'?TYPES:INTERVENTIONS){const a=el('span');a.append(dot(t),document.createTextNode(t.name));legend.append(a)}const c=el('span');const d=el('span','dot');d.style.background='#42645c';c.append(d,document.createTextNode('Cluster (count)'));legend.append(c);
}
mapBase.onchange=()=>{$('map-tip').hidden=true;renderMap()};
function renderPreview(){const panel=$('preview');panel.replaceChildren();if(!selected){panel.append(el('div','eyebrow','EXPLORE THE INVENTORY'),el('h2','','Select a project'),el('p','','Zoom into the map or select a cluster. Individual markers show the application function and open a project profile.'),el('p','','Approximate locations are flagged; clusters represent multiple recorded applications.'));const browse=el('button','primary','Browse all '+fmt(records.length)+' applications');browse.onclick=()=>{for(const field of fieldIds){if(field==='photos-only')$(field).checked=false;else $(field).value=''}refresh(false);switchView('grid')};panel.append(browse);const featured=el('div','preview-projects');for(const p of sorted().filter(p=>p.details.photos.length).slice(0,3)){const link=makeLink(p,'','featured');link.append(photoBox(p,undefined,false),el('span','',p.name+' · '+yearText(p)));featured.append(link)}panel.append(featured);return}
 const p=selected;panel.append(photoBox(p),el('div','eyebrow',p.id),el('h2','',p.name),el('p','',locationText(p)+' · '+yearText(p)),tag(p),el('p','',byType[p.type]?.name),el('p','',hasVolume(p)?fmt(p.volume)+' m³ recorded':'Volume not reported'));if(p.approximate)panel.append(el('p','quality-note','Approximate recorded location'));panel.append(makeLink(p,'Open project profile →','button primary'))}
function renderCluster(rows){const panel=$('preview');panel.replaceChildren(el('div','eyebrow','NEARBY APPLICATIONS'),el('h2','',rows.length+' projects'),el('p','','Select an application below. Multiple applications may share a location.'));const list=el('div','cluster-list');for(const p of rows){const b=el('button','',p.name+' · '+yearText(p));b.onclick=()=>{selected=p;renderPreview()};list.append(b)}panel.append(list)}
function openProfile(p){profileId=p.id;syncUrl(true);renderProfile(p);$('profile').scrollIntoView({block:'start'})}
function factGrid(rows){const dl=el('dl','fact-grid');for(const [key,val] of rows){dl.append(el('dt','',key),el('dd','',val??'Not documented'))}return dl}
function renderProfile(p){
 const d=p.details,root=$('profile');root.replaceChildren();root.hidden=false;$('atlas-browser').hidden=true;document.title=p.name+' · Swiss UHPFRC Atlas';
 const nav=el('div','profile-nav'),back=el('button','','← Back to atlas'),share=el('button','','Copy project link');back.onclick=()=>{showBrowser();syncUrl(true)};share.onclick=async()=>{const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('project',p.id);try{await navigator.clipboard.writeText(u.href);share.textContent='Link copied'}catch{share.textContent='Shareable link: '+p.id;window.prompt('Copy this project link:',u.href)}};nav.append(back,el('span','eyebrow',p.id),share);root.append(nav,el('h1','',p.name));const meta=el('div','profile-meta');meta.append(el('span','',locationText(p)),el('span','',String(yearText(p))),el('span','',byType[p.type]?.name),tag(p));root.append(meta);
 const layout=el('div','profile-layout'),gallery=el('div','gallery');
 if(d.photos.length){for(const photo of d.photos){const fig=el('figure');fig.append(photoBox(p,photo,false));const cap=el('figcaption');cap.append(document.createTextNode(photoDisplayCaption(photo)+' · Source: '),photo.source?external(photo.source,photoDisplayCredit(photo)+' ↗'):document.createTextNode(photoDisplayCredit(photo)));const licence=photoDisplayLicence(photo);if(licence)cap.append(document.createTextNode(' · '),photo.licenceURL?external(photo.licenceURL,licence):document.createTextNode(licence));fig.append(cap);gallery.append(fig)}}else{gallery.append(photoBox(p),el('p','small','No project photograph currently available. Project references, where known, are listed below.'))}
 const facts=el('div','profile-data');facts.append(el('h3','','Application and function'));const desc=[d.projectDescription,p.interventionNote,p.note,d.archiveNote].filter(Boolean);if(desc.length){for(const t of [...new Set(desc)])facts.append(el('p','',t))}else facts.append(el('p','muted','Detailed project description not documented.'));if(d.application.length)facts.append(el('p','', 'Recorded applications: '+d.application.join('; ')+'.'));if(d.roleNote)facts.append(el('p','quality-note',d.roleNote));facts.append(el('h3','','Project data'),factGrid([
 ['Location',locationText(p)],['Coordinates',hasLocation(p)?p.lat.toFixed(5)+', '+p.lon.toFixed(5)+(p.approximate?' (approximate)':' (inventory)'):null],['Recorded application year',p.year],['Completion year',d.completionYear??(p.year?'Not independently documented':'Not documented')],['Structure',byType[p.type]?.name],['Intervention',interventionOf(p).name],['UHPFRC volume'+(d.volumeBasis?' ('+d.volumeBasis+')':''),hasVolume(p)?fmt(p.volume)+' m³':null],...(d.dimensions?[['Dimensions',d.dimensions]]:[]),...(d.treatedSurface?[['Documented / planned surface',d.treatedSurface]]:[]),...(d.quantityNote?[['Quantity note',d.quantityNote]]:[]),['Material class',d.materialClass||null],['Material / product',d.product||null],['Layer thickness',d.thickness||null],['Client',d.client||null],['Engineering office / project author',d.projectAuthor||null],['Contractor',d.contractor||null],['Supplier',d.supplier||null]
 ]));const notes=[p.approximate?'Location estimated or locality-level; do not interpret as exact site coordinates.':null,d.yearNote,p.year==null?'Application year unknown.':null,!hasVolume(p)?'Volume not reported; excluded from summed volumes.':null,p.intervention==='unknown'?'Intervention classification not established.':null,d.uncertainApplications?.length?'Uncertain application flags: '+d.uncertainApplications.join('; '):null,d.materialUncertain?'Material classification uncertain: '+d.materialUncertain:null,!desc.length?'Description incomplete.':null].filter(Boolean);if(notes.length)facts.append(el('div','quality-note',notes.join(' ')));const saving=savingsProfile(p);if(saving)facts.append(saving);layout.append(gallery,facts);root.append(layout);
 const refs=el('section','profile-references');refs.append(el('h3','','References and data provenance'));const ul=el('ul','ref-list');
 const research=d.references.filter(r=>r.research),other=d.references.filter(r=>!r.research);if(research.length){refs.append(el('h4','research-reference-heading','Research publications and case studies'));const papers=el('ul','ref-list research-ref-list');for(const r of research){const li=el('li','');li.append(external(r.url,r.label+' ↗'),el('small','',r.kind));papers.append(li)}refs.append(papers);if(other.length)refs.append(el('h4','research-reference-heading','Other project references'))}for(const r of other){const li=el('li','');li.append(external(r.url,r.label+' ↗'),el('small','',r.kind));ul.append(li)}if(!d.references.length)ul.append(el('li','muted','No project-specific public reference currently documented.'));refs.append(ul,el('p','small','Inventory source: '+(p.source||'Not documented')+' · Structure category: '+(p.categorySource||'Not documented')+' · Volume source: '+(p.volumeSource||'Not documented')),el('p','small','Classification: '+(d.roleEvidence||'Not established')+'.'),el('p','small',d.provenance.join(' · ')));if(d.archiveMatch)refs.append(el('p','small','Supporting archive matched ('+d.archiveDocuments+' file(s)); archive images and correspondence are not republished without permission.'));const link=el('a','button','Submit correction for '+p.id);link.href='#contribute';link.onclick=e=>{e.preventDefault();openContribution(p)};refs.append(link);root.append(refs)
}
function escapeCSV(v){if(v===null||v===undefined)return '';let s=typeof v==='number'?String(v):String(v);if(typeof v!=='number'&&/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function downloadCSV(name,lines){const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.map(r=>r.map(escapeCSV).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
$('export-projects').onclick=()=>{const header=['id','name','canton','locality','application_year','completion_year','structure_type','intervention','volume_m3','latitude','longitude','approximate_location','material_class','material_product','layer_thickness','dimensions','treated_surface','quantity_note','volume_basis','client','engineering_office','contractor','supplier','application_functions','original_notes','original_intervention','original_intervention_note','archive_note','role_evidence','role_note','uncertain_applications','material_uncertain','year_note','inventory_source','volume_source','category_source','references','provenance','photo_sources','photo_credits','profile_url'];downloadCSV('swiss-uhpfrc-atlas-filtered.csv',[header,...sorted().map(p=>{const d=p.details,u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('project',p.id);return [p.id,p.name,p.canton,p.place,p.year,d.completionYear,p.type,p.intervention,p.volume,p.lat,p.lon,!!p.approximate,d.materialClass,d.product,d.thickness,d.dimensions,d.treatedSurface,d.quantityNote,d.volumeBasis,d.client,d.projectAuthor,d.contractor,d.supplier,d.application.join('; '),p.note,PROJECTS.find(x=>x.id===p.id)?.intervention,p.interventionNote,d.archiveNote,d.roleEvidence,d.roleNote,d.uncertainApplications?.join('; '),d.materialUncertain,d.yearNote,p.source,p.volumeSource,p.categorySource,d.references.map(x=>x.url).join(' | '),d.provenance.join(' | '),d.photos.map(x=>x.source).join(' | '),d.photos.map(x=>x.credit+' · '+x.licence).join(' | '),u.href]})])};
$('export-savings').onclick=()=>{const rows=[['id','project','year','intervention','structure','benchmark_scope','reported_uhpfrc_volume_m3','surface_area_m2','surface_method','area_basis','area_source','estimated_avoided_tCO2e','estimated_avoided_cost_CHF','replacement_GWP_kgCO2e_m2','intervention_GWP_kgCO2e_m2','replacement_cost_CHF_m2','intervention_cost_CHF_m2','benchmark_source']];for(const p of current){const t=atlasSavings(p);if(!t)continue;rows.push([p.id,p.name,p.year,p.intervention,p.type,t.scope,p.volume,t.area===null?null:+t.area.toFixed(3),t.method,t.basis,t.source,t.carbon===null?null:+t.carbon.toFixed(3),t.cost===null?null:+t.cost.toFixed(2),ATLAS_SAVINGS_MODEL.replacementGwp,ATLAS_SAVINGS_MODEL.interventionGwp,ATLAS_SAVINGS_MODEL.replacementCost,ATLAS_SAVINGS_MODEL.interventionCost,ATLAS_SAVINGS_MODEL.url])}downloadCSV('swiss-uhpfrc-indicative-bridge-savings.csv',rows)};
$('export').onclick=()=>{const header=['year','applications','recorded_volume_m3','volume_known','volume_missing',...TYPES.flatMap(t=>[t.id+'_applications',t.id+'_recorded_m3',t.id+'_volume_known']),...INTERVENTIONS.flatMap(t=>['intervention_'+t.id+'_applications','intervention_'+t.id+'_recorded_m3','intervention_'+t.id+'_volume_known'])];const rows=summarize(current),undated=current.filter(p=>p.year===null);if(undated.length)rows.push({year:'Unknown',count:undated.length,known:undated.filter(hasVolume).length,volume:sumVolume(undated),byType:groupStats(undated,TYPES,p=>p.type),byIntervention:groupStats(undated,INTERVENTIONS,p=>p.intervention)});downloadCSV('swiss-uhpfrc-annual-statistics.csv',[header,...rows.map(a=>[a.year,a.count,a.known?+a.volume.toFixed(6):'',a.known,a.count-a.known,...a.byType.flatMap(t=>[t.count,t.known?+t.volume.toFixed(6):'',t.known]),...a.byIntervention.flatMap(t=>[t.count,t.known?+t.volume.toFixed(6):'',t.known])])])};
function openContribution(p){$('contribute').hidden=false;if(p)$('submission-form').elements.project.value=p.id+' · '+p.name;$('contribute').scrollIntoView({block:'start'})}
$('submit-link').onclick=e=>{e.preventDefault();openContribution(profileId?index.get(profileId):null)};document.querySelectorAll('.open-contribute').forEach(a=>a.onclick=e=>{e.preventDefault();openContribution()});$('close-contribute').onclick=()=>{$('contribute').hidden=true};
const form=$('submission-form');function submissionText(){return 'Swiss UHPFRC Atlas — project or correction\n\n'+Array.from(new FormData(form).entries()).filter(([,v])=>String(v).trim()).map(([k,v])=>k+': '+v).join('\n\n')+'\n\nPlease review and verify before publication.'}
form.onsubmit=e=>{e.preventDefault();const href='mailto:numa.bertola@uni.lu?subject='+encodeURIComponent('Swiss UHPFRC Atlas contribution')+'&body='+encodeURIComponent(submissionText());$('submission-status').textContent='Prepared email draft; please review and send using your email client.';location.href=href};
$('copy-submission').onclick=async()=>{if(!form.reportValidity())return;try{await navigator.clipboard.writeText(submissionText());$('submission-status').textContent='Submission copied. Please email it to numa.bertola@uni.lu.'}catch{$('submission-status').textContent='Clipboard unavailable; use Open email draft.'}};

/* Derive the screening plot and input-status highlights directly from the table.
   Source quantities and assumed project inputs remain distinguishable. */
function renderEstimatePlot(){
  const plots=Array.from(document.querySelectorAll('[data-estimate-plot]'));
  const rows=Array.from(document.querySelectorAll('#lca-strengthening .lca-estimate-row'));
  if(!plots.length||!rows.length)return;
  const components=[
    ['uhpfrc','UHPFRC production'],['steel','Steel production'],['concrete','Concrete production'],
    ['asphalt','Asphalt production'],['removal','Material removal'],['transport','Transport'],
    ['excavation','Excavation'],['construction','Construction'],['other','Other']
  ];
  const visibleRows=rows.filter(row=>row.dataset.estimateScope!=='lower-confidence');
  const maximum=Math.max(...visibleRows.map(row=>Number(row.dataset.gwp)));
  const step=50;
  const axisMax=Math.max(step,Math.ceil(maximum/step)*step);
  const gridStep=100*step/axisMax;
  function assumed(cell,reason){
    if(!cell||cell.classList.contains('lca-estimate-missing'))return;
    cell.classList.add('lca-assumed');cell.dataset.assumption=reason;
    cell.title=[cell.title,reason].filter(Boolean).join(' · ');
  }
  for(const row of rows){
    const cells=row.cells,basis=row.dataset.areaMethod;
    const areaInferred=basis!=='documented or design geometry';
    const modeledVolume=/modeled:|design quantity|tender quantity|tender:/i.test(cells[0].textContent);
    if(areaInferred)assumed(cells[2],basis==='assumed 70 mm'?'Adopted equivalent area = UHPFRC volume / assumed 70 mm thickness':'Adopted equivalent area = UHPFRC volume / documented nominal thickness');
    if(modeledVolume)assumed(cells[1],'Modeled, design-stage or tender quantity; not independently verified as-built');
    if(areaInferred||modeledVolume)assumed(cells[3],'UHPFRC production intensity depends on inferred area or non-as-built quantity');
    assumed(cells[4],'Additional steel assumed to be 3% of UHPFRC volume');
    if(row.dataset.concreteVolume)assumed(cells[5],'Additional concrete volume estimated from project details');
    assumed(cells[6],'Standardized 80 mm asphalt scenario');
    assumed(cells[7],'Standardized removal scenario, with individually estimated additions where documented');
    assumed(cells[8],'Standardized transport distance and load assumptions');
    assumed(cells[10],'Standardized construction impact per square metre');
  }
  for(const plot of plots){
    const legend=el('div','lca-legend lca-data-legend');
    for(const [key,label] of components){
      const entry=el('span','');entry.append(el('i','lca-data-'+key),document.createTextNode(label));legend.append(entry);
    }
    const axis=el('div','lca-data-axis'),ticks=el('div','lca-axis-ticks');
    ticks.setAttribute('aria-hidden','true');
    for(let v=0;v<=axisMax;v+=step){
      const tick=el('span','',String(v));tick.style.left=(100*v/axisMax)+'%';ticks.append(tick);
    }
    axis.append(el('span','','Project'),ticks,el('span','lca-axis-total','Subtotal'));
    plot.replaceChildren(legend,el('p','lca-unit','Global warming potential · kgCO₂e/m² of adopted area'),axis);
    const plottedRows=visibleRows.filter(r=>plot.dataset.estimatePlot==='combined'||r.dataset.estimateScope===plot.dataset.estimatePlot);
    const scopeLabels={conventional:'Conventional deck strengthening',other:'Other structural interventions'};
    let previousScope=null;
    for(const row of plottedRows){
      const scope=row.dataset.estimateScope;
      if(plot.dataset.estimatePlot==='combined'&&scope!==previousScope){
        const count=plottedRows.filter(r=>r.dataset.estimateScope===scope).length;
        plot.append(el('div','lca-estimate-plot-group',(scopeLabels[scope]||scope)+' · '+count+' projects'));
        previousScope=scope;
      }
      const cells=row.cells,srcLink=cells[0].querySelector('a'),name=srcLink.textContent,total=Number(row.dataset.gwp);
      const bar=el('div','lca-data-row');
      bar.dataset.estimatePlotId=row.dataset.estimateId;bar.dataset.total=String(total);bar.dataset.areaMethod=row.dataset.areaMethod;bar.dataset.estimateScope=row.dataset.estimateScope;
      const labelBox=el('div','lca-data-label');
      const link=el('a','',name);link.href=srcLink.getAttribute('href');labelBox.append(link);
      const scopeTag=cells[0].querySelector('.lca-scope-tag');
      if(scopeTag)labelBox.append(el('small','lca-estimate-chart-scope',scopeTag.textContent));
      const track=el('div','lca-data-track');
      track.style.setProperty('--lca-estimate-grid-step',gridStep+'%');
      track.setAttribute('aria-label',name+': '+total.toFixed(1)+' kgCO₂e/m², modeled subtotal');
      for(let i=0;i<components.length;i++){
        const cell=cells[3+i];
        if(!cell.hasAttribute('data-component'))continue;
        const value=Number(cell.dataset.component);
        if(!Number.isFinite(value))continue;
        const [key,componentLabel]=components[i];
        const segment=el('span','lca-data-segment lca-data-'+key);
        segment.dataset.value=String(value);
        segment.style.width=(100*value/axisMax)+'%';
        segment.title=componentLabel+': '+value.toFixed(2)+' kgCO₂e/m²'+(cell.dataset.assumption?' · '+cell.dataset.assumption:'');
        segment.setAttribute('aria-hidden','true');track.append(segment);
      }
      const totalBox=el('div','lca-data-total');totalBox.append(el('strong','',total.toFixed(1)));
      bar.append(labelBox,track,totalBox);plot.append(bar);
    }
  }
}
renderEstimatePlot();

window.addEventListener('popstate',readUrl);
readUrl();if(location.hash==='#contribute')openContribution();
