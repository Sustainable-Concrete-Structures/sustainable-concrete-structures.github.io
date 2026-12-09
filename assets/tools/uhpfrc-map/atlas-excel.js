// Projects opens in compact form. Its column outline exposes all 30 register fields.
// Use one row per application in Projects and Details, one per source or finding elsewhere.
function atlasWorkbookSheets(projects) {
  const sheets = [];
  function sheet(name, title, note, headers, widths, formats) {
    const rows = [], links = [];
    sheets.push({name, title, note, headers, widths, formats, rows, links});
    return (values, target, column = 1) => {
      rows.push(values);
      if (target && /^(https?:\/\/|\/[^/])/i.test(target)) {
        links.push({row:rows.length + 3, column, url:new URL(target, location.href).href});
      }
    };
  }
  const main = sheet('Projects', 'Swiss UHPFRC Atlas  /  '+projects.length+(projects.length===1?' application':' applications'),
    'Bridge area is the LCA denominator where GWP is shown. See Details for dimension notes. Choose outline level 2 for all 30 fields. Cost categories can overlap.',
    ['Atlas ID','Project','Canton','Year','Structure','Intervention','Length\nm','Width\nm','Bridge area\nm²','UHPFRC\nm³','GWP\nkg CO₂e/m²','Material only\nCHF/m²','Partial works\nCHF/m²','Total cost\nCHF/m²','Unclear scope\nCHF/m²',
     'Locality','Completion year','Latitude','Longitude','Material class','Product','Layer thickness','Application functions',
     'LCA method and source','Cost scope, basis and sources','Project team','Additional information','References and provenance','Photo credits and sources','Profile URL'],
    [16,34,11,10,15,24,13,12,16,14,16,16,17,15,18,23,16,15,15,19,24,22,34,62,72,48,70,72,62,55],
    {2:'center',3:'center',6:'area',7:'area',8:'area',9:'volume',10:'rate',11:'rate',12:'rate',13:'rate',14:'rate',16:'center',17:'coord',18:'coord'});
  sheets[0].compactColumns = 15;
  const evidence = sheet('Evidence', 'LCA and cost evidence',
    'GWP uses the bridge area in Projects. Cost areas apply only to the stated work package and may differ from the bridge area. Amounts can overlap.',
    ['Atlas ID','Project','Use','Measure','Amount\nCHF','Cost area\nm²','Cost rate\nCHF/m²','Scope','Calculation basis','Source and links'],
    [16,28,16,19,19,15,16,43,38,44], {4:'rate',5:'area',6:'rate'});
  const details = sheet('Details', 'Application details',
    'Coordinates are in decimal degrees. See Projects for numeric dimensions. A span alone does not establish total length. Treatment scope can differ from the full deck.',
    ['Atlas ID','Project','Locality','Latitude','Longitude','Precision','Completion year','Material and product','Layer thickness','Dimension notes','Treatment scope','Functions'],
    [16,33,23,14,14,16,15,26,22,55,33,32], {3:'coord',4:'coord'});
  const notes = sheet('Notes', 'Project teams and additional information',
    'Filter by Atlas ID to find the project team, quantity basis, classification evidence and any uncertainties.',
    ['Atlas ID','Project','Project team','Additional information'],[16,34,52,79], {});
  const sources = sheet('Sources', 'Inventory, publications and photographs',
    'Filter by Atlas ID or source type. Use the links to open the original source or document. Credits and reuse conditions accompany each photograph.',
    ['Atlas ID','Project','Source type','Reference or credit','Link'],[16,33,29,76,19], {});
  const labels = {lca:'GWP',material:'Material only',works:'Partial works',total:'Total cost',unclear:'Unclear scope'};
  const join = values => [...new Set(values.filter(Boolean))].join(' | ');
  for (const p of projects) {
    const d = p.details, {team, notes:additional, profile} = atlasExportInfo(p);
    const geometry=atlasBridgeGeometry(p.id);
    const dimensionNotes=[geometry?.basis,d.dimensions].filter(Boolean).join('\n');
    const provenance=atlasLabelled([
      ['Bridge dimensions',[geometry?.source,geometry?.url].filter(Boolean).join(' · ')],
      ['Inventory',p.source],['Volume',p.volumeSource],['Classification',p.categorySource],
      ['References',join(d.references.flatMap(r=>r.pdf?[r.url,r.pdf]:[r.url]))],
      ['Provenance',join(d.provenance)]
    ]);
    const photos=join(d.photos.map(photo=>[photo.credit,photo.licence,photo.source].filter(Boolean).join(' · ')));
    const [gwp,material,works,total,unclear,lcaNote,costNote] = atlasProjectMetrics(p.id);
    const key = [p.id,p.name];
    main([...key,p.canton,p.year,byType[p.type]?.short || p.type,interventionOf(p).name,
      geometry?.length,geometry?.width,geometry?.area,p.volume,gwp,material,works,total,unclear,p.place,d.completionYear,p.lat,p.lon,d.materialClass,d.product,
      d.thickness,d.application.join('; '),lcaNote,costNote,team,[additional,dimensionNotes,d.treatedSurface].filter(Boolean).join(' | '),provenance,photos,profile],profile);
    details([...key,p.place,p.lat,p.lon,p.approximate?'Approximate':null,d.completionYear,
      [d.materialClass,d.product].filter(Boolean).join('\n'),d.thickness,dimensionNotes,d.treatedSurface,d.application.join('\n')]);
    notes([...key,team.replaceAll(' | ','\n'),additional.replaceAll(' | ','\n')]);
    const ref = (type,description,url) => sources([...key,type,description,url?'Open source':null],url,4);
    if(geometry?.source)ref('Bridge dimensions',geometry.source,geometry.url);
    const selected = Object.entries(ATLAS_PROJECT_METRICS[p.id] || {}).map(([k,v])=>[labels[k],v,'Projects']);
    const context = (ATLAS_COST_CONTEXT[p.id] || []).map(v=>[v.label,v,'Context only']);
    for (const [measure,v,use] of [...selected,...context]) {
      const urls = v.source.match(/https?:\/\/[^\s;|]+/g) || [];
      let source = v.source;
      for (const url of urls) source = source.replace(url,'').replace(/ *\| *(?=;|$)/g,'');
      source = source.replace(/(?: *\| *)+$/,'').replace(/\s+\| +\|/g,'');
      const rate = measure==='GWP' || v.value==null ? null : Number(v.value.toFixed(2));
      evidence([...key,use,measure,v.amount,measure==='GWP'?null:v.area,rate,v.scope,v.basis,source],urls[0],9);
      urls.forEach(url=>ref(use==='Projects' ? measure : 'Context · '+measure,source,url));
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
      row(3,40,s.headers.map((v,k)=>cell(v,col(k)+3,i===0&&k>=10&&k<visible?4:3)).join(''))+body.join('')+'</sheetData>'+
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
