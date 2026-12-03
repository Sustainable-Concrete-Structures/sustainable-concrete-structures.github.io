/* Browser implementation of the lab's uncertainty-aware hierarchical method.
 * Numerical reference: code/sensor-placement (Python). No external dependencies.
 */
(function (root) {
  'use strict';
  const EPS = 1e-12;
  const now = () => performance.now();
  const finite = x => typeof x === 'number' && Number.isFinite(x);
  function entropy(counts, n) {
    let h = 0, correction = 0;
    for (const c of counts) {
      if (!c) continue;
      const p = c / n, y = -p * Math.log2(p) - correction, t = h + y;
      correction = (t - h) - y; h = t;
    }
    return h;
  }
  function tail(confidence, count) {
    if (!(confidence > 0 && confidence < 1) || !Number.isInteger(count) || count < 1)
      throw Error('Use a confidence between 0 and 100% and a positive Šidák count.');
    return -Math.expm1(Math.log(confidence) / count) / 2;
  }
  function validateComponent(c) {
    if (!['model','measurement'].includes(c.role) || !['uniform','normal'].includes(c.distribution)
        || !finite(c.a) || !finite(c.b) || (c.distribution === 'uniform' ? c.a > c.b : c.b < 0))
      throw Error('Invalid uncertainty component: '+JSON.stringify(c));
  }
  // Inverse normal CDF, Acklam rational approximation, absolute error ~1e-8.
  function inverseNormal(p) {
    const a=[-39.6968302866538,220.946098424521,-275.928510446969,138.357751867269,-30.6647980661472,2.50662827745924],
      b=[-54.4760987982241,161.585836858041,-155.698979859887,66.8013118877197,-13.2806815528857],
      c=[-.00778489400243029,-.322396458041136,-2.40075827716184,-2.54973253934373,4.37466414146497,2.93816398269878],
      d=[.00778469570904146,.32246712907004,2.445134137143,3.75440866190742];
    const poly = (cs,x) => cs.reduce((v,k)=>v*x+k,0);
    if (p < .02425 || p > 1-.02425) {
      const q=Math.sqrt(-2*Math.log(Math.min(p,1-p)));
      const x=poly(c,q)/(poly(d,q)*q+1);
      return p < .5 ? x : -x;
    }
    const q=p-.5,r=q*q;
    return poly(a,r)*q/(poly(b,r)*r+1);
  }
  function uniformHalf(widths, p) {
    const span=widths.reduce((a,b)=>a+b,0), n=widths.length;
    if(!Number.isFinite(span))throw Error('Combined uncertainty magnitude overflows.');
    if(!n)return 0;
    if(n===1)return span*(.5-p);
    // BigInt fixed-point CDF for many or very unequal terms avoids subtraction
    // cancellation. The input scale is 2^52, i.e. ~double precision.
    if(n>5 || Math.min(...widths)/Math.max(...widths)<.01){
      const scale=2**52, ws=widths.map(w=>BigInt(Math.round(w/span*scale)));
      const total=ws.reduce((a,b)=>a+b,0n);
      const terms=[];
      for(let mask=0;mask<(1<<n);mask++){
        let shift=0n, parity=0;
        for(let i=0;i<n;i++)if(mask&(1<<i)){shift+=ws[i];parity^=1;}
        terms.push([shift,parity?-1n:1n]);
      }
      let fact=1n;for(let i=2;i<=n;i++)fact*=BigInt(i);
      const denominator=fact*ws.reduce((a,b)=>a*b,1n);
      // Compare rational probability without rounding the tiny CDF numerator.
      const targetScale=1n<<62n, target=BigInt(Math.round(p*Number(targetScale)));
      let lo=0n,hi=total/2n;
      while(hi-lo>1n){
        const q=(lo+hi)/2n;let cdf=0n;
        for(const [shift,sign] of terms)if(q>shift)cdf+=sign*(q-shift)**BigInt(n);
        if(cdf*targetScale<target*denominator)lo=q;else hi=q;
      }
      return span*(.5-Number(lo+hi)/(2*Number(total)));
    }
    const ws=widths.map(w=>w/span), terms=[];
    let fact=1;for(let i=2;i<=n;i++)fact*=i;
    const denominator=fact*ws.reduce((a,b)=>a*b,1);
    for(let mask=0;mask<(1<<n);mask++){
      let shift=0,parity=0;
      for(let i=0;i<n;i++)if(mask&(1<<i)){shift+=ws[i];parity^=1;}
      terms.push([shift,parity?-1:1]);
    }
    let lo=0,hi=.5;
    for(let i=0;i<64;i++){
      const q=(lo+hi)/2;let cdf=0,comp=0;
      for(const [shift,sign] of terms)if(q>shift){
        const y=sign*(q-shift)**n-comp,t=cdf+y;comp=(t-cdf)-y;cdf=t;
      }
      if(cdf/denominator<p)lo=q;else hi=q;
    }
    return span*(.5-(lo+hi)/2);
  }
  function generator(seed) {
    let s=seed>>>0;
    return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);
      t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
  }
  function hashSeed(seed,key) {
    let h=seed>>>0;for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619);return h>>>0;
  }
  function quantile(sorted,p){
    const x=p*sorted.length-.5;if(x<=0)return sorted[0];if(x>=sorted.length-1)return sorted[sorted.length-1];
    const i=Math.floor(x);return sorted[i]+(x-i)*(sorted[i+1]-sorted[i]);
  }
  // Component order is not part of the uncertainty model. Only canonicalize
  // stochastic integration (including its cache and seed); retain the exact
  // integration order used by the published reference cases.
  function canonicalMC(components) {
    return components.map(({role,distribution,a,b})=>({role,distribution,a,b}))
      .sort((x,y)=>(x.role<y.role?-1:x.role>y.role?1:0)
        ||(x.distribution<y.distribution?-1:x.distribution>y.distribution?1:0)
        ||(x.a-y.a)||(x.b-y.b));
  }
  function summarize(components) {
    let center=0,variance=0;
    const widths=[];
    for(const c of components){validateComponent(c);const sign=c.role==='measurement'?1:-1;
      if(c.distribution==='uniform'){center+=sign*(c.a+c.b)/2;if(c.b>c.a)widths.push(c.b-c.a);}
      else{center+=sign*c.a;variance+=c.b*c.b;}
    }
    if(!finite(center)||!finite(variance)||widths.some(w=>!finite(w)))throw Error('Uncertainty magnitude overflows.');
    const constant=!widths.length&&!variance;
    const exact=(!variance&&widths.length<=12&&(!widths.length||Math.min(...widths)/Math.max(...widths)>=1e-12))||!widths.length;
    return {center,variance,widths,constant,exact};
  }
  function intervalKey(components,method='auto') {
    const {constant,exact}=summarize(components);
    return JSON.stringify(!constant&&(method==='mc'||(method==='auto'&&!exact))?canonicalMC(components):components);
  }
  function interval(components,p,options={}) {
    if(!(p>0&&p<.5))throw Error('Invalid uncertainty-tail probability.');
    const method=options.method||'auto',samples=options.samples??1000000,seed=options.seed??0;
    if(!['auto','exact','mc'].includes(method))throw Error('Unknown uncertainty method.');
    let {center,variance,widths,constant,exact}=summarize(components);
    if(constant)return {lower:center,upper:center,width:0,method:'constant'};
    if(method!=='mc'&&exact){
      const normalQuantile=()=>1-p===1?-inverseNormal(p):inverseNormal(1-p);
      const half=widths.length?uniformHalf(widths,p):normalQuantile()*Math.sqrt(variance);
      if(![center-half,center+half,2*half].every(finite))throw Error('Uncertainty interval overflows.');
      return {lower:center-half,upper:center+half,width:2*half,method:'exact'};
    }
    if(method==='exact')throw Error('Exact uncertainty requires normal-only or up to 12 well-scaled uniform components. Use Auto or Monte Carlo for mixtures.');
    if(!Number.isInteger(samples)||samples<2||samples*p<10||samples>5000000)
      throw Error('Monte Carlo needs at least 10 expected samples per tail. Increase sample count (maximum 5 million), or use exact bounds.');
    const ordered=canonicalMC(components);
    ({center,variance,widths}=summarize(ordered));
    const rand=generator(hashSeed(seed,JSON.stringify(ordered))),values=new Float64Array(samples), sd=Math.sqrt(variance);
    let spare=null;
    function gaussian(){if(spare!==null){const x=spare;spare=null;return x;}
      const r=Math.sqrt(-2*Math.log(Math.max(rand(),Number.MIN_VALUE))),theta=2*Math.PI*rand();
      spare=r*Math.sin(theta);return r*Math.cos(theta);}
    for(let i=0;i<samples;i++){
      let value=center;for(const w of widths)value+=(rand()-.5)*w;
      if(sd)value+=sd*gaussian();if(!finite(value))throw Error('Uncertainty sample overflows.');values[i]=value;
    }
    values.sort();const lower=quantile(values,p),upper=quantile(values,1-p);
    if(!finite(upper-lower))throw Error('Uncertainty interval overflows.');
    return {lower,upper,width:upper-lower,method:'mc'};
  }
  function binIndex(value,origin,width){
    if(width===0)return value;
    const index=(value-origin)/width,nearest=Math.round(index);
    // Decimal endpoints such as (0.3-0.1)/0.2 can be one or two
    // rounding units below an integer. Restore the half-open boundary
    // without rounding genuine non-boundary values or large fractions.
    const tolerance=Math.min(1e-9,4*Number.EPSILON*Math.max(1,Math.abs(index)));
    return Math.floor(Math.abs(index-nearest)<=tolerance?nearest:index);
  }
  function bins(values,width){
    if(!values.length||!finite(width)||width<0)throw Error('Invalid prediction column or interval width.');
    let min=Infinity,max=-Infinity;
    for(const v of values){if(!finite(v))throw Error('Non-finite prediction.');min=Math.min(min,v);max=Math.max(max,v);}
    const labels=new Int32Array(values.length), ids=new Map(), counts=[];
    for(let i=0;i<values.length;i++){
      const value=binIndex(values[i],min,width);
      if(!finite(value)||(width!==0&&!Number.isSafeInteger(value)))throw Error('Uncertainty width too small for the prediction range.');
      let id=ids.get(value);if(id===undefined){id=counts.length;ids.set(value,id);counts.push(0);}
      labels[i]=id;counts[id]++;
    }
    return {labels,counts,min,max};
  }
  // Pairing two compressed partition labels produces the occupied branches.
  // Integer keys avoid string allocations; label products stay < 2^53 under
  // the app's 2-million prediction-cell limit.
  function refine(parent,child){const n=parent.length,next=new Int32Array(n),ids=new Map(),counts=[];
    for(let i=0;i<n;i++){
      const key=parent[i]*n+child[i];let id=ids.get(key);
      if(id===undefined){id=counts.length;ids.set(key,id);counts.push(0);}
      next[i]=id;counts[id]++;
    }
    return {labels:next,counts,entropy:entropy(counts,n)};
  }
  function combineCaseLabels(channels,n){
    let result={labels:new Int32Array(n),counts:[n],entropy:0};
    for(const c of channels)result=refine(result.labels,c);
    return result;
  }
  function rank(labels,budget,{tieBreak='last',stopNoGain=false,progress=()=>{}}={}) {
    if(!labels.length||!labels[0].length)throw Error('Sensor partitions must be nonempty.');
    const n=labels[0].length,s=labels.length;
    if(!['first','last'].includes(tieBreak))throw Error('Invalid tie-break setting.');
    if(!Number.isInteger(budget)||budget<1||budget>s)throw Error('Sensor limit must be 1–'+s+'.');
    if(labels.some(x=>x.length!==n))throw Error('Model-count mismatch.');
    let current={labels:new Int32Array(n),counts:[n],entropy:0};
    const remaining=Array.from({length:s},(_,i)=>i),steps=[],candidates=[];
    for(let k=0;k<budget;k++){
      const start=now();let best=null;const scores=[];
      for(const j of remaining){
        let part;
        if(current.counts.length===n)part=current;else part=refine(current.labels,labels[j]);
        scores.push({sensorIndex:j,entropy:part.entropy});
        if(!best||part.entropy>best.part.entropy)best={j,part};
      }
      const tied=scores.filter(x=>best.part.entropy-x.entropy<=EPS);
      const chosen=tieBreak==='last'?tied.at(-1):tied[0];
      if(chosen.sensorIndex!==best.j)best={j:chosen.sensorIndex,part:current.counts.length===n?current:refine(current.labels,labels[chosen.sensorIndex])};
      if(stopNoGain&&best.part.entropy-current.entropy<=EPS)break;
      const gain=Math.max(0,best.part.entropy-current.entropy),part=best.part;
      if(part.entropy+EPS<current.entropy)throw Error('Partition entropy unexpectedly declined.');
      let largest=0,smallest=n,ambiguous=0;
      for(const c of part.counts){largest=Math.max(largest,c);smallest=Math.min(smallest,c);if(c>1)ambiguous+=c;}
      steps.push({step:k+1,sensorIndex:best.j,entropy:part.entropy,gain,groups:part.counts.length,largest,smallest,ambiguous,seconds:(now()-start)/1000});
      candidates.push(scores);current=part;remaining.splice(remaining.indexOf(best.j),1);
      progress(k+1,budget,steps[k]);
    }
    return {steps,candidates};
  }
  function analyse(data,options={},progress=()=>{}){
    const start=now(), n=data.ids.length, s=data.sensors.length, l=data.cases.length;
    if(n<1||s<1||l<1)throw Error('Missing models, sensors or load cases.');
    const requested=options.budget==null?s:options.budget, sidak=options.sidakCount==null?s*l:options.sidakCount,scale=options.scale??1;
    if(!finite(scale)||scale<0)throw Error('Invalid uncertainty multiplier.');
    const p=tail(options.confidence??.95,sidak),cache=new Map(),perSensor=Array.from({length:s},()=>[]),channel=[];
    let uncMs=0,finished=0;
    for(let c=0;c<l;c++)for(let j=0;j<s;j++){
      const test=data.cases[c],u=test.uncertainties[j],t0=now();
      if(!u)throw Error('Missing uncertainty for '+data.sensors[j]+' in '+test.name+'.');
      const key=u.width!==undefined?'width:'+u.width:'components:'+intervalKey(u.components,options.method);
      let bound=cache.get(key);
      if(!bound){
        if(u.width!==undefined){
          if(!finite(u.width)||u.width<0)throw Error('Invalid provided width.');
          bound={lower:-u.width/2,upper:u.width/2,width:u.width,method:'provided-width'};
        }else bound=interval(u.components,p,options);
        cache.set(key,bound);
      }
      uncMs+=now()-t0;
      if(test.values[j]?.length!==n)throw Error('Model-count mismatch for '+data.sensors[j]+' in '+test.name+'.');
      const width=bound.width*scale,half=width/2,center=bound.lower/2+bound.upper/2;
      if(scale!==1&&![center-half,center+half].every(finite))throw Error('Scaled uncertainty bounds overflow.');
      const part=bins(test.values[j],width);
      perSensor[j].push(part.labels);
      channel.push({sensorIndex:j,sensor:data.sensors[j],caseIndex:c,loadCase:test.name,
        lower:scale===1?bound.lower:center-half,upper:scale===1?bound.upper:center+half,width,method:bound.method,
        min:part.min,max:part.max,entropy:entropy(part.counts,n),bins:part.counts.length});
      progress({phase:'Uncertainty and binning',done:++finished,total:s*l});
    }
    const single=perSensor.map((ls,j)=>{
      const p=combineCaseLabels(ls,n);
      return {sensorIndex:j,sensor:data.sensors[j],type:data.types[j]||'',entropy:p.entropy,groups:p.counts.length,labels:p.labels};
    });
    const prepared=now(),ranked=rank(single.map(x=>x.labels),requested,{tieBreak:options.tieBreak,stopNoGain:options.stopNoGain,
      progress:(done,total)=>progress({phase:'Hierarchical ranking',done,total})});
    const end=now();
    return {sensors:data.sensors,types:data.types,caseNames:data.cases.map(x=>x.name),modelCount:n,
      maxEntropy:Math.log2(n),single:single.map(({labels,...rest})=>rest),channel,steps:ranked.steps,candidates:ranked.candidates,
      settings:{...options,sidakCount:sidak,tailProbability:p,budget:requested},
      timing:{uncertaintySeconds:uncMs/1000,preparationSeconds:(prepared-start-uncMs)/1000,rankingSeconds:(end-prepared)/1000,analysisSeconds:(end-start)/1000}};
  }
  const api={entropy,tail,interval,intervalKey,binIndex,bins,refine,combineCaseLabels,rank,analyse,generator,inverseNormal};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.SensorPlacementEngine=api;
})(globalThis);
