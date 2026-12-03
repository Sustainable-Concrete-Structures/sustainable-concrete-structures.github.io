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
    const dense=rows.length>50,w=dense?Math.max(1000,80+rows.length*4.3):Math.max(580,80+rows.length*56),h=340,l=58,r=17,t=24,b=dense?65:rows.length>7?100:72,s=svg(el,w,h,title),y=yAxis(s,w,h,l,r,t,b,yTitle,max);
    s.style.minWidth=Math.max(500,w*.88)+'px';const cell=(w-l-r)/rows.length,bw=Math.min(cell*.64,31);
    rows.forEach((d,i)=>{
      const x=l+cell*(i+.5),rect=node('rect',{x:x-bw/2,y:y(d.value),width:bw,height:Math.max(0,y(0)-y(d.value)),rx:2,fill:color,opacity:.91,tabindex:0});
      rect.append(node('title',{},d.name+': '+fmt(d.value,4)));s.append(rect);
      if(second&&d.second!==null&&d.second!==undefined){const yy=y(d.second);s.append(node('rect',{x:x-bw*.25,y:yy,width:bw*.5,height:Math.max(0,y(0)-yy),fill:second,opacity:.95,rx:1}));}
      if(rows.length<=15)txt(s,x,y(d.value)-5,fmt(d.value,2),{'font-size':10,'text-anchor':'middle',fill:C.ink});
      if(dense&&i!==0&&i!==rows.length-1&&(i+1)%25!==0)return;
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
  /** Least-squares fit with intercept fixed at zero. Centered R² uses the mean-y baseline. */
  function fitThroughOrigin(points){
    const n=points.length,xx=points.reduce((a,p)=>a+p.x*p.x,0),xy=points.reduce((a,p)=>a+p.x*p.y,0);
    if(!n||!xx)return {n,slope:null,r2:null};
    const slope=xy/xx,meanY=points.reduce((a,p)=>a+p.y,0)/n;
    const sse=points.reduce((a,p)=>a+(p.y-slope*p.x)**2,0),sst=points.reduce((a,p)=>a+(p.y-meanY)**2,0);
    return {n,slope,r2:sst>0?1-sse/sst:null};
  }
  /** Equation (7) on the same predicted hierarchical order for both series. */
  function newInfoForCase(c){
    const byLabel=new Map(c.channels.map(ch=>[ch.label,ch])),channels=[];
    let prevH=0,prevF=0;
    c.comparison.forEach((s,i)=>{
      const ch=byLabel.get(s.label);
      if(ch&&ch.entropy>0&&ch.falsified>0){
        const entropy=i===0?1:Math.max(0,(s.entropy-prevH)/ch.entropy*prevH/Math.log2(c.n));
        const falsified=i===0?1:Math.max(0,(s.falsified-prevF)/ch.falsified*prevF/(c.n-1));
        channels.push({label:'Step '+(i+1)+' · '+s.label,entropy,falsified});
      }
      prevH=s.entropy;prevF=s.falsified;
    });
    return {name:c.name,channels};
  }
  // A bridge keeps the same color and marker in both validation plots.
  const validationStyles=[
    {color:'#0072B2',shape:'circle'},
    {color:'#D55E00',shape:'square'},
    {color:'#008B69',shape:'triangle-up'},
    {color:'#79549A',shape:'diamond'},
    {color:'#A66B00',shape:'triangle-down'},
    {color:'#B13271',shape:'cross'},
    {color:'#25313C',shape:'plus'},
    {color:'#0099A8',shape:'hexagon'}
  ];
  function validationMarkerStyle(i){return validationStyles[i%validationStyles.length];}
  function marker(x,y,style,r=6){
    const {color,shape}=style,attrs={fill:color,'fill-opacity':.16,stroke:color,'stroke-width':1.9,'stroke-linejoin':'round'};
    if(shape==='hexagon')return node('polygon',{points:Array.from({length:6},(_,k)=>[x+r*Math.cos(Math.PI*k/3),y+r*Math.sin(Math.PI*k/3)].join(',')).join(' '),...attrs});
    if(shape==='square')return node('rect',{x:x-r*.85,y:y-r*.85,width:r*1.7,height:r*1.7,...attrs});
    if(shape==='triangle-up')return node('polygon',{points:[[x,y-r*1.15],[x+r,y+r*.75],[x-r,y+r*.75]].map(p=>p.join(',')).join(' '),...attrs});
    if(shape==='diamond')return node('polygon',{points:[[x,y-r*1.15],[x+r,y],[x,y+r*1.15],[x-r,y]].map(p=>p.join(',')).join(' '),...attrs});
    if(shape==='triangle-down')return node('polygon',{points:[[x-r,y-r*.75],[x+r,y-r*.75],[x,y+r*1.15]].map(p=>p.join(',')).join(' '),...attrs});
    if(shape==='plus')return node('path',{d:'M '+(x-r)+' '+y+' L '+(x+r)+' '+y+' M '+x+' '+(y-r)+' L '+x+' '+(y+r),fill:'none',stroke:color,'stroke-width':2.6,'stroke-linecap':'round'});
    if(shape==='cross')return node('path',{d:'M '+(x-r)+' '+(y-r)+' L '+(x+r)+' '+(y+r)+' M '+(x-r)+' '+(y+r)+' L '+(x+r)+' '+(y-r),fill:'none',stroke:color,'stroke-width':2.4,'stroke-linecap':'round'});
    return node('circle',{cx:x,cy:y,r,...attrs});
  }
  function legendMarker(style){
    const icon=node('svg',{width:18,height:18,viewBox:'0 0 18 18','aria-hidden':'true',focusable:'false'});
    icon.append(marker(9,9,style,5.5));return icon;
  }
  function scatter(el,groups,{title='Normalized predicted vs observed individual information gain',xLabel='Normalized predicted information entropy',yLabel='Normalized observed falsification'}={}){
    const w=640,h=405,l=64,r=20,t=35,b=62,s=svg(el,w,h,title);
    let points=[];
    groups.forEach((g,i)=>{const mx=Math.max(...g.channels.map(c=>c.entropy)),my=Math.max(...g.channels.map(c=>c.falsified));if(mx<=0||my<=0)return;for(const c of g.channels)points.push({x:c.entropy/mx,y:c.falsified/my,name:g.name+' · '+c.label,dense:g.channels.length>100,...validationMarkerStyle(i)});});
    const x=v=>l+(w-l-r)*v,y=v=>h-b-(h-t-b)*v;
    for(let i=0;i<=5;i++){let v=i/5;line(s,x(v),t,x(v),h-b);line(s,l,y(v),w-r,y(v));txt(s,l-10,y(v)+4,fmt(v,1),{'text-anchor':'end'});txt(s,x(v),h-b+19,fmt(v,1),{'text-anchor':'middle'});}
    line(s,x(0),y(0),x(1),y(1),{stroke:C.gray,'stroke-width':2,'stroke-dasharray':'6 4'});
    const fit=fitThroughOrigin(points),{n,slope,r2}=fit;
    if(slope!==null){
      const end=slope>1?1/slope:1;
      const fitLine=node('line',{x1:x(0),y1:y(0),x2:x(end),y2:y(slope*end),stroke:C.ink,'stroke-width':2.4});
      fitLine.append(node('title',{},'Origin-constrained linear fit: y = '+fmt(slope,4)+' x'));s.append(fitLine);
      txt(s,l,t-12,'y = '+fmt(slope,3)+' x · R² (centered) = '+(r2===null?'—':fmt(r2,3))+' · '+n+' points',{fill:C.ink,'font-weight':650});
    }
    points.forEach(p=>{const c=marker(x(p.x),y(p.y),p,p.dense?3.6:6);c.setAttribute('tabindex','0');c.setAttribute('data-marker-shape',p.shape);c.append(node('title',{},p.name+' · Ĥ '+fmt(p.x,3)+' · F̂ '+fmt(p.y,3)));s.append(c);});
    txt(s,l+(w-l-r)/2,h-12,xLabel,{'text-anchor':'middle','font-weight':650,fill:C.ink});txt(s,17,t+(h-t-b)/2,yLabel,{transform:'rotate(-90 17 '+(t+(h-t-b)/2)+')','text-anchor':'middle','font-weight':650,fill:C.ink});return {...fit,legend:groups.map((g,i)=>({name:g.name,...validationMarkerStyle(i)}))};
  }
  root.SensorPlacementFieldCharts={C,fmt,bars,lineChart,compare,fitThroughOrigin,newInfoForCase,scatter,legendMarker,empty,node,svg,line,txt,yAxis,short};
})(globalThis);
