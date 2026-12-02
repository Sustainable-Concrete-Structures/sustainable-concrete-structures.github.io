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
  },
  {
    "id": "singapore-static-dynamic",
    "name": "Singapore Flyover · static + dynamic",
    "models": 1000,
    "sensors": [
      "F1",
      "F2",
      "F3",
      "F4",
      "P1",
      "P2",
      "P3",
      "P4",
      "I1",
      "I2"
    ],
    "types": [
      "frequency",
      "frequency",
      "frequency",
      "frequency",
      "deflection",
      "deflection",
      "deflection",
      "deflection",
      "rotation",
      "rotation"
    ],
    "individual": [
      1.603261,
      1.444391,
      1.582998,
      1.271289,
      2.097272,
      2.083017,
      2.027945,
      1.925184,
      1.943601,
      2.320366
    ],
    "order": [
      9,
      0,
      4,
      3,
      8,
      1,
      7,
      6,
      2,
      5
    ],
    "curve": [
      2.320366,
      3.646539,
      4.449164,
      5.015009,
      5.478812,
      5.723486,
      5.960057,
      6.109045,
      6.166062,
      6.215933
    ],
    "comparisons": [
      {
        "label": "Static only · six channels",
        "curve": [
          2.320366,
          3.181053,
          3.792258,
          4.071845,
          4.270652,
          4.343337
        ],
        "color": "#3c668c"
      },
      {
        "label": "Dynamic only · four frequencies",
        "curve": [
          1.603261,
          2.198591,
          2.519102,
          2.633912
        ],
        "color": "#b15c21"
      }
    ],
    "curveTitle": "Static + dynamic · all ten channels",
    "source": "Bertola, Costa & Smith (2020), IEEE Sensors Journal, Figs. 3(a) and 5(a).",
    "sourceUrl": "https://doi.org/10.1109/JSEN.2020.2969470",
    "note": "The ten-channel ensemble reproduces the published entropy curve closely (≈6.2 bits); the first three selections are I2, F1 and P1. For fair comparison, the static-only and dynamic-only curves keep the same Šidák count of 10. The 2019 JSV study used eight frequencies, whereas this supplied archive contains four, so the 14-channel 2019 curve is not reproduced.",
    "result": 6.215933,
    "archive": "≈6.2",
    "archiveLabel": "Published final entropy",
    "meta": "Fixed Šidák count = 10"
  },
  {
    "id": "rockingham",
    "name": "Rockingham Bridge · six installed gauges",
    "models": 300,
    "sensors": [
      "SR4",
      "SR6",
      "SR8",
      "SR9",
      "SR10",
      "SR11"
    ],
    "types": [
      "strain",
      "strain",
      "strain",
      "strain",
      "strain",
      "strain"
    ],
    "individual": [
      0.805952,
      0.80054,
      0.79504,
      0.79504,
      0.489779,
      0.766208
    ],
    "order": [
      0,
      4,
      5,
      2,
      3,
      1
    ],
    "curve": [
      0.805952,
      1.24921,
      1.36061,
      1.413728,
      1.422911,
      1.429578
    ],
    "comparisons": [
      {
        "label": "2019 published engineer curve (approx.)",
        "curve": [
          0.832,
          1.229,
          1.361,
          1.418,
          1.428,
          1.428
        ],
        "color": "#b15c21"
      },
      {
        "label": "Default correction · 6 channels",
        "curve": [
          0.921593,
          1.592358,
          1.775464,
          1.818279,
          1.834128,
          1.834128
        ],
        "color": "#3c668c"
      }
    ],
    "curveTitle": "Reconstruction · Šidák count 160",
    "source": "Bertola & Smith (2019), SMAR, Fig. 3: engineer-selected configuration.",
    "sourceUrl": "https://doi.org/10.3929/ethz-b-000384919",
    "note": "The supplied inputs contain six installed strain gauges and 300 models. With the default six-channel Šidák correction, joint entropy is 1.834 bits. A sensitivity calculation at count 160 (inferred from the paper’s reported search scale, not documented as the original correction) gives 1.430 bits, closely matching the published engineer curve. This does not reproduce the global search across additional candidate locations or the five-gauge 2020 analysis.",
    "result": 1.429578,
    "archive": "≈1.43",
    "archiveLabel": "Published final entropy",
    "meta": "Reconstruction assumption · count 160"
  },
  {
    "id": "exeter",
    "name": "Exeter Bascule Bridge · five load tests",
    "models": 1000,
    "sensors": [
      "Camera",
      "S11",
      "S10",
      "S9",
      "S8",
      "S7",
      "S6",
      "S5",
      "S4",
      "S3",
      "S2",
      "S1"
    ],
    "types": [
      "deflection",
      "strain",
      "strain",
      "strain",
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
      11,
      0,
      9,
      10,
      1,
      8,
      7,
      6,
      5,
      4,
      3,
      2
    ],
    "curve": [
      4.272667,
      4.758207,
      5.181877,
      5.482322,
      5.723512,
      5.723512,
      5.723512,
      5.723512,
      5.723512,
      5.723512,
      5.723512,
      5.723512
    ],
    "individual": [
      3.331828,
      3.549652,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0.775778,
      3.891409,
      4.272667
    ],
    "comparisons": [
      {
        "label": "LT1 only",
        "curve": [
          2.616934,
          2.90796,
          3.128973,
          3.265213,
          3.265213,
          3.265213,
          3.265213,
          3.265213,
          3.265213,
          3.265213,
          3.265213,
          3.265213
        ],
        "color": "#b15c21"
      },
      {
        "label": "LT1–LT2",
        "curve": [
          3.143889,
          3.574902,
          3.93976,
          4.114074,
          4.228489,
          4.228489,
          4.228489,
          4.228489,
          4.228489,
          4.228489,
          4.228489,
          4.228489
        ],
        "color": "#3c668c"
      },
      {
        "label": "LT1–LT3",
        "curve": [
          3.357239,
          3.997971,
          4.362309,
          4.701481,
          4.825775,
          4.825775,
          4.825775,
          4.825775,
          4.825775,
          4.825775,
          4.825775,
          4.825775
        ],
        "color": "#945b9e"
      },
      {
        "label": "LT1–LT4",
        "curve": [
          3.746905,
          4.24015,
          4.666207,
          5.046616,
          5.236969,
          5.236969,
          5.236969,
          5.236969,
          5.236969,
          5.236969,
          5.236969,
          5.236969
        ],
        "color": "#657e47"
      }
    ],
    "curveTitle": "All five load tests",
    "source": "Bertola et al. (2019), Advanced Engineering Informatics, §4–5: five load tests.",
    "sourceUrl": "https://doi.org/10.1016/j.aei.2019.01.004",
    "note": "All five supplied files and all 540 uncertainty components were verified against their original input. The 12 channels are the installed instruments, not the 48/96 potential locations in the published MCDA. A common Šidák count of 60 isolates the effect of adding tests; 1,000,000 seeded Monte Carlo samples handle the Gaussian repeatability terms. The independent Python Monte Carlo run (1M samples) gives 5.664 bits and the same five informative instruments, but their intermediate selection order changes. Numerical results are a reanalysis of the supplied ensemble, not a reproduction of the OR/NOR optimization.",
    "result": 5.723512,
    "archive": "3.265",
    "archiveLabel": "LT1 only (same confidence)",
    "meta": "Fixed Šidák count = 60 · 1M samples · seed 2026"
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
    el('verified-archive-label').textContent=c.archiveLabel||'Archived final entropy';
    el('verified-source').textContent=c.source;
    el('verified-paper').hidden=!c.sourceUrl;
    if(c.sourceUrl)el('verified-paper').href=c.sourceUrl;
    el('verified-setting').textContent=c.meta||'';
    el('verified-note').textContent=c.note;
    el('verified-curve-label').textContent=c.curveTitle;
    const comparisons=c.comparisons||[
      ...(c.reference?[{label:'Archived reference',curve:c.reference,color:'#b15c21'}]:[]),
      ...(c.reference2?[{label:'Second archived reference',curve:c.reference2,color:'#3c668c'}]:[])
    ];
    const legend=el('verified-comparison-legend');legend.replaceChildren();
    for(const d of comparisons){
      const item=document.createElement('span'),swatch=document.createElement('i');
      item.className='legend-item';swatch.style.background=d.color;
      item.append(swatch,d.label);legend.append(item);
    }
    C.jointChart(el('verified-joint'),r,{comparisons});
    C.radarChart(el('verified-rank'),r,24,'hierarchical');
    const isIndividual=!!c.individual;
    el('verified-bar-title').textContent=isIndividual?'Information entropy by sensor':'Marginal information gain by selected sensor';
    el('verified-bar-note').textContent=isIndividual?'Recomputed individual sensor entropy.':'Marginal gains are differences of successive joint entropies, not individual sensor entropies.';
    const bars=isIndividual?c.individual.map((entropy,sensorIndex)=>({entropy,sensorIndex,sensor:c.sensors[sensorIndex],type:c.types[sensorIndex]})):steps.map(d=>({entropy:d.gain,sensorIndex:d.sensorIndex,sensor:c.sensors[d.sensorIndex],type:c.types[d.sensorIndex]}));
    C.verticalBarChart(el('verified-bar'),bars,{title:isIndividual?'Information entropy by sensor':'Marginal information gain by selected sensor',sort:isIndividual,axisLabel:isIndividual?'Information entropy [bits]':'Marginal gain [bits]'});
  }
  select.addEventListener('change',render);render();
})();
