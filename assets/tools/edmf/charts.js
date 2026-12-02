/* Accessible SVG plots, with labels and tooltips written as text only. */
(function(root){
  'use strict';
  const C={ink:'#183c3d',muted:'#587371',teal:'#087b6c',blue:'#39718f',amber:'#bc7237',gray:'#afc1bc',light:'#dce8e4',paper:'#fff'};
  const N='http://www.w3.org/2000/svg',fmt=(n,d=3)=>Number(n).toLocaleString('en-US',{maximumFractionDigits:d}),short=(v,n=18)=>v.length>n?v.slice(0,n-1)+'…':v;
  function node(tag,attrs={},text){const e=document.createElementNS(N,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=String(text);return e;}
  function svg(el,w,h,title){const s=node('svg',{viewBox:'0 0 '+w+' '+h,width:w,height:h,role:'img','aria-label':title,style:'font-family:system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif'});s.append(node('title',{},title),node('rect',{width:w,height:h,fill:C.paper}));el.replaceChildren(s);return s;}
  function line(s,x1,y1,x2,y2,extra={}){s.append(node('line',{x1,y1,x2,y2,stroke:C.light,'stroke-width':1,...extra}));}
  function txt(s,x,y,text,extra={}){s.append(node('text',{x,y,fill:C.muted,'font-size':12,...extra},text));}
  function empty(el,message){const p=document.createElement('p');p.className='empty';p.textContent=message;el.replaceChildren(p);}
  function yAxis(s,w,h,l,r,t,b,title,max,ticks=5){
    const y=v=>h-b-(h-t-b)*v/max;
    for(let i=0;i<=ticks;i++){const z=max*i/ticks,yy=y(z);line(s,l,yy,w-r,yy);txt(s,l-8,yy+4,fmt(z,2),{'text-anchor':'end'});}
    line(s,l,t,l,h-b,{stroke:C.gray});line(s,l,h-b,w-r,h-b,{stroke:C.gray});
    txt(s,14,t+(h-t-b)/2,title,{transform:'rotate(-90 14 '+(t+(h-t-b)/2)+')','text-anchor':'middle','font-weight':650,fill:C.ink});return y;
  }
  function lineChart(el,points,{title='',yTitle='',max=1,color=C.teal,labels=[],xTitle='Number of measurements'}={}){
    if(!points.length)return empty(el,'No data available.');
    const w=570,h=315,l=55,r=22,t=25,b=54,s=svg(el,w,h,title),y=yAxis(s,w,h,l,r,t,b,yTitle,max),n=points.length-1,x=i=>l+(w-l-r)*i/Math.max(1,n);
    for(let i=0;i<points.length;i++){if(i===0||i===n||i%Math.max(1,Math.ceil(n/10))===0){line(s,x(i),t,x(i),h-b,{stroke:'#eff4f1'});txt(s,x(i),h-b+19,i,{'text-anchor':'middle'});}}
    const pts=points.map((v,i)=>[x(i),y(v)]);s.append(node('polygon',{points:[...pts,[x(n),y(0)],[x(0),y(0)]].map(v=>v.join(',')).join(' '),fill:color,opacity:.08}));
    s.append(node('polyline',{points:pts.map(v=>v.join(',')).join(' '),stroke:color,'stroke-width':2.8,fill:'none','stroke-linejoin':'round'}));
    pts.forEach(([cx,cy],i)=>{const v=node('circle',{cx,cy,r:i===n?4.6:3.4,fill:i===n?color:'#fff',stroke:color,'stroke-width':1.7,tabindex:0});v.append(node('title',{},(labels[i-1]?labels[i-1]+' · ':'')+i+' '+(i===1?'measurement':'measurements')+' · '+fmt(points[i],4)));s.append(v);});
    txt(s,l+(w-l-r)/2,h-12,xTitle,{'text-anchor':'middle','font-weight':650,fill:C.ink});
  }
  function bars(el,rows,{title,yTitle,max,color=C.teal,second=null}={}){
    if(!rows.length)return empty(el,'No measured channels.');
    const w=Math.max(580,80+rows.length*56),h=340,l=58,r=17,t=24,b=rows.length>7?100:72,s=svg(el,w,h,title),y=yAxis(s,w,h,l,r,t,b,yTitle,max);
    s.style.minWidth=Math.max(500,w*.88)+'px';const cell=(w-l-r)/rows.length,bw=Math.min(cell*.64,31);
    rows.forEach((d,i)=>{
      const x=l+cell*(i+.5),rect=node('rect',{x:x-bw/2,y:y(d.value),width:bw,height:Math.max(0,y(0)-y(d.value)),rx:2,fill:color,opacity:.91,tabindex:0});
      rect.append(node('title',{},d.name+': '+fmt(d.value,4)));s.append(rect);
      if(second&&d.second!==null&&d.second!==undefined){const yy=y(d.second);s.append(node('rect',{x:x-bw*.25,y:yy,width:bw*.5,height:Math.max(0,y(0)-yy),fill:second,opacity:.95,rx:1}));}
      if(rows.length<=15)txt(s,x,y(d.value)-5,fmt(d.value,2),{'font-size':10,'text-anchor':'middle',fill:C.ink});
      const lab=node('text',{x,y:h-b+12,transform:'rotate(42 '+x+' '+(h-b+12)+')','text-anchor':'start','font-size':11,fill:C.ink},short(d.name,22));lab.append(node('title',{},d.name));s.append(lab);
    });
  }
  function compare(host,caseData){
    // Place the two quantities on separate axes to avoid visually equating bits with percentages.
    const channels=caseData.channels,steps=caseData.comparison,n=caseData.n;
    bars(host.indH,channels.map(c=>({name:c.label,value:c.entropy})),{title:'Predicted information entropy',yTitle:'Entropy [bits]',max:Math.max(1,Math.ceil(Math.max(...channels.map(c=>c.entropy)))),color:C.teal});
    bars(host.indF,channels.map(c=>({name:c.label,value:100*c.falsified/n})),{title:'Observed individual falsification',yTitle:'Falsified [%]',max:100,color:C.amber});
    if(!steps.length){empty(host.joint,'Hierarchical comparison not calculated for this large input.');empty(host.fals,'Hierarchical comparison not calculated for this large input.');return;}
    const labels=steps.map(c=>c.label);
    lineChart(host.joint,[0,...steps.map(c=>c.entropy)],{title:'Predicted joint entropy',yTitle:'Joint entropy [bits]',max:Math.log2(n)||1,labels,color:C.teal});
    lineChart(host.fals,[0,...steps.map(c=>100*c.falsified/n)],{title:'Observed cumulative falsification',yTitle:'Falsified [%]',max:100,labels:steps.map(c=>c.obsLabel||c.label),color:C.amber});
  }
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
  function parallel(el,parameters,ids,candidates){
    if(!parameters||!parameters.names.length)return empty(el,'No Parameters sheet provided.');
    const count=parameters.names.length;if(count===1)return empty(el,'The parameter histogram above describes the single available parameter.');
    const w=Math.max(620,count*115),h=290,l=50,r=50,t=30,b=75,s=svg(el,w,h,'Parallel-coordinate plot of initial and candidate model parameters'),n=ids.length,range=parameters.values.map(v=>EDMFCore.range(v)),x=j=>l+(w-l-r)*j/(count-1),y=(j,v)=>h-b-(h-t-b)*(range[j].max===range[j].min?.5:(v-range[j].min)/(range[j].max-range[j].min));
    function sampled(values,limit){if(values.length<=limit)return values;return Array.from({length:limit},(_,i)=>values[Math.floor(i*(values.length-1)/(limit-1))]);}
    const draw=(i,color,opacity)=>s.append(node('polyline',{points:parameters.values.map((v,j)=>[x(j),y(j,v[i])].join(',')).join(' '),stroke:color,'stroke-width':1,opacity,fill:'none'}));
    sampled(Array.from({length:n},(_,i)=>i),150).forEach(i=>draw(i,C.gray,.35));sampled(candidates,150).forEach(i=>draw(i,C.teal,.52));
    for(let j=0;j<count;j++){line(s,x(j),t,x(j),h-b,{stroke:C.ink,'stroke-width':1});txt(s,x(j),t-10,fmt(range[j].max,4),{'text-anchor':'middle','font-size':10});txt(s,x(j),h-b+15,fmt(range[j].min,4),{'text-anchor':'middle','font-size':10});txt(s,x(j),h-b+33,short(parameters.names[j],16),{'text-anchor':'middle','font-size':11,'font-weight':600,fill:C.ink});}
  }
  root.EDMFCharts={empty,lineChart,bars,compare,responseSummary,responseOverviewData,responseOverview,histogram,parallel,fmt,C};
})(globalThis);
