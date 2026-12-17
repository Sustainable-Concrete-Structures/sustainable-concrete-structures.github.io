'use strict';
const TYPES=[
 {id:'building',name:'Buildings',color:'#8850a0'},
 {id:'road',name:'Road bridges',color:'#e43d3d'},
 {id:'rail',name:'Railway bridges',color:'#189b91'},
 {id:'footbridge',name:'Footbridges',color:'#286f87'},
 {id:'infrastructure',name:'Infrastructure',color:'#d58b19'},
 {id:'other',name:'Others',color:'#858b89'}
];
const byType=Object.fromEntries(TYPES.map(t=>[t.id,t]));
const isBridge=p=>['road','rail','footbridge'].includes(p.type);
const INTERVENTIONS=[
 {id:'strengthening',name:'Strengthening',short:'Strengthening',color:'#be5b18'},
 {id:'protection',name:'Protective layer',short:'Protection',color:'#2773a6'},
 {id:'both',name:'Strengthening + protection',short:'Both',color:'#008773'},
 {id:'new',name:'New construction',short:'New construction',color:'#8655a3'},
 {id:'unknown',name:'Not classified',short:'Not classified',color:'#697277'}
];
const byIntervention=Object.fromEntries(INTERVENTIONS.map(t=>[t.id,t]));
const interventionOf=p=>byIntervention[p.intervention]||byIntervention.unknown;
// Statistical presentation only: keep the original project categories and export.
const STAT_INTERVENTIONS=[
 {...byIntervention.strengthening,name:'Strengthening (incl. both)'},
 {...byIntervention.protection,name:'Protection only'},
 byIntervention.new,byIntervention.unknown
];
const statisticsInterventionOf=p=>interventionOf(p).id==='both'?'strengthening':interventionOf(p).id;
const $=id=>document.getElementById(id);
const nf=new Intl.NumberFormat('en-CH',{maximumFractionDigits:1});
const fmt=x=>nf.format(x);
const hasVolume=p=>Number.isFinite(p.volume);
const fromMass=p=>hasVolume(p)&&Number.isFinite(p.uhpfrcMassKg)&&p.densityKgM3>0;
const volumeValue=p=>fromMass(p)?'≈'+p.volume.toFixed(2):(p.volumeEstimated?'≈':'')+fmt(p.volume);
const volumeLabel=p=>hasVolume(p)?volumeValue(p)+(p.volumeScope==='group'?' m³ combined group':(fromMass(p)||p.volumeEstimated)?' m³ estimated':' m³ recorded'):p.details?.volumeBasis?.includes('programme aggregate')?'Included in group total':'Volume not reported';
const hasLocation=p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon);
const sumVolume=rows=>rows.reduce((s,p)=>s+(hasVolume(p)?p.volume:0),0);
const NS='http://www.w3.org/2000/svg';
function svgEl(tag,attrs={},text){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function dot(t){const e=el('span','dot');e.style.background=t.color;return e}
function option(value,label){const e=el('option','',label);e.value=value;return e}
const cantonNames={AG:'Aargau',AI:'Appenzell Innerrhoden',AR:'Appenzell Ausserrhoden',BE:'Bern',BL:'Basel-Landschaft',BS:'Basel-Stadt',FR:'Fribourg',GE:'Geneva',GL:'Glarus',GR:'Graubünden',JU:'Jura',LU:'Lucerne',NE:'Neuchâtel',NW:'Nidwalden',OW:'Obwalden',SG:'St. Gallen',SH:'Schaffhausen',SO:'Solothurn',SZ:'Schwyz',TG:'Thurgau',TI:'Ticino',UR:'Uri',VD:'Vaud',VS:'Valais',ZG:'Zug',ZH:'Zurich'};
/* Only include photographs available in this published release. */
ATLAS_DETAILS['CH-244'].photos=ATLAS_DETAILS['CH-244'].photos.filter(photo=>photo.src!=='photos/taverne-2.jpg');
const records=PROJECTS.map(p=>({...p,atlasId:ATLAS_IDS[p.id],details:ATLAS_DETAILS[p.id]||{photos:[],references:[],application:[],provenance:[]},intervention:ATLAS_DETAILS[p.id]?.intervention||p.intervention||'unknown'}));
// Resolve the same intervention date for all views, filters, charts and downloads.
for(const p of records)p.interventionYear=atlasStructureHistory(p).interventionYear;
const datedYears=records.map(p=>p.interventionYear).filter(Number.isFinite);
const firstYear=Math.min(...datedYears);
const years=Array.from({length:Math.max(...datedYears)-firstYear+1},(_,i)=>firstYear+i);
const index=new Map(records.map(p=>[p.id,p]));
for(const p of records)index.set(String(p.atlasId),p);
const atlasIdLabel=p=>'Atlas ID '+p.atlasId;
const mergedProjectAliases={"CH-015":"CH-012","CH-081":"CH-070","CH-214":"CH-259","CH-351":"CH-368"};
for(const [oldId,canonicalId] of Object.entries(mergedProjectAliases))if(index.has(canonicalId))index.set(oldId,index.get(canonicalId));
const grouping=()=>$('group-by').value==='intervention'?STAT_INTERVENTIONS:TYPES;
let current=[],annual=[],selected=null,activeView='map',sort='photo',pages={grid:0,list:0},profileId=null;
function projectPoint(lat,lon){return [(lon-5.8)*220+20,(47.85-lat)*320+18]}
function pathFor(polygons){return polygons.map(poly=>poly.map(ring=>ring.map(([lon,lat],i)=>{const [x,y]=projectPoint(lat,lon);return (i?'L':'M')+x.toFixed(2)+','+y.toFixed(2)}).join(' ')+'Z').join(' ')).join(' ')}
for(const c of CANTONS){const path=svgEl('path',{d:pathFor(c.polygons),class:'canton','data-canton':c.canton});path.append(svgEl('title',{},cantonNames[c.canton]||c.canton));$('boundaries').append(path)}
const cities=[['Geneva',46.204,6.143],['Lausanne',46.52,6.63],['Neuchâtel',46.99,6.93],['Bern',46.948,7.447],['Basel',47.56,7.59],['Zurich',47.38,8.54],['Lucerne',47.05,8.31],['St. Gallen',47.42,9.37],['Chur',46.85,9.53],['Sion',46.23,7.36],['Lugano',46.00,8.95],['Fribourg',46.80,7.15],['Bellinzona',46.19,9.02]];
for(const [name,lat,lon] of cities){const [x,y]=projectPoint(lat,lon);$('labels').append(svgEl('text',{x:x+8,y:y-9,class:'city-label'},name))}
for(const [name,lat,lon] of [['FRANCE',46.85,6.02],['GERMANY',47.77,8.0],['ITALY',45.87,9.55],['AUSTRIA',47.12,10.22]]){const [x,y]=projectPoint(lat,lon);$('labels').append(svgEl('text',{x,y,class:'country-label','text-anchor':'middle'},name))}
function summaryValues(rows){
 return {
  'total-count':rows.length,
  'total-volume':rows.some(hasVolume)?sumVolume(rows):null,
  'strengthening-count':rows.filter(p=>statisticsInterventionOf(p)==='strengthening').length,
  'photo-count':rows.filter(p=>p.details.photos.length).length
 };
}
const atlasTotals=summaryValues(records);
function atlasShare(value,total){
 const percent=100*value/total;
 if(percent>0&&percent<0.1)return '<0.1%';
 if(percent>99.9&&percent<100)return '>99.9%';
 return fmt(percent)+'%';
}
function renderSummary(rows){
 const filteredView=!useFullInventory()&&hasFilters();
 const values=filteredView?summaryValues(rows):atlasTotals;
 const n=rows.length,v=rows.filter(hasVolume).length,s=values['strengthening-count'],dated=rows.map(p=>p.interventionYear).filter(Number.isFinite);
 for(const [id,value] of Object.entries(values)){
  const unit=id==='total-volume'?' m³':'',total=atlasTotals[id],comparison=$(id+'-atlas');
  $(id).textContent=value===null?'—':fmt(value)+unit;
  comparison.hidden=!filteredView;
  if(!filteredView)continue;
  const label=total===null?'—':fmt(total)+unit;
  comparison.textContent=value===null||!total?'Atlas total '+label:atlasShare(value,total)+' of '+label+' in the Atlas';
 }
 $('period').textContent=dated.length?Math.min(...dated)+'–'+Math.max(...dated)+(n-dated.length?' · '+(n-dated.length)+' undated':''):'No dated records';
 const converted=rows.filter(fromMass).length;
 $('volume-coverage').textContent=n?'Volume known for '+v+' of '+n+' ('+(100*v/n).toFixed(0)+'%)'+(converted?' · '+converted+' from mass':''):'No selected applications';
 $('strengthening-share').textContent=n?(100*s/n).toFixed(0)+'% of selected · incl. combined protection':'No selected applications';
 function breakdown(id,categories,getCategory){const body=$(id);body.replaceChildren();
  for(const t of categories){const k=rows.filter(p=>getCategory(p)===t.id).length,r=el('div','break-row'),l=el('div','break-label'),s=el('span','');s.append(dot(t),document.createTextNode(t.name));l.append(s,el('b','',k+' · '+(n?(100*k/n).toFixed(1):'0.0')+'%'));const tr=el('div','bar-track'),f=el('div','bar-fill');f.style.width=(n?100*k/n:0)+'%';f.style.background=t.color;tr.append(f);r.append(l,tr);body.append(r)}
 }
 breakdown('breakdown',TYPES,p=>p.type);
 breakdown('intervention-breakdown',STAT_INTERVENTIONS,statisticsInterventionOf);

}
function groupStats(rows,categories,getCategory){return categories.map(t=>{const list=rows.filter(p=>getCategory(p)===t.id);return {count:list.length,volume:sumVolume(list),known:list.filter(hasVolume).length}})}
function summarize(rows){return years.map(year=>{const list=rows.filter(p=>p.interventionYear===year);return {year,count:list.length,known:list.filter(hasVolume).length,volume:sumVolume(list),byType:groupStats(list,TYPES,p=>p.type),byIntervention:groupStats(list,INTERVENTIONS,p=>interventionOf(p).id),byInterventionCombined:groupStats(list,STAT_INTERVENTIONS,statisticsInterventionOf)}})}
function niceMax(value){if(value<=0)return 1;const pow=10**Math.floor(Math.log10(value)),scaled=value/pow;return (scaled<=1?1:scaled<=2?2:scaled<=5?5:10)*pow}
function chart(id,stats,key){
 const s=$(id);s.replaceChildren();const groups=grouping(),groupKey=$('group-by').value==='intervention'?'byInterventionCombined':'byType';const w=1100,h=265,left=68,right=15,top=15,bottom=37,plotH=h-top-bottom,plotW=w-left-right,step=plotW/stats.length,barW=Math.min(step*.72,45),max=niceMax(Math.max(0,...stats.map(d=>d[key])));
 for(let i=0;i<=4;i++){const v=max*i/4,y=top+plotH*(1-i/4);s.append(svgEl('line',{x1:left,y1:y,x2:w-right,y2:y,class:'gridline'}),svgEl('text',{x:left-8,y:y+4,'text-anchor':'end'},fmt(v)))}
 stats.forEach((d,i)=>{const x=left+step*i+step/2;let y=top+plotH;
  d[groupKey].forEach((t,j)=>{const v=t[key];if(v>0){const hh=v/max*plotH;y-=hh;const r=svgEl('rect',{x:x-barW/2,y,width:barW,height:hh,fill:groups[j].color,rx:.7});r.append(svgEl('title',{},d.year+' · '+groups[j].name+': '+fmt(v)+(key==='volume'?' m³ ('+t.known+'/'+t.count+' volumes known)':' applications')));s.append(r)}});
  if(d.count>0&&key==='volume'&&d.known===0){const circ=svgEl('circle',{cx:x,cy:top+plotH-5,r:4,stroke:'#677875',fill:'none','stroke-width':1.4});circ.append(svgEl('title',{},d.year+': '+d.count+' applications, no volumes reported'));s.append(circ)}
  s.append(svgEl('text',{x,y:h-15,'text-anchor':'middle'},String(d.year)));
  if(d[key]>0)s.append(svgEl('text',{x,y:Math.max(top+1,y-4),'text-anchor':'middle','font-size':10},key==='count'?String(d[key]):Math.round(d[key]).toLocaleString('en-CH')));
 });
}

/* Research statistics: use the same filtered selection, dates and classifications as the atlas. */
function cumulativeSeries(stats,key,groupKey){
 const running=stats.length?stats[0][groupKey].map(()=>0):[];
 let known=0,count=0;
 return stats.map(d=>{
   d[groupKey].forEach((g,i)=>running[i]+=g[key]);
   known+=d.known;count+=d.count;
   return {year:d.year,values:running.slice(),known,count};
 });
}
// Keep a zero baseline and choose rounded ticks close to the observed maximum.
function tightAxis(value,target=6,integer=false){
 if(!(value>0))return {max:1,step:1,ticks:[0,1]};
 const raw=value/target,base=10**Math.floor(Math.log10(raw));
 const step=Math.max(integer?1:0,([1,2,2.5,5,10].find(v=>v>=raw/base)||10)*base);
 const intervals=Math.max(1,Math.ceil(value/step-1e-10));
 return {max:intervals*step,step,ticks:Array.from({length:intervals+1},(_,i)=>Number((i*step).toPrecision(12)))};
}
function cumulativeChart(id,series,groups,unit,coverageLabel,format=fmt){
 const s=$(id);if(!s)return;s.replaceChildren();
 const {width:w,height:h}=s.viewBox.baseVal,left=80,right=28,top=18,bottom=36,plotH=h-top-bottom,plotW=w-left-right;
 const totals=series.map(d=>d.values.reduce((sum,v)=>sum+v,0));
 const axis=tightAxis(Math.max(0,...totals),6,unit===' applications'),max=axis.max,x=i=>left+plotW*i/Math.max(1,series.length-1),y=v=>top+plotH*(1-v/max);
 const axisFormat=axis.step<.1?new Intl.NumberFormat('en-CH',{maximumFractionDigits:Math.min(9,Math.max(2,-Math.floor(Math.log10(axis.step))+1))}).format:format;
 for(const v of axis.ticks){const yy=y(v);s.append(svgEl('line',{x1:left,y1:yy,x2:w-right,y2:yy,class:'gridline'}),svgEl('text',{x:left-9,y:yy+4,'text-anchor':'end'},axisFormat(v)))}
 const points=values=>values.map((v,i)=>x(i)+','+y(v));
 let lower=series.map(()=>0);
 groups.forEach((g,j)=>{
   const upper=series.map((d,i)=>lower[i]+d.values[j]);
   if(upper.some((v,i)=>v>lower[i])){
     const area='M'+points(upper).join(' L')+' L'+points(lower).reverse().join(' L')+' Z';
     s.append(svgEl('path',{d:area,fill:g.color,'fill-opacity':.78,stroke:'none'}));
     s.append(svgEl('path',{d:'M'+points(upper).join(' L'),fill:'none',stroke:g.color,'stroke-width':1.5,'stroke-linejoin':'round'}));
   }
   lower=upper;
 });
 if(totals.some(v=>v>0))s.append(svgEl('path',{d:'M'+points(totals).join(' L'),fill:'none',stroke:'#263b39','stroke-width':1.5,'stroke-linejoin':'round'}));
 // Space year labels for the half-width panels, keeping both endpoints and every tooltip.
 const last=series.length-1,intervals=Math.min(last,6);
 const ticks=new Set(Array.from({length:intervals+1},(_,i)=>Math.round(i*last/Math.max(1,intervals))));
 series.forEach((d,i)=>{
   if(ticks.has(i))s.append(svgEl('text',{x:x(i),y:h-15,'text-anchor':'middle'},String(d.year)));
   const info=[d.year+' · total: '+format(totals[i])+unit,...groups.map((g,j)=>g.name+': '+format(d.values[j])+unit)];
   if(coverageLabel)info.push(d.known+'/'+d.count+' '+coverageLabel);
   const step=plotW/Math.max(1,series.length-1),l=Math.max(left,x(i)-step/2),r=Math.min(w-right,x(i)+step/2);
   const hit=svgEl('rect',{x:l,y:top,width:Math.max(1,r-l),height:plotH,fill:'transparent'});
   hit.append(svgEl('title',{},info.join('\n')));s.append(hit);
 });
 if(!totals.some(v=>v>0))s.append(svgEl('text',{x:left+plotW/2,y:top+plotH/2,'text-anchor':'middle'},'No quantified dated values in this selection'));
}
function quantile(sorted,p){
 const i=(sorted.length-1)*p,lo=Math.floor(i),hi=Math.ceil(i);
 return sorted[lo]+(sorted[hi]-sorted[lo])*(i-lo);
}
function distributionGroups(rows,groups,category,value){
 return groups.map(g=>{
   const eligible=rows.filter(p=>category(p)===g.id);
   const observations=eligible.map(p=>({p,value:value(p)})).filter(d=>Number.isFinite(d.value));
   const values=observations.map(d=>d.value).sort((a,b)=>a-b);
   return {...g,eligible:eligible.length,observations,values};
 });
}
function distributionChart(id,groups,unit,logScale=false,compact=false,showMean=false){
 const s=$(id);if(!s)return;s.replaceChildren();
 const w=compact?720:1100,left=compact?176:232,right=compact?126:194,top=14,rowH=56,bottom=46,h=top+rowH*groups.length+bottom,plotW=w-left-right,plotH=rowH*groups.length;
 s.setAttribute('viewBox','0 0 '+w+' '+h);
 const all=groups.flatMap(g=>g.values);
 const calendar=unit==='construction year',valueFmt=calendar?v=>Number.isInteger(v)?String(v):v.toFixed(1):fmt,valueUnit=calendar?'':' '+unit;
 let low=0,high=niceMax(Math.max(0,...all)),ticks=[];
 if(calendar){
   const earliest=all.length?Math.min(...all):1900,latest=all.length?Math.max(...all):2025;
   const axis=tightAxis(Math.max(1,latest-earliest),5,true),step=axis.step;
   low=Math.floor(earliest/step)*step;high=Math.ceil(latest/step)*step;
   // Keep the axis within the observed past instead of extending decades into the future.
   const currentYear=new Date().getFullYear();
   if(all.length&&high>currentYear&&latest<=currentYear)high=Math.max(latest,Math.floor(currentYear/5)*5);
   if(high<=low)high=low+step;
   ticks=Array.from({length:Math.floor((high-low)/step)+1},(_,i)=>low+i*step);
   if(high-ticks.at(-1)>=step*.4)ticks.push(high);
 }else if(logScale){
   low=all.length?Math.floor(Math.log10(Math.min(...all))):-1;
   high=all.length?Math.ceil(Math.log10(Math.max(...all))):2;
   if(high<=low)high=low+1;
   ticks=Array.from({length:high-low+1},(_,i)=>10**(low+i));
 }else{
   const axis=tightAxis(Math.max(0,...all),5,unit==='years');high=axis.max;ticks=axis.ticks;
 }
 const x=value=>left+plotW*((logScale?Math.log10(value):value)-low)/(high-low);
 for(const t of ticks){const xx=x(t);s.append(svgEl('line',{x1:xx,y1:top,x2:xx,y2:top+plotH,class:'gridline'}),svgEl('text',{x:xx,y:top+plotH+17,'text-anchor':'middle'},logScale?t.toLocaleString('en-CH',{maximumFractionDigits:8}):valueFmt(t)))}
 s.append(svgEl('text',{x:left+plotW/2,y:h-8,'text-anchor':'middle'},(calendar?'Original construction year':unit)+(logScale?' · logarithmic scale':'')));
 groups.forEach((g,i)=>{
   const cy=top+rowH*i+rowH/2,values=g.values,n=values.length;
   s.append(svgEl('circle',{cx:12,cy:cy-7,r:4,fill:g.color}),svgEl('text',{x:24,y:cy-3},g.name),svgEl('text',{x:24,y:cy+13,fill:'#667672'},n+' / '+g.eligible+' with data'));
   if(!n){s.append(svgEl('text',{x:left+plotW/2,y:cy+4,'text-anchor':'middle'},'No available values'));return}
   const min=values[0],max=values[n-1],q1=quantile(values,.25),med=quantile(values,.5),q3=quantile(values,.75),by=cy+7;
   // Points show individual observations; the box marks the interquartile range.
   g.observations.forEach((d,j)=>{
     const dot=svgEl('circle',{cx:x(d.value),cy:cy-13+(j%3)*3,r:2.4,fill:g.color,'fill-opacity':.4});
     const evidence=d.p.deckThickness;
     const tip=d.p.name+' · '+valueFmt(d.value)+valueUnit+(calendar?' (original construction year)':'')+(evidence?'\n'+fmt(evidence.volume)+' m³ / '+fmt(evidence.area)+' m²\nArea: '+evidence.source:'');
     dot.append(svgEl('title',{},tip));s.append(dot);
   });
   const box=svgEl('g',{'aria-label':g.name+' distribution'});
   box.append(svgEl('line',{x1:x(min),y1:by,x2:x(max),y2:by,stroke:g.color,'stroke-width':1.5}));
   for(const v of [min,max])box.append(svgEl('line',{x1:x(v),y1:by-5,x2:x(v),y2:by+5,stroke:g.color,'stroke-width':1.4}));
   box.append(svgEl('rect',{x:x(q1),y:by-8,width:Math.max(.8,x(q3)-x(q1)),height:16,rx:1,fill:g.color,'fill-opacity':.3,stroke:g.color,'stroke-width':1.4}),svgEl('line',{x1:x(med),y1:by-9,x2:x(med),y2:by+9,stroke:'#203b36','stroke-width':2}));
   box.append(svgEl('title',{},g.name+' · n='+n+'\nMin '+valueFmt(min)+' · Q1 '+valueFmt(q1)+' · median '+valueFmt(med)+' · Q3 '+valueFmt(q3)+' · max '+valueFmt(max)+valueUnit));s.append(box);
   const mean=values.reduce((sum,v)=>sum+v,0)/n;
   s.append(svgEl('text',{x:w-right+14,y:cy-(showMean?10:3)},'Median '+valueFmt(med)+valueUnit));
   if(showMean)s.append(svgEl('text',{x:w-right+14,y:cy+5},'Mean '+valueFmt(mean)+valueUnit));
   s.append(svgEl('text',{x:w-right+14,y:cy+(showMean?20:13)},valueFmt(min)+'–'+valueFmt(max)+valueUnit));
 });
}

/* Observed equivalent thickness from independently sourced deck surface and UHPFRC
 * quantity. Never use atlasSavings() areas: those can be inferred from 70 mm. */
const ATLAS_THICKNESS_EXCLUSIONS={
 'CH-010':'La Morge includes widening and UHPFRC edge elements.',
 'CH-039':'Valtschiel has a documented 30 mm layer. Its treated width is unconfirmed.',
 'CH-137':'Versell has only secondary inventory dimensions and no confirmed treated width.',
 'CH-262':'Saint-Jean has only a maximum overall width. The treated width is unconfirmed.',
 'CH-382':'Koblenz includes two external footways. The treated width is unconfirmed.',
 'CH-063':'Moudon: partial waterproofing only; full bridge area is incompatible.',
 'CH-067':'Chandelar: UHPFRC limited to curbs and sidewalks.',
 'CH-237':'Suhre: full new structural deck, not a protective or strengthening layer.',
 'CH-256':'Brinaz: available area describes the old deck before replacement works.',
 'CH-290':'Habsburgbrücke: supplier total includes footways and a carriageway trial.',
 'CH-330':'Weinland: local pier/crossbeam repair, not a deck-wide intervention.',
 'CH-375':'Ferpècle: total volume includes widening, support-system conversion and crossbeams.',
 'CH-386':'NB74: curb protection only.'
};
const ATLAS_THICKNESS_DECK_AREAS={
 'CH-239':{area:520,source:'Pegrila, Gamsen railway overpass: 520 m² and 25 m³ UHPFRC on roadway.',url:'https://pegrila.ch/de/bruecke-ueber-die-eisenbahn-gamsen/'}
};
function thicknessCandidate(p){
 if(!['road','rail'].includes(p.type))return false;
 const category=interventionOf(p).id;
 // Same 76 strengthening road/rail applications as the savings analysis.
 // Treat all as potentially deck-related, independently of application tags.
 if(['strengthening','both'].includes(category))return ATLAS_SAVINGS_BRIDGE_IDS.has(p.id);
 if(category!=='protection'||ATLAS_THICKNESS_EXCLUSIONS[p.id])return false;
 const roles=p.details?.application||[];
 const deck=roles.includes('Deck waterproofing');
 return deck||(!roles.some(r=>/curb/i.test(r))&&roles.some(r=>r==='Waterproofing'||r==='Wearing surface'));
}
function atlasDeckThickness(p){
 if(!thicknessCandidate(p)||ATLAS_THICKNESS_EXCLUSIONS[p.id]||!hasVolume(p)||p.volume<=0||p.volumeScope==='group')return null;
 const g=ATLAS_THICKNESS_DECK_AREAS[p.id]||atlasBridgeGeometry(p.id);
 if(!Number.isFinite(g?.area)||g.area<=0||/volume\s*\/|derived from.*thickness|equivalent thickness/i.test(g.basis||''))return null;
 return {mm:1000*p.volume/g.area,volume:p.volume,area:g.area,source:g.source||g.basis||'Documented deck area'};
}

function renderResearchStatistics(rows,stats){
 if(!$('cumulative-count-chart'))return;
 for(const [prefix,groups,groupKey] of [
   ['cumulative',STAT_INTERVENTIONS,'byInterventionCombined'],
   ['cumulative-structure',TYPES,'byType']
 ]){
   const legend=$(prefix+'-legend');legend.replaceChildren();
   for(const t of groups){const l=el('span','');l.append(dot(t),document.createTextNode(t.name));legend.append(l)}
   cumulativeChart(prefix+'-count-chart',cumulativeSeries(stats,'count',groupKey),groups,' applications',null);
   cumulativeChart(prefix+'-volume-chart',cumulativeSeries(stats,'volume',groupKey),groups,' m³','volumes available');
 }
 const dated=rows.filter(p=>Number.isFinite(p.interventionYear));
 $('cumulative-note').textContent=(rows.length-dated.length)+' undated application(s) omitted. Volume includes available recorded and estimated quantities; '+dated.filter(p=>!hasVolume(p)).length+' dated application(s) lack a volume. Group totals are counted once.';
 const category=statisticsInterventionOf;
 const volume=distributionGroups(rows,STAT_INTERVENTIONS.filter(t=>t.id!=='unknown'),category,p=>hasVolume(p)&&p.volume>0&&p.volumeScope!=='group'?p.volume:null);
 distributionChart('volume-distribution-chart',volume,'m³',true);
 const groupTotals=rows.filter(p=>hasVolume(p)&&p.volumeScope==='group').length;
 $('volume-distribution-note').textContent='Positive individual application volumes only. '+groupTotals+' combined group total(s) excluded from this distribution; they remain in the cumulative volume. Unclassified applications are omitted; sample coverage is shown for each classified intervention type.';
 const history=new Map(rows.map(p=>[p.id,atlasStructureHistory(p)]));
 const ageGroups=STAT_INTERVENTIONS.filter(t=>['strengthening','protection'].includes(t.id));
 const ageRows=rows.filter(isBridge).filter(p=>{
   const h=history.get(p.id);
   return !h.newBuild&&!(Number.isFinite(h.constructionYear)&&Number.isFinite(h.interventionYear)&&h.interventionYear<=h.constructionYear);
 });
 const twoGroups=p=>['strengthening','protection'].includes(category(p))?category(p):null;
 const thicknessRows=rows.filter(thicknessCandidate).map(p=>({...p,deckThickness:atlasDeckThickness(p)}));
 const thickness=distributionGroups(thicknessRows,ageGroups,twoGroups,p=>p.deckThickness?.mm??null);
 distributionChart('thickness-distribution-chart',thickness,'mm',false,true,true);
 const age=distributionGroups(ageRows,ageGroups,twoGroups,p=>{
   const h=history.get(p.id);
   return !h.estimatedYear&&Number.isFinite(h.constructionYear)&&Number.isFinite(h.interventionYear)?h.interventionYear-h.constructionYear:null;
 });
 distributionChart('age-distribution-chart',age,'years',false,true);
 const construction=distributionGroups(ageRows,ageGroups,twoGroups,p=>{
   const h=history.get(p.id);
   return !h.estimatedYear&&Number.isFinite(h.constructionYear)?h.constructionYear:null;
 });
 distributionChart('construction-year-distribution-chart',construction,'construction year',false,true);
 const spans=distributionGroups(rows.filter(isBridge),STAT_INTERVENTIONS.filter(t=>t.id!=='unknown'),category,p=>{
   const v=history.get(p.id).maxSpan;return Number.isFinite(v)&&v>0?v:null;
 });
 distributionChart('span-distribution-chart',spans,'m',false,true);
}

function roundedSavings(v){return fmt(Math.round(v))}
function savingMoney(v){return 'CHF '+savingAmount(v)}
function savingAmount(v){return v>=1000000?fmt(v/1e6)+' million':fmt(Math.round(v/1000)*1000)}
function renderSavings(rows){
  const total=atlasSavingsTotals(rows),summary=$('savings-total'),annualBody=$('savings-annual-table');
  $('savings-count').textContent=fmt(total.count);
  $('savings-coverage').textContent=fmt(total.known)+' / '+fmt(total.count)+' quantified';
  $('savings-area').textContent=total.known?roundedSavings(total.area)+' m²':'—';
  $('savings-area-note').textContent=total.documented+' documented areas · '+(total.known-total.documented)+' equivalent / proxy areas';
  $('savings-carbon').textContent=total.known?fmt(Math.round(total.carbon/100)*100)+' tCO₂e':'—';
  $('savings-cost').textContent=total.known?'CHF '+savingAmount(total.cost):'—';
  const missing=total.missing===1?'1 application lacks':fmt(total.missing)+' applications lack';
  $('savings-note').textContent=total.count
    ? (total.missing?missing+' sufficient area or volume data for an estimate. ':'')+'Each strengthening intervention is counted separately, including repeat work on the same bridge.'
    : 'No eligible road or railway bridge strengthening applications match the current filters.';
  if(summary)summary.replaceChildren();
  if(summary&&total.count){
    const tr=el('tr','');
    for(const value of [ATLAS_SAVINGS_SCOPE.name,total.known+' / '+total.count,total.known?roundedSavings(total.area):'—',total.known?roundedSavings(total.carbon):'—',total.known?savingMoney(total.cost):'—'])tr.append(el('th','',value));
    summary.append(tr);
  }
  const datasets=years.map(year=>({year,...atlasSavingsTotals(rows.filter(p=>p.interventionYear===year))}));
  const undated=atlasSavingsTotals(rows.filter(missingInterventionYear));
  if(annualBody){annualBody.replaceChildren();
  for(const d of [...datasets.filter(x=>x.count>0),...(undated.count?[{year:'Unknown',...undated}]:[])]){
    const tr=el('tr','');for(const a of [d.year,d.known+' / '+d.count,d.known?roundedSavings(d.area):'—',d.known?roundedSavings(d.carbon):'—',d.known?savingMoney(d.cost):'—'])tr.append(el('td','',a));annualBody.append(tr);
  }
  if(!annualBody.children.length){const tr=el('tr','');const td=el('td','muted','No eligible road or railway bridges in this selection.');td.setAttribute('colspan','5');tr.append(td);annualBody.append(tr)}}
  if($('savings-cost-chart')){
    let carbon=0,cost=0,known=0,count=0;
    const cumulative=datasets.map(d=>{carbon+=d.carbon||0;cost+=d.cost||0;known+=d.known;count+=d.count;return {year:d.year,carbon,cost,known,count}});
    const series=key=>cumulative.map(d=>({year:d.year,values:[key==='cost'?d.cost/1e6:d.carbon],known:d.known,count:d.count}));
    cumulativeChart('savings-chart',series('carbon'),[{name:'Avoided carbon',color:'#347a71'}],' tCO₂e','applications quantified');
    cumulativeChart('savings-cost-chart',series('cost'),[{name:'Avoided construction cost',color:'#2773a6'}],' million CHF','applications quantified');
    $('savings-cumulative-note').textContent='Cumulative estimates include dated quantified applications only. '+undated.count+' undated eligible application(s) omitted; headline totals include them if quantified. Values use the assumptions above.';
    return;
  }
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
    const g=ATLAS_SAVINGS_SCOPE;
    panel.append(factGrid([['Screening scope',g.name],['Estimated / documented surface',fmt(t.area)+' m²'],['Avoided carbon',roundedSavings(t.carbon)+' tCO₂e'],['Avoided construction cost',savingMoney(t.cost)]]),el('p','small',t.basis));
    if(t.source!==ATLAS_SAVINGS_MODEL.url)panel.append(external(t.source,'Area source ↗'));
    panel.append(el('p','small','The same replacement assumptions apply to road and railway bridges. For a project-specific LCA or LCC, consult the project publications.'));
  }
  panel.append(external(ATLAS_SAVINGS_MODEL.url,'Bertola, Küpfer & Brühwiler (2026) · Nature Communications ↗'));
  return panel;
}

