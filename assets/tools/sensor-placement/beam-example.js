/* Public theoretical example; no field or bridge data are included.
 * Bertola, Pai & Smith (2021), section 4.1, doi:10.1007/s13349-020-00454-9.
 */
(function(root){
  'use strict';
  const sensors=Array.from({length:9},(_,i)=>'S'+(i+1));
  const scenarios=[
    {id:'no',label:'No uncertainty · published curve',low:0,high:.001,display:'0 to +0.1%'},
    {id:'normal',label:'Normal uncertainty',low:-.02,high:.05,display:'−2% to +5%'},
    {id:'large',label:'Large uncertainty',low:-.05,high:.15,display:'−5% to +15%'},
    {id:'very-large',label:'Very large uncertainty',low:-.25,high:.50,display:'−25% to +50%'},
    {id:'no-table',label:'No load uncertainty · literal Table 3',low:0,high:.001,display:'0 to +0.1%'}
  ];
  const doi='https://doi.org/10.1007/s13349-020-00454-9';
  function scenario(id){const s=scenarios.find(x=>x.id===id);if(!s)throw Error('Unknown beam uncertainty scenario.');return s;}
  function predictionRows(){
    // Eq. (9), N and mm; absolute strain in microstrain. Actual supplied grid.
    const h=500,L=10000,I=h**4/12,w=5,rows=[['model_id',...sensors]];
    for(let i=0;i<31;i++)for(let j=0;j<31;j++){
      const E=(25+.5*i)*1000,K=(8+4*j/30)*1e10;
      const values=sensors.map((_,k)=>{
        const x=(k+1)*1000;
        const strain=-w*(L-x)*(K*L*(L-4*x)-12*E*I*x)/(8*E*I*(3*E*I+K*L))*h/2;
        return Math.abs(strain)*1e6;
      });
      rows.push(['M'+(i*31+j+1),...values]);
    }
    return rows;
  }
  function uncertaintyRows(id,rows=predictionRows()){
    const s=scenario(id),n=rows.length-1,mean=sensors.map((_,j)=>rows.slice(1).reduce((a,b)=>a+b[j+1],0)/n);
    const u=[['sensor','sensor_type','role','distribution','a','b','source','unit']];
    sensors.forEach((name,i)=>{
      const m=mean[i];
      u.push([name,'strain','model','uniform',s.low*m,s.high*m,'Load magnitude','microstrain']);
      const geometry=id==='no'?0:.01*m;
      u.push([name,'strain','model','uniform',-geometry,geometry,'Beam inertia','microstrain']);
      u.push([name,'strain','model','uniform',-geometry,geometry,'Beam length','microstrain']);
      u.push([name,'strain','measurement','uniform',-2,2,'Sensor accuracy','microstrain']);
    });
    return u;
  }
  function example(id='normal'){
    const s=scenario(id),rows=predictionRows();
    return {predictions:[{name:'Beam · '+s.label,rows}],uncertainties:uncertaintyRows(id,rows)};
  }
  function sensorRows(){return [['sensor','sensor_type','unit'],...sensors.map(s=>[s,'strain','microstrain'])];}
  function ruleRows(){return [
    ['scenario','target','source','role','distribution','basis','a','b','reference'],
    ...scenarios.map(s=>[s.id,'*','Load magnitude','model','uniform','percent',Number((s.low*100).toPrecision(12)),Number((s.high*100).toPrecision(12)),'mean_abs']),
    ['*','*','Beam inertia','model','uniform','percent',-1,1,'mean_abs'],
    ['*','*','Beam length','model','uniform','percent',-1,1,'mean_abs'],
    ['no','*','Beam inertia','model','uniform','percent',0,0,'mean_abs'],
    ['no','*','Beam length','model','uniform','percent',0,0,'mean_abs'],
    ['*','type:strain','Sensor accuracy','measurement','uniform','absolute',-2,2,'']
  ];}
  function study(){return {name:'Beam-LT1',predictionRows:predictionRows(),sensorRows:sensorRows(),uncertaintyRows:ruleRows()};}
  function files(){
    const T=typeof module==='object'&&module.exports?require('./templates.js'):root.SensorPlacementTemplates;
    const w=study();
    const guide=[['Field / step','Description'],
      ['Case','Idealised theoretical beam only; no real bridge measurements or other bridge predictions.'],
      ['Reference','Bertola, N. J., Pai, S. G. S. & Smith, I. F. C. (2021). A methodology to design measurement systems when multiple model classes are plausible. Section 4.1, Eq. (9), Tables 1–3. '+doi],
      ['Geometry and load','Length 10,000 mm, square 500 × 500 mm cross-section, uniform load 5 kN/m, partial rotational restraint at the left support. S1–S9 at one-metre intervals.'],
      ['Model grid','31 Young’s moduli (25–40 GPa) × 31 stiffnesses, 961 models. The supplied theoretical workbook uses K = 8e10 to 1.2e11 N mm/rad on a linear grid; the paper labels a logarithmic range. We reproduce the supplied workbook values, not a new log-spaced grid.'],
      ['Predictions','Absolute calculated bottom-fibre strain change in microstrain, following the supplied theoretical workbook. Explicit model IDs added without reordering.'],
      ['Scenarios','Choose no, normal, large or very-large. Each is an alternative assumption for the SAME load test. no gives 6.767 bits and the published ranking by omitting the two geometric terms; no-table keeps the literal Table 3 ±1% geometry terms and gives 6.156 bits. The publication says the geometric terms are common; this numerical discrepancy is documented rather than hidden.'],
      ['Percent and absolute','Percent bounds are expressed in percent points (e.g. −2 and 5). Reference mean_abs means the mean absolute prediction of the sensor in this load test. Absolute bounds are in the sensor units.'],
      ['Run','Upload Beam-LT1.xlsx as one load-test workbook and choose normal. Expected 961 models, 9 sensors, final entropy about 5.132 bits at 95% confidence. Historical Monte Carlo plots may differ.']];
    return {'Beam-LT1.xlsx':T.workbook([
      {name:'Predictions',rows:w.predictionRows,widths:[13,...sensors.map(()=>19)],filter:true},
      {name:'Sensors',rows:w.sensorRows,widths:[16,20,20],filter:true},
      {name:'Uncertainties',rows:w.uncertaintyRows,widths:[18,18,24,18,17,16,14,14,19],filter:true},
      {name:'Instructions',rows:guide,widths:[26,110],guide:true}
    ]),'READ-ME-FIRST.txt':[
      'THEORETICAL BEAM EXAMPLE — BERTOLA, PAI & SMITH (2021)', 'Section 4.1; '+doi,'',
      'One Excel workbook per load test. Beam-LT1.xlsx contains Predictions, Sensors, Uncertainties and Instructions.',
      'Select Beam-LT1.xlsx in Load-test workbooks, choose normal, and run at the default 95% confidence.',
      'Expected: 961 model instances, 9 strain gauges, 1 LT, about 5.132 bits final joint entropy.',
      'The four published uncertainty scenarios are alternative hypotheses, not four load tests. no reproduces Figure 8 (6.767 bits) by omitting geometry terms. no-table retains the stated Table 3 terms (6.156 bits).',
      'Only theoretical example data are generated; no actual bridge measurements or original workbook metadata are included.',''
    ].join('\n')};
  }
  function pack(){
    const T=typeof module==='object'&&module.exports?require('./templates.js'):root.SensorPlacementTemplates;
    return T.archive(files());
  }
  const api={sensors,scenarios,scenario,predictionRows,uncertaintyRows,example,sensorRows,ruleRows,study,files,pack};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.SensorPlacementBeam=api;
})(globalThis);
