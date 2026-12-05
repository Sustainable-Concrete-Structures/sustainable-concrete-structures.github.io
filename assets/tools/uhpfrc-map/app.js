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
const grouping=()=>$('group-by').value==='intervention'?INTERVENTIONS:TYPES;
const markerCategory=p=>$('group-by').value==='intervention'?interventionOf(p):byType[p.type];

const $=id=>document.getElementById(id);
const nf=new Intl.NumberFormat('en-CH',{maximumFractionDigits:1});
const fmt=x=>nf.format(x);
const hasVolume=p=>Number.isFinite(p.volume);
const hasLocation=p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon);
const sumVolume=rows=>rows.reduce((s,p)=>s+(hasVolume(p)?p.volume:0),0);
const years=Array.from({length:Math.max(...PROJECTS.map(p=>p.year||0))-2003+1},(_,i)=>2003+i);
const activeTypes=new Set(TYPES.map(t=>t.id));
let selected=null,current=[],page=0,annual=[];
const pageSize=20,NS='http://www.w3.org/2000/svg';
function svgEl(tag,attrs={},text){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function dot(t){const e=el('span','dot');e.style.background=t.color;return e}
function option(value,label){const e=el('option','',label);e.value=value;return e}
const cantonNames={AG:'Aargau',AI:'Appenzell Innerrhoden',AR:'Appenzell Ausserrhoden',BE:'Bern',BL:'Basel-Landschaft',BS:'Basel-Stadt',FR:'Fribourg',GE:'Geneva',GL:'Glarus',GR:'Graubünden',JU:'Jura',LU:'Lucerne',NE:'Neuchâtel',NW:'Nidwalden',OW:'Obwalden',SG:'St. Gallen',SH:'Schaffhausen',SO:'Solothurn',SZ:'Schwyz',TG:'Thurgau',TI:'Ticino',UR:'Uri',VD:'Vaud',VS:'Valais',ZG:'Zug',ZH:'Zurich'};
for(const c of Object.keys(cantonNames).sort())$('canton').append(option(c,c+' · '+cantonNames[c]));
for(const y of years){$('from').append(option(y,y));$('to').append(option(y,y))}
for(const t of INTERVENTIONS)$('intervention').append(option(t.id,t.name));
for(const t of TYPES){
 const b=el('button','type-button');b.type='button';b.setAttribute('aria-pressed','true');b.append(dot(t),el('span','',t.name));b.dataset.type=t.id;
 b.addEventListener('click',()=>{activeTypes.has(t.id)?activeTypes.delete(t.id):activeTypes.add(t.id);refresh()});
 $('types').append(b);

}
function projectPoint(lat,lon){return [(lon-5.8)*220+20,(47.85-lat)*320+18]}
function pathFor(polygons){return polygons.map(poly=>poly.map(ring=>ring.map(([lon,lat],i)=>{const [x,y]=projectPoint(lat,lon);return (i?'L':'M')+x.toFixed(2)+','+y.toFixed(2)}).join(' ')+'Z').join(' ')).join(' ')}
for(const c of CANTONS){const path=svgEl('path',{d:pathFor(c.polygons),class:'canton','data-canton':c.canton});path.append(svgEl('title',{},cantonNames[c.canton]||c.canton));$('boundaries').append(path)}
const cities=[['Geneva',46.204,6.143],['Lausanne',46.52,6.63],['Neuchâtel',46.99,6.93],['Bern',46.948,7.447],['Basel',47.56,7.59],['Zurich',47.38,8.54],['Lucerne',47.05,8.31],['St. Gallen',47.42,9.37],['Chur',46.85,9.53],['Sion',46.23,7.36],['Lugano',46.00,8.95],['Fribourg',46.80,7.15],['Bellinzona',46.19,9.02]];
for(const [name,lat,lon] of cities){const [x,y]=projectPoint(lat,lon);$('labels').append(svgEl('text',{x:x+8,y:y-9,class:'city-label'},name))}
for(const [name,lat,lon] of [['FRANCE',46.85,6.02],['GERMANY',47.77,8.0],['ITALY',45.87,9.55],['AUSTRIA',47.32,10.14]]){const [x,y]=projectPoint(lat,lon);$('labels').append(svgEl('text',{x,y,class:'country-label','text-anchor':'middle'},name))}
let view={x:0,y:0,w:1120,h:720};
const map=$('map');
function applyView(){map.setAttribute('viewBox',[view.x,view.y,view.w,view.h].join(' '));document.querySelectorAll('.marker').forEach(c=>c.setAttribute('r',Math.max(1.5,5.3*view.w/1120)));$('zoom-in').disabled=view.w<=140;$('zoom-out').disabled=view.w>=1120}
function constrain(){view.x=Math.min(Math.max(view.x,0),1120-view.w);view.y=Math.min(Math.max(view.y,0),720-view.h)}
function zoom(factor){const w=Math.min(1120,Math.max(140,view.w*factor)),h=w*720/1120;view={x:view.x+(view.w-w)/2,y:view.y+(view.h-h)/2,w,h};constrain();applyView()}
function resetView(){view={x:0,y:0,w:1120,h:720};applyView()}
function focusProject(p){if(!hasLocation(p))return;const [x,y]=projectPoint(p.lat,p.lon);view={x:x-180,y:y-180*720/1120,w:360,h:360*720/1120};constrain();applyView()}
$('zoom-in').onclick=()=>zoom(.65);$('zoom-out').onclick=()=>zoom(1/.65);$('zoom-reset').onclick=resetView;
let drag=null;
map.addEventListener('pointerdown',e=>{if(e.target.closest('.marker')||e.pointerType==='touch')return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,vx:view.x,vy:view.y};map.setPointerCapture(e.pointerId);map.classList.add('dragging')});
map.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const r=map.getBoundingClientRect();view.x=drag.vx-(e.clientX-drag.x)*view.w/r.width;view.y=drag.vy-(e.clientY-drag.y)*view.h/r.height;constrain();applyView()});
function endDrag(){drag=null;map.classList.remove('dragging')}
map.addEventListener('pointerup',endDrag);map.addEventListener('pointercancel',endDrag);
map.addEventListener('keydown',e=>{if(e.target!==map)return;let d=view.w*.12;if(e.key==='+'||e.key==='=')zoom(.65);else if(e.key==='-')zoom(1/.65);else if(e.key==='ArrowLeft')view.x-=d;else if(e.key==='ArrowRight')view.x+=d;else if(e.key==='ArrowUp')view.y-=d;else if(e.key==='ArrowDown')view.y+=d;else return;e.preventDefault();constrain();applyView()});
function fold(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function filtered(){const q=fold($('search').value.trim()),ca=$('canton').value,lo=+$('from').value||null,hi=+$('to').value||null,iv=$('intervention').value;
 return PROJECTS.filter(p=>activeTypes.has(p.type)&&(!iv||interventionOf(p).id===iv)&&(!ca||p.canton===ca)&&(!q||fold([p.name,p.place,p.canton,cantonNames[p.canton],byType[p.type].name,interventionOf(p).name].join(' ')).includes(q))&&(!lo||p.year!==null&&p.year>=lo)&&(!hi||p.year!==null&&p.year<=hi))}
function selectProject(p,focus=false){selected=p;renderSelection();document.querySelectorAll('.marker').forEach(n=>n.classList.toggle('selected',n.dataset.id===p.id));if(focus)focusProject(p)}
function renderSelection(){const box=$('selection');box.replaceChildren(el('h3','','Project information'));
 if(!selected){box.append(el('p','','Select a map marker or a project in the inventory below.'));return}
 const p=selected,t=byType[p.type];const tag=el('span','tag');tag.append(dot(t),document.createTextNode(t.name));
 const it=interventionOf(p),itTag=el('span','tag intervention-tag');itTag.append(dot(it),document.createTextNode(it.name));box.append(el('h4','',p.name),tag,itTag);
 const dl=el('dl','');for(const [k,v] of [['Canton',p.canton||'Unknown'],['Year',p.year??'Unknown'],['Volume',hasVolume(p)?fmt(p.volume)+' m³':'Not reported'],['Location',hasLocation(p)?(p.approximate?'Approximate':'Recorded'):'Not reported']])dl.append(el('dt','',k),el('dd','',v));
 box.append(dl);
 if(p.place)box.append(el('p','small',p.place));
 box.append(el('p','small','Category: '+p.categorySource+'.'));
 if(hasVolume(p)&&p.volumeSource)box.append(el('p','small','Volume source: '+p.volumeSource+'.'));
 if(p.note)box.append(el('p','small',p.note));
 if(p.interventionNote)box.append(el('p','small','Intervention: '+p.interventionNote));
 else if(it.id==='unknown')box.append(el('p','small','Intervention function not established from the available record.'));
 for(const [href,label] of [[p.reference,'Project reference ↗'],[p.locationReference,'Location reference ↗'],[p.interventionReference!==p.reference?p.interventionReference:null,'Intervention evidence ↗']])if(href){const a=el('a','source-link',label);a.href=href;a.target='_blank';a.rel='noopener';const line=el('p','small');line.append(a);box.append(line)}
 if(hasLocation(p)){const b=el('button','','Zoom to project');b.style.marginTop='10px';b.onclick=()=>focusProject(p);box.append(b)}
}
function renderMap(rows){const g=$('dots');g.replaceChildren();$('map-tip').hidden=true;
 for(const path of $('boundaries').children)path.classList.toggle('active',path.dataset.canton===$('canton').value);
 for(const p of rows.filter(hasLocation)){const [x,y]=projectPoint(p.lat,p.lon),t=markerCategory(p);
  const c=svgEl('circle',{cx:x,cy:y,r:5.3*view.w/1120,fill:t.color,'fill-opacity':p.approximate ? 0.5 : 1,class:'marker'+(selected?.id===p.id?' selected':''),tabindex:0,role:'button','aria-label':p.name+', '+(p.year??'unknown year')+', '+byType[p.type].name+', '+interventionOf(p).name,'data-id':p.id});
  c.append(svgEl('title',{},p.name+' · '+(p.year??'Unknown year')+' · '+interventionOf(p).name+' · '+(hasVolume(p)?fmt(p.volume)+' m³':'Volume not reported')+(p.approximate?' · Approximate location':'')));
  c.addEventListener('click',()=>selectProject(p));
  c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectProject(p)}});
  c.addEventListener('pointerenter',()=>{$('map-tip').textContent=p.name+' · '+(p.year??'Unknown year')+' · '+interventionOf(p).name+' · '+(hasVolume(p)?fmt(p.volume)+' m³':'Volume not reported')+(p.approximate?' · Approximate location':'');$('map-tip').hidden=false});
  c.addEventListener('pointerleave',()=>{$('map-tip').hidden=true});
  g.append(c)
 }
 const n=rows.filter(hasLocation).length;$('map-caption').textContent=n+' dots · '+rows.filter(p=>hasLocation(p)&&p.approximate).length+' approximate · '+(rows.length-n)+' without coordinates';
}
function renderSummary(rows){const n=rows.length,v=rows.filter(hasVolume).length,m=rows.filter(hasLocation).length,types=new Set(rows.map(p=>p.type)).size,dated=rows.filter(p=>p.year!==null).map(p=>p.year);
 $('total-count').textContent=fmt(n);$('total-volume').textContent=v?fmt(sumVolume(rows))+' m³':'—';$('mapped-count').textContent=fmt(m);$('type-count').textContent=types;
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
function renderAnnual(rows){const legend=$('chart-legend');legend.replaceChildren();for(const t of grouping()){const l=el('span','');l.append(dot(t),document.createTextNode(t.name));legend.append(l)}annual=summarize(rows);chart('count-chart',annual,'count');chart('volume-chart',annual,'volume');const table=$('annual-table');table.replaceChildren();
 for(const d of annual){const tr=el('tr','');for(const v of [d.year,d.count,d.known?fmt(d.volume):'—',d.known+' / '+d.count,d.count?(100*d.known/d.count).toFixed(0)+'%':'—'])tr.append(el('td','',v));table.append(tr)}
 const undated=rows.filter(p=>p.year===null),missing=rows.filter(p=>!hasVolume(p)).length;$('annual-note').textContent='Hollow markers in the volume chart indicate years with applications but no reported volume. '+undated.length+' undated application(s) excluded from annual charts; '+missing+' selected application(s) lack a volume. Zero-height bars do not imply zero national consumption.';
}
function renderTable(){const sorted=[...current].sort((a,b)=>(b.year??0)-(a.year??0)||a.name.localeCompare(b.name));const body=$('project-table');body.replaceChildren();
 const pages=Math.max(1,Math.ceil(sorted.length/pageSize));page=Math.min(page,pages-1);
 for(const p of sorted.slice(page*pageSize,(page+1)*pageSize)){const tr=el('tr',''),td=el('td',''),b=el('button','project-name',p.name);b.onclick=()=>{selectProject(p,true);$('map-title').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};td.append(b);tr.append(td,el('td','',p.canton||'—'),el('td','',p.year??'—'));const t=el('td',''),tag=el('span','tag');tag.append(dot(byType[p.type]),document.createTextNode(byType[p.type].short));t.append(tag);const intervention=el('td',''),it=interventionOf(p),itTag=el('span','tag');itTag.append(dot(it),document.createTextNode(it.name));intervention.append(itTag);tr.append(t,intervention,el('td','',hasVolume(p)?fmt(p.volume):'—'),el('td','',hasLocation(p)?(p.approximate?'Approximate':'Mapped'):'Unknown'));body.append(tr)}
 if(!sorted.length){const tr=el('tr',''),td=el('td','empty','No matching applications.');td.colSpan=7;tr.append(td);body.append(tr)}
 $('results-count').textContent=sorted.length+' matching applications';$('page-label').textContent='Page '+(page+1)+' of '+pages;$('prev').disabled=page===0;$('next').disabled=page===pages-1;
}
function refresh(){for(const b of $('types').children)b.setAttribute('aria-pressed',String(activeTypes.has(b.dataset.type)));current=filtered();page=0;if(selected&&!current.some(p=>p.id===selected.id))selected=null;renderSummary(current);renderMap(current);renderSelection();renderAnnual(current);renderTable()}
for(const id of ['search','canton','from','to','intervention','group-by'])$(id).addEventListener(id==='search'?'input':'change',()=>{const from=+$('from').value,to=+$('to').value;if(from&&to&&from>to){if(id==='from')$('to').value=String(from);else $('from').value=String(to)}refresh()});
$('reset').onclick=()=>{for(const id of ['search','canton','from','to','intervention','group-by'])$(id).value='';$('group-by').value='type';TYPES.forEach(t=>activeTypes.add(t.id));selected=null;resetView();refresh()};
$('prev').onclick=()=>{page--;renderTable()};$('next').onclick=()=>{page++;renderTable()};
$('export').onclick=()=>{const lines=[['year','applications','recorded_volume_m3','volume_known','volume_missing',...TYPES.flatMap(t=>[t.id+'_applications',t.id+'_recorded_m3',t.id+'_volume_known']),...INTERVENTIONS.flatMap(t=>['intervention_'+t.id+'_applications','intervention_'+t.id+'_recorded_m3','intervention_'+t.id+'_volume_known'])]];for(const a of annual)lines.push([a.year,a.count,a.known?+a.volume.toFixed(6):'',a.known,a.count-a.known,...a.byType.flatMap(t=>[t.count,t.known?+t.volume.toFixed(6):'',t.known]),...a.byIntervention.flatMap(t=>[t.count,t.known?+t.volume.toFixed(6):'',t.known])]);const undated=current.filter(p=>p.year===null);if(undated.length){const known=undated.filter(hasVolume).length;lines.push(['Unknown',undated.length,known?sumVolume(undated):'',known,undated.length-known,...TYPES.flatMap(t=>{const r=undated.filter(p=>p.type===t.id),n=r.filter(hasVolume).length;return [r.length,n?sumVolume(r):'',n]}),...groupStats(undated,INTERVENTIONS,p=>interventionOf(p).id).flatMap(t=>[t.count,t.known?+t.volume.toFixed(6):'',t.known])])}const url=URL.createObjectURL(new Blob([lines.map(r=>r.join(',')).join('\n')],{type:'text/csv;charset=utf-8'}));const a=el('a','');a.href=url;a.download='swiss-uhpfrc-annual-statistics.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
resetView();refresh();