// Swiss Federal Statistical Office, AREA_HA, 1 January 2025. Keep source precision.
const cantonAreaHa={"ZH":172894,"BE":595851,"LU":149352,"UR":107653,"SZ":90788,"OW":49058,"NW":27584,"GL":68531,"ZG":23873,"FR":167243,"SO":79046,"BS":3695,"BL":51767,"SH":29842,"AR":24284,"AI":17248,"SG":202820,"GR":710530,"AG":140380,"TG":99433,"TI":281215,"VD":321202,"VS":522464,"NE":80216,"GE":28249,"JU":83851};
// FSO STATPOP, permanent residents on 31 December 2025, https://statistik.admin.ch/fr/asset/36681811
const cantonPopulation={
  ZH:1632918,BE:1076127,LU:441500,UR:38581,SZ:170072,OW:39879,NW:45664,GL:42451,ZG:135018,
  FR:350918,SO:291583,BS:204157,BL:303872,SH:90087,AR:57221,AI:16890,SG:544040,GR:207400,
  AG:743768,TG:302806,TI:359783,VD:863650,VS:376113,NE:180365,GE:537084,JU:75178
};
const swissPopulation=Object.values(cantonPopulation).reduce((sum,n)=>sum+n,0);
const per100k=(count,population)=>count*100000/population;
// Interior label anchors in the same projection as pathFor(). Small cantons have callouts.
const cantonLabels={
  ZH:[651,160],BE:[436,397],LU:[527,259],UR:[648,349],SZ:[670,278],OW:[550,337],
  NW:[595,308],GL:[744,303],ZG:[623,239],FR:[309,394],SO:[399,216],BS:[415,112,384,69],
  BL:[457,154],SH:[627,58],AR:[785,176,874,136],AI:[813,193],SG:[755,213],
  GR:[884,388],AG:[546,148],TG:[732,102],TI:[673,496],VD:[187,411],VS:[446,549],
  NE:[244,290],GE:[105,533,65,573],JU:[320,173]
};
const cantonShapes=CANTONS.map(({canton:code,polygons})=>({code,path:pathFor(polygons)}));
function cantonStats(rows){
 return cantonShapes.map(({code,path})=>{
  const projects=rows.filter(p=>p.canton===code);
  const count=projects.length,area=cantonAreaHa[code]/100,known=projects.filter(hasVolume).length;
  const population=cantonPopulation[code];
  return {code,name:cantonNames[code],path,count,area,density:count*100/area,population,perCapita:per100k(count,population),
    known,volume:known?sumVolume(projects):null};
 });
}
const cantonColours=['#edf0ef','#d6ede7','#aeddd2','#78c4b6','#389d92','#146e68','#073f43'];
const cantonMeasures={
  density:{name:'Projects per 100 km²',limits:[0,0.5,1,2,4,8],labels:['0','≤0.5','≤1','≤2','≤4','≤8','>8']},
  perCapita:{name:'Projects per 100,000 residents',limits:[0,1,2,5,10,20],labels:['0','≤1','≤2','≤5','≤10','≤20','>20']},
  count:{name:'Recorded projects',limits:[0,4,9,19,39,79],labels:['0','1–4','5–9','10–19','20–39','40–79','80+']}
};
let cantonMeasure='density',activeCanton=null;
const cantonControls=new Map();
const cantonRate=x=>x.toFixed(2);
const areaRate=value=>cantonRate(value)+' per 100 km²';
const populationRate=value=>cantonRate(value)+' per 100,000 residents';
function selectCanton(d,fromMap=false){
  activeCanton=d.code;
  for(const [code,c] of cantonControls){
    const selected=code===d.code;
    c.shape.setAttribute('aria-pressed',String(selected));
    c.button.setAttribute('aria-pressed',String(selected));
    c.row.classList.toggle('selected',selected);
  }
  if(fromMap){
    const pane=$('canton-ranking'),row=cantonControls.get(d.code).row;
    pane.scrollTop=Math.max(0,row.offsetTop-pane.clientHeight/2);
  }
  const status=$('canton-detail'),intro=el('div','');
  const byPopulation=cantonMeasure==='perCapita';
  intro.append(el('strong','',d.name+' · '+d.code),el('span','',byPopulation?fmt(d.population)+' residents':fmt(d.area)+' km²'));
  const amount=el('div','');
  amount.append(el('strong','',fmt(d.count)+(d.count===1?' project':' projects')),el('span','',byPopulation?populationRate(d.perCapita):areaRate(d.density)));
  const volume=el('div','');
  volume.append(el('strong','',d.known?fmt(d.volume)+' m³':'—'),el('span','',d.count?d.known+' / '+d.count+' volumes available':'No records'));
  status.replaceChildren(intro,amount,volume);
}
function renderCantons(){
  const measure=cantonMeasures[cantonMeasure];
  const list=cantonStats(current).sort((a,b)=>b[cantonMeasure]-a[cantonMeasure]||a.name.localeCompare(b.name));
  const area=list.reduce((s,d)=>s+d.area,0),covered=list.filter(d=>d.count>0).length;
  const average=cantonMeasure==='perCapita'
    ?populationRate(per100k(current.length,swissPopulation))
    :areaRate(current.length*100/area);
  $('canton-summary').textContent=fmt(current.length)+' matching applications in '+covered+' of '+list.length+' cantons · Swiss average '+average;
  for(const mode of Object.keys(cantonMeasures)){
    const selected=mode===cantonMeasure;
    $('canton-'+mode).setAttribute('aria-pressed',String(selected));
    $('canton-'+mode+'-head').setAttribute('aria-sort',selected?'descending':'none');
  }
  const legend=$('canton-legend'),map=$('canton-map'),body=$('canton-rows');
  legend.replaceChildren(el('strong','',measure.name));
  measure.labels.forEach((label,i)=>{
    const key=el('span',''),swatch=el('i','');
    swatch.style.background=cantonColours[i];key.append(swatch,document.createTextNode(label));legend.append(key);
  });
  const labels=svgEl('g',{'aria-hidden':'true',class:'canton-labels'});
  map.replaceChildren();body.replaceChildren();cantonControls.clear();
  map.setAttribute('aria-label',measure.name+' by canton');
  for(const d of list){
    const value=d[cantonMeasure],band=measure.limits.filter(limit=>value>limit).length;
    const title=d.name+' · '+d.count+(d.count===1?' project':' projects')+' · '+areaRate(d.density)+' · '+populationRate(d.perCapita);
    const shape=svgEl('path',{d:d.path,fill:cantonColours[band],'fill-rule':'evenodd',role:'button',tabindex:0,'data-code':d.code,'aria-label':title});
    shape.append(svgEl('title',{},title));
    shape.onclick=()=>selectCanton(d,true);
    shape.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectCanton(d,true)}};
    map.append(shape);
    const [x,y,lx,ly]=cantonLabels[d.code];
    if(lx)labels.append(svgEl('line',{x1:x,y1:y,x2:lx,y2:ly}));
    const label=svgEl('text',{x:lx||x,y:ly||y,'text-anchor':'middle','dominant-baseline':'central'},d.code);
    label.onclick=()=>selectCanton(d,true);labels.append(label);
    const row=el('tr',''),name=el('td',''),button=el('button','',d.name);
    row.dataset.code=d.code;button.type='button';button.title=title;button.setAttribute('aria-label',title);
    row.onclick=()=>selectCanton(d);
    const key=el('i','');key.style.background=cantonColours[band];name.append(key,button);
    const cell=(mode,text)=>el('td',cantonMeasure===mode?'canton-value':'',text);
    row.append(name,cell('count',fmt(d.count)),cell('density',cantonRate(d.density)),
      cell('perCapita',cantonRate(d.perCapita)),el('td','',d.known?fmt(d.volume):'—'));
    body.append(row);cantonControls.set(d.code,{shape,row,button});
  }
  map.append(labels);
  selectCanton(list.find(d=>d.code===$('canton').value)||list.find(d=>d.code===activeCanton&&d.count)||list[0]);
}
for(const mode of Object.keys(cantonMeasures)){
  $('canton-'+mode).onclick=()=>{
    if(mode===cantonMeasure)return;
    cantonMeasure=mode;activeCanton=null;renderCantons();syncUrl();
    $('canton-ranking').scrollTop=0;
  };
}
$('export-cantons').onclick=()=>downloadCSV('swiss-uhpfrc-cantons.csv',[
  ['code','canton','projects','area_km2_2025','projects_per_100_km2','reported_volume_m3','volumes_reported','volumes_missing','permanent_residents_2025','projects_per_100000_residents'],
  ...cantonStats(current).sort((a,b)=>a.code.localeCompare(b.code)).map(d=>[d.code,d.name,d.count,d.area,+d.density.toFixed(6),
    d.known?+d.volume.toFixed(6):'',d.known,d.count-d.known,d.population,+d.perCapita.toFixed(6)])
]);

