/* SVG charts: data-driven, accessible and exportable without external libraries. */
(function(root){
  'use strict';
  const NS='http://www.w3.org/2000/svg',C={ink:'#193c3e',muted:'#587370',grid:'#dce9e4',teal:'#087b6c',soft:'#e5f2ec',grey:'#81948f'};
  const PALETTE=['#087b6c','#396e9e','#b77936','#7768a1','#a05f69','#56834a','#50848a','#818b91'];
  const short=(x,n)=>x.length>n?x.slice(0,n-1)+'…':x;
  const fmt=(x,d=3)=>Number(x).toFixed(d);
  function node(tag,attrs={},text){
    const x=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,String(v));if(text!==undefined)x.textContent=text;return x;
  }
  function svg(container,w,h,title,description){
    const s=node('svg',{xmlns:NS,viewBox:'0 0 '+w+' '+h,width:w,height:h,role:'img','aria-label':title,style:'font-family:system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;overflow:visible;'});
    s.append(node('title',{},title),node('desc',{},description),node('rect',{width:w,height:h,fill:'#fff'}));
    container.replaceChildren(s);return s;
  }
  const line=(s,x1,y1,x2,y2,extra={})=>s.append(node('line',{x1,y1,x2,y2,stroke:C.grid,'stroke-width':1,...extra}));
  const txt=(s,x,y,text,extra={})=>s.append(node('text',{x,y,fill:C.muted,'font-size':13,...extra},text));
  function typeColors(types){
    const keys=[...new Set(types.map(t=>t||'Sensor'))];
    return new Map(keys.map((t,i)=>[t,PALETTE[i%PALETTE.length]]));
  }
  function niceMax(v){if(v<=0)return 1;const b=10**Math.floor(Math.log10(v/4)),q=v/4/b;const tick=(q<=1?1:q<=2?2:q<=2.5?2.5:q<=5?5:10)*b;return Math.ceil(v/tick)*tick;}
  function barChart(container,rows,{colors,title='Information entropy by sensor',sort=true}={}){
    const r=sort?[...rows].sort((a,b)=>b.entropy-a.entropy||a.sensorIndex-b.sensorIndex):rows;
    const w=1110,top=22,left=235,right=80,bottom=54,rowH=30,h=top+rowH*Math.max(1,r.length)+bottom;
    const s=svg(container,w,h,title,'Horizontal bars show Shannon entropy in bits for every candidate sensor.');
    const maximum=niceMax(Math.max(0,...r.map(x=>x.entropy))),plot=w-left-right,x=v=>left+(w-left-right)*v/maximum;
    const tickCount=5;
    for(let i=0;i<=tickCount;i++){const v=maximum*i/tickCount,xx=x(v);line(s,xx,top,xx,h-bottom,{stroke:i===0?C.grey:C.grid});txt(s,xx,h-bottom+22,Number(v.toPrecision(3)).toString(),{'text-anchor':'middle','font-size':12});}
    for(const [i,d] of r.entries()){
      const y=top+i*rowH+rowH/2,fill=colors.get(d.type||'Sensor')||C.teal;
      if(i%2===0)s.append(node('rect',{x:0,y:y-rowH/2,width:left-6,height:rowH,fill:'#f8faf9'}));
      const label=node('text',{x:left-10,y:y+4.5,'text-anchor':'end',fill:C.ink,'font-size':13,'font-weight':530},short(d.sensor,34));
      label.append(node('title',{},d.sensor));s.append(label);
      s.append(node('rect',{x:left,y:y-9,width:Math.max(0,x(d.entropy)-left),height:18,rx:3,fill,opacity:.92}));
      if(d.entropy===0)s.append(node('circle',{cx:left,cy:y,r:2.8,fill}));
      txt(s,x(d.entropy)+8,y+4.5,fmt(d.entropy),{fill:C.ink,'font-size':12,'font-weight':650});
      const hit=node('rect',{x:left,y:y-rowH/2,width:plot,height:rowH,fill:'transparent',tabindex:0});
      hit.append(node('title',{},d.sensor+' · '+fmt(d.entropy,6)+' bits'+(d.type?' · '+d.type:'')));s.append(hit);
    }
    txt(s,left+plot/2,h-8,'Information entropy [bits]',{'text-anchor':'middle','font-size':13,'font-weight':650,fill:C.ink});
    return colors;
  }
  function jointChart(container,result){
    const w=650,h=450,l=56,r=32,t=54,b=62,ph=h-t-b,pw=w-l-r;
    const s=svg(container,w,h,'Joint entropy as a function of the number of selected sensors','The cumulative joint Shannon entropy starts at zero and increases as each sensor is selected.');
    const max=Math.max(1,result.settings.budget,result.steps.length),ymax=result.maxEntropy||1;
    const x=v=>l+pw*v/max,y=v=>h-b-ph*v/ymax;
    for(let i=0;i<=5;i++){const v=ymax*i/5,yy=y(v);line(s,l,yy,w-r,yy);txt(s,l-8,yy+4,Number(v.toFixed(2)).toString(),{'text-anchor':'end','font-size':11});}
    const ticks=new Set([0,max]);const stride=Math.max(1,Math.ceil(max/10));for(let i=0;i<=max;i+=stride)ticks.add(i);
    for(const n of [...ticks].sort((a,b)=>a-b)){const xx=x(n);line(s,xx,t,xx,h-b,{stroke:'#edf3f0'});txt(s,xx,h-b+21,String(n),{'text-anchor':'middle','font-size':11});}
    line(s,l,h-b,w-r,h-b,{stroke:C.grey});line(s,l,t,l,h-b,{stroke:C.grey});
    line(s,l,y(result.maxEntropy),w-r,y(result.maxEntropy),{stroke:C.grey,'stroke-width':1.5,'stroke-dasharray':'6 4'});
    txt(s,l,t-16,'Theoretical limit · '+fmt(result.maxEntropy)+' bits',{'font-size':12,fill:C.grey,'font-weight':600});
    const points=[[x(0),y(0)],...result.steps.map(d=>[x(d.step),y(d.entropy)])],last=points[points.length-1];
    const area=[...points,[last[0],y(0)],[x(0),y(0)]].map(p=>p.join(',')).join(' ');
    s.append(node('polygon',{points:area,fill:C.soft,opacity:.9}));
    s.append(node('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:C.teal,'stroke-width':3.2,'stroke-linejoin':'round','stroke-linecap':'round'}));
    for(const [i,p] of points.entries()){
      const step=result.steps[i-1],circle=node('circle',{cx:p[0],cy:p[1],r:i===points.length-1?5.5:3.7,fill:i===points.length-1?C.teal:'#fff',stroke:C.teal,'stroke-width':2,tabindex:0});
      circle.append(node('title',{},i?i+' · '+result.sensors[step.sensorIndex]+': '+fmt(step.entropy,6)+' bits (+'+fmt(step.gain,6)+')':'0 sensors · 0 bits'));s.append(circle);
    }
    if(result.steps.length){
      const lx=Math.max(l+32,Math.min(w-r-32,last[0])),ly=Math.max(26,last[1]-14);
      const box=node('g');box.append(node('rect',{x:lx-34,y:ly-13,width:68,height:19,rx:4,fill:C.teal}));
      box.append(node('text',{x:lx,y:ly,fill:'#fff','text-anchor':'middle','font-size':11,'font-weight':750},fmt(result.steps.at(-1).entropy,3)+' bits'));s.append(box);
    }
    txt(s,l+pw/2,h-10,'Number of selected sensors',{'text-anchor':'middle',fill:C.ink,'font-size':13,'font-weight':650});
    const yLabel=node('text',{x:14,y:t+ph/2,transform:'rotate(-90 14 '+(t+ph/2)+')','text-anchor':'middle',fill:C.ink,'font-size':12,'font-weight':650},'Joint entropy [bits]');s.append(yLabel);
  }
  function radarChart(container,result,limit=16,basis='hierarchical'){
    const ranked=basis==='individual'?[...result.single].sort((a,b)=>b.entropy-a.entropy||(result.settings.tieBreak==='first'?a.sensorIndex-b.sensorIndex:b.sensorIndex-a.sensorIndex)).map((d,i)=>({sensorIndex:d.sensorIndex,rank:i+1})):result.steps.map(d=>({sensorIndex:d.sensorIndex,rank:d.step}));
    const displayed=ranked.slice(0,limit).sort((a,b)=>a.sensorIndex-b.sensorIndex),k=displayed.length;
    const w=680,h=470,cx=340,cy=235,r=155;
    const s=svg(container,w,h,'Sensor-ranking radar chart','Rank 1 is on outer edge, lower ranks approach the center. Top selected sensors are shown in original input order.');
    if(!k){txt(s,cx,cy,'No informative sensor selected.',{'text-anchor':'middle',fill:C.ink,'font-size':16});return {shown:0,total:ranked.length};}
    const angle=i=>-Math.PI/2+2*Math.PI*i/k,pt=(i,f)=>[cx+Math.cos(angle(i))*r*f,cy+Math.sin(angle(i))*r*f];
    for(const fraction of [.25,.5,.75,1]){
      if(k>=3)s.append(node('polygon',{points:displayed.map((_,i)=>pt(i,fraction).join(',')).join(' '),fill:'none',stroke:C.grid,'stroke-width':1.3}));
      else s.append(node('circle',{cx,cy,r:r*fraction,fill:'none',stroke:C.grid}));
    }
    for(const [i,d] of displayed.entries()){
      const [ex,ey]=pt(i,1);line(s,cx,cy,ex,ey,{stroke:'#bcd2cc'});
      const [lx,ly]=pt(i,1.15),a=angle(i),cos=Math.cos(a),anchor=cos>.16?'start':cos<-.16?'end':'middle';
      const label=short(result.sensors[d.sensorIndex],k>16?12:18),fs=k>16?10.5:12;
      const labelNode=node('text',{x:lx,y:ly+(Math.sin(a)>.8?8:Math.sin(a)<-.8?-6:0),'text-anchor':anchor,fill:C.ink,'font-size':fs,'font-weight':600},label);
      labelNode.append(node('title',{},result.sensors[d.sensorIndex]+' · rank '+d.rank));s.append(labelNode);
      txt(s,lx,ly+(Math.sin(a)>.8?22:Math.sin(a)<-.8?-21:14),'#'+d.rank,{'text-anchor':anchor,fill:d.rank===1?C.teal:C.muted,'font-size':11,'font-weight':d.rank===1?800:500});
    }
    const values=displayed.map((d,i)=>pt(i,(k-d.rank+1)/k));
    if(k>=3)s.append(node('polygon',{points:values.map(p=>p.join(',')).join(' '),fill:C.teal,'fill-opacity':.18,stroke:C.teal,'stroke-width':2.6,'stroke-linejoin':'round'}));
    else if(k===2)s.append(node('polyline',{points:values.map(p=>p.join(',')).join(' '),stroke:C.teal,'stroke-width':3,fill:'none'}));
    for(const [i,d] of displayed.entries()){
      const [px,py]=values[i],p=node('circle',{cx:px,cy:py,r:d.rank===1?5.5:4,fill:d.rank===1?C.teal:'#fff',stroke:C.teal,'stroke-width':2,tabindex:0});
      p.append(node('title',{},result.sensors[d.sensorIndex]+' · rank '+d.rank+' of '+ranked.length));s.append(p);
    }
    s.append(node('circle',{cx,cy,r:2.4,fill:C.grey}));
    return {shown:k,total:ranked.length};
  }
  root.SensorPlacementCharts={barChart,jointChart,radarChart,typeColors};
})(globalThis);
