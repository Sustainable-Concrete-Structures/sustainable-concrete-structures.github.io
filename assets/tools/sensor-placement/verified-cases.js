/* Read-only benchmark presentation. Rounded aggregate entropy and rank results only.
   No prediction matrix, uncertainty parameters, model identifiers, or field measurements. */
(function(){
  'use strict';
  const cases=[
  {
    "id": "zag",
    "name": "ZAG benchmark",
    "models": 16807,
    "sensors": [
      "f1",
      "f2",
      "f3",
      "f4",
      "f5",
      "SG1",
      "SG3",
      "SG5",
      "SG8",
      "SG9",
      "SG10",
      "SG11",
      "SG12"
    ],
    "types": [
      "frequency",
      "frequency",
      "frequency",
      "frequency",
      "frequency",
      "strain",
      "strain",
      "strain",
      "strain",
      "strain",
      "strain",
      "strain",
      "strain"
    ],
    "order": [
      12,
      8,
      10,
      9,
      6,
      4,
      3,
      2,
      1,
      7,
      5,
      11,
      0
    ],
    "curve": [
      1.994597,
      3.971992,
      5.933462,
      7.625907,
      9.22223,
      9.447822,
      9.634777,
      9.796745,
      9.944312,
      9.98406,
      9.984893,
      9.984893,
      9.984893
    ],
    "reference": [
      1.9945,
      3.9719,
      5.9288,
      7.6213,
      9.2193,
      9.4442,
      9.6325,
      9.7954,
      9.9436,
      9.983,
      9.9839,
      9.9839,
      9.9839
    ],
    "reference2": [
      1.9945,
      3.9712,
      5.935,
      7.6295,
      9.223,
      9.4482,
      9.6353,
      9.7974,
      9.9454,
      9.9857,
      9.9865,
      9.9865,
      9.9865
    ],
    "curveTitle": "Recomputed deterministic curve",
    "source": "Two historical MATLAB reference runs",
    "note": "All 13 selection positions agree with the two archived MATLAB runs; largest difference 0.0047 bits. The original workbook is not distributed.",
    "result": 9.984893,
    "archive": "9.9839–9.9865"
  },
  {
    "id": "girarde",
    "name": "Girarde Bridge",
    "models": 360,
    "sensors": [
      "P1",
      "P2",
      "P3",
      "F1"
    ],
    "types": [
      "deflection",
      "deflection",
      "deflection",
      "frequency"
    ],
    "order": [
      1,
      3,
      2,
      0
    ],
    "curve": [
      1.6437,
      2.769,
      3.2415,
      3.4382
    ],
    "individual": [
      1.566702,
      1.64369,
      1.547745,
      1.472622
    ],
    "curveTitle": "Archived hierarchy · original uniform bounds",
    "source": "Historical entropy workbook; Bertola et al., global framework (2024), §4.4–4.5",
    "note": "All 4 selection positions reproduce the archived order. Recomputed final entropy 3.4250 bits versus 3.4382 archived (difference 0.0132 bits). The paper reports model falsification rather than the numeric entropy curve; its frequency uncertainty is Gaussian, giving 3.4531 bits in the separate Monte Carlo reanalysis.",
    "result": 3.425043,
    "archive": "3.4382"
  },
  {
    "id": "cret",
    "name": "Crêt de l’Anneau",
    "models": 806,
    "sensors": [
      "LVDT1",
      "LVDT2",
      "LVDT3",
      "LVDT4",
      "LVDT5",
      "S1",
      "S2",
      "S3",
      "S4",
      "S5"
    ],
    "types": [
      "deflection",
      "deflection",
      "deflection",
      "deflection",
      "deflection",
      "strain",
      "strain",
      "strain",
      "strain",
      "strain"
    ],
    "order": [
      2,
      0,
      7,
      1,
      3,
      6,
      9,
      8,
      5,
      4
    ],
    "curve": [
      2.073655,
      2.831846,
      3.292366,
      3.588639,
      3.797555,
      3.879927,
      3.879927,
      3.879927,
      3.879927,
      3.879927
    ],
    "reference": [
      2.073655,
      2.831846,
      3.292366,
      3.579873,
      3.784418,
      3.867093,
      3.867093,
      3.867093,
      3.867093,
      3.867093
    ],
    "curveTitle": "Recomputed deterministic curve · all components",
    "source": "Historical all-sensor entropy workbook; Bertola et al. (2023), Fig. 12 is a different, nine-sensor filtered analysis.",
    "note": "The first six sensors agree with the archived order; remaining sensors have zero gain and ties can change their order. The final entropy differs by 0.0128 bits (largest difference 0.0131 bits). The publication reports a different model population and nine-sensor curve, so this is archival corroboration, not exact reproduction of Fig. 12.",
    "result": 3.879927,
    "archive": "3.8671"
  }
];
  const el=id=>document.getElementById(id),select=el('verified-case-select'),C=SensorPlacementCharts;
  if(!select)return;
  select.replaceChildren(...cases.map(c=>new Option(c.name,c.id)));
  function render(){
    const c=cases.find(x=>x.id===select.value)||cases[0];
    const steps=c.order.map((sensorIndex,i)=>({sensorIndex,step:i+1,entropy:c.curve[i],gain:Math.max(0,c.curve[i]-(c.curve[i-1]||0))}));
    const r={sensors:c.sensors,types:c.types,steps,maxEntropy:Math.log2(c.models),settings:{budget:c.sensors.length}};
    el('verified-models').textContent=c.models.toLocaleString('en-US');
    el('verified-count').textContent=String(c.sensors.length);
    el('verified-recomputed').textContent=c.result.toFixed(3)+' bits';
    el('verified-archive').textContent=c.archive+' bits';
    el('verified-source').textContent=c.source;
    el('verified-note').textContent=c.note;
    el('verified-curve-label').textContent=c.curveTitle;
    el('verified-reference-legend').hidden=!c.reference;
    el('verified-reference-legend2').hidden=!c.reference2;
    C.jointChart(el('verified-joint'),r,{reference:c.reference,reference2:c.reference2});
    C.radarChart(el('verified-rank'),r,24,'hierarchical');
    const isIndividual=!!c.individual;
    el('verified-bar-title').textContent=isIndividual?'Information entropy by sensor':'Marginal information gain by selected sensor';
    el('verified-bar-note').textContent=isIndividual?'Recomputed individual sensor entropy.':'Marginal gains are differences of successive joint entropies, not individual sensor entropies.';
    const bars=isIndividual?c.individual.map((entropy,sensorIndex)=>({entropy,sensorIndex,sensor:c.sensors[sensorIndex],type:c.types[sensorIndex]})):steps.map(d=>({entropy:d.gain,sensorIndex:d.sensorIndex,sensor:c.sensors[d.sensorIndex],type:c.types[d.sensorIndex]}));
    C.verticalBarChart(el('verified-bar'),bars,{title:isIndividual?'Information entropy by sensor':'Marginal information gain by selected sensor',sort:isIndividual,axisLabel:isIndividual?'Information entropy [bits]':'Marginal gain [bits]'});
  }
  select.addEventListener('change',render);render();
})();
