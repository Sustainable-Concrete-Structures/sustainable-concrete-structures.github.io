/* Pure calculations for the network assessment; also usable in Node tests. */
(function(root){
  'use strict';
  const DEF=Object.freeze({gwpUhpfrc:165,gwpReplacementMean:2250,gwpReplacementBest:1000,costUhpfrc:2500,costReplacement:10000,applicabilityRatio:0.9975,discountRate:2,totalBridges:3903,avgDeckArea:1005,replacementsPerYear:10,currency:'CHF'});
  const START_YEAR=2026,MAX_YEARS=80;
  function cumulative(replacements,start,annual){
    let total=0;
    return replacements.map((n,i)=>({year:start+i,cumulative:total+=annual(n,i),nRepl:n}));
  }
  const calcCC=(r,gR,gU,a,av,sY=START_YEAR)=>cumulative(r,sY,n=>(gR-gU)*a*n*av/1e9);
  const calcCCost=(r,cR,cU,a,av,dr,sY=START_YEAR)=>cumulative(r,sY,(n,i)=>{
    const df=1/Math.pow(1+dr/100,i);
    return (cR-cU)*a*n*av*df/1e9;
  });
  function calcCBMG(r,budget,ratio,sY=START_YEAR){
    const cap=Math.round(budget*ratio);let dem=0,uhp=0;
    return r.map((n,i)=>({year:sY+i,cumDem:dem+=budget-n,cumUhp:uhp+=cap-n}));
  }
  // Editing a field must never silently replace an invalid number with zero.
  function validNumber(input,{min=-Infinity,max=Infinity,integer=false}={}){
    const value=String(input).trim(),n=Number(value);
    return value!==''&&Number.isFinite(n)&&n>=min&&n<=max&&(!integer||Number.isSafeInteger(n))?n:null;
  }
  function parseSchedule(text){
    const values=[];let format=null,total=0;
    for(const [i,raw] of String(text).replace(/^\uFEFF/,'').split(/\r\n|\n|\r/).entries()){
      const line=raw.trim();if(!line||line.startsWith('#')||line.startsWith('//'))continue;
      const cells=(/[,;\t]/.test(line)?line.split(/[,;\t]/):line.split(/\s+/)).map(v=>v.trim());
      // Recognize the advertised optional headers; all other nonnumeric rows
      // are errors rather than omissions that shift the replacement years.
      if(!values.length&&format===null){
        const names=cells.map(v=>v.toLowerCase().replace(/[-_ ]+/g,''));
        if((names.length===1&&['count','replacements','replacementcount','bridges'].includes(names[0]))||
           (names.length===2&&names[0]==='year'&&['count','replacements','replacementcount','bridges'].includes(names[1]))){format=cells.length;continue;}
      }
      if((cells.length!==1&&cells.length!==2)||cells.some(v=>!/^\d+$/.test(v)))throw Error('Schedule row '+(i+1)+': enter a nonnegative integer count or year,count.');
      if(format===null)format=cells.length;
      if(cells.length!==format)throw Error('Schedule row '+(i+1)+': use the same column format throughout.');
      if(format===2&&Number(cells[0])!==START_YEAR+values.length)throw Error('Schedule row '+(i+1)+': expected year '+(START_YEAR+values.length)+'. Include zero-count years.');
      const count=Number(cells.at(-1));total+=count;
      if(!Number.isSafeInteger(count)||!Number.isSafeInteger(total))throw Error('Schedule count exceeds the supported numeric range.');
      if(values.length===MAX_YEARS)throw Error('Use at most '+MAX_YEARS+' consecutive years (2026–2105).');
      values.push(count);
    }
    if(!values.length)throw Error('The schedule has no replacement counts.');
    return values;
  }
  function customSchedule(mode,uploaded,manual,years){
    if(mode==='file')return uploaded?Array.from({length:years},(_,i)=>uploaded[i]??0):null;
    return Array(years).fill(manual);
  }
  // Round cumulative counts, then recover annual increments. Rounding each
  // year independently can erase almost every replacement on small networks.
  function scaleReplacementSchedule(replacements,totalBridges){
    let cumulative=0,previous=0;
    return replacements.map(n=>{
      cumulative+=n;
      const rounded=Math.round(cumulative*totalBridges/DEF.totalBridges);
      const annual=rounded-previous;
      previous=rounded;
      return annual;
    });
  }
  function swissScenarios(paper,a,years){
    const {gwpU,gwpRM,gwpRB,costU,costR,appR,dr,avgA,budgetRPY,totalBridges}=a;
    const common=totalBridges===DEF.totalBridges&&avgA===DEF.avgDeckArea&&appR===DEF.applicabilityRatio;
    // An unrelated parameter change must not switch a published curve to
    // the simplified recalculation. Keep each reference curve independently.
    const publishedMean=common&&gwpU===DEF.gwpUhpfrc&&gwpRM===DEF.gwpReplacementMean;
    const publishedBest=common&&gwpU===DEF.gwpUhpfrc&&gwpRB===DEF.gwpReplacementBest;
    const publishedCost=common&&costU===DEF.costUhpfrc&&costR===DEF.costReplacement&&dr===DEF.discountRate;
    const publishedGap=totalBridges===DEF.totalBridges&&budgetRPY===DEF.replacementsPerYear&&costR===DEF.costReplacement&&costU===DEF.costUhpfrc;
    const vals=rows=>rows.map(row=>row.cumulative);
    const scenarios=['s1','s2','s3'].map(key=>{
      const replacements=scaleReplacementSchedule(paper[key+'_repl'].slice(0,years),totalBridges);
      return {replacements,
        carbonMean:publishedMean?paper[key+'_carbon_mean'].slice(0,years):vals(calcCC(replacements,gwpRM,gwpU,appR,avgA)),
        carbonBest:publishedBest?paper[key+'_carbon_best'].slice(0,years):vals(calcCC(replacements,gwpRB,gwpU,appR,avgA)),
        cost:publishedCost?paper[key+'_cost_mean'].slice(0,years):vals(calcCCost(replacements,costR,costU,appR,avgA,dr)),
        cost0:vals(calcCCost(replacements,costR,costU,appR,avgA,0))};
    });
    // Budget is entered in actual bridges/year, not per unit network size.
    const gap=publishedGap?paper.years.slice(0,years).map((year,i)=>({year,cumDem:paper.cbmg_demolition[i],cumUhp:paper.cbmg_uhpfrc[i]})):
      calcCBMG(scenarios[1].replacements,budgetRPY,costR/costU);
    return {years:paper.years.slice(0,years),scenarios,gap,publishedMean,publishedBest,publishedCost,publishedGap,
      allDefault:publishedMean&&publishedBest&&publishedCost&&publishedGap};
  }
  const api={DEF,START_YEAR,MAX_YEARS,calcCC,calcCCost,calcCBMG,validNumber,parseSchedule,customSchedule,scaleReplacementSchedule,swissScenarios};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.UHPFRCNetwork=api;
})(globalThis);