function renderAnnual(rows){renderHeatmap(rows);renderSavings(rows);const legend=$('chart-legend');legend.replaceChildren();for(const t of grouping()){const l=el('span','');l.append(dot(t),document.createTextNode(t.name));legend.append(l)}annual=summarize(rows);chart('count-chart',annual,'count');chart('volume-chart',annual,'volume');renderResearchStatistics(rows,annual);
 const undated=rows.filter(missingInterventionYear),missing=rows.filter(p=>!hasVolume(p)).length;$('annual-note').textContent='Hollow markers in the volume chart indicate years with applications but no available volume. '+undated.length+' application(s) with unknown intervention year omitted from the charts. '+missing+' selected application(s) lack a volume. Zero-height bars do not imply zero national consumption.';
}
const fieldIds=['search','canton','structure','intervention','from','to'];
function missingInterventionYear(p){
 return p.interventionYear==null;
}
const urlKeys={search:'q',canton:'canton',structure:'type',intervention:'intervention',from:'from',to:'to'};
for(const c of Object.keys(cantonNames).sort())$('canton').append(option(c,c+' · '+cantonNames[c]));
for(const y of [...new Set(datedYears)].sort((a,b)=>a-b)){$('from').append(option(y,y));$('to').append(option(y,y))}
for(const t of TYPES){
 $('structure').append(option(t.id,t.name));
 $('submission-structure').append(option(t.name,t.name));
}
for(const t of INTERVENTIONS)$('intervention').append(option(t.id,t.name));
const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/œ/g,'oe').replace(/ß/g,'ss');
const searchWords=s=>normalize(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const cantonAliases={GE:'Geneva Genève Genf Ginevra',LU:'Lucerne Luzern',ZH:'Zurich Zürich Zurigo',FR:'Fribourg Freiburg',VS:'Valais Wallis',BE:'Bern Berne',BS:'Basel Bâle Basilea',BL:'Basel-Landschaft Bâle-Campagne',GR:'Graubünden Grisons Grigioni',TI:'Ticino Tessin'};
const projectAliases={'CH-146':'Pont de Bramois Torrent de Verbier Le Châble','CH-342':'Maillartbrücke Maillart Aarebrücke Aarburg','CH-375':'Pont de Ferpècle Pont sur la Borgne','CH-192':'Kriessern Mäder Kriessern-Mäders','CH-023':'Pont des Vernettes PI RC 601','CH-287':'Pont de l’Aiguillon Baulmes'};
const searchTokens=new Map(records.map(p=>{const d=p.details,h=atlasStructureHistory(p),g=atlasBridgeGeometry(p.id);return [p.id,searchWords([p.name,p.id,p.details.mergedRecords?.join(' '),p.place,p.canton,cantonNames[p.canton],cantonAliases[p.canton],projectAliases[p.id],p.note,p.interventionNote,d.projectDescription,d.datasheetNote,d.archiveNote,d.projectAuthor,d.contractor,d.supplier,d.client,d.product,d.materialClass,d.application?.join(' '),h.note,g?.source].filter(Boolean).join(' '))]}));
function hasFilters(){return fieldIds.some(id=>$(id).value.trim())}
function filtered(){
 const query=$('search').value.trim();
 const idMatch=query.match(/^(?:(?:atlas\s*)?id\s*#?\s*|#)(\d+)$/i);
 const atlasId=idMatch ? Number(idMatch[1]) : /^\d+$/.test(query)&&index.has(query) ? Number(query) : null;
 const legacy=/^CH-/i.test(query) ? index.get(query.toUpperCase()) : null;
 const q=searchWords(query),from=+$('from').value,to=+$('to').value;
 return records.filter(p=>{
 const year=p.interventionYear;
 const hay=searchTokens.get(p.id)||[];
 const matches=atlasId!==null ? p.atlasId===atlasId : legacy ? p===legacy : q.every(w=>hay.some(token=>token.startsWith(w)));
 return matches&&(!$('canton').value||p.canton===$('canton').value)&&(!$('structure').value||p.type===$('structure').value)&&(!$('intervention').value||p.intervention===$('intervention').value)&&(!from||(year!=null&&year>=from))&&(!to||(year!=null&&year<=to));
 });
}
function urlFor(id=null){const u=new URL(location.href);u.search='';u.hash='';if(activeView!=='map')u.searchParams.set('view',activeView);if(activeView==='statistics'&&cantonMeasure!=='density')u.searchParams.set('cantonMeasure',cantonMeasure);for(const field of fieldIds){const v=$(field).value;if(v)u.searchParams.set(urlKeys[field],v)}if(sort!=='photo')u.searchParams.set('sort',sort);writeExploreUrl(u);if(id)u.searchParams.set('project',id);return u}
function syncUrl(push=false){const u=urlFor(profileId);if(u.href!==location.href)history[push?'pushState':'replaceState']({},'',u)}
const viewNames = Array.from(document.querySelectorAll('.tabs [data-view]'), button => button.dataset.view);
function readUrl(){const u=new URL(location.href),v=u.searchParams.get('view');activeView=viewNames.includes(v)?v:'map';readExploreUrl(u);const requested=u.searchParams.get('sort');
 const mode=u.searchParams.get('cantonMeasure');
 cantonMeasure=Object.hasOwn(cantonMeasures,mode)?mode:'density';
 sort=requested==='year'?'updated':requested==='year-asc'?'updated-asc':['photo','built','updated','updated-asc','span','intervention','name','volume'].includes(requested)?requested:'photo';for(const id of fieldIds){const v=u.searchParams.get(urlKeys[id])||'';$(id).value=v}profileId=index.get(u.searchParams.get('project'))?.id??null;$('sort-grid').value=$('sort-list').value=sort;pages={grid:0,list:0};selected=null;refresh(false);if(profileId)renderProfile(index.get(profileId));else showBrowser()}
function makeLink(p,label,cls=''){const a=el('a',cls,label);a.href=urlFor(p.id).href;a.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();openProfile(p)};return a}
function external(url,label){const a=el('a','',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function tag(p){const t=interventionOf(p),s=el('span','tag');s.append(dot(t),document.createTextNode(t.name));return s}
function locationPrecision(p){return p.approximate?'Approximate':p.locationConfirmed?'Confirmed':'Recorded'}
function locationText(p){return [p.place,p.canton].filter(Boolean).join(' · ')||'Location not documented'}
function yearText(p){return p.interventionYear!=null?'Intervention year '+p.interventionYear:'Intervention year unknown'}
const PHOTO_DISPLAY_CREDITS = {"Supplied Numa Bertola research archive (photographer not stated)":"Numa Bertola","P. Schiltz / 2021 review project archive":"P. Schiltz","Brühwiler et al. (2015; individual photographer not stated)":"Brühwiler et al. (2015)","INGPHI – project archive":"INGPHI","INGPHI project archive (individual photographer not stated)":"INGPHI","Element AG / supplied project archive":"Element AG","KIBAG / AHADUR project archive":"KIBAG / AHADUR","Supplied building project archive (photographer not stated)":"Project documentation","Edgar Kälin / supplied project archive":"Edgar Kälin","Supplied research archive (photographer not stated)":"Research documentation","Edgar Kälin / KIBAG project archive":"Edgar Kälin / KIBAG","Supplied Coop Fribourg-Sud archive (photographer not stated)":"Coop Fribourg-Sud project documentation","Numa Bertola presentation (photographer not stated)":"Numa Bertola (presentation)","Edgar Kälin, Eugen Brühwiler & Numa Bertola (publication; individual photographer not stated)":"Kälin, Brühwiler & Bertola (2025)","Müller-Steinag Element AG (project archive; individual photographer not stated)":"Müller-Steinag Element AG"};
function photoDisplayCredit(photo){const credit=PHOTO_DISPLAY_CREDITS[photo.credit]||photo.credit||'Project documentation';return credit.replace(/\s*[—–-]\s*conference publication; individual photographer not identified/i,' · Journée CFUP').replace(/\s*\(publication; individual photographer not identified\)/i,' · publication')}
function photoDisplayLicence(photo){return String(photo.licence||'Reuse permission not established').trim()}
function photoDisplayCaption(photo){return String(photo.caption||'').replace(/\s*; credit (?:retained|as stated on slide|as shown on slide)\.?$/i,'.').replace(/\s*(?:Photographer\/organisation credit supplied with image|Credit supplied with image)\.$/i,'').trim()}
function photoBox(p,photo=p.details.photos[0],credit=true){const box=el('div','photo');const placeholder=()=>{box.replaceChildren();const h=el('div','placeholder');const icon=svgEl('svg',{viewBox:'0 0 48 48','aria-hidden':'true',fill:'none',stroke:'currentColor','stroke-width':1.4});icon.append(svgEl('rect',{x:5,y:8,width:38,height:32,rx:4}),svgEl('path',{d:'M5 34 L17 23 L25 29 L33 19 L43 30'}),svgEl('circle',{cx:17,cy:17,r:3}));h.append(icon,el('span','',photo?'Photograph unavailable':'No project photograph'));box.append(h)};
 if(!photo){placeholder();return box}const img=el('img','');img.alt=photo.caption+' — '+p.name;img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.onerror=placeholder;img.onload=()=>{if(img.naturalHeight>img.naturalWidth)img.classList.add('portrait')};img.src=photo.src;box.append(img);if(credit)box.append(el('span','photo-source-mini','Source: '+photoDisplayCredit(photo)));return box}
function showBrowser(){
 const returningFromProfile=!$('profile').hidden;
 profileId=null;
 $('profile').hidden=true;
 $('atlas-browser').hidden=false;
 document.title='Swiss UHPFRC Atlas · Sustainable Concrete Structures Laboratory';
 renderActive();
 if(returningFromProfile)$('atlas-content').scrollIntoView({block:'start'});
}
function switchView(v,push=true){activeView=v;showBrowser();if(push)syncUrl(true)}
function useFullInventory(){return ['recent','lca','compare','benchmark'].includes(activeView)}
document.querySelectorAll('[data-view]').forEach(b=>{b.onclick=()=>switchView(b.dataset.view);b.onkeydown=e=>{const tabs=[...document.querySelectorAll('.tabs [data-view]')],i=tabs.indexOf(b);const next=e.key==='ArrowRight'?(i+1)%tabs.length:e.key==='ArrowLeft'?(i+tabs.length-1)%tabs.length:e.key==='Home'?0:e.key==='End'?tabs.length-1:-1;if(next>=0){e.preventDefault();tabs[next].focus();switchView(tabs[next].dataset.view)}}});
function recentEntrySources(project){
 const sources=el('td','recent-sources');
 const links=new Map();
 for(const ref of project.details.references){
  if(ref.kind==='Location source'||ref.kind==='Location map')continue;
  links.set(ref.url,ref.label);
  if(ref.pdf&&!links.has(ref.pdf))links.set(ref.pdf,'PDF documentation');
 }
 for(const match of ATLAS_DOCUMENTATION.projects[project.id]?.documents||[]){
  const doc=ATLAS_DOCUMENTATION.documents[match.doc];
  if(!doc)continue;
  const url=atlasPDFPage(doc.local||doc.pdf,match.page);
  if(!links.has(url))links.set(url,doc.title+' (PDF)');
 }
 if(!links.size){
  sources.append(el('span','muted',project.source?project.source+' · No public link':'No project source documented'));
  return sources;
 }
 const list=el('ul');
 for(const [url,label] of links){
  const item=el('li');
  item.append(atlasExternalRef(url,label));
  list.append(item);
 }
 sources.append(list);
 return sources;
}
function renderRecentEntries(){
 const added=records.filter(p=>p.atlasId>ATLAS_ENTRY_HISTORY_END_ID)
   .sort((a,b)=>b.atlasId-a.atlasId).map(p=>[p.id,p.addedToAtlas]);
 const historic=ATLAS_ENTRY_HISTORY.flatMap(([date,ids])=>ids.map(id=>[id,date]));
 const entries=[...added,...historic].filter(([id])=>index.get(id)?.id===id).slice(0,25);
 const dateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 const table=$('recent-projects');
 table.replaceChildren();
 for(const [id,date] of entries){
  const project=index.get(id);
  const row=el('tr');
  row.dataset.project=id;
  const name=el('th');
  name.scope='row';
  name.append(makeLink(project,project.name),el('div','muted',atlasIdLabel(project)+' · '+locationText(project)),el('div','muted',yearText(project)));
  const registered=el('td');
  const dateValue=Date.parse(date);
  if(Number.isFinite(dateValue)){
   const time=el('time','',dateFormat.format(dateValue));
   time.dateTime=date;
   registered.append(time);
  }else{
   registered.textContent='—';
  }
  row.append(name,registered,recentEntrySources(project));
  table.append(row);
 }
}
function renderMethodCoverage(){
 const list=$('method-coverage');
 if(list.childElementCount)return;
 const bridges=records.filter(isBridge);
 const volumes=records.filter(hasVolume);
 const estimated=volumes.filter(p=>fromMass(p)||p.volumeEstimated).length;
 const grouped=volumes.filter(p=>p.volumeScope==='group').length;
 const datedBridges=bridges.filter(p=>{
   const h=atlasStructureHistory(p);
   return Number.isFinite(h.constructionYear)&&!h.estimatedYear;
 });
 const areas=bridges.filter(p=>atlasBridgeGeometry(p.id)?.area>0);
 for(const [label,n,total] of [
   ['Intervention year · all applications',datedYears.length,records.length],
   ['UHPFRC volume · all applications',volumes.length,records.length],
   ['Construction year · bridge applications',datedBridges.length,bridges.length],
   ['Bridge area · bridge applications',areas.length,bridges.length]
 ]){
   const row=el('div'),count=el('dd','',fmt(n)+' / '+fmt(total)+' ('+(total?atlasShare(n,total):'—')+')');
   const track=el('span','coverage-track'),fill=el('span');
   track.setAttribute('aria-hidden','true');
   fill.style.width=(total?100*n/total:0)+'%';
   track.append(fill);count.append(track);row.append(el('dt','',label),count);list.append(row);
 }
 $('method-volume-note').textContent='Provisional construction years are excluded. Bridge applications include road, railway and pedestrian bridges. Of the '+fmt(volumes.length)+' volume entries, '+fmt(estimated)+' are flagged as estimates and '+fmt(grouped)+' cover groups of structures.';
}
function renderToolbar(hideDownloads=false){
 for(const tab of document.querySelectorAll('.tabs [data-view]')){
  const active=tab.dataset.view===activeView;
  tab.classList.toggle('active',active);
  tab.setAttribute('aria-pressed',String(active));
  tab.setAttribute('aria-selected',String(active));
  tab.setAttribute('aria-controls',active&&profileId?'profile':'view-'+tab.dataset.view);
  tab.tabIndex=active?0:-1;
 }
 document.querySelector('.project-downloads').hidden=hideDownloads;
 $('export-filtered').hidden=useFullInventory()||!current.length||current.length===records.length;
 $('export-filtered').title='Download '+current.length+' matching applications on all five worksheets';
}
function renderActive(){
 if(activeView!=='map'){timelineYear=null;pauseTimeline()}
 $('timeline-open').disabled=!current.some(p=>Number.isFinite(p.interventionYear));
 const reading = ['recent','documentation','uhpfrc','methodology'].includes(activeView);
 const exploring=['compare','benchmark'].includes(activeView);
 renderToolbar(reading||exploring);
 document.querySelector('.filter-panel').hidden = reading || useFullInventory();
 renderSummary(useFullInventory()?records:current);
 document.querySelector('.metrics').hidden = reading || useFullInventory();
 updateCompareControls();
 for(const v of viewNames)$('view-'+v).hidden=v!==activeView;
 if(activeView==='recent')renderRecentEntries();
 else if(activeView==='methodology')renderMethodCoverage();else if(activeView==='compare')renderComparison();else if(activeView==='benchmark')renderBenchmark();else if(activeView==='lca'){drawDeckComparison()}else if(activeView==='map'){renderMap();renderPreview()}else if(activeView==='grid')renderGrid();else if(activeView==='list')renderList();else if(activeView==='statistics'){renderCantons();renderAnnual(current)}
}
function refresh(updateURL=true){timelineYear=null;pauseTimeline();current=filtered();pages={grid:0,list:0};if(selected&&!current.some(x=>x.id===selected.id))selected=null;$('filter-count').textContent=fmt(current.length)+' of '+fmt(records.length)+' applications'+(hasFilters()&&records.length?' ('+atlasShare(current.length,records.length)+')':'');if(!profileId)renderActive();if(updateURL)syncUrl();}
for(const id of fieldIds)$(id).addEventListener(id==='search'?'input':'change',()=>{if(+$('from').value>+$('to').value&&$('from').value&&$('to').value){if(id==='from')$('to').value=$('from').value;else $('from').value=$('to').value}refresh()});
$('reset').onclick=()=>{for(const id of fieldIds){$(id).value=''}selected=null;resetMap();refresh()};
for(const id of ['sort-grid','sort-list'])$(id).onchange=()=>{sort=$(id).value;$('sort-grid').value=$('sort-list').value=sort;pages={grid:0,list:0};renderActive();syncUrl()};
$('group-by').onchange=()=>renderAnnual(current);
// Editorial photo ordering: landmark case studies from Bertola et al. (2021), DOI 10.3389/fbuil.2021.769686, the 2024 building review (hdl:10993/64819), and subsequent laboratory case studies. Unranked projects retain year/name ordering.
const photoPriorityIds = ["CH-010","CH-068","CH-016","CH-084","CH-083","CH-222","CH-244","CH-117","CH-145","CH-375","CH-307","CH-430","CH-046","CH-221","CH-202","CH-310","CH-305","CH-287","CH-411","CH-085","CH-071","CH-HIRSCH","CH-343","CH-192","CH-239","CH-GLUR","CH-MUEHL-ST","CH-141","CH-142","CH-143","CH-183","CH-184","CH-185"];
const photoPriority = new Map(photoPriorityIds.map((id,i)=>[id,i]));
function sorted(){return [...current].sort((a,b)=>{const byYear=(b.interventionYear??-1)-(a.interventionYear??-1),byName=a.name.localeCompare(b.name);if(sort==='updated-asc')return (a.interventionYear??Infinity)-(b.interventionYear??Infinity)||byName;if(sort==='built')return (atlasStructureHistory(a).constructionYear??Infinity)-(atlasStructureHistory(b).constructionYear??Infinity)||byName;if(sort==='updated')return byYear||byName;if(sort==='span')return (atlasStructureHistory(b).maxSpan??-1)-(atlasStructureHistory(a).maxSpan??-1)||byName;if(sort==='intervention')return INTERVENTIONS.findIndex(t=>t.id===interventionOf(a).id)-INTERVENTIONS.findIndex(t=>t.id===interventionOf(b).id)||byYear||byName;if(sort==='name')return byName||byYear;if(sort==='volume')return (b.volume??-Infinity)-(a.volume??-Infinity)||byYear||byName;if(sort==='photo')return Number(!!b.details.photos.length)-Number(!!a.details.photos.length)||(a.details.photos.length&&b.details.photos.length ? (photoPriority.get(a.id) ?? photoPriorityIds.length)-(photoPriority.get(b.id) ?? photoPriorityIds.length) : 0)||byYear||byName;return byYear||byName})}
function paginate(rows,mode,size){const n=Math.max(1,Math.ceil(rows.length/size));pages[mode]=Math.min(pages[mode],n-1);const panel=$(mode+'-pagination');panel.replaceChildren();const prev=el('button','','← Previous'),next=el('button','','Next →');prev.disabled=pages[mode]===0;next.disabled=pages[mode]===n-1;prev.onclick=()=>{pages[mode]--;renderActive();$('view-'+mode).scrollIntoView({block:'start'})};next.onclick=()=>{pages[mode]++;renderActive();$('view-'+mode).scrollIntoView({block:'start'})};panel.append(prev,el('span','','Page '+(pages[mode]+1)+' of '+n),next);return rows.slice(pages[mode]*size,(pages[mode]+1)*size)}
function cardYear(p){
 const h=atlasStructureHistory(p);
 if(sort==='built')return h.constructionYear?'Built '+h.constructionYear:'Construction year unknown';
 return yearText(p);
}
function renderGrid(){const grid=$('project-grid');grid.replaceChildren();for(const p of paginate(sorted(),'grid',24)){const card=makeLink(p,'','project-card');card.dataset.project=p.id;card.append(photoBox(p));const body=el('div','card-text');body.append(el('div','muted',[p.canton,cardYear(p),byType[p.type]?.name].filter(Boolean).join(' · ')),el('h3','',p.name),el('div','muted',volumeLabel(p)),tag(p));card.append(body);const item=el('div','compare-card');item.append(card,compareButton(p));grid.append(item)}if(!current.length)grid.append(el('p','empty','No applications match these filters.'))}
function renderList(){const body=$('project-table');body.replaceChildren();for(const p of paginate(sorted(),'list',30)){const h=atlasStructureHistory(p),tr=el('tr','');tr.dataset.project=p.id;tr.dataset.year=h.interventionYear??'';const cell=el('td','');cell.append(makeLink(p,p.name),el('div','muted',atlasIdLabel(p)+' · '+(p.place||'Unknown locality')),compareButton(p));tr.append(cell,el('td','',p.canton||'—'),el('td','',h.constructionYear??'—'),el('td','',h.interventionYear??'Unknown'),el('td','',h.maxSpan?.toLocaleString('en-CH',{maximumFractionDigits:3})??'—'),el('td','',byType[p.type]?.name||'Others'));const t=el('td','');t.append(tag(p));tr.append(t,el('td','',hasVolume(p)?volumeValue(p):'—'),el('td','',hasLocation(p)?(p.approximate?'Approximate':'Recorded'):'Unknown'));body.append(tr)}if(!current.length){const tr=el('tr'),td=el('td','empty','No matching applications.');td.colSpan=9;tr.append(td);body.append(tr)}const missing=current.filter(missingInterventionYear).length;
 $('results-count').textContent=fmt(current.length)+' matching applications · '+fmt(missing)+' with an unknown intervention year';
}
let mapView={x:0,y:0,w:1120,h:720};
const map=$('map');
function constrain(){mapView.x=Math.min(Math.max(mapView.x,0),1120-mapView.w);mapView.y=Math.min(Math.max(mapView.y,0),720-mapView.h)}
function setMap(w,x,y){w=Math.max(28,Math.min(1120,w));const h=w*720/1120;mapView={w,h,x:x-w/2,y:y-h/2};constrain();renderMap()}
function zoom(factor){if(osmActive()){osmMap.setZoom(osmMap.getZoom()+(factor<1?1:-1));return}setMap(mapView.w*factor,mapView.x+mapView.w/2,mapView.y+mapView.h/2)}
function resetMap(){mapView={x:0,y:0,w:1120,h:720};if(osmMap&&osmActive())fitSwitzerland();if(activeView==='map')renderMap()}
$('zoom-in').onclick=()=>zoom(.55);$('zoom-out').onclick=()=>zoom(1/.55);$('zoom-reset').onclick=resetMap;$('map-color').onchange=renderMap;
let drag=null,outlinePanned=false;
map.addEventListener('pointerdown',e=>{
 outlinePanned=false;
 if(e.button!==0||(e.pointerType==='touch'&&mapView.w>=1120)||e.target.closest('.marker'))return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,vx:mapView.x,vy:mapView.y};
 map.setPointerCapture(e.pointerId);
 map.classList.add('dragging');
});
map.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!outlinePanned&&Math.hypot(dx,dy)<4)return;
 outlinePanned=true;
 const r=map.getBoundingClientRect();
 mapView.x=drag.vx-dx*mapView.w/r.width;
 mapView.y=drag.vy-dy*mapView.h/r.height;
 constrain();
 map.setAttribute('viewBox',[mapView.x,mapView.y,mapView.w,mapView.h].join(' '));
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(event,e=>{
 if(!drag||drag.id!==e.pointerId)return;
 drag=null;
 map.classList.remove('dragging');
 if(outlinePanned)renderMap();
});
map.addEventListener('click',e=>{
 if(!outlinePanned&&!e.target.closest('.marker'))clearMapSelection();
});
map.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();zoom(e.deltaY<0?.75:1/.75)}},{passive:false});
function activate(node,fn,label){node.setAttribute('tabindex','0');node.setAttribute('role','button');node.setAttribute('aria-label',label);node.addEventListener('click',fn);node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}})}
// One dot per application. Only identical coordinates need a small screen offset.
let timelineYear=null,timelineTimer=null;
const slider=$('timeline-range'),play=$('timeline-play');
function inTimeline(p){
 return timelineYear===null||(Number.isFinite(p.interventionYear)&&p.interventionYear<=timelineYear);
}
function pauseTimeline(){
 clearInterval(timelineTimer);
 timelineTimer=null;
 play.textContent=timelineYear===null?'▶ Play':timelineYear===+slider.max?'↻ Replay':'▶ Resume';
}
function updateTimeline(){
 const start=+$('from').value||firstYear,end=+$('to').value||years.at(-1);
 slider.min=start;slider.max=end;slider.value=timelineYear??end;
 $('timeline-start').textContent=start;
 $('timeline-end').textContent=end;
 const dated=current.filter(p=>Number.isFinite(p.interventionYear));
 const count=dated.filter(inTimeline).length;
 const added=dated.filter(p=>p.interventionYear===timelineYear).length;
 $('timeline-year').textContent=timelineYear===null?'Adoption timeline':'Through '+timelineYear;
 $('timeline-count').textContent=timelineYear===null?fmt(dated.length)+' dated · '+fmt(current.length-dated.length)+' undated':fmt(count)+' total · +'+fmt(added)+' in '+timelineYear;
 slider.setAttribute('aria-valuetext',timelineYear===null?'All years':'Through '+timelineYear);
 play.disabled=slider.disabled=$('timeline-open').disabled=!dated.length;
 $('timeline-clear').disabled=timelineYear===null;
 if(timelineTimer===null)pauseTimeline();
}
function showYear(year){
 timelineYear=year;
 if(selected&&!inTimeline(selected))selected=null;
 if(year===null||year>=+slider.max)pauseTimeline();
 renderMap();renderPreview();
}
play.onclick=()=>{
 if(timelineTimer!==null){pauseTimeline();return}
 if(timelineYear===null||timelineYear>=+slider.max)showYear(+slider.min);
 if(timelineYear>=+slider.max)return;
 play.textContent='Ⅱ Pause';
 timelineTimer=setInterval(()=>showYear(timelineYear+1),1100);
};
slider.oninput=()=>{pauseTimeline();showYear(+slider.value)};
$('timeline-clear').onclick=()=>showYear(null);
$('timeline-open').onclick=()=>{
 switchView('map');
 $('timeline').scrollIntoView({block:'start'});
 play.focus({preventScroll:true});
 play.click();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseTimeline()});

