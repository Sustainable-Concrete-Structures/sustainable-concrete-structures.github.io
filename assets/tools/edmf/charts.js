/* Accessible SVG plots, with labels and tooltips written as text only. */
(function(root){
  'use strict';
  // The validation and EDMF plots share the same SVG primitives and scales.
  if(typeof module==='object'&&module.exports)require('../sensor-placement/field-validation-charts.js');
  const {C,fmt,short,node,svg,line,txt,empty,yAxis,lineChart,bars,compare}=root.SensorPlacementFieldCharts;
  /** Five-number prediction summaries on a relative residual axis.
   * Only dimensionless aggregates are needed for archived studies. */
  function responseSummary(predictions,candidates,channel){
    if(channel.use==='predict'||!Number.isFinite(channel.measurement))return null;
    const measurement=channel.measurement,lower=channel.lower,upper=channel.upper;
    if(!Number.isFinite(lower)||!Number.isFinite(upper)||lower>upper||!predictions.length)return null;
    let scale=Math.max(Math.abs(lower),Math.abs(upper)),fallback=false;
    if(scale===0){fallback=true;scale=predictions.reduce((m,v)=>Math.max(m,Math.abs(v-measurement)),0)||1;}
    const normalized=v=>(v-measurement)/scale;
    function summary(values){
      if(!values.length)return null;
      const sorted=values.map(normalized).sort((a,b)=>a-b);
      const q=p=>{const i=p*(sorted.length-1),j=Math.floor(i);return sorted[j]+(sorted[Math.ceil(i)]-sorted[j])*(i-j);};
      return {min:q(0),q1:q(.25),median:q(.5),q3:q(.75),max:q(1)};
    }
    return {use:channel.use,bounds:{lower:lower/scale,upper:upper/scale},initial:summary(predictions),
      candidate:summary(candidates.map(i=>predictions[i])),fallback};
  }
  function responseOverviewData(data,result,label=ch=>ch.sensor){
    return result.channels.flatMap((ch,i)=>{
      const summary=responseSummary(data.channels[i].predictions,result.candidates,ch);
      return summary?[{label:label(ch),...summary}]:[];
    });
  }
  function responseOverview(el,rows,{title='Model predictions compared with measurements',focus=false}={}){
    if(!rows?.length)return empty(el,'No measured response channels are available for this comparison.');
    const all=[0];for(const row of rows){all.push(row.bounds.lower,row.bounds.upper);for(const v of [row.initial,row.candidate])if(v)all.push(v.min,v.max);}
    const maxAbs=focus?2:Math.max(1.2,all.reduce((m,v)=>Math.max(m,Math.abs(v)),0)*1.06);
    const w=860,l=177,r=28,t=38,b=55,rowHeight=54,h=t+rows.length*rowHeight+b,s=svg(el,w,h,title),x=v=>l+(w-l-r)*(Math.max(-maxAbs,Math.min(maxAbs,v))+maxAbs)/(2*maxAbs);
    s.style.minWidth='690px';
    const axisLabel=v=>Math.abs(v)>=1000?v.toExponential(1):fmt(v,2);
    for(let i=-2;i<=2;i++){const z=i*maxAbs/2,xx=x(z);line(s,xx,t,xx,h-b,{stroke:i===0?'#9cb5ad':C.light,'stroke-dasharray':i===0?'5 3':''});txt(s,xx,h-b+21,axisLabel(z),{'text-anchor':'middle','font-size':11});}
    function box(summary,cy,color,label){
      if(!summary)return;
      const {min,q1,median,q3,max}=summary,g=node('g',{tabindex:0});
      const add=(tag,attrs)=>g.append(node(tag,attrs));
      add('line',{x1:x(min),x2:x(max),y1:cy,y2:cy,stroke:color,'stroke-width':1.3});
      for(const edge of [min,max]){
        if(Math.abs(edge)>maxAbs){const direction=edge<0?-1:1,xx=x(edge);add('path',{d:'M '+(xx-direction*6)+' '+(cy-4)+' L '+xx+' '+cy+' L '+(xx-direction*6)+' '+(cy+4),stroke:color,fill:'none','stroke-width':1.5});}
        else add('line',{x1:x(edge),x2:x(edge),y1:cy-4,y2:cy+4,stroke:color,'stroke-width':1.3});
      }
      add('rect',{x:x(q1),y:cy-5.5,width:Math.max(1.5,x(q3)-x(q1)),height:11,fill:color,'fill-opacity':.55,stroke:color,'stroke-width':1.1,rx:1});
      add('line',{x1:x(median),x2:x(median),y1:cy-6,y2:cy+6,stroke:color,'stroke-width':2.5});
      g.append(node('title',{},label+' · min '+fmt(min,3)+' · Q1 '+fmt(q1,3)+' · median '+fmt(median,3)+' · Q3 '+fmt(q3,3)+' · max '+fmt(max,3)));s.append(g);
    }
    rows.forEach((row,i)=>{
      const top=t+i*rowHeight,center=top+rowHeight/2;
      if(i%2===1)s.append(node('rect',{x:0,y:top,width:w,height:rowHeight,fill:'#eef5f1','fill-opacity':.45}));
      const a=x(row.bounds.lower),z=x(row.bounds.upper);
      s.append(node('rect',{x:a,y:top+3,width:Math.max(1,z-a),height:rowHeight-6,fill:C.amber,'fill-opacity':.12}));
      for(const v of [row.bounds.lower,row.bounds.upper])line(s,x(v),top+3,x(v),top+rowHeight-3,{stroke:C.amber,'stroke-width':1,'stroke-dasharray':'3 3'});
      line(s,x(0),top+3,x(0),top+rowHeight-3,{stroke:C.ink,'stroke-width':2,'stroke-dasharray':'4 3'});
      const name=node('text',{x:l-12,y:center-4,'text-anchor':'end','font-size':12,'font-weight':650,fill:C.ink},short(row.label+(row.fallback?' *':''),26));name.append(node('title',{},row.label));s.append(name);
      txt(s,l-12,center+11,row.use==='holdout'?'Holdout':'Fit',{'text-anchor':'end','font-size':10});
      box(row.initial,center-9,'#64748b',row.label+' · IMS');box(row.candidate,center+9,C.teal,row.label+' · CMS');
      const observed=node('circle',{cx:x(0),cy:center,r:3.2,fill:C.ink});observed.append(node('title',{},row.label+' · measurement (zero residual)'));s.append(observed);
      if(!row.candidate)txt(s,l+8,center+13,'No CMS',{fill:C.muted,'font-size':10});
    });
    line(s,l,h-b,w-r,h-b,{stroke:C.gray});
    txt(s,(l+w-r)/2,h-12,'Normalized residual (prediction − measurement) / threshold scale',{'text-anchor':'middle','font-weight':650,fill:C.ink});
    txt(s,x(0),t-13,'Measurement (0)',{'text-anchor':'middle','font-size':11,'font-weight':650,fill:C.ink});
  }
  function histogram(el,h,{title='Distribution',label='Value',accept=null,observed=null}={}){
    if(!h)return empty(el,'No distribution.');
    const w=650,height=328,l=62,r=25,t=24,b=60,s=svg(el,w,height,title),k=h.initial.length,span=h.max-h.min||1,mi=Math.min(h.min,accept?.min??h.min,observed??h.min),ma=Math.max(h.max,accept?.max??h.max,observed??h.max);
    const min=mi===ma?mi-.5:mi,max=mi===ma?ma+.5:ma,x=v=>l+(w-l-r)*(v-min)/(max-min);
    const a=h.initial.map(v=>100*v/Math.max(1,h.initialCount)),c=h.candidate.map(v=>100*v/Math.max(1,h.candidateCount));const ymax=Math.max(10,Math.ceil(Math.max(...a,...c)/10)*10),y=yAxis(s,w,height,l,r,t,b,'Population [%]',ymax);
    if(accept)s.append(node('rect',{x:x(accept.min),width:Math.max(0,x(accept.max)-x(accept.min)),y:t,height:height-t-b,fill:C.amber,opacity:.13}));
    for(let i=0;i<k;i++){let left=x(h.min+span*i/k),right=x(h.min+span*(i+1)/k);if(h.max===h.min){left=x(h.min)-4;right=x(h.min)+4;}
      if(a[i])s.append(node('rect',{x:left,y:y(a[i]),width:Math.max(1,right-left-.8),height:y(0)-y(a[i]),fill:C.gray,opacity:.8}));
      if(c[i])s.append(node('rect',{x:left+(right-left)*.21,y:y(c[i]),width:Math.max(1,(right-left)*.58),height:y(0)-y(c[i]),fill:C.teal,opacity:.88}));}
    if(observed!==null)line(s,x(observed),t,x(observed),height-b,{stroke:C.amber,'stroke-width':2.5});
    for(let i=0;i<=4;i++){const v=min+(max-min)*i/4;txt(s,x(v),height-b+18,fmt(v,5),{'text-anchor':'middle','font-size':11});}
    txt(s,l+(w-l-r)/2,height-13,label,{'text-anchor':'middle','font-weight':650,fill:C.ink});
  }
  root.EDMFCharts={empty,lineChart,bars,compare,responseSummary,responseOverviewData,responseOverview,histogram,fmt,C};
})(globalThis);
