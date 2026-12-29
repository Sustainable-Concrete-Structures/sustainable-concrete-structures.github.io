// Loaded only by test/platform-browser-smoke.cjs. The build writes the workbook to
// test-results/swiss-uhpfrc-atlas.xlsx, outside the site and uploaded test report.
const ATLAS_PUBLIC_URL = 'https://sustainable-concrete-structures.github.io/assets/tools/uhpfrc-map/';

const atlasLabelled = items => items.filter(([,v])=>v !== null && v !== undefined && v !== '').map(([label,v])=>label+': '+v).join(' | ');
function atlasExportInfo(p){
  const d=p.details,u=new URL('?project='+p.atlasId,ATLAS_PUBLIC_URL);
  const original=PROJECTS.find(x=>x.id===p.id)?.intervention;
  const team=atlasLabelled([['Client',d.client],['Engineer',d.projectAuthor],['Contractor',d.contractor],['Supplier',d.supplier]]);
  const notes=atlasLabelled([
    ['Location accuracy',locationPrecision(p)],
    ['Project status',d.status],['Project documentation',d.datasheetNote],['Application detail',d.applicationSpecific],['Application evidence',d.applicationNote],['Merged inventory IDs',d.mergedRecords?.join(', ')],['Quantity',d.quantityNote],['Volume basis',d.volumeBasis],['Project note',p.note],
    ['Original intervention',original!==p.intervention?original:null],['Intervention note',p.interventionNote],
    ['Archive note',d.archiveNote],['Role evidence',d.roleEvidence],['Role note',d.roleNote],
    ['Uncertain applications',d.uncertainApplications?.join('; ')],
    ['Material uncertain',d.materialUncertain?'Yes':null],['Intervention year note',d.yearNote]
  ]);
  return {team,notes,profile:u.href};
}
function downloadAtlasExcel(projects,suffix=''){
  if(!projects.length)return;
  const url=URL.createObjectURL(atlasExcelFile(atlasWorkbookSheets(projects)));
  const link=el('a');link.href=url;link.download='swiss-uhpfrc-atlas'+suffix+'.xlsx';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}