function projectDots(size){
 const sites=new Map(),dots=[];
 for(const p of current.filter(inTimeline).filter(hasLocation)){
   const key=p.lat+','+p.lon;
   if(!sites.has(key))sites.set(key,[]);
   sites.get(key).push(p);
 }
 for(const rows of sites.values()){
   const radius=rows.length===1?0:size/(2*Math.sin(Math.PI/rows.length));
   rows.forEach((p,i)=>{
     const angle=i*2*Math.PI/rows.length;
     const group=$('map-color').value==='type'?byType[p.type]:interventionOf(p);
     const color=group.color;
     const label=p.name+' · '+yearText(p)+' · '+group.name;
     dots.push({p,color,label,dx:Math.round(radius*Math.cos(angle)),dy:Math.round(radius*Math.sin(angle))});
   });
 }
 return dots;
}
function clearMapSelection(){
 if(selected)setMapSelection(null,null);
}
function setMapSelection(p,node){
 if(p)pauseTimeline();
 const root=osmActive()?osmContainer:map;
 root.querySelector('.marker.selected')?.classList.remove('selected');
 node?.classList.add('selected');
 selected=p;
 renderPreview();
}
function renderOutline(){
 map.setAttribute('viewBox',[mapView.x,mapView.y,mapView.w,mapView.h].join(' '));map.style.touchAction=mapView.w<1120?'none':'pan-y';$('zoom-in').disabled=mapView.w<=28;$('zoom-out').disabled=mapView.w>=1120;
 const g=$('markers');g.replaceChildren();
 const scale=mapView.w/(map.getBoundingClientRect().width||1120);
 const size=mapView.w<400?14:10;
 for(const {p,color,label,dx,dy} of projectDots(size)){
   const [x,y]=projectPoint(p.lat,p.lon);
   const node=svgEl('g',{class:'marker'+(p.approximate?' approx':'')+(selected?.id===p.id?' selected':''),'data-project':p.id});
   node.append(svgEl('circle',{cx:x+dx*scale,cy:y+dy*scale,r:size*scale/2,fill:color}),svgEl('title',{},label));
   activate(node,()=>setMapSelection(p,node),label);
   g.append(node);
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
 // Set the initial view before zoom events can try to access marker elements.
 fitSwitzerland();
 osmMarkers=L.layerGroup().addTo(osmMap);
 osmTiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
   maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
 }).addTo(osmMap);
 osmTiles.on('tileerror',()=>{if(++tileFailures>=3&&osmActive()){$('map-tip').textContent='Some map tiles are unavailable. Choose Swiss outline to browse without the basemap.';$('map-tip').hidden=false}});
 osmTiles.on('tileload',()=>{tileFailures=0;$('map-tip').hidden=true});
 L.control.scale({position:'bottomleft',imperial:false}).addTo(osmMap);
 osmMap.on('click',e=>{
   if(!e.originalEvent.target.closest('.marker,.leaflet-control'))clearMapSelection();
 });
 osmMap.on('zoomend',()=>{if(osmActive()&&activeView==='map'&&!profileId)renderOsmMarkers()});
}
function renderOsmMarkers(){
 if(!osmMap||!osmMarkers)return;
 const L=window.L,z=osmMap.getZoom(),size=Math.max(9,Math.min(15,z+2));
 osmMarkers.clearLayers();
 for(const {p,color,label,dx,dy} of projectDots(size)){
   const icon=L.divIcon({
     className:'atlas-leaflet-icon marker'+(selected?.id===p.id?' selected':''),
     iconSize:[size,size],iconAnchor:[size/2-dx,size/2-dy],
     html:'<span class="osm-point'+(p.approximate?' approx':'')+'" style="--marker-color:'+color+'"></span>'
   });
   const mark=L.marker([p.lat,p.lon],{icon,keyboard:true,title:label,alt:label,riseOnHover:true}).addTo(osmMarkers);
   const node=mark.getElement();
   node.dataset.project=p.id;
   node.setAttribute('aria-label',label);
   mark.on('click',()=>setMapSelection(p,node));
   node.addEventListener('keydown',e=>{
     if(e.key==='Enter'||e.key===' '){e.preventDefault();setMapSelection(p,node)}
   });
 }
 $('zoom-in').disabled=z>=19;$('zoom-out').disabled=z<=5;
}
function renderMap(){
 updateTimeline();
 if(osmActive()){
   osmContainer.hidden=false;map.style.display='none';
   try{initOsm();osmMap.invalidateSize({pan:false,animate:false});renderOsmMarkers();}
   catch(error){console.warn('OpenStreetMap unavailable; using outline',error);osmFailed=true;mapBase.value='outline';osmContainer.hidden=true;map.style.display='';renderOutline();}
 }else{osmContainer.hidden=true;map.style.display='';renderOutline();if(!window.L&&mapBase.value!=='outline'){mapBase.value='outline';$('map-tip').textContent='OpenStreetMap could not load. Showing the Swiss outline.';$('map-tip').hidden=false;}}
  const mapped=current.filter(inTimeline).filter(hasLocation);$('map-caption').textContent=fmt(mapped.length)+' mapped applications · '+fmt(mapped.filter(p=>p.approximate).length)+' approximate';const legend=$('map-legend');legend.replaceChildren();for(const t of $('map-color').value==='type'?TYPES:INTERVENTIONS){const a=el('span');a.append(dot(t),document.createTextNode(t.name));legend.append(a)}
}
mapBase.onchange=()=>{$('map-tip').hidden=true;renderMap()};
// Compact names for the map sidebar. Profiles keep their full register names.
const mapHighlights=new Map([
 ['CH-068','Viaduc de Chillon'],
 ['CH-222','Fruttli Brücke'],
 ['CH-411','Wipkingerviadukt'],
 ['CH-273','Passerelle Chaumény'],
 ['CH-HIRSCH','Hirschen footbridge'],
 ['CH-375','Pont de Ferpècle'],
 ['CH-GLUR','Gluringen railway bridge'],
 ['CH-221','DuPont Zürich']
]);
function renderHighlights(panel){
 panel.append(el('div','eyebrow','EXPLORE THE ATLAS'),el('h2','','Select a project'));
 const list=el('div','preview-projects');
 const matching=new Map(sorted().filter(inTimeline).filter(p=>p.details.photos.length).map(p=>[p.id,p]));
 const usedPhotos=new Set();
 // Keep the curated order, then fill gaps from the filtered results.
 for(const id of new Set([...mapHighlights.keys(),...matching.keys()])){
   const p=matching.get(id);
   if(!p)continue;
   const photo=p.details.photos[0];
   if(usedPhotos.has(photo.src))continue;
   const link=makeLink(p,'','featured');
   const name=mapHighlights.get(id)||p.name;
   link.title=p.name+' · '+yearText(p);
   link.setAttribute('aria-label',name+' · '+p.canton+' · '+yearText(p));
   const label=el('span','featured-label');
   label.append(el('strong','',name),el('small','',p.canton+' · '+(p.interventionYear??'Year unknown')));
   link.append(photoBox(p,photo,false),label);
   list.append(link);
   usedPhotos.add(photo.src);
   if(usedPhotos.size===mapHighlights.size)break;
 }
 if(!usedPhotos.size)list.append(el('p','','No photographed projects match these filters.'));
 const browse=el('button','primary','Browse all '+fmt(records.length)+' applications');
 browse.onclick=()=>{for(const field of fieldIds){$(field).value=''}refresh(false);switchView('grid')};
 panel.append(list,browse);
}
function renderPreview(){
 const panel=$('preview');
 panel.replaceChildren();
 panel.classList.toggle('exploring',!selected);
 if(!selected){renderHighlights(panel);return}
 const p=selected;panel.append(photoBox(p),el('div','eyebrow',atlasIdLabel(p)),el('h2','',p.name),el('p','',locationText(p)+' · '+yearText(p)),tag(p),el('p','',byType[p.type]?.name),el('p','',volumeLabel(p)));if(p.approximate)panel.append(el('p','quality-note','Approximate recorded location'));panel.append(makeLink(p,'Open project profile →','button primary'),compareButton(p));appendNearby(panel,p)}
