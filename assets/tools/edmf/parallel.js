/* Parallel coordinates. Private studies render locally; case-study plots are pre-rendered, normalized images. */
(function(root){
  'use strict';
  const C={gray:'#89939c',blue:'#1769bd',amber:'#bd702a',ink:'#172e3b',muted:'#536b75',grid:'#cbd9de',pale:'#fcf0df'};
  const NS='http://www.w3.org/2000/svg';
  const num=v=>!Number.isFinite(v)?'—':Math.abs(v)>=1e5||(v!==0&&Math.abs(v)<.001)?v.toExponential(2):Number(v.toPrecision(4)).toLocaleString('en-US',{maximumFractionDigits:5});
  const range=vals=>{let min=Infinity,max=-Infinity;for(const v of vals){min=Math.min(v,min);max=Math.max(v,max);}return {min,max};};
  function layout(data,result,{normalized=false,label=ch=>ch.sensor}={}){
    const axes=[],n=data.ids.length,p=data.parameters;
    for(let j=0;j<(p?.names.length||0);j++){
      const source=p.values[j],r=range(source),constant=r.min===r.max;
      axes.push({kind:'parameter',label:p.names[j],use:null,unit:normalized?'%':'',constant,
        values:normalized?source.map(v=>constant?50:100*(v-r.min)/(r.max-r.min)):source,
        min:normalized?0:r.min,max:normalized?100:r.max,measurement:null,lower:null,upper:null});
    }
    for(let i=0;i<data.channels.length;i++){
      const d=data.channels[i],ch=result.channels[i],observed=ch.use!=='predict'&&Number.isFinite(ch.measurement),r=range(d.predictions);
      const lower=observed?ch.measurement+ch.lower:null,upper=observed?ch.measurement+ch.upper:null;
      let values=d.predictions,min=r.min,max=r.max,measurement=observed?ch.measurement:null,lo=lower,hi=upper,unit=ch.unit,constant=false,fallback=false;
      if(normalized){
        if(observed){
          let scale=Math.max(Math.abs(ch.lower),Math.abs(ch.upper));if(!scale){scale=Math.max(Math.abs(r.min-ch.measurement),Math.abs(r.max-ch.measurement))||1;fallback=true;}
          values=values.map(v=>(v-ch.measurement)/scale);measurement=0;lo=ch.lower/scale;hi=ch.upper/scale;
          const limit=Math.max(1,Math.abs((r.min-ch.measurement)/scale),Math.abs((r.max-ch.measurement)/scale),Math.abs(lo),Math.abs(hi));min=-limit;max=limit;unit='scaled residual';
        }else{constant=min===max;values=values.map(v=>constant?50:100*(v-min)/(max-min));min=0;max=100;unit='%';}
      }else if(observed){min=Math.min(min,measurement,lo,hi);max=Math.max(max,measurement,lo,hi);}
      constant=constant||min===max;
      axes.push({kind:'response',label:label(ch),use:ch.use,unit,values,min,max,measurement,lower:lo,upper:hi,constant,fallback});
    }
    const candidateSet=new Set(result.candidates),rejected=[],candidate=[];for(let i=0;i<n;i++)(candidateSet.has(i)?candidate:rejected).push(i);
    return {axes,rejected,candidate,n,normalized};
  }
  function sample(indices,limit){if(indices.length<=limit)return indices;return Array.from({length:limit},(_,i)=>indices[Math.floor((i+.5)*indices.length/limit)]);}
  function makeSVG(doc,spec,{all=false,title='Parallel coordinates of model parameters and sensor responses'}={}){
    const a=spec.axes,count=a.length,params=a.filter(v=>v.kind==='parameter').length;
    if(!count)return null;
    const make=(tag,attrs={},text)=>{const e=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=String(text);return e;};
    const width=Math.max(900,count*104+62),height=465,left=57,right=57,top=77,bottom=height-110,step=count>1?(width-left-right)/(count-1):0;
    const x=j=>count===1?width/2:left+step*j;
    const y=(j,v)=>a[j].max===a[j].min?(top+bottom)/2:bottom-(bottom-top)*(v-a[j].min)/(a[j].max-a[j].min);
    const svg=make('svg',{xmlns:NS,viewBox:'0 0 '+width+' '+height,width,height,role:'img','aria-label':title,'font-family':'Arial, Helvetica, sans-serif'});
    svg.append(make('title',{},title),make('rect',{x:0,y:0,width,height,fill:'#fff'}));
    const line=(x1,y1,x2,y2,attrs={})=>svg.append(make('line',{x1,y1,x2,y2,stroke:C.grid,'stroke-width':1,...attrs}));
    const text=(px,py,t,attrs={})=>svg.append(make('text',{x:px,y:py,fill:C.muted,'font-size':12,'text-anchor':'middle',...attrs},t));
    const group=(l,r,label)=>{if(r<l)return;const x1=x(l)-35,x2=x(r)+35;line(x1,26,x2,26,{stroke:C.grid,'stroke-width':1.5});text((x1+x2)/2,18,label,{'font-size':12,'font-weight':700,fill:C.ink});};
    group(0,params-1,spec.normalized?'MODEL PARAMETERS · NORMALIZED':'MODEL PARAMETERS');group(params,count-1,spec.normalized?'SENSOR RESPONSES · SCALED RESIDUALS':'SENSOR PREDICTIONS');
    if(params>0&&params<count)line((x(params-1)+x(params))/2,38,(x(params-1)+x(params))/2,bottom+16,{stroke:'#9cb2b7','stroke-dasharray':'3 5'});
    // A band spans adjacent measured axes; gaps are left at prediction-only axes.
    let measured=a.map((v,j)=>v.measurement!==null?j:null).filter(j=>j!==null);
    const segments=[];for(const j of measured){if(!segments.length||j!==segments.at(-1).at(-1)+1)segments.push([]);segments.at(-1).push(j);}
    for(const seg of segments){
      if(seg.length===1){const j=seg[0],ya=y(j,a[j].upper),yb=y(j,a[j].lower);
        svg.append(make('rect',{x:x(j)-9,y:ya,width:18,height:Math.max(1,yb-ya),fill:C.pale}));}
      else{const pts=[...seg.map(j=>[x(j),y(j,a[j].upper)]),...seg.slice().reverse().map(j=>[x(j),y(j,a[j].lower)])];svg.append(make('polygon',{points:pts.map(p=>p.join(',')).join(' '),fill:C.pale,opacity:.85}));}
    }
    const cap=Math.max(100,Math.min(2400,Math.floor(180000/count))),reject=all?spec.rejected:sample(spec.rejected,cap),keep=all?spec.candidate:sample(spec.candidate,cap);
    const intensity=(n,candidate)=>candidate?Math.min(.9,Math.max(.035,4.1/Math.sqrt(n||1))):Math.min(.40,Math.max(.014,2.4/Math.sqrt(n||1)));
    function draw(indices,color,candidate){
      const alpha=intensity(indices.length,candidate),g=make('g',{fill:'none',stroke:color,'stroke-opacity':alpha,'stroke-width':candidate?1.6:.9,'stroke-linejoin':'round'});
      for(const i of indices){
        if(count===1){g.append(make('circle',{cx:x(0),cy:y(0,a[0].values[i]),r:2.1,fill:color,'fill-opacity':alpha}));continue;}
        g.append(make('path',{d:a.map((v,j)=>(j?'L':'M')+x(j).toFixed(1)+' '+y(j,v.values[i]).toFixed(1)).join(' ')}));
      }
      svg.append(g);
    }
    // Mutually exclusive classes; no candidate line is drawn in the rejected layer.
    draw(reject,C.gray,false);draw(keep,C.blue,true);
    // Draw observation and thresholds above model lines, with exact markers on each axis.
    for(const key of ['lower','upper','measurement']){
      const color=key==='measurement'?C.ink:C.amber;
      for(const seg of segments){
        if(seg.length>1)svg.append(make('polyline',{points:seg.map(j=>[x(j),y(j,a[j][key])].join(',')).join(' '),fill:'none',stroke:color,'stroke-width':key==='measurement'?2.2:1.5,'stroke-dasharray':key==='measurement'?'5 4':'3 4',opacity:.94}));
      }
    }
    function wrap(s,limit=16){const words=String(s).replace(/\s*\/\s*/g,' / ').split(/\s+/),out=[];let row='';for(let word of words){if(row&&(row+' '+word).length>limit){out.push(row);row='';}while(word.length>limit){if(row){out.push(row);row='';}out.push(word.slice(0,limit));word=word.slice(limit);}row+=(row?' ':'')+word;}if(row)out.push(row);return out.length>3?[out[0],out[1],out[2].slice(0,limit-1)+'…']:out;}
    for(const [j,v] of a.entries()){
      const xx=x(j);line(xx,top,xx,bottom,{stroke:v.use==='holdout'?'#718995':C.ink,'stroke-width':1.15,'stroke-dasharray':v.use==='holdout'?'4 3':''});
      for(const [val,yy] of [[v.max,top],[v.min,bottom]]){line(xx-3,yy,xx+3,yy,{stroke:C.ink});text(xx,yy===top?top-11:bottom+16,v.constant?'constant':num(val),{'font-size':11,fill:C.ink});}
      if(v.measurement!==null){
        for(const key of ['lower','upper']){const yy=y(j,v[key]);line(xx-7,yy,xx+7,yy,{stroke:C.amber,'stroke-width':2});}
        svg.append(make('circle',{cx:xx,cy:y(j,v.measurement),r:3.9,stroke:'#fff','stroke-width':1.25,fill:C.ink}));
      }
      const lines=wrap(v.label,15),first=bottom+36;
      lines.forEach((s,i)=>text(xx,first+i*14,s,{'font-weight':650,'font-size':12,fill:C.ink}));
      const suffix=v.kind==='response'?(v.use==='holdout'?'holdout':v.use==='predict'?'predict only':(spec.normalized?(v.fallback?'residual*':'residual'):v.unit)):spec.normalized?'%':v.unit;
      if(suffix)text(xx,first+lines.length*14,suffix,{'font-size':10,fill:C.muted});
    }
    return {svg,drawn:{rejected:reject.length,candidate:keep.length},width,height};
  }
  function filterAxes(spec,scope='all'){
    const axes=scope==='all'?spec.axes:scope==='parameters'?spec.axes.filter(a=>a.kind==='parameter'):spec.axes.filter(a=>a.kind==='response'&&a.use===scope);
    return {...spec,axes};
  }
  function render(host,data,result,label,scope='all'){
    const full=layout(data,result,{label}),spec=filterAxes(full,scope),p=makeSVG(document,spec);
    if(!p){host.textContent='No model axes match this view.';return null;}
    p.svg.style.maxWidth='none';host.replaceChildren(p.svg);
    return {...p.drawn,shownAxes:spec.axes.length,totalAxes:full.axes.length};
  }
  const api={layout,filterAxes,sample,makeSVG,render,colors:C};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.EDMFParallel=api;
})(globalThis);
