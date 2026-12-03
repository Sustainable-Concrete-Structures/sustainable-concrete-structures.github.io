/* Pure carbon inventory and transport sensitivity calculations. */
(function(root){
  'use strict';
  const options=Object.freeze({reuse:'Reuse floor',reference:'Reference floor'});
  function numberOf(value, name, positive=false) {
   const result = Number(value);
   if (value==null || String(value).trim()==='' || !Number.isFinite(result) || result<0 || (positive && result===0)) throw Error('Enter a '+(positive?'positive':'non-negative')+' number for '+name+'.');
   return result;
  }
  function optionTotals(option) {
   const result={supply:0,site:0,freight:0,total:0};
   for (const row of option.processes) {
    if (!row.name.trim()) throw Error('Give each inventory activity a name.');
    if(!['supply','site'].includes(row.group))throw Error('Unknown inventory stage for '+row.name+'.');
    const line=numberOf(row.qty,row.name+' quantity')*numberOf(row.factor,row.name+' factor');
    result[row.group]+=line;
   }
   for (const row of option.routes) {
    if (!row.name.trim()) throw Error('Give each freight route a name.');
    result.freight+=numberOf(row.tonnes,row.name+' mass')*numberOf(row.km,row.name+' distance')*numberOf(row.factor,row.name+' freight factor');
   }
   result.total=result.supply+result.site+result.freight;
   if (!Number.isFinite(result.total)) throw Error('An input is too large to calculate.');
   return result;
  }
  function compare(project) {
   const area=numberOf(project.area,'floor area',true);
   const totals={};
   for(const [key,label] of Object.entries(options)) {
    try {totals[key]=optionTotals(project[key]);} catch(e) {throw Error(label+' inventory. '+e.message);}
   }
   const {reuse,reference}=totals;
   if (![reuse.total/area,reference.total/area].every(Number.isFinite)) throw Error('The area is too small for the entered quantities.');
   return {area,reuse,reference,saving:reference.total-reuse.total};
  }
  function breakEven(project, reference, leg) {
   // Removing the variable leg before summing avoids cancellation for very long current routes.
   const fixed=optionTotals({...project.reuse,routes:project.reuse.routes.filter(r=>r.id!==leg.id)}).total;
   const slope=numberOf(leg.tonnes,'route mass')*numberOf(leg.factor,'freight factor');
   if(!Number.isFinite(slope))return {kind:'outsideRange'};
   const headroom=reference.total-fixed;
   const equal=Math.abs(headroom)<=8*Number.EPSILON*Math.max(1,reference.total,fixed);
   if (slope===0) return {kind:equal?'alwaysEqual':headroom>0?'alwaysLower':'alwaysHigher'};
   if (equal) return {kind:'distance',km:0};
   if (headroom<0) return {kind:'higherAtZero'};
   const km=headroom/slope;
   return Number.isFinite(km)?{kind:'distance',km}:{kind:'outsideRange'};
  }
  function formatDistance(km){
    // A positive threshold must never round to "0 km".
    if(km===0)return '0 km';
    const useMetres=km<1;
    const value=useMetres?km*1000:km;
    const notation=value<0.001 || value>=1e9 ? 'scientific':'standard';
    return new Intl.NumberFormat('en',{maximumSignificantDigits:4,notation}).format(value)+(useMetres?' m':' km');
  }
  function convertUnit(row,value){
    if(row.unit===value)return {...row};
    if([row.unit,value].every(u=>u==='t'||u==='kg')){
      const factor=value==='t'?.001:1000;
      return {...row,unit:value,qty:String(row.qty).trim()!==''?Number(row.qty)*factor:'',factor:String(row.factor).trim()!==''?Number(row.factor)/factor:''};
    }
    return {...row,unit:value,qty:'',factor:''};
  }
  const api={options,numberOf,optionTotals,compare,breakEven,formatDistance,convertUnit};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.ReuseFloorCore=api;
})(globalThis);