// Projects opens in compact form. Its column outline exposes the full register.
// Every tab covers the same applications in Atlas ID order. Keep individual
// findings and links on separate rows so each remains filterable and clickable.
function atlasWorkbookSheets(projects) {
  const sheets = [];
  function sheet(name, title, note, headers, widths, formats) {
    const rows = [], links = [];
    widths[0]=12;
    formats[0]='center';
    sheets.push({name, title, note, headers, widths, formats, rows, links});
    return (values, target, column = 1) => {
      rows.push(values);
      if (target && /^(https?:\/\/|\/[^/])/i.test(target)) {
        links.push({row:rows.length + 3, column, url:new URL(target, ATLAS_PUBLIC_URL).href});
      }
    };
  }
  const main = sheet('Projects', 'Swiss UHPFRC Atlas  /  '+projects.length+(projects.length===1?' application':' applications'),
    'Generated '+new Date().toISOString().slice(0,10)+'. Bertola, Schiltz & Brühwiler (2026), Swiss UHPFRC Atlas. '+ATLAS_PUBLIC_URL+'. Details lists former IDs. Blank cells indicate unavailable data. CHF amounts may overlap. Sources and photos retain their copyrights.',
    ['Atlas ID','Project','Canton','Construction\nyear','Intervention\nyear','Structure','Intervention','Length\nm','Width\nm','Max span\nm','Bridge area\nm²','UHPFRC\nm³','GWP\nkg CO₂e/m²','Total cost\nCHF','Total cost\nCHF/m²','Partial works\nCHF','Partial works\nCHF/m²','Material only\nCHF','Material only\nCHF/m²','Unclear scope\nCHF','Unclear scope\nCHF/m²',
     'Contract or tender\nCHF','Budget or estimate\nCHF','Interim amount\nCHF','Amount basis',
     'Locality','Completion year','Latitude','Longitude','Material class','Product','Layer thickness','Application functions',
     'LCA method and source','Cost scope, basis and sources','Project team','Additional information','References and provenance','Photo credits and sources','Profile URL'],
    [16,34,11,16,17,21,24,13,12,14,16,14,16,20,16,19,17,18,17,19,18,21,22,20,33,23,17,15,15,19,24,22,34,62,72,48,70,72,62,55],
    {2:'center',3:'center',4:'center',7:'area',8:'area',9:'area',10:'area',11:'volume',...Object.fromEntries(Array.from({length:12},(_,i)=>[12+i,'rate'])),26:'center',27:'coord',28:'coord'});
  sheets[0].compactColumns = 25;
  const evidence = sheet('Evidence', 'LCA and cost evidence',
    'Each row covers one finding. “No data” means no LCA or cost evidence is recorded. GWP uses the bridge area in Projects. Costs may overlap.',
    ['Atlas ID','Project','Use','Measure','Amount\nCHF','Cost area\nm²','Cost rate\nCHF/m²','Scope','Calculation basis','Source and links','Projects amount field','GWP\nkg CO₂e/m²'],
    [16,28,16,19,19,15,16,43,38,44,23,16], {11:'rate',4:'rate',5:'area',6:'rate'});
  const details = sheet('Details', 'Application details',
    'Annual statistics use the intervention year. Completion refers to the project. Filter Bridge review for missing spans, construction years and uncertain cases.',
    ['Atlas ID','Project','Locality','Latitude','Longitude','Precision','Intervention year','Completion year','Material and product','Layer thickness','Date and span notes','Dimension notes','Treatment scope','Functions','Bridge review','Former Atlas ID'],
    [16,33,23,14,14,16,16,17,26,22,54,55,33,32,31,29], {3:'coord',4:'coord',6:'center',7:'center'});
  const notes = sheet('Notes', 'Project teams and additional information',
    'Filter by Atlas ID to find the project team, quantity basis, classification evidence and any uncertainties.',
    ['Atlas ID','Project','Project team','Additional information'],[16,34,52,79], {});
  const sources = sheet('Sources', 'Inventory, publications and photographs',
    'Filter by Atlas ID or source type. Use the links to open the original source or document. Credits and reuse conditions accompany each photograph.',
    ['Atlas ID','Project','Source type','Reference or credit','Link'],[16,33,29,76,19], {});
  const labels = {lca:'GWP',material:'Material only',works:'Partial works',total:'Total cost',unclear:'Unclear scope'};
  const amountLabels = {...labels,contract:'Contract or tender',budget:'Budget or estimate',interim:'Interim amount'};
  const join = values => [...new Set(values.filter(Boolean))].join(' | ');
  for (const p of [...projects].sort((a,b)=>a.atlasId-b.atlasId)) {
    const d = p.details, {team, notes:additional, profile} = atlasExportInfo(p);
    const geometry=atlasBridgeGeometry(p.id), history=atlasStructureHistory(p);
    const dimensionNotes=[geometry?.basis,d.dimensions].filter(Boolean).join('\n');
    const provenance=atlasLabelled([
      ['Dates and span',join(history.sources.map(parts=>parts.join(' · ')))],
      ['Bridge dimensions',[geometry?.source,geometry?.url].filter(Boolean).join(' · ')],
      ['Inventory',p.source],['Volume',p.volumeSource],['Classification',p.categorySource],
      ['References',join(d.references.flatMap(r=>r.pdf?[r.url,r.pdf]:[r.url]))],
      ['Provenance',join(d.provenance)]
    ]);
    const photos=join(d.photos.map(photo=>[photo.credit,photo.licence,photo.source].filter(Boolean).join(' · ')));
    const [gwp,material,works,total,unclear,lcaNote,costNote] = atlasProjectMetrics(p.id);
    const key = [p.atlasId,p.name];
    // Keep unit rates and monetary evidence independent, even when a bridge has a known area.
    const selected = Object.entries(ATLAS_PROJECT_METRICS[p.id] || {}).map(([k,v])=>
      [labels[k],v,'Projects',k==='lca'?null:v.amountField||k]);
    const context = (ATLAS_COST_CONTEXT[p.id] || []).map(v=>
      [v.label,v,v.amountField && v.amount!=null?'Amount only':'Context only',v.amountField]);
    const findings = [...selected,...context];
    const sums = {}, basis = [];
    for(const [measure,v,use,field] of findings){
      if(!field)continue;
      if(Number.isFinite(v.amount)){
        if(sums[field]!=null)throw Error('Multiple selected CHF amounts for '+p.id+' / '+field);
        sums[field]=v.amount;
      }
      if(v.amountNote)basis.push(v.amountNote);
      else if(v.amountField)basis.push(v.amount==null?'Shared amount · see Evidence':measure);
      else if(v.amount!=null && /approximate/i.test(v.scope))basis.push(measure+' · approximate');
    }
    main([...key,p.canton,history.constructionYear,history.interventionYear,byType[p.type]?.name || p.type,interventionOf(p).name,
      geometry?.length,geometry?.width,history.maxSpan,geometry?.area,p.volume,gwp,sums.total,total,sums.works,works,sums.material,material,
      sums.unclear,unclear,sums.contract,sums.budget,sums.interim,join(basis),p.place,d.completionYear,p.lat,p.lon,d.materialClass,d.product,
      d.thickness,d.application.join('; '),lcaNote,costNote,team,[additional,history.note,dimensionNotes,d.treatedSurface].filter(Boolean).join(' | '),provenance,photos,profile],profile);
    const bridgeReview=!isBridge(p)||!ATLAS_CROSSING_REVIEW.has(p.id) ? null
      : ATLAS_CROSSING_UNCLEAR.has(p.id) ? 'Check crossing scope'
      : history.estimatedYear ? (history.maxSpan==null?'Year provisional, span missing':'Year provisional, span recorded')
      : history.constructionYear==null ? (history.maxSpan==null?'Build year and span missing':'Build year missing')
      : history.maxSpan==null ? 'Span missing' : 'Build year and span recorded';
    details([...key,p.place,p.lat,p.lon,(p.approximate||p.locationConfirmed)?locationPrecision(p):null,history.interventionYear,d.completionYear,
      [d.materialClass,d.product].filter(Boolean).join('\n'),d.thickness,history.note,dimensionNotes,d.treatedSurface,d.application.join('\n'),bridgeReview,p.id]);
    notes([...key,team.replaceAll(' | ','\n'),additional.replaceAll(' | ','\n')]);
    const ref = (type,description,url) => sources([...key,type,description,url?'Open source':null],url,4);
    for(const [source,url] of history.sources)ref('Dates and span',source,url);
    if(geometry?.source)ref('Bridge dimensions',geometry.source,geometry.url);
    if(!findings.length) evidence([...key,'No data',...Array(9).fill(null)]);
    for (const [measure,v,use,field] of findings) {
      const urls = v.source.match(/https?:\/\/[^\s;|]+/g) || [];
      let source = v.source;
      for (const url of urls) source = source.replace(url,'').replace(/ *\| *(?=;|$)/g,'');
      source = source.replace(/(?: *\| *)+$/,'').replace(/\s+\| +\|/g,'');
      const rate = measure==='GWP' || v.value==null ? null : Number(v.value.toFixed(2));
      evidence([...key,use,measure,v.amount,measure==='GWP'?null:v.area,rate,v.scope,v.basis,source,field && v.amount!=null?amountLabels[field]:null,measure==='GWP'?gwp:null],urls[0],9);
      urls.forEach(url=>ref(use==='Context only' ? 'Context · '+measure : measure,source,url));
    }
    const inventory = [['Inventory',p.source],['Volume',p.volumeSource],['Classification',p.categorySource]]
      .filter(([,v])=>v).map(([label,v])=>label+' · '+v);
    ref('Inventory',[...inventory,...d.provenance].join('\n'));
    for (const r of d.references) {
      ref(r.kind || 'Reference',r.label || r.url,r.url);
      if (r.pdf && r.pdf!==r.url) ref('PDF',r.label || r.pdf,r.pdf);
    }
    d.photos.forEach((photo,i)=>ref('Photograph '+(i+1),[photo.credit,photo.licence,photo.caption].filter(Boolean).join('\n'),photo.source));
  }
  return sheets;
}

