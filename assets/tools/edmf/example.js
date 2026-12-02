/* Entirely synthetic response surrogate. No field data. */
(function(root){
  'use strict';
  const Input=typeof module==='object'&&module.exports?require('./input.js'):root.EDMFInput;
  function response(e,k,lt){
    const scale=lt===1?1:.70;
    return [-4.8*scale/(e*(1+.20*k)),85*scale/(e*(1+.07*k))+(lt===2?8*k:-6*k),1.7*scale/(e*(.55+.55*k))];
  }
  const names=['D1','SG1','I1'],types=['deflection','strain','rotation'],units=['mm','µε','mrad'];
  function dataSheets(lt){
    const ids=[],params=[],pred=[];
    for(let i=0;i<25;i++)for(let j=0;j<25;j++){
      const e=.70+i*.025,k=.40+j*.05,id='M'+String(ids.length+1).padStart(3,'0');
      ids.push(id);params.push([id,e,k]);pred.push([id,...response(e,k,lt)]);
    }
    const y=response(.99,1.13,lt).map((v,i)=>v+[.035,1.2,-.008][i]);
    return {Predictions:[['model_id',...names],...pred],Sensors:[['sensor','sensor_type','unit'],...names.map((s,i)=>[s,types[i],units[i]])],
      Measurements:[['sensor','value','use'],...names.map((s,i)=>[s,y[i],lt===2&&i===2?'holdout':'fit'])],
      Parameters:[['model_id','Relative flexural stiffness','Relative restraint'],...params],
      Uncertainties:[['scenario','target','source','role','distribution','basis','a','b','reference'],
        ['*','*','Model simplification','model','uniform','percent',-4,7,'mean_abs'],
        ['*','type:deflection','Resolution','measurement','uniform','absolute',-.08,.08,''],
        ['*','type:strain','Repeatability','measurement','normal','absolute',0,1.5,''],
        ['*','type:rotation','Accuracy','measurement','uniform','absolute',-.035,.035,'']]};
  }
  function study(){return Input.assemble([1,2].map(i=>Input.parseCase('Synthetic LT'+i,dataSheets(i))));}
  function files(templates){const out={};
    for(const lt of [1,2]){
      const s=dataSheets(lt);out['EDMF-example-LT'+lt+'.xlsx']=templates.workbook(Object.entries(s).map(([name,rows])=>({name,rows,widths:name==='Uncertainties'?[16,24,27,18,18,15,15,15,20]:[24,24,24,24],filter:true})).concat([{name:'Instructions',rows:[
        ['Field','Instructions'],['Workflow','Use one .xlsx file per load test. Choose all workbooks together. Keep the exact sheet names.'],
        ['Predictions / Parameters','Unique model_id per row; response columns match Sensors. Parameters are optional; if supplied more than once they must agree by model_id.'],
        ['Measurements','Use = fit (falsification), holdout (independent check), predict (no observed value needed). Values in Sensors units.'],
        ['Uncertainties','Each row is one independently combined source. Target = * / type:<sensor_type> / exact sensor. Scenario = * or shared named scenario. Uniform a/b = bounds; normal a/b = mean/std.'],
        ['Reference','absolute: reference empty; percent: mean_abs (prediction magnitude; default), max_abs, measured_abs (EDMF only; entropy uses mean_abs) or nonnegative nominal magnitude.'],
        ['Example','Synthetic surrogate, not actual bridge measurements or FEM. Do not use for structural design.']],widths:[27,100]}]));
    }
    out['READ-ME-FIRST.txt']='EDMF synthetic input example\nSelect both EDMF-example-LT1.xlsx and EDMF-example-LT2.xlsx. Default confidence 95%. Five fit channels; one holdout. No real bridge data.\n';return out;
  }
  const api={study,dataSheets,files};if(typeof module==='object'&&module.exports)module.exports=api;else root.EDMFExample=api;
})(globalThis);