// Keep every overlapping dot accessible without moving projects from their sites.
function appendNearby(panel,p){
 const project=osmActive()
   ? q=>{const {x,y}=osmMap.project([q.lat,q.lon]);return [x,y]}
   : q=>projectPoint(q.lat,q.lon);
 const [x,y]=project(p);
 const tolerance=osmActive()?12:12*mapView.w/(map.getBoundingClientRect().width||1120);
 const nearby=current.filter(inTimeline).filter(q=>{
   if(q.id===p.id||!hasLocation(q))return false;
   const [u,v]=project(q);
   return Math.hypot(u-x,v-y)<=tolerance;
 });
 if(!nearby.length)return;
 const list=el('div','nearby-list');
 for(const q of nearby)list.append(makeLink(q,q.name+' · '+yearText(q)));
 panel.append(el('p','','Other projects at or near this point'),list);
}
function openProfile(p){
 pauseTimeline();
 profileId=p.id;
 syncUrl(true);
 renderProfile(p);
 $('atlas-content').scrollIntoView({block:'start'});
 $('profile').focus({preventScroll:true});
}
function factGrid(rows){const dl=el('dl','fact-grid');for(const [key,val] of rows){dl.append(el('dt','',key),el('dd','',val??'Not documented'))}return dl}
function renderProfile(p){
 renderToolbar();
 renderSummary(useFullInventory()?records:current);document.querySelector('.metrics').hidden=false;
 const geometry=atlasBridgeGeometry(p.id),h=atlasStructureHistory(p);
 const dimension=value=>value.toLocaleString('en-CH',{minimumFractionDigits:2,maximumFractionDigits:4});
 const d=p.details,root=$('profile');root.replaceChildren();root.hidden=false;$('atlas-browser').hidden=true;document.title=p.name+' · Swiss UHPFRC Atlas';
 const nav=el('div','profile-nav'),back=el('button','','← Back to atlas'),share=el('button','','Copy project link');back.onclick=()=>{showBrowser();syncUrl(true);$('tab-'+activeView).focus({preventScroll:true})};share.onclick=async()=>{const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('project',p.atlasId);try{await navigator.clipboard.writeText(u.href);share.textContent='Link copied'}catch{share.textContent='Shareable link: '+p.atlasId;window.prompt('Copy this project link:',u.href)}};nav.append(back,el('span','eyebrow',atlasIdLabel(p)),compareButton(p),share);updateCompareControls();root.append(nav,el('h1','',p.name));const meta=el('div','profile-meta');meta.append(el('span','',locationText(p)),el('span','',String(yearText(p))),el('span','',byType[p.type]?.name),tag(p));root.append(meta);
 const layout=el('div','profile-layout'),gallery=el('div','gallery');
 const photoReports=d.references.filter(ref=>ref.photoCredit);
 if(d.photos.length){for(const photo of d.photos){const fig=el('figure');fig.append(photoBox(p,photo,false));const cap=el('figcaption');cap.append(document.createTextNode(photoDisplayCaption(photo)+(photo.sourceOnly?' · Source: ':' · © / source: ')),photo.source?external(photo.source,photoDisplayCredit(photo)+' ↗'):document.createTextNode(photoDisplayCredit(photo)));const licence=photoDisplayLicence(photo);if(licence)cap.append(document.createTextNode(' · '),photo.licenceURL?external(photo.licenceURL,licence):document.createTextNode(licence));fig.append(cap);gallery.append(fig)}}else if(!photoReports.length){gallery.append(photoBox(p),el('p','small','No project photograph currently available. Project references, where known, are listed below.'))}
 if(photoReports.length){
  const block=el('section','panel project-photo-reports');
  block.append(el('h3','','Project photos at source'));
  for(const ref of photoReports){
   const link=external(ref.url,ref.photoCredit+' ↗');
   link.setAttribute('aria-label','View photos from '+ref.label);
   const line=el('p','');
   line.append(link,document.createTextNode(ref.url.includes('linkedin.com/')?' · LinkedIn':''));
   block.append(line);
  }
  gallery.append(block);
 }
 const facts=el('div','profile-data');facts.append(el('h3','','Application and function'));const desc=[d.projectDescription,d.datasheetNote,p.interventionNote,p.note,d.archiveNote].filter(Boolean);if(desc.length){for(const t of [...new Set(desc)])facts.append(el('p','',t))}else facts.append(el('p','muted','Detailed project description not documented.'));if(d.application.length)facts.append(el('p','', 'Recorded applications: '+d.application.join('; ')+'.'));if(d.applicationSpecific)facts.append(el('p','small','Application detail: '+d.applicationSpecific+'.'));if(d.applicationNote)facts.append(el('p','quality-note',d.applicationNote));if(d.roleNote)facts.append(el('p','quality-note',d.roleNote));facts.append(el('h3','','Project data'),factGrid([
 ['Location',locationText(p)],['Coordinates',hasLocation(p)?p.lat.toFixed(5)+', '+p.lon.toFixed(5)+' ('+locationPrecision(p).toLowerCase()+')':null],['Construction year',h.constructionYear],['Intervention year',h.interventionYear??'Unknown'],...(d.status?[['Project status',d.status]]:[]),...(d.completionYear?[['Project completion',d.completionYear]]:[]),['Structure',byType[p.type]?.name],['Intervention',interventionOf(p).name],['UHPFRC volume'+(d.volumeBasis?' ('+d.volumeBasis+')':''),hasVolume(p)?volumeValue(p)+' m³':null],
 ...(geometry?.length!=null?[[isBridge(p)?'Bridge length':'Structure length',dimension(geometry.length)+' m']]:[]),
 ...(geometry?.width!=null?[['Bridge width',dimension(geometry.width)+' m']]:[]),
 ...(h.maxSpan!=null||isBridge(p)?[['Maximum span',h.maxSpan!=null?dimension(h.maxSpan)+' m':null]]:[]),
 ...(h.note?[['Dates and span',h.note]]:[]),
 ...(geometry?.area!=null?[['Bridge area',dimension(geometry.area)+' m²']]:[]),
 ...(geometry?.basis?[['Dimension basis',geometry.basis]]:[]),
 ...(d.dimensions?[['Structure details',d.dimensions]]:[]),...(d.treatedSurface?[['Documented / planned surface',d.treatedSurface]]:[]),...(d.quantityNote?[['Quantity note',d.quantityNote]]:[]),['Material class',d.materialClass||null],['Material / product',d.product||null],['Layer thickness',d.thickness||null],['Client',d.client||null],['Engineering office / project author',d.projectAuthor||null],['Contractor',d.contractor||null],['Supplier',d.supplier||null]
 ]));const notes=[p.approximate?'Location estimated or locality-level; do not interpret as exact site coordinates.':null,d.yearNote,!hasVolume(p)?'Volume not reported; excluded from summed volumes.':null,p.intervention==='unknown'?'Intervention classification not established.':null,d.uncertainApplications?.length?'Uncertain application flags: '+d.uncertainApplications.join('; '):null,d.materialUncertain?'Material classification uncertain: '+d.materialUncertain:null,!desc.length?'Description incomplete.':null].filter(Boolean);if(notes.length)facts.append(el('div','quality-note',notes.join(' ')));const saving=savingsProfile(p);if(saving)facts.append(saving);layout.append(gallery,facts);root.append(layout);
 const refs=el('section','profile-references');refs.append(el('h3','','References and data provenance'));
 appendAtlasDocumentation(p,refs);
 const papers=[],press=[],other=[],locations=[];
 for(const ref of d.references){
  if(ref.kind==="Location source" || ref.kind==="Location map") locations.push(ref);
  else if(ref.press || ref.url.includes('espazium.ch/') || ref.url.includes('/Vivre_a_Montreux/')) press.push(ref);
  else if(ref.research || /^(Conference (paper|case study|proceedings)|Research publication|Scientific paper)/i.test(ref.kind)) papers.push(ref);
  else other.push(ref);
 }
 for(const [title,items] of [['Research publications and case studies',papers],['Press and magazine articles',press],['Project references',other],['Location only',locations]]){
  if(!items.length) continue;
  if(items!==other || papers.length || press.length || locations.length) refs.append(el('h4','research-reference-heading',title));
  const list=el('ul',items===papers?'ref-list research-ref-list':'ref-list');
  for(const r of items){
   const li=el('li','');
   li.append(atlasExternalRef(r.url,r.label+' ↗'));
   if(r.pdf) li.append(document.createTextNode(' · '),atlasExternalRef(r.pdf,'PDF ↗'));
   const replacement=ATLAS_DOCUMENTATION.sources.find(s=>s.url===r.url)?.replacement;
   if(replacement)li.append(document.createTextNode(' · '),atlasExternalRef(replacement.url,replacement.label));
   li.append(el('small','',r.kind));
   list.append(li);
  }
  refs.append(list);
 }
 for(const [label,url] of h.sources)refs.append(url?external(url,'Dates and span · '+label+' ↗'):el('p','small','Dates and span · '+label));
 if(geometry?.source)refs.append(geometry.url?external(geometry.url,'Bridge dimensions · '+geometry.source+' ↗'):el('p','small','Bridge dimensions · '+geometry.source));
 if(!d.references.length && !geometry?.url && !h.sources.length)refs.append(el('p','muted','No project-specific public reference currently documented.'));
 refs.append(el('p','small','Project source: '+(p.source||'Not documented')+' · Structure category: '+(p.categorySource||'Not documented')+' · Volume source: '+(p.volumeSource||'Not documented')),el('p','small','Classification: '+(d.roleEvidence||'Not established')+'.'),el('p','small',d.provenance.join(' · ')));if(d.archiveMatch)refs.append(el('p','small','Supporting archive matched ('+d.archiveDocuments+' file(s)); archive images and correspondence are not republished without permission.'));const link=el('a','button','Submit correction for '+atlasIdLabel(p));link.href='#contribute';link.onclick=e=>{e.preventDefault();openContribution(p)};refs.append(link);root.append(refs)
}
// Preserve editable vector geometry and resolve styles inherited from the page.
// The study has one emissions estimate per deck. Costs are reported per contract.
function strengtheningEvidence(rows){
 // The Grenzbrücke source covers a single lane. The workbook area spans three sections.
 const bridges=rows.filter(p=>p.id!=='CH-331'&&['road','rail'].includes(p.type)&&['strengthening','both'].includes(p.intervention));
 const cost=[],carbon=[];
 for(const p of bridges){
   const m=ATLAS_PROJECT_METRICS[p.id]||{};
   if(m.lca?.scope.startsWith('Realized bridge strengthening')&&m.lca.area>0)
     carbon.push({p,name:p.name,area:m.lca.area,value:m.lca.value});
   // Chillon's shared contract is counted once, under Lac.
   // Bollodingen reports the area of carriageway coating only, not the bridge deck.
   if(p.id!=='CH-068'&&p.id!=='CH-165'&&m.total?.area>0&&Number.isFinite(m.total.value)){
     cost.push({p,name:p.id==='CH-085'?'Viaduc de Chillon · both decks':p.name,...m.total});
   }
 }
 return {carbon,cost};
}
function deckSample({carbon,cost},paired){
 if(!paired)return [carbon,cost];
 const impacts=[],rates=[];
 for(const row of cost){
   const ids=row.p.id==='CH-085'?['CH-085','CH-068']:[row.p.id];
   const decks=carbon.filter(d=>ids.includes(d.p.id));
   const area=decks.reduce((s,d)=>s+d.area,0);
   if(decks.length!==ids.length||Math.abs(row.area-area)>.01)continue;
   impacts.push({p:row.p,name:row.name,area,value:decks.reduce((s,d)=>s+d.value*d.area,0)/area});
   rates.push(row);
 }
 return [impacts,rates];
}
const deckEvidence=strengtheningEvidence(records);
function drawDeckComparison(){
 const paired=$('deck-sample').value==='paired';
 const series=deckSample(deckEvidence,paired);
 for(const [i,points] of series.entries()){
   const svg=$(i?'deck-cost':'deck-gwp'),readout=svg.closest('.chart-panel').querySelector('.deck-readout');
   const colour=i?'#266e9d':'#14675b',unit=i?'CHF/m²':'kg CO₂e/m²';
   const min=i?0:100,step=i?1000:25;
   const max=Math.max(i?5000:250,Math.ceil(Math.max(...points.map(r=>r.value))/step)*step);
   const x=a=>62+Math.log10(a/50)/Math.log10(1200)*516;
   const y=v=>249-(v-min)/(max-min)*203;
   const draw=(tag,attrs,t)=>svg.append(svgEl(tag,attrs,t));
   const label=(x,y,t,anchor='middle')=>draw('text',{x,y,'text-anchor':anchor},t);
   const mean=points.reduce((s,p)=>s+p.value,0)/points.length;
   svg.replaceChildren();
   label(62,21,points.length+(paired?' paired projects':' observations'),'start');
   label(578,21,'Mean '+fmt(i?Math.round(mean):mean)+' '+unit,'end');
   for(let v=min;v<=max;v+=step){
     draw('line',{x1:62,x2:578,y1:y(v),y2:y(v),stroke:'#dbe2df'});
     label(54,y(v)+4,fmt(v),'end');
   }
   for(const a of [100,300,1000,3000,10000,50000]){
     draw('line',{x1:x(a),x2:x(a),y1:46,y2:249,stroke:'#e4e9e7'});
     label(x(a),269,fmt(a));
   }
   label(320,297,'Deck area (m², logarithmic scale)');
   draw('line',{x1:62,x2:578,y1:y(mean),y2:y(mean),stroke:colour,'stroke-dasharray':'5 5',opacity:.65});
   const hint='Dashed line shows the mean. Hover or focus a point for details.';
   readout.textContent=hint;
   for(const r of points){
     const note=r.name+' · '+fmt(r.area)+' m² · '+fmt(r.value)+' '+unit;
     const a=svgEl('a',{href:'?view=lca&project='+encodeURIComponent(r.p.id),tabindex:0,'aria-label':note,'data-project':r.p.id});
     a.append(svgEl('title',{},note),svgEl('circle',{cx:x(r.area),cy:y(r.value),r:5.2,fill:colour,'fill-opacity':.82,stroke:'white','stroke-width':1}));
     a.onmouseenter=a.onfocus=()=>{readout.textContent=note};
     a.onmouseleave=a.onblur=()=>{readout.textContent=hint};
     a.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();openProfile(r.p)};
     svg.append(a);
   }
 }
}
$('deck-sample').onchange=drawDeckComparison;
function figureSVG(source,title){
 const box=source.viewBox.baseVal,width=box.width+32;
 const out=svgEl('svg',{width,role:'img'});
 out.append(svgEl('title',{},title),svgEl('rect',{width:'100%',height:'100%',fill:'white'}));
 const label=(x,y,value,size=13,weight=400)=>out.append(svgEl('text',{x,y,fill:'#192b2b','font-family':'Arial, sans-serif','font-size':size,'font-weight':weight},value));
 label(16,26,title,17,700);
 let top=40;
 const legend=source.id==='canton-map'?$('canton-legend'):
   source.id.startsWith('cumulative-')?source.closest('section').querySelector('.legend'):
   ['count-chart','volume-chart'].includes(source.id)?$('chart-legend'):null;
 if(legend){
   let x=16;
   for(const item of legend.querySelectorAll(':scope > span')){
     const name=item.textContent.trim(),space=34+name.length*8;
     if(x+space>width-12){x=16;top+=23}
     out.append(svgEl('circle',{cx:x+5,cy:top+6,r:5,fill:getComputedStyle(item.firstElementChild).backgroundColor}));
     label(x+17,top+11,name);
     x+=space;
   }
   top+=24;
 }
 const chart=svgEl('g',{transform:'translate('+(16-box.x)+' '+(top-box.y)+')'});
 const clone=source.cloneNode(true),originals=source.querySelectorAll('*');
 const properties=['fill','stroke','stroke-width','stroke-linejoin','stroke-linecap','stroke-dasharray','fill-opacity','stroke-opacity','opacity','font-family','font-size','font-weight','text-anchor','dominant-baseline','paint-order','letter-spacing'];
 clone.querySelectorAll('*').forEach((node,i)=>{
   const style=getComputedStyle(originals[i]);
   for(const attr of ['style','tabindex','role','class','aria-label'])node.removeAttribute(attr);
   for(const key of properties){
     const value=style.getPropertyValue(key);
     if(value)node.setAttribute(key,value);
   }
 });
 for(const a of clone.querySelectorAll('a'))a.replaceWith(...Array.from(a.childNodes));
 chart.append(...Array.from(clone.childNodes));
 out.append(chart);
 const height=top+box.height+12;
 out.setAttribute('height',height);
 out.setAttribute('viewBox','0 0 '+width+' '+height);
 return new XMLSerializer().serializeToString(out);
}
for(const source of document.querySelectorAll('#view-statistics svg, #deck-comparison svg')){
 const panel=source.closest('.chart-panel'),heading=panel?.querySelector('h3');
 const button=el('button','figure-export','↓ SVG');
 button.type='button';
 const chartTitle=()=>source.id.startsWith('cumulative-')?source.getAttribute('aria-label'):heading?.textContent||source.getAttribute('aria-label');
 button.setAttribute('aria-label','Download SVG · '+(heading?chartTitle():'Canton map'));
 button.onclick=()=>{
   const url=URL.createObjectURL(new Blob([figureSVG(source,chartTitle())],{type:'image/svg+xml;charset=utf-8'}));
   const link=document.createElement('a');
   link.href=url;
   link.download='swiss-uhpfrc-'+source.id+'.svg';
   link.click();
   setTimeout(()=>URL.revokeObjectURL(url),30000);
 };
 if(heading){
   const row=el('div','figure-heading');
   heading.before(row);
   row.append(heading,button);
 }else $('export-cantons').before(button);
}

