/* Field validation for the sensor-placement applet. */
(function(){
  'use strict';
  const H=SensorPlacementFieldCharts, B=SensorPlacementFieldValidation, el=id=>document.getElementById(id),fmt=(v,d=4)=>v===null||v===undefined?'—':H.fmt(v,d);
  const tag=(name,text)=>{const e=document.createElement(name);if(text!==undefined)e.textContent=String(text);return e;};
  const setText=(id,v)=>el(id).textContent=String(v);
  const opts=(select,values)=>select.replaceChildren(...values.map(v=>new Option(v.label,v.value)));
  const historical=B.validation,additional=B.additionalValidation,validation=[...historical,...additional],requestedCase=new URLSearchParams(location.search).get('case');
  const comparisonHost=prefix=>({indH:el(prefix+'-ind-h'),indF:el(prefix+'-ind-f'),joint:el(prefix+'-joint'),fals:el(prefix+'-fals')});
  function renderValidation(){
    const b=validation.find(c=>c.id===el('validation-select').value);if(!b)return;
    setText('validation-note',b.note);H.compare(comparisonHost('val'),b);
  }
  opts(el('validation-select'),validation.map(b=>({label:b.name,value:b.id})));if(validation.some(b=>b.id===requestedCase))el('validation-select').value=requestedCase;el('validation-select').addEventListener('change',renderValidation);renderValidation();
  function legend(id,items){el(id).replaceChildren(...items.map(item=>{const span=tag('span');span.append(H.legendMarker(item),document.createTextNode(item.name.replace(' · 2020 comparison','')));return span;}));}
  function renderValidationScatters(){
    const scope=el('validation-scope').value,original=scope==='original',bridgeOnly=scope==='bridges',included=bridgeOnly?additional.filter(c=>c.id!=='bukit-panjang'):additional,groups=original?historical:[...historical,...included];
    const hasExcavation=groups.some(c=>c.id==='bukit-panjang'),caseCount=groups.length+(hasExcavation?' structures':' bridges');
    if(!groups.length)return;
    const s=H.scatter(el('val-scatter'),groups);legend('val-scatter-legend',s.legend);
    setText('scatter-note','Each case is normalized by its maximum individual entropy and falsification. '+caseCount+' · '+s.n+' points. Solid: least-squares fit through (0, 0). Dashed: equality. Centered R² = '+fmt(s.r2,3)+'. '+(original?'The 2020 paper reported R² = 0.867 for its original unconstrained regression.':(hasExcavation?'Bukit Panjang contributes 499 measurement points (P435 excluded); this fit weights each point equally. Select the seven-bridge scope to compare without the excavation.':'Expanded bridge validation uses matched pre-test predictions and field observations.')));
    const originalNew=B.newInfo,g=original?originalNew:[...originalNew,...included.map(H.newInfoForCase)];
    const m=H.scatter(el('new-info-scatter'),g,{title:'New information metric: predicted versus observed',xLabel:'Predicted new information (N entropy)',yLabel:'Observed new information (N fals)'});
    legend('new-info-legend',m.legend);setText('new-info-note',caseCount+' · '+m.n+' points · origin-constrained fit (centered R² = '+fmt(m.r2,3)+'). '+(original?'The published unconstrained fit gave R² = 0.984.':'The expanded dataset uses Eq. (7) on the same predicted hierarchy for added cases.')+' Exeter’s historical observed sequence differs in order from its predicted sequence.');
  }
  el('validation-scope').addEventListener('change',renderValidationScatters);
  renderValidationScatters();
})();
