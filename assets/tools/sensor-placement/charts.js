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
  // Top-N is chosen by descending entropy, independently of display order.
  function selectEntropyRows(rows,limit=Infinity,sort=true){
    const ranked=[...rows].sort((a,b)=>b.entropy-a.entropy||a.sensorIndex-b.sensorIndex).slice(0,limit);
    if(sort)return ranked;
    const shown=new Set(ranked);
    return rows.filter(row=>shown.has(row));
  }
  function barChart(container,rows,{colors,title='Information entropy by sensor',sort=true}={}){
    const r=sort?[...rows].sort((a,b)=>b.entropy-a.entropy||a.sensorIndex-b.sensorIndex):rows;
    const w=1110,top=22,left=235,right=80,bottom=54,rowH=30,h=top+rowH*Math.max(1,r.length)+bottom;
    const s=svg(container,w,h,title,'Horizontal bars show Shannon entropy in bits for the displayed candidate sensors.');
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
  function verticalBarChart(container,rows,{colors=typeColors(rows.map(x=>x.type)),title='Information entropy by sensor',sort=true,axisLabel='Information entropy [bits]'}={}){
    const r=sort?[...rows].sort((a,b)=>b.entropy-a.entropy||a.sensorIndex-b.sensorIndex):rows;
    const w=Math.max(1000,92+60*r.length),h=375,l=75,rr=r.some(d=>d.sensor.length>9)?105:36,t=36,b=r.length>15||r.some(d=>d.sensor.length>9)?96:48,plotW=w-l-rr,plotH=h-t-b;
    const s=svg(container,w,h,title,'Vertical bars show '+axisLabel+' for each sensor.');
    s.style.minWidth=Math.max(550,92+48*r.length)+'px';
    const maximum=niceMax(Math.max(0,...r.map(x=>x.entropy))),y=v=>h-b-plotH*v/maximum;
    const step=plotW/Math.max(1,r.length),barWidth=Math.min(54,step*.66);
    for(let i=0;i<=5;i++){
      const value=maximum*i/5,yy=y(value);
      line(s,l,yy,w-rr,yy,{stroke:i===0?C.grey:C.grid});
      txt(s,l-9,yy+4,Number(value.toPrecision(3)).toString(),{'text-anchor':'end','font-size':12});
    }
    line(s,l,t,l,h-b,{stroke:C.grey});
    for(const [i,d] of r.entries()){
      const x=l+step*(i+.5),fill=colors.get(d.type||'Sensor')||C.teal,yy=y(d.entropy);
      const bar=node('rect',{x:x-barWidth/2,y:yy,width:barWidth,height:Math.max(0,h-b-yy),fill,rx:2,opacity:.94,tabindex:0});
      bar.append(node('title',{},d.sensor+' · '+fmt(d.entropy,6)+' bits'+(d.type?' · '+d.type:'')));s.append(bar);
      if(d.entropy===0)s.append(node('circle',{cx:x,cy:h-b,r:2.8,fill}));
      txt(s,x,yy-7,fmt(d.entropy),{'text-anchor':'middle',fill:C.ink,'font-size':11,'font-weight':650});
      const angled=r.length>15||d.sensor.length>9,tx=x,ty=h-b+16;
      const sensorLabel=node('text',{x:tx,y:ty,fill:C.ink,'font-size':12,'font-weight':530,'text-anchor':angled?'start':'middle',...(angled?{transform:'rotate(45 '+tx+' '+ty+')'}:{})},short(d.sensor,15));
      sensorLabel.append(node('title',{},d.sensor));s.append(sensorLabel);
    }
    s.append(node('text',{x:17,y:t+plotH/2,transform:'rotate(-90 17 '+(t+plotH/2)+')','text-anchor':'middle',fill:C.ink,'font-size':13,'font-weight':650},axisLabel));
    return colors;
  }
  function jointChart(container,result,{reference,reference2,comparisons=[]}={}){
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
    for(const [ref,color] of [[reference,'#b15c21'],[reference2,'#3c668c'],...comparisons.map(d=>[d.curve,d.color])]){
      if(!ref?.length)continue;
      const rp=[[x(0),y(0)],...ref.map((v,i)=>[x(i+1),y(v)])];
      s.append(node('polyline',{points:rp.map(p=>p.join(',')).join(' '),fill:'none',stroke:color,'stroke-dasharray':'5 4','stroke-width':1.8,opacity:.9}));
    }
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
    const w=680,h=470,cx=340,cy=235,r=166,inner=23;
    const s=svg(container,w,h,'Sensor ranking — polar bar chart','One circular sector per sensor; rank one reaches the outer ring. Sensors appear in counterclockwise input order.');
    if(!k){txt(s,cx,cy,'No informative sensor selected.',{'text-anchor':'middle',fill:C.ink,'font-size':16});return {shown:0,total:ranked.length};}
    const delta=2*Math.PI/k,angle=i=>-Math.PI/2-delta*i,point=(a,radius)=>[cx+Math.cos(a)*radius,cy+Math.sin(a)*radius],radius=rank=>inner+(r-inner)*(k-rank+1)/k;
    const xy=(a,rad)=>point(a,rad).join(' ');
    s.append(node('circle',{cx,cy,r,fill:'#f8fbfa',stroke:'none'}));
    for(const [i,d] of displayed.entries()){
      const a=angle(i),start=a-delta/2,end=a+delta/2,outer=radius(d.rank);
      let sector;
      if(k===1){sector=node('circle',{cx,cy,r:outer,fill:'#58b8c6',stroke:'#225b62','stroke-width':1.25,tabindex:0});}
      else{
        const large=delta>Math.PI?1:0;
        const path='M '+xy(start,inner)+' L '+xy(start,outer)+' A '+outer+' '+outer+' 0 '+large+' 1 '+xy(end,outer)+' L '+xy(end,inner)+' A '+inner+' '+inner+' 0 '+large+' 0 '+xy(start,inner)+' Z';
        sector=node('path',{d:path,fill:'#58b8c6','fill-opacity':.92,stroke:'#24636d','stroke-width':1.15,tabindex:0});
      }
      sector.append(node('title',{},result.sensors[d.sensorIndex]+' · rank '+d.rank+' of '+ranked.length));
      s.append(sector);
    }
    // Draw the complete rank grid above the sectors so the radial rank is readable.
    for(let rank=1;rank<=k;rank++)s.append(node('circle',{cx,cy,r:radius(rank),fill:'none',stroke:rank===1?'#426467':'#9bb8b8','stroke-width':rank===1?1.5:.75,opacity:rank===1?1:.78,'pointer-events':'none'}));
    for(let i=0;i<k;i++){const a=angle(i)+delta/2,[ix,iy]=point(a,inner),[ox,oy]=point(a,r);if(k>1)line(s,ix,iy,ox,oy,{stroke:'#9bb8b8','stroke-width':.85,'pointer-events':'none'});}
    s.append(node('circle',{cx,cy,r:inner,fill:'#fff',stroke:'#477275','stroke-width':1.4}));
    const ray=-Math.PI/8,[rx0,ry0]=point(ray,inner),[rx1,ry1]=point(ray,r);
    line(s,rx0,ry0,rx1,ry1,{stroke:'#577a7c','stroke-width':.7,'pointer-events':'none'});
    const stride=k>20?3:k>10?2:1;
    for(let rank=1;rank<=k;rank++){
      if(rank!==1&&rank!==k&&(rank-1)%stride!==0)continue;
      const [x,y]=point(ray,radius(rank));
      txt(s,x,y-4,String(rank),{'text-anchor':'middle',fill:'#34565a','font-size':k>16?9:10,'font-weight':650,stroke:'#fff','stroke-width':2.5,'paint-order':'stroke','pointer-events':'none'});
    }
    for(const [i,d] of displayed.entries()){
      const a=angle(i),[lx,ly]=point(a,r+19),cos=Math.cos(a),sin=Math.sin(a),anchor=cos>.18?'start':cos<-.18?'end':'middle';
      const label=node('text',{x:lx,y:ly+(sin<-.8?-3:sin>.8?8:4),'text-anchor':anchor,fill:C.ink,'font-size':k>16?10.5:13,'font-weight':600},short(result.sensors[d.sensorIndex],k>16?12:18));
      label.append(node('title',{},result.sensors[d.sensorIndex]+' · rank '+d.rank));s.append(label);
    }
    return {shown:k,total:ranked.length};
  }
  root.SensorPlacementCharts={selectEntropyRows,barChart,verticalBarChart,jointChart,radarChart,typeColors};
})(globalThis);