function escapeCSV(v){if(v===null||v===undefined)return '';let s=typeof v==='number'?String(v):String(v);if(typeof v!=='number'&&/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function downloadCSV(name,lines){const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.map(r=>r.map(escapeCSV).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
const atlasLabelled = items => items.filter(([,v])=>v !== null && v !== undefined && v !== '').map(([label,v])=>label+': '+v).join(' | ');
function atlasExportInfo(p){
  const d=p.details,u=new URL(location.href);
  u.search='';u.hash='';u.searchParams.set('project',p.atlasId);
  const original=PROJECTS.find(x=>x.id===p.id)?.intervention;
  const team=atlasLabelled([['Client',d.client],['Engineer',d.projectAuthor],['Contractor',d.contractor],['Supplier',d.supplier]]);
  const notes=atlasLabelled([
    ['Location accuracy',locationPrecision(p)],
    ['Project status',d.status],['Project documentation',d.datasheetNote],['Application detail',d.applicationSpecific],['Application evidence',d.applicationNote],['Merged inventory IDs',d.mergedRecords?.join(', ')],['Quantity',d.quantityNote],['Volume basis',d.volumeBasis],['Project note',p.note],
    ['Original intervention',original!==p.intervention?original:null],['Intervention note',p.interventionNote],
    ['Archive note',d.archiveNote],['Role evidence',d.roleEvidence],['Role note',d.roleNote],
    ['Uncertain applications',d.uncertainApplications?.join('; ')],
    ['Material uncertain',d.materialUncertain?'Yes':null],['Intervention year note',d.yearNote]
  ]);
  return {team,notes,profile:u.href};
}
$('export-excel').onclick=()=>downloadAtlasExcel(records);
$('export-filtered').onclick=()=>downloadAtlasExcel(current,'-filtered');
function downloadAtlasExcel(projects,suffix=''){
  if(!projects.length)return;
  const url=URL.createObjectURL(atlasExcelFile(atlasWorkbookSheets(projects)));
  const link=el('a');link.href=url;link.download='swiss-uhpfrc-atlas'+suffix+'.xlsx';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}
$('export-savings').onclick=()=>{const rows=[['atlas_id','project','intervention_year','intervention','structure','benchmark_scope','reported_uhpfrc_volume_m3','surface_area_m2','surface_method','area_basis','area_source','estimated_avoided_tCO2e','estimated_avoided_cost_CHF','replacement_GWP_kgCO2e_m2','intervention_GWP_kgCO2e_m2','replacement_cost_CHF_m2','intervention_cost_CHF_m2','benchmark_source']];for(const p of current){const t=atlasSavings(p);if(!t)continue;rows.push([p.atlasId,p.name,p.interventionYear,p.intervention,p.type,t.scope,p.volume,t.area===null?null:+t.area.toFixed(3),t.method,t.basis,t.source,t.carbon===null?null:+t.carbon.toFixed(3),t.cost===null?null:+t.cost.toFixed(2),ATLAS_SAVINGS_MODEL.replacementGwp,ATLAS_SAVINGS_MODEL.interventionGwp,ATLAS_SAVINGS_MODEL.replacementCost,ATLAS_SAVINGS_MODEL.interventionCost,ATLAS_SAVINGS_MODEL.url])}downloadCSV('swiss-uhpfrc-indicative-bridge-savings.csv',rows)};
$('export').onclick=()=>{const header=['intervention_year','applications','recorded_volume_m3','volume_known','volume_missing','volume_coverage_percent',...TYPES.flatMap(t=>[t.id+'_applications',t.id+'_recorded_m3',t.id+'_volume_known']),...INTERVENTIONS.flatMap(t=>['intervention_'+t.id+'_applications','intervention_'+t.id+'_recorded_m3','intervention_'+t.id+'_volume_known'])];const rows=summarize(current),undated=current.filter(missingInterventionYear);if(undated.length)rows.push({year:'Unknown',count:undated.length,known:undated.filter(hasVolume).length,volume:sumVolume(undated),byType:groupStats(undated,TYPES,p=>p.type),byIntervention:groupStats(undated,INTERVENTIONS,p=>p.intervention)});downloadCSV('swiss-uhpfrc-annual-statistics.csv',[header,...rows.map(a=>[a.year,a.count,a.known?+a.volume.toFixed(6):'',a.known,a.count-a.known,a.count?+(100*a.known/a.count).toFixed(2):'',...a.byType.flatMap(t=>[t.count,t.known?+t.volume.toFixed(6):'',t.known]),...a.byIntervention.flatMap(t=>[t.count,t.known?+t.volume.toFixed(6):'',t.known])])])};
function openContribution(p){$('contribute').hidden=false;if(p)$('submission-form').elements.project.value=atlasIdLabel(p)+' · '+p.name;$('contribute').scrollIntoView({block:'start'})}
$('submit-link').onclick=e=>{e.preventDefault();openContribution(profileId?index.get(profileId):null)};document.querySelectorAll('.open-contribute').forEach(a=>a.onclick=e=>{e.preventDefault();openContribution()});$('close-contribute').onclick=()=>{$('contribute').hidden=true};
const form=$('submission-form');function submissionText(){return 'Swiss UHPFRC Atlas — project or correction\n\n'+Array.from(new FormData(form).entries()).filter(([,v])=>String(v).trim()).map(([k,v])=>k+': '+v).join('\n\n')+'\n\nPlease review and verify before publication.'}
form.onsubmit=e=>{e.preventDefault();const href='mailto:numa.bertola@uni.lu?subject='+encodeURIComponent('Swiss UHPFRC Atlas contribution')+'&body='+encodeURIComponent(submissionText());$('submission-status').textContent='Prepared email draft; please review and send using your email client.';location.href=href};
$('copy-submission').onclick=async()=>{if(!form.reportValidity())return;try{await navigator.clipboard.writeText(submissionText());$('submission-status').textContent='Submission copied. Please email it to numa.bertola@uni.lu.'}catch{$('submission-status').textContent='Clipboard unavailable; use Open email draft.'}};



initExplore();
window.addEventListener('popstate',readUrl);
readUrl();if(location.hash==='#contribute')openContribution();

