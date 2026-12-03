/* Pure mix production, mass and transport calculations. */
(function(root){
  'use strict';
  function evaluateMix(materials) {
    let mass = 0;
    let total = 0;
    let positive = 0;
    let credits = 0;
    let quantitiesValid=true, factorsValid=true;
    const contributions = materials.map(({ name, quantity, factor, color }) => {
      quantitiesValid=quantitiesValid&&Number.isFinite(quantity)&&quantity>=0;
      factorsValid=factorsValid&&Number.isFinite(factor);
      const impact = quantity * factor;
      mass += quantity;
      total += impact;
      positive += Math.max(0, impact);
      credits += Math.min(0, impact);
      return { name, quantity, factor, color, impact };
    });
    const massValid=quantitiesValid&&Number.isFinite(mass);
    const valid=massValid&&factorsValid&&[total,positive,credits].every(Number.isFinite);
    return {contributions,mass,massValid,total,positive,credits,valid};
  }

  function includeTransport(production, rate) {
    const transport = Math.max(0, production.total) * (rate / 100);
    const total = production.total + transport;
    const positive = production.positive + transport;
    return {
      ...production,
      contributions: [...production.contributions, { name: "Transport allowance", impact: transport, color: "#52616d" }],
      production: production.total,
      transport,
      total,
      positive,
      valid: production.valid && Number.isFinite(total) && Number.isFinite(positive) && Number.isFinite(rate) && rate >= 0,
    };
  }

  function compareMixes(current,reference) {
    // A zero-mass inventory is not a comparable cubic metre, even if all
    // arithmetic is valid. Positive-mass mixes can legitimately have zero GWP.
    const comparable=current.valid&&reference.valid&&current.mass>0&&reference.mass>0;
    const difference=comparable?current.total-reference.total:null;
    const relativeDifference=comparable&&reference.total!==0?difference/Math.abs(reference.total):null;
    return {comparable,difference,relativeDifference};
  }
  const api={evaluateMix,includeTransport,compareMixes};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.UHPFRCMixCore=api;
})(globalThis);
