/* EDMF: original residual convention, fixed simultaneous confidence, no network. */
(function(root){
  'use strict';
  const E=typeof module==='object'&&module.exports?require('../sensor-placement/engine.js'):root.SensorPlacementEngine;
  const clock=()=>performance.now();
  function range(vals,indices=null){
    let min=Infinity,max=-Infinity,sum=0,n=0;
    if(indices===null){for(const v of vals){min=Math.min(min,v);max=Math.max(max,v);sum+=v;n++;}}
    else for(const i of indices){const v=vals[i];min=Math.min(min,v);max=Math.max(max,v);sum+=v;n++;}
    return n?{min,max,mean:sum/n}:null;
  }
  function histogram(vals,indices,bins=16){
    const initial=range(vals),w=(initial.max-initial.min)/bins,all=Array(bins).fill(0),cms=Array(bins).fill(0);
    const bin=v=>w===0?0:Math.min(bins-1,Math.max(0,Math.floor((v-initial.min)/w)));
    for(const v of vals)all[bin(v)]++;
    for(const i of indices)cms[bin(vals[i])]++;
    return {initial:all,candidate:cms,min:initial.min,max:initial.max,initialCount:vals.length,candidateCount:indices.length};
  }
  function outsideResidual(prediction,measurement,lower,upper){
    const residual=prediction-measurement;
    if(!Number.isFinite(residual))return true;
    if(residual>=lower&&residual<=upper)return false;
    // Exact equality for zero-width, zero-centred intervals. Otherwise
    // allow a few floating-point rounding units at an inclusive threshold.
    if(lower===0&&upper===0)return true;
    const boundary=residual<lower?lower:upper;
    const tolerance=2*Number.EPSILON*Math.max(Math.abs(prediction),Math.abs(measurement),Math.abs(boundary));
    return Math.abs(residual-boundary)>tolerance;
  }
  function analyse(data,opts={},progress=()=>{}){
    const start=clock(),n=data.ids.length,fit=data.channels.filter(c=>c.use==='fit').length;
    if(!n||!fit)throw Error('At least one model and one fit measurement are required.');
    const confidence=opts.confidence??.95,sidak=opts.sidakCount??fit;
    if(!Number.isInteger(sidak)||sidak<fit)throw Error('Šidák count must be at least the number of fit measurements ('+fit+').');
    const p=E.tail(confidence,sidak),failCount=new Uint32Array(n),failed=[],channels=[],cumulative=[],cache=new Map(),fitLabels=[],fitIndices=[];
    let survivors=n;
    function bound(components){
      const key=E.intervalKey(components,opts.method);
      if(!cache.has(key))cache.set(key,E.interval(components,p,opts));
      return cache.get(key);
    }
    for(let j=0;j<data.channels.length;j++){
      const ch=data.channels[j];
      if(ch.predictions.length!==n||ch.predictions.some(v=>!Number.isFinite(v)))throw Error('Mismatched prediction values: '+ch.sensor);
      const b=bound(ch.use==='predict'?ch.components.filter(x=>x.role==='model'):ch.components);
      const r={caseName:ch.caseName,sensor:ch.sensor,type:ch.type,unit:ch.unit,use:ch.use,measurement:ch.value,lower:b.lower,upper:b.upper,width:b.width,method:b.method,
        initial:range(ch.predictions),individualFalsified:null,uniqueFalsified:null,leaveOneOut:null};
      let mask=null;
      if(ch.use!=='predict'){
        if(!Number.isFinite(ch.value))throw Error('No observed value for '+ch.sensor);
        mask=new Uint8Array(n);let count=0;
        for(let i=0;i<n;i++){if(outsideResidual(ch.predictions[i],ch.value,b.lower,b.upper)){mask[i]=1;count++;if(ch.use==='fit'&&failCount[i]++===0)survivors--;}}
        r.individualFalsified=count;
        if(ch.use==='fit'){
          const prior=bound(ch.predictionComponents??ch.components);
          r.predictionWidth=prior.width;
          const part=E.bins(ch.predictions,prior.width);
          r.entropy=E.entropy(part.counts,n);fitLabels.push(part.labels);fitIndices.push(j);
          cumulative.push({channelIndex:j,survivors});
        }
      }
      failed.push(mask);channels.push(r);progress({phase:'Thresholds and falsification',done:j+1,total:data.channels.length});
    }
    const candidates=[];for(let i=0;i<n;i++)if(!failCount[i])candidates.push(i);
    for(const [j,r] of channels.entries()){
      const ch=data.channels[j],mask=failed[j];
      r.candidate=range(ch.predictions,candidates);
      r.expanded=r.candidate?{min:r.candidate.min-r.upper,max:r.candidate.max-r.lower}:null;
      if(ch.use==='fit'){let unique=0;for(let i=0;i<n;i++)if(mask[i]&&failCount[i]===1)unique++;r.uniqueFalsified=unique;r.leaveOneOut=candidates.length+unique;}
      if(ch.use==='holdout')r.compatible=candidates.reduce((acc,i)=>acc+(mask[i]?0:1),0);
    }
    // Pre-test uncertainty widths; predicted hierarchical performance versus observed EDMF on that fixed order.
    progress({phase:'Information-gain comparison',done:0,total:fit});
    const ranked=n*fit*fit<=80000000?E.rank(fitLabels,fit,{progress:(done,total)=>progress({phase:'Information-gain comparison',done,total})}):{steps:[]};
    const rejected=new Uint8Array(n);let seen=0;
    const comparison=ranked.steps.map(step=>{
      const j=fitIndices[step.sensorIndex],mask=failed[j];for(let i=0;i<n;i++)if(mask[i]&&!rejected[i]){rejected[i]=1;seen++;}
      return {channelIndex:j,step:step.step,entropy:step.entropy,falsified:seen,rate:seen/n};
    });
    const parameters=data.parameters?data.parameters.names.map((name,j)=>{
      const values=data.parameters.values[j],initial=range(values),candidate=range(values,candidates),span=initial.max-initial.min;
      return {name,initial,candidate,reduction:candidate&&span>0?1-(candidate.max-candidate.min)/span:null,hist:histogram(values,candidates)};
    }):[];
    return {n,fit,sidak,confidence,perChannelConfidence:Math.pow(confidence,1/sidak),tailProbability:p,
      candidateCount:candidates.length,candidates,failCount:Array.from(failCount),channels,cumulative,comparison,parameters,
      timing:(clock()-start)/1000,scenario:opts.scenario??'default',
      settings:{method:opts.method??'auto',samples:opts.samples??1000000,seed:opts.seed??0,comparisonCalculated:ranked.steps.length>0}};
  }
  const api={analyse,range,histogram};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.EDMFCore=api;
})(globalThis);
