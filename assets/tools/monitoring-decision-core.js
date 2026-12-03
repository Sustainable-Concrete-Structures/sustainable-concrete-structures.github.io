/* Pure pre-posterior decision calculation (no page state). */
(function(root){
  'use strict';
  function evaluateDecision(prior, flagBad, flagGood, actionCosts, testCost) {
    if(![prior,flagBad,flagGood].every(v=>Number.isFinite(v)&&v>=0&&v<=1))throw Error('Probabilities must be between 0 and 1.');
    if(!Array.isArray(actionCosts)||actionCosts.length!==2||actionCosts.some(row=>!Array.isArray(row)||row.length!==2||
      !row.every(v=>Number.isFinite(v)&&v>=0))||!Number.isFinite(testCost)||testCost<0)throw Error('Use finite nonnegative costs for both actions and the test.');
    function scenario(label, badMass, goodMass) {
      const probability = badMass + goodMass;
      if (probability === 0) return {label, probability};
      const posterior = badMass / probability;
      const expected = actionCosts.map(([goodCost, badCost]) => (goodCost * goodMass + badCost * badMass) / probability);
      const minimum = Math.min(...expected);
      const tolerance = 8 * Number.EPSILON * Math.max(1, ...expected);
      const actions = ['Retain as is', 'Strengthen'].filter((_, index) => expected[index] <= minimum + tolerance);
      return {label, probability, posterior, expected, minimum, action: actions.length === 2 ? 'Either action' : actions[0]};
    }
    const base = scenario('Before testing', prior, 1 - prior);
    const results = [
      scenario('Flagged', prior * flagBad, (1 - prior) * flagGood),
      scenario('Clear', prior * (1 - flagBad), (1 - prior) * (1 - flagGood))
    ];
    const after = results.reduce((cost, result) => cost + result.probability * (result.minimum ?? 0), 0);
    const reduction = base.minimum - after;
    const gross = reduction <= 8 * Number.EPSILON * Math.max(1, base.minimum) ? 0 : reduction;
    return {base, results, after, gross, total: after + testCost, net: gross - testCost};
  }
  const api={evaluateDecision};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.MonitoringDecisionCore=api;
})(globalThis);