// Write the small, fixed Atlas workbook in-browser without loading a third-party
// spreadsheet library. Values are always numbers or inline strings, never formulas.
function atlasExcelFile(sheets) {
  const office='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const mime='application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const xml=s=>String(s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replaceAll('&','&amp;')
    .replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const rels=rows=>'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
    rows.map(([type,target],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+office+'/'+type+'" Target="'+xml(target)+'"'+
      (type==='hyperlink'?' TargetMode="External"':'')+'/>').join('')+'</Relationships>';
  const override=(path,type)=>'<Override PartName="/xl/'+path+'" ContentType="'+mime+type+'+xml"/>';
  const paths=sheets.map((_,i)=>'worksheets/sheet'+(i+1)+'.xml');
  const files={
    '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
      '<Default Extension="xml" ContentType="application/xml"/>'+override('workbook.xml','sheet.main')+
      override('styles.xml','styles')+paths.map(p=>override(p,'worksheet')).join('')+'</Types>',
    '_rels/.rels':rels([['officeDocument','xl/workbook.xml']]),
    'xl/workbook.xml':'<workbook xmlns="'+ns+'" xmlns:r="'+office+'"><bookViews><workbookView/></bookViews><sheets>'+
      sheets.map((s,i)=>'<sheet name="'+xml(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>',
    'xl/_rels/workbook.xml.rels':rels([...paths.map(p=>['worksheet',p]),['styles','styles.xml']]),
    'xl/styles.xml':atlasExcelStyles
  };
  // Each body style has a light and white row variant in the workbook template.
  const formats={text:5,link:7,volume:9,rate:11,area:13,coord:15,center:17};
  function col(i) {
    let name='';
    for(let n=i+1;n>0;n=Math.floor((n-1)/26)) name=String.fromCharCode(65+(n-1)%26)+name;
    return name;
  }
  function cell(v,ref,style) {
    const start='<c r="'+ref+'" s="'+style+'"';
    if(v==null || v==='')return start+'/>';
    if(Number.isFinite(v))return start+'><v>'+v+'</v></c>';
    return start+' t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>';
  }
  function lines(value,width) {
    const max=Math.floor(width*0.89);
    return String(value??'').split('\n').reduce((total,part)=>{
      let n=1,used=0;
      for(const word of part.split(/\s+/)) {
        if(used && used+word.length>max){n++;used=0}
        n+=Math.floor(Math.max(0,word.length-1)/max);
        used+=(word.length-1)%max+2;
      }
      return total+n;
    },0);
  }
  sheets.forEach((s,i)=>{
    const end=col(s.headers.length-1),last=s.rows.length+3;
    const visible=s.compactColumns || s.headers.length;
    const titleEnd=col(visible-1);
    const columns=s.widths.map((w,k)=>{
      const outline=k>=visible?' hidden="1" outlineLevel="1"':s.compactColumns && k===visible-1?' collapsed="1"':'';
      return '<col min="'+(k+1)+'" max="'+(k+1)+'" width="'+w+'" customWidth="1"'+outline+'/>';
    }).join('');
    const linkCells=new Set(s.links.map(h=>col(h.column)+h.row));
    const row=(n,h,values)=>'<row r="'+n+'" ht="'+h+'" customHeight="1">'+values+'</row>';
    const body=s.rows.map((values,j)=>{
      const h=7+15*Math.max(1,...values.slice(0,visible).map((v,k)=>lines(v,s.widths[k])));
      return row(j+4,Math.min(409,h),values.map((v,k)=>{
        const ref=col(k)+(j+4);
        const type=linkCells.has(ref)?'link':s.formats[k]||'text';
        return cell(v,ref,formats[type]+j%2);
      }).join(''));
    });
    let hyperlinks='';
    if(s.links.length){
      files['xl/worksheets/_rels/sheet'+(i+1)+'.xml.rels']=rels(s.links.map(h=>['hyperlink',h.url]));
      hyperlinks='<hyperlinks>'+s.links.map((h,n)=>'<hyperlink ref="'+col(h.column)+h.row+'" r:id="rId'+(n+1)+'"/>').join('')+'</hyperlinks>';
    }
    files['xl/'+paths[i]]='<worksheet xmlns="'+ns+'" xmlns:r="'+office+'">'+
      '<sheetPr><tabColor rgb="'+(i<2?'FF14675B':'FF456679')+'"/>'+(s.compactColumns?'<outlinePr summaryRight="0" showOutlineSymbols="1"/>':'')+'</sheetPr><dimension ref="A1:'+end+last+'"/>'+
      '<sheetViews><sheetView workbookViewId="0" showGridLines="0" zoomScale="85">'+
      '<pane xSplit="2" ySplit="3" topLeftCell="C4" activePane="bottomRight" state="frozen"/>'+
      '<selection pane="bottomRight" activeCell="C4" sqref="C4"/></sheetView></sheetViews>'+
      (s.compactColumns?'<sheetFormatPr defaultRowHeight="15" outlineLevelCol="1"/>':'')+
      '<cols>'+columns+'</cols>'+
      '<sheetData>'+row(1,32,cell(s.title,'A1',1))+row(2,31,cell(s.note,'A2',2))+
      row(3,48,s.headers.map((v,k)=>cell(v,col(k)+3,i===0&&[12,13,15,17,19,21,22,23].includes(k)?4:3)).join(''))+body.join('')+'</sheetData>'+
      '<autoFilter ref="A3:'+end+last+'"/><mergeCells count="2"><mergeCell ref="A1:'+titleEnd+'1"/><mergeCell ref="A2:'+titleEnd+'2"/></mergeCells>'+
      hyperlinks+'<pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>';
  });
  return atlasZip(files,mime+'sheet');
}

// ZIP store method. Entries use ASCII filenames and UTF-8 XML payloads.
function atlasZip(files,type) {
  const enc=new TextEncoder(), chunks=[], directory=[];
  const table=Uint32Array.from({length:256},(_,c)=>{
    for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);
    return c;
  });
  const word=n=>[n&255,(n>>>8)&255], dword=n=>[...word(n),...word(n>>>16)];
  let offset=0, size=0;
  for(const [path,content] of Object.entries(files)){
    const name=enc.encode(path), data=enc.encode(content);
    let crc=-1;
    for(const byte of data)crc=(crc>>>8)^table[(crc^byte)&255];
    const fields=[...word(20),...word(0),...word(0),...word(0),...word(33),
      ...dword(~crc),...dword(data.length),...dword(data.length),...word(name.length),...word(0)];
    const local=new Uint8Array([...dword(0x04034b50),...fields,...name]);
    const central=new Uint8Array([...dword(0x02014b50),...word(20),...fields,
      ...word(0),...word(0),...word(0),...dword(0),...dword(offset),...name]);
    chunks.push(local,data);directory.push(central);
    offset+=local.length+data.length;size+=central.length;
  }
  const count=word(directory.length);
  const end=new Uint8Array([...dword(0x06054b50),...dword(0),...count,...count,...dword(size),...dword(offset),...word(0)]);
  return new Blob([...chunks,...directory,end],{type});
}

// Workbook template: title, guidance, headers and paired styles for each data type.
const atlasExcelStyles=`<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="4">
<numFmt numFmtId="200" formatCode="#,##0.0####" />
<numFmt numFmtId="201" formatCode="#,##0.00" />
<numFmt numFmtId="202" formatCode="#,##0.00###" />
<numFmt numFmtId="203" formatCode="0.000000" />
</numFmts>
<fonts count="6">
<font>
<sz val="11" />
<name val="Calibri" />
</font>
<font>
<b />
<sz val="15" />
<color rgb="FFFFFFFF" />
<name val="Calibri" />
</font>
<font>
<sz val="10" />
<color rgb="FF204A45" />
<name val="Calibri" />
</font>
<font>
<b />
<sz val="10" />
<color rgb="FFFFFFFF" />
<name val="Calibri" />
</font>
<font>
<sz val="10" />
<color rgb="FF233C43" />
<name val="Calibri" />
</font>
<font>
<b />
<u val="single" />
<sz val="10" />
<color rgb="FF09635E" />
<name val="Calibri" />
</font>
</fonts>
<fills count="8">
<fill>
<patternFill patternType="none" />
</fill>
<fill>
<patternFill patternType="gray125" />
</fill>
<fill>
<patternFill patternType="solid">
<fgColor rgb="FF163740" />
</patternFill>
</fill>
<fill>
<patternFill patternType="solid">
<fgColor rgb="FFDEEEE9" />
</patternFill>
</fill>
<fill>
<patternFill patternType="solid">
<fgColor rgb="FF14675B" />
</patternFill>
</fill>
<fill>
<patternFill patternType="solid">
<fgColor rgb="FF265670" />
</patternFill>
</fill>
<fill>
<patternFill patternType="solid">
<fgColor rgb="FFFFFFFF" />
</patternFill>
</fill>
<fill>
<patternFill patternType="solid">
<fgColor rgb="FFF0F6F5" />
</patternFill>
</fill>
</fills>
<borders count="1">
<border>
<left />
<right />
<top />
<bottom />
<diagonal />
</border>
</borders>
<cellStyleXfs count="1">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" />
</cellStyleXfs>
<cellXfs count="19">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" />
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="0" fontId="2" fillId="3" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="0" fontId="3" fillId="4" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="0" fontId="3" fillId="5" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="0" fontId="4" fillId="7" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="0" fontId="4" fillId="6" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="0" fontId="5" fillId="7" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="0" fontId="5" fillId="6" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="200" fontId="4" fillId="7" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="200" fontId="4" fillId="6" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="201" fontId="4" fillId="7" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="201" fontId="4" fillId="6" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="202" fontId="4" fillId="7" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="202" fontId="4" fillId="6" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="203" fontId="4" fillId="7" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="203" fontId="4" fillId="6" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" />
</xf>
<xf numFmtId="0" fontId="4" fillId="7" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" horizontal="center" />
</xf>
<xf numFmtId="0" fontId="4" fillId="6" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
<alignment vertical="center" wrapText="1" horizontal="center" />
</xf>
</cellXfs>
<cellStyles count="1">
<cellStyle name="Normal" xfId="0" />
</cellStyles>
</styleSheet>`;
