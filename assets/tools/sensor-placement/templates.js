/* Downloadable, editable Excel examples for the sensor-placement input formats.
   Each workbook has its actual input on the first sheet and guidance on a
   second sheet. All example values are synthetic. */
(function(root){
  'use strict';
  const encoder=new TextEncoder();
  function archive(files){
    const parts=[],directory=[];let offset=0,directorySize=0;
    function header(length,write){const a=new Uint8Array(length);write(new DataView(a.buffer));return a;}
    function crc32(data){let c=~0;for(const b of data){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (~c)>>>0;}
    for(const [name,content] of Object.entries(files)){
      const filename=encoder.encode(name),data=typeof content==='string'?encoder.encode(content):content;
      if(!(data instanceof Uint8Array))throw Error('ZIP entries must be text or bytes.');
      const crc=crc32(data);
      const local=header(30,v=>{v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,0x21,true);v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,filename.length,true);});
      const central=header(46,v=>{v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint16(8,0x800,true);v.setUint16(14,0x21,true);v.setUint32(16,crc,true);v.setUint32(20,data.length,true);v.setUint32(24,data.length,true);v.setUint16(28,filename.length,true);v.setUint32(42,offset,true);});
      parts.push(local,filename,data);directory.push(central,filename);
      offset+=local.length+filename.length+data.length;directorySize+=central.length+filename.length;
    }
    const count=Object.keys(files).length,end=header(22,v=>{v.setUint32(0,0x06054b50,true);v.setUint16(8,count,true);v.setUint16(10,count,true);v.setUint32(12,directorySize,true);v.setUint32(16,offset,true);});
    const out=new Uint8Array(offset+directorySize+end.length);let i=0;
    for(const item of [...parts,...directory,end]){out.set(item,i);i+=item.length;}
    return out;
  }
  const XML='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const SS='http://schemas.openxmlformats.org/spreadsheetml/2006/main',REL='http://schemas.openxmlformats.org/officeDocument/2006/relationships',PKG='http://schemas.openxmlformats.org/package/2006/relationships';
  const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
  function colName(i){let s='';for(i++;i>0;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s;}
  function worksheet(sheet){
    const rows=sheet.rows,cols=Math.max(...rows.map(r=>r.length)),n=rows.length,dimension='A1:'+colName(cols-1)+n;
    const widths=sheet.widths||Array(cols).fill(18);
    const rowXML=rows.map((row,i)=>{
      const cells=row.map((v,j)=>{
        if(v===null||v===undefined||v==='')return '';
        const addr=colName(j)+(i+1),style=i===0?1:sheet.guide?2:0;
        if(typeof v==='number')return '<c r="'+addr+'" s="'+style+'"><v>'+v+'</v></c>';
        return '<c r="'+addr+'" t="inlineStr" s="'+style+'"><is><t xml:space="preserve">'+escape(v)+'</t></is></c>';
      }).join('');
      return cells?'<row r="'+(i+1)+'"'+(i===0?' ht="25" customHeight="1"':sheet.guide?' ht="46" customHeight="1"':'')+'>'+cells+'</row>':'';
    }).join('');
    const colXML=widths.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('');
    return XML+'<worksheet xmlns="'+SS+'"><dimension ref="'+dimension+'"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="17"/><cols>'+colXML+'</cols><sheetData>'+rowXML+'</sheetData>'+(sheet.filter?'<autoFilter ref="'+dimension+'"/>':'')+'</worksheet>';
  }
  function workbook(sheets){
    const styles=XML+'<styleSheet xmlns="'+SS+'"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF087B6C"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    const files={
      '[Content_Types].xml':XML+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>',
      '_rels/.rels':XML+'<Relationships xmlns="'+PKG+'"><Relationship Id="rId1" Type="'+REL+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
      'xl/workbook.xml':XML+'<workbook xmlns="'+SS+'" xmlns:r="'+REL+'"><bookViews><workbookView activeTab="0"/></bookViews><sheets>'+sheets.map((s,i)=>'<sheet name="'+escape(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>',
      'xl/_rels/workbook.xml.rels':XML+'<Relationships xmlns="'+PKG+'">'+sheets.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+REL+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rId'+(sheets.length+1)+'" Type="'+REL+'/styles" Target="styles.xml"/></Relationships>',
      'xl/styles.xml':styles
    };
    sheets.forEach((s,i)=>files['xl/worksheets/sheet'+(i+1)+'.xml']=worksheet(s));
    return archive(files);
  }
  const sensors=['SG1','SG2','D1','F1'],types=['strain','strain','deflection','frequency'],units=['microstrain','microstrain','mm','Hz'];
  const P1=[['model_id',...sensors],['M1',0,0,0,10],['M2',0,0,0,11],['M3',0,2,4,10],['M4',0,2,4,11],['M5',2,0,0,10],['M6',2,0,0,11],['M7',2,2,4,10],['M8',2,2,4,11]];
  const P2=[['model_id',...sensors],['M1',0,0,0,10],['M2',0,0,0,11],['M3',2,2,4,10],['M4',2,2,4,11],['M5',0,0,0,10],['M6',0,0,0,11],['M7',2,2,4,10],['M8',2,2,4,11]];
  const model=[.2,.2,.4,.05],measurement=[.1,.1,.2,.02];
  const components=[['sensor','sensor_type','role','distribution','a','b','source','unit']];
  sensors.forEach((s,i)=>{
    components.push([s,types[i],'model','uniform',-model[i],model[i],'Model uncertainty',units[i]]);
    components.push([s,types[i],'measurement','uniform',-measurement[i],measurement[i],'Measurement uncertainty',units[i]]);
  });
  const widths=[['sensor','sensor_type','width','unit'],...sensors.map((s,i)=>[s,types[i],2*(model[i]+measurement[i]),units[i]])];
  const legacy=Array.from({length:19},()=>Array(sensors.length).fill(null));legacy[0]=sensors;
  const zeros=sensors.map(()=>0);
  legacy[5]=model.map(x=>-x);legacy[6]=model;for(let i=7;i<=12;i++)legacy[i]=zeros;
  legacy[13]=measurement.map(x=>-x);legacy[14]=measurement;legacy[15]=zeros;legacy[16]=zeros;
  legacy[17]=zeros;legacy[18]=zeros;
  const guide=(rows)=>({name:'Instructions',guide:true,widths:[28,102],rows:[['Field / step','Instructions'],...rows]});
  const general=[
    ['Sample values','Synthetic example only. Replace the sensor names and predictions or uncertainties with your own data. Keep the first worksheet as the input.'],
    ['Load tests','Use one prediction workbook per load test, with unique filenames. Every file must use the same physical sensor labels and the same model IDs.'],
    ['Model IDs','Use model_id as the header (or model). IDs must be unique within a prediction file. With no explicit IDs, model row order must be identical in every file.'],
    ['Data layout','Do not add a title above the header, merged cells, blank rows inside a prediction table, or extra numeric columns that are not sensor predictions. Save calculated formulas with cached values or paste values.'],
    ['Units','Use consistent physical units for each sensor and its uncertainty components, e.g., microstrain, mm, Hz. The example values do not describe a real structure.']
  ];
  const pGuide=[...general,['Header row 1','First column: model_id. Remaining columns: one candidate sensor per column (SG1, SG2, D1, F1 here). Use identical labels in the uncertainty file.'],['Rows 2 onward','Each row is one model-instance prediction. Add as many valid model rows and sensor columns as required. No missing cells.'],['Upload','Select P-LT1.xlsx and P-LT2.xlsx together in Prediction files. Select only one uncertainty workbook in Uncertainty files.']];
  const cGuide=[...general,['Required headings','sensor, sensor_type (optional), role, distribution, a, b. source and unit are comments ignored by the solver.'],['One row per source','Repeat the same sensor name for every independent uncertainty source. Use role model or measurement. All sensors need at least one component.'],['Uniform','distribution = uniform; a = lower bound, b = upper bound; a <= b.'],['Normal / Gaussian','distribution = normal; a = mean, b = standard deviation (nonnegative). Do not enter lower/upper bounds for this distribution.'],['Shared or per test','Select this file once for shared uncertainty, or prepare one component workbook per load test and select them in prediction-file order.'],['Upload','Leave Uncertainty format on Auto-detect. Do not upload the legacy and width alternatives together.']];
  const wGuide=[...general,['Width','width is the full pre-computed interval width, not the half-width and not the standard deviation. Values are nonnegative; zero distinguishes distinct predictions exactly.'],['Confidence','No extra confidence adjustment is made to pre-computed widths. Calculate them outside the app before entering this format.'],['Upload','Select this workbook instead of U-components.xlsx. Auto-detect recognises the sensor and width headings.']];
  const lGuide=[...general,['Column order','The legacy workbook is read by column position. Match its columns to the physical sensor order in the prediction workbook. Do not add a model ID or a row-label column.'],['Rows 6–13','Four model uniform components, each with consecutive lower/upper bound rows: 6/7, 8/9, 10/11, 12/13. Unused components are zero pairs.'],['Rows 14–17','Two measurement uniform components: 14/15 and 16/17.'],['Rows 18–19','Optional normal measurement mean and standard deviation. These rows are zero in this example and are ignored by default. Enable them in Advanced settings only if needed.'],['Other rows','Rows 2–5 are intentionally blank. Keep the required row positions.'],['Upload','Select this workbook instead of the component or width alternative. Auto-detect uses the legacy layout and its default row ranges.']];
  const paraGuide=[['Optional','This is the original optional parameter file, with a sensor type, number of sensors of that type, and total number of load tests.'],['Ordering','Counts must follow contiguous groups in the prediction-column order. The example has two strain, one deflection and one frequency sensor.'],['Number of load tests','This template is configured for two prediction workbooks. Change each load-test count to 1 if you intend to use one prediction workbook.'],['Upload','Choose the file in Input format & advanced uncertainty settings → Sensor parameter file. Do not put it in Uncertainty files. The labelled component format already contains sensor types, so this file is not required.']];
  function templateFiles(){
    return {
      'P-LT1.xlsx':workbook([{name:'Predictions',rows:P1,widths:[16,16,16,16,16],filter:true},guide(pGuide)]),
      'P-LT2.xlsx':workbook([{name:'Predictions',rows:P2,widths:[16,16,16,16,16],filter:true},guide(pGuide)]),
      'U-components.xlsx':workbook([{name:'Uncertainties',rows:components,widths:[15,17,18,18,15,15,26,17],filter:true},guide(cGuide)]),
      'U-widths.xlsx':workbook([{name:'Uncertainties',rows:widths,widths:[15,17,18,17],filter:true},guide(wGuide)]),
      'U-legacy.xlsx':workbook([{name:'Legacy',rows:legacy,widths:[16,16,16,16]},guide(lGuide)]),
      'Para-two-load-tests.xlsx':workbook([{name:'Parameters',rows:[['Sensor Type','Number of sensor','Load test'],['strain',2,2],['deflection',1,2],['frequency',1,2]],widths:[22,22,18]},guide(paraGuide)])
    };
  }
  const readme='SENSOR PLACEMENT — EXCEL INPUT TEMPLATES\nSustainable Concrete Structures Laboratory\n\nQUICK TEST (fully working synthetic example)\n1. Unzip this archive.\n2. Open the online sensor-placement tool.\n3. Select P-LT1.xlsx AND P-LT2.xlsx in Prediction files.\n4. Select only U-components.xlsx in Uncertainty files. Leave Auto-detect and all other settings at their defaults, and Run hierarchical analysis.\n5. Expected: 8 models, 4 sensors, 2 load tests, final joint entropy 3.000 bits. The first selected sensor is SG1.\n\nALTERNATIVE UNCERTAINTY FORMATS\nUse ONE of U-components.xlsx (recommended), U-widths.xlsx (precomputed full widths), or U-legacy.xlsx (original fixed-row format). They are mutually exclusive alternatives, not three uncertainty files for the same run.\nPara-two-load-tests.xlsx is optional and belongs in the advanced parameter-file input only.\n\nPREPARE YOUR OWN FILES\nReplace the synthetic example data. Keep the first worksheet as the input, using row 1 headings. Each prediction row is a model, each sensor column has a unique name, and all load tests contain the exact same model IDs and sensor names. Every sensor must have an uncertainty definition in the same physical units. The second worksheet in each file gives detailed instructions. Leave no blank prediction cells; save formulas with cached results or paste values.\n\nThese example numbers are synthetic, not real bridge measurements.\n';
  function templatePack(){return archive({...templateFiles(),'READ-ME-FIRST.txt':readme});}
  function studyTemplateFiles(){
    const catalogue=[['sensor','sensor_type','unit'],...sensors.map((s,i)=>[s,types[i],units[i]])];
    const rules=[['scenario','target','source','role','distribution','basis','a','b','reference'],
      ['*','type:strain','Model variability','model','uniform','absolute',-.2,.2,''],
      ['*','type:strain','Sensor accuracy','measurement','uniform','absolute',-.1,.1,''],
      ['*','D1','Model variability','model','uniform','percent',-20,20,'mean_abs'],
      ['*','D1','Sensor accuracy','measurement','uniform','absolute',-.2,.2,''],
      ['*','F1','Model variability','model','uniform','absolute',-.05,.05,''],
      ['*','F1','Sensor accuracy','measurement','uniform','absolute',-.02,.02,'']];
    const instructions=guide([
      ['One workbook per LT','Keep the three named data sheets in each workbook, plus these optional instructions. Select all load-test XLSX files together. Use unique filenames.'],
      ['Predictions','One model per row with a unique model_id; one sensor per column. Model IDs and physical sensor names must match across all load tests. Values must be finite, with no missing cells.'],
      ['Sensors','One row per physical sensor. The sensor name must match the prediction header exactly; sensor_type and unit must be consistent throughout all load tests.'],
      ['Uncertainties','One row per independent error source. role = model or measurement; distribution = uniform (a = lower, b = upper) or normal (a = mean, b = standard deviation).'],
      ['Scope (target)','* applies to all sensors; type:strain applies to all strain sensors; SG1 applies to that sensor only. Use exactly the sensor names and types in Sensors.'],
      ['Scenarios','* means shared by all scenarios. Name a scenario (e.g. normal or large) when a source differs. Choose the same named scenario across all tests.'],
      ['Source','Use a consistent unique source label within each role. For the same source, a more specific target/scenario overrides the broader rule; ambiguous overlaps are rejected rather than double-counted.'],
      ['Basis and reference','absolute: a and b in sensor units, reference blank. percent: a and b in percent points; reference = mean_abs, max_abs or a nonnegative nominal magnitude in sensor units.'],
      ['Example','Synthetic dataset only. Select LT1.xlsx and LT2.xlsx together; leave defaults. Expected 8 models, 4 sensors, 2 load tests, final entropy 3.000 bits.']
    ]);
    return Object.fromEntries([P1,P2].map((rows,i)=>['LT'+(i+1)+'.xlsx',workbook([
      {name:'Predictions',rows,widths:[16,16,16,16,16],filter:true},
      {name:'Sensors',rows:catalogue,widths:[16,20,20],filter:true},
      {name:'Uncertainties',rows:rules,widths:[18,19,25,18,18,16,13,13,19],filter:true},
      instructions
    ])]));
  }
  const studyReadme='SENSOR PLACEMENT — ONE EXCEL WORKBOOK PER LOAD TEST\n\nUpload LT1.xlsx and LT2.xlsx together (recommended combined format). Each has Predictions, Sensors, Uncertainties and Instructions sheets. Expected: 8 models, 4 sensors, 2 load tests, 3.000 bits final joint entropy.\n\nEdit each workbook independently: predictions in physical units; matching sensor names, types, units and model IDs across tests; one row per uncertainty source, with absolute or percent basis. Use * for shared rules, type:strain for a type, or an exact sensor name. All model/measurement sources are treated as independent. The Instructions sheet explains all fields.\n\nSynthetic examples only; no real bridge data.\n';
  function studyTemplatePack(){return archive({...studyTemplateFiles(),'READ-ME-FIRST.txt':studyReadme});}
  const api={archive,workbook,templateFiles,templatePack,readme,studyTemplateFiles,studyTemplatePack,studyReadme};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.SensorPlacementTemplates=api;
})(globalThis);
