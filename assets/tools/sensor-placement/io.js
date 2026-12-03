/* Local .xlsx/.csv adapters. The files are read in the browser, never uploaded. */
(function(root){
  'use strict';
  const MAX_FILE=30*1024*1024,MAX_XML=100*1024*1024,MAX_CELLS=2_000_000;
  const decoder=new TextDecoder('utf-8',{fatal:false});
  const trim=x=>String(x??'').trim();
  function parseCSV(text,delim=','){
    const input=text.replace(/^\uFEFF/,'');let rows=[],row=[],field='',quoted=false,closed=false;
    const cell=()=>{row.push(field.trim());field='';closed=false;};
    const end=()=>{cell();rows.push(row);row=[];};
    for(let i=0;i<input.length;i++){
      const c=input[i];
      if(quoted){if(c==='"'&&input[i+1]==='"'){field+='"';i++;}else if(c==='"'){quoted=false;closed=true;}else field+=c;}
      else if(c===delim)cell();
      else if(c==='\n'||c==='\r'){if(c==='\r'&&input[i+1]==='\n')i++;end();}
      else if(c==='"'&&!field&&!closed)quoted=true;
      else if(c==='"'||(closed&&c.trim()))throw Error('Invalid CSV quoting near row '+(rows.length+1)+'.');
      else field+=c;
    }
    if(quoted)throw Error('An unmatched CSV quote was found.');
    if(field||row.length)end();
    while(rows.length&&rows[rows.length-1].every(v=>!v))rows.pop();
    return rows;
  }
  function csv(rows){return rows.map(row=>row.map(v=>{
    const x=String(v??'');return /[,"\r\n]/.test(x)?'"'+x.replaceAll('"','""')+'"':x;
  }).join(',')).join('\r\n')+'\r\n';}
  function num(v,where){const x=trim(v),n=Number(x);
    if(!x||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/.test(x)||!Number.isFinite(n))
      throw Error(where+': expected a finite number; found '+JSON.stringify(v??'')+'.');
    return n;
  }
  // Ignore physically empty columns, but reject duplicate nonempty headers.
  // XLSX rows are sparse arrays, unlike CSV rows.
  function headerMap(row,title='Input table',strict=true){
    const headers=new Map();
    (row??[]).forEach((value,i)=>{
      const name=trim(value).toLowerCase();
      if(!name)return;
      if(strict&&headers.has(name))throw Error(title+': duplicate header '+name+'.');
      headers.set(name,i);
    });
    return headers;
  }
  function table(rows,required,title='Input table'){
    if(!Array.isArray(rows))throw Error(title+': sheet not found.');
    const headers=headerMap(rows[0],title);
    if(required.some(key=>!headers.has(key)))throw Error(title+' requires these headers: '+required.join(', ')+'.');
    const out=[];
    for(let i=1;i<rows.length;i++){
      const row=rows[i];if(!row||!row.some(v=>trim(v)))continue;
      const item=Object.fromEntries([...headers].map(([key,j])=>[key,trim(row[j])]));
      out.push({...item,row:i+1});
    }
    return out;
  }
  function colIndex(label){if(!/^[A-Z]+$/i.test(label))throw Error('Invalid column label: '+label);
    let n=0;for(const c of label.toUpperCase())n=n*26+c.charCodeAt(0)-64;return n-1;}
  function columnRange(spec){const m=/^([A-Z]+):([A-Z]+)$/i.exec(trim(spec));
    if(!m)throw Error('Invalid column range '+spec+'; use A:M.');
    const a=colIndex(m[1]),b=colIndex(m[2]);if(a>b||b>=16384)throw Error('Invalid column range '+spec);
    return Array.from({length:b-a+1},(_,i)=>a+i);
  }
  function rowRange(spec){if(!spec||trim(spec).toLowerCase()==='none')return [];
    const m=/^(\d+):(\d+)$/.exec(trim(spec));
    if(!m)throw Error('Use inclusive uncertainty row pairs such as 6:13 or none.');
    const a=Number(m[1]),b=Number(m[2]);if(a<1||b<a||(b-a+1)%2||b-a>1000)throw Error('Uncertainty ranges must contain lower/upper or mean/std row pairs.');
    return Array.from({length:b-a+1},(_,i)=>a-1+i);
  }
  function xmlDecode(s){return s.replace(/&(?:#x[\da-fA-F]+|#\d+|amp|quot|apos|lt|gt);/g,c=>{
    const key=c.slice(1,-1);if(key.startsWith('#x'))return String.fromCodePoint(parseInt(key.slice(2),16));
    if(key.startsWith('#'))return String.fromCodePoint(parseInt(key.slice(1),10));
    return {amp:'&',quot:'"',apos:"'",lt:'<',gt:'>'}[key];
  });}
  function attrs(s){const out={};for(const m of s.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))out[m[1]]=xmlDecode(m[2]??m[3]);return out;}
  // OOXML uses simple cell elements and cached values; this small reader is
  // also runnable in Node for regression tests. No formulas are executed.
  function tags(xml,name){const n='(?:[\\w.-]+:)?'+name;
    const re=new RegExp('<'+n+'(?=[\\s/>])([^>]*?)(?:/>|>([\\s\\S]*?)<\\/'+n+'\\s*>)','g');
    return Array.from(xml.matchAll(re),m=>({attrs:attrs(m[1]),body:m[2]??''}));}
  function guardXML(xml){if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('Unsupported XML declaration in workbook.');return xml;}
  function textTags(xml,name){return tags(xml,name).map(x=>xmlDecode(x.body)).join('');}
  async function zipEntries(buffer){
    if(buffer.byteLength>MAX_FILE)throw Error('One file may not exceed 30 MB.');
    const view=new DataView(buffer),len=view.byteLength;
    if(len<22)throw Error('Invalid XLSX archive.');
    let e=-1;for(let i=len-22;i>=Math.max(0,len-65557);i--)if(view.getUint32(i,true)===0x06054b50&&i+22+view.getUint16(i+20,true)===len){e=i;break;}
    if(e<0)throw Error('Invalid XLSX archive (central directory missing).');
    const count=view.getUint16(e+10,true),offset=view.getUint32(e+16,true),directorySize=view.getUint32(e+12,true);
    if(count===65535||offset===0xffffffff||offset+directorySize>e||count>10000)throw Error('Unsupported ZIP64 / large workbook archive.');
    const entries=new Map();let pos=offset;
    for(let i=0;i<count;i++){
      if(pos+46>len||view.getUint32(pos,true)!==0x02014b50)throw Error('Corrupt workbook directory.');
      const flags=view.getUint16(pos+8,true),method=view.getUint16(pos+10,true),compressed=view.getUint32(pos+20,true),size=view.getUint32(pos+24,true),
        nameLen=view.getUint16(pos+28,true),extra=view.getUint16(pos+30,true),comment=view.getUint16(pos+32,true),local=view.getUint32(pos+42,true);
      if(pos+46+nameLen+extra+comment>len)throw Error('Corrupt workbook directory entry.');
      const name=decoder.decode(new Uint8Array(buffer,pos+46,nameLen));
      entries.set(name,{flags,method,compressed,size,local});pos+=46+nameLen+extra+comment;
    }
    return async function read(name,optional=false){
      const z=entries.get(name);if(!z){if(optional)return '';throw Error('Workbook is missing '+name);}
      if(z.flags&1)throw Error('Encrypted workbooks are not supported.');
      if(z.size>MAX_XML||z.local+30>len||view.getUint32(z.local,true)!==0x04034b50)throw Error('Workbook entry is too large or malformed.');
      const start=z.local+30+view.getUint16(z.local+26,true)+view.getUint16(z.local+28,true);
      if(start+z.compressed>len)throw Error('Truncated workbook entry.');
      const data=new Uint8Array(buffer,start,z.compressed);
      if(z.method===0)return guardXML(decoder.decode(data));
      if(z.method!==8||typeof DecompressionStream==='undefined')throw Error('This browser cannot expand the workbook. Export the sheet as CSV or use a recent browser.');
      let stream;try{stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));}
      catch{throw Error('This browser does not support raw ZIP compression. Try CSV or a recent browser.');}
      const reader=stream.getReader(),chunks=[];let total=0;
      try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;
        if(total>MAX_XML||total>z.size)throw Error('Workbook expands beyond its declared size.');chunks.push(value);}
      }catch(e){await reader.cancel();throw e;}
      if(total!==z.size)throw Error('Workbook entry size mismatch.');
      const out=new Uint8Array(total);let p=0;for(const c of chunks){out.set(c,p);p+=c.length;}
      return guardXML(decoder.decode(out));
    };
  }
  function normalizeTarget(target){
    const path=target.startsWith('/')?target.slice(1):'xl/'+target,parts=[];
    for(const p of path.split('/')){if(p==='..')parts.pop();else if(p&&p!=='.')parts.push(p);}
    const out=parts.join('/');if(!out.startsWith('xl/'))throw Error('Unsupported sheet relationship.');return out;
  }
  async function openXLSX(buffer){
    const unzip=await zipEntries(buffer),[workbook,rels,sharedXml]=await Promise.all([unzip('xl/workbook.xml'),unzip('xl/_rels/workbook.xml.rels'),unzip('xl/sharedStrings.xml',true)]);
    const sheets=tags(workbook,'sheet'),names=sheets.map(x=>x.attrs.name),relationships=tags(rels,'Relationship');
    const strings=tags(sharedXml,'si').map(v=>textTags(v.body,'t'));
    async function readSheet(sheetName=''){
      const sheet=sheetName?sheets.find(x=>x.attrs.name===sheetName):sheets[0];
      if(!sheet)throw Error('Excel sheet not found: '+sheetName);
      const relId=sheet.attrs['r:id']??Object.entries(sheet.attrs).find(([k])=>k.endsWith(':id'))?.[1];
      const r=relationships.find(t=>t.attrs.Id===relId);
      if(!r||!r.attrs.Target||r.attrs.TargetMode==='External')throw Error('Worksheet relationship not found.');
      const xml=await unzip(normalizeTarget(r.attrs.Target)),rows=[];let cellCount=0;
      // Stream the regular expression matches rather than keeping all cells in memory.
      const cellRE=/<(?:[\w.-]+:)?c(?=[\s/>])([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:[\w.-]+:)?c\s*>)/g;
      for(const m of xml.matchAll(cellRE)){
        const a=attrs(m[1]),addr=/^([A-Z]+)(\d+)$/.exec(a.r||'');if(!addr)continue;
        const row=Number(addr[2])-1,col=colIndex(addr[1]),body=m[2]??'';
        if(row<0||row>=1_048_576||col>=16384)throw Error('Excel cell address exceeds worksheet limits.');
        let value=textTags(body,'v');
        if(a.t==='s'){if(!/^\d+$/.test(value)||strings[Number(value)]===undefined)throw Error('Invalid shared string '+a.r);value=strings[Number(value)];}
        else if(a.t==='inlineStr')value=textTags(body,'t');
        else if(a.t==='e')value='#EXCEL_ERROR:'+value;
        else if(!value&&/<(?:[\w.-]+:)?f(?=[\s/>])/.test(body))value='#FORMULA_NOT_CACHED';
        if(trim(value)){if(++cellCount>MAX_CELLS)throw Error('A workbook exceeds the 2 million populated-cell limit.');(rows[row]??=[])[col]=value;}
      }
      return {rows,sheet:sheet.attrs.name,sheets:names};
    }
    return {sheets:names,readSheet};
  }
  async function readXLSX(buffer,sheetName=''){
    return (await openXLSX(buffer)).readSheet(sheetName);
  }
  // Read multiple sheets without repeatedly opening the same ZIP or decoding
  // its shared-string table. Keep only the required sheets in memory.
  async function readWorkbook(file,required,optional=[]){
    const name=file?.name||'input';
    try{
      if(!file||file.size>MAX_FILE||!/\.xlsx$/i.test(name))throw Error('Choose an XLSX file no larger than 30 MB.');
      const book=await openXLSX(await file.arrayBuffer()),out={};
      for(const sheet of [...required,...optional.filter(s=>book.sheets.includes(s))]){
        out[sheet]=(await book.readSheet(sheet)).rows;
      }
      return out;
    }catch(error){throw Error(name+': '+error.message);}
  }
  async function readFile(file,sheet=''){
    if(!file||file.size>MAX_FILE)throw Error('Choose a file no larger than 30 MB.');
    const name=file.name||'input';
    try{
      if(/\.xlsx$/i.test(name))return (await readXLSX(await file.arrayBuffer(),sheet)).rows;
      if(/\.(csv|tsv)$/i.test(name))return parseCSV(await file.text(),/\.tsv$/i.test(name)?'\t':',');
      throw Error('Choose .xlsx, .csv or .tsv files.');
    }catch(error){throw Error(name+': '+error.message);}
  }
  function readPrediction(rows,{headerRow=1,modelColumn='',name='Prediction'}={}){
    const header=rows[headerRow-1]||[],columns=[];
    for(let i=0;i<header.length;i++)if(trim(header[i]))columns.push([i,trim(header[i])]);
    const names=columns.map(x=>x[1]);if(!columns.length||new Set(names).size!==names.length)throw Error(name+': missing or duplicated column headers.');
    const idCol=modelColumn?columns.find(x=>x[1]===modelColumn)?.[0]:columns.find(x=>['model','model_id'].includes(x[1].toLowerCase()))?.[0];
    if(modelColumn&&idCol===undefined)throw Error(name+': model ID column not found.');
    const sensors=columns.filter(x=>x[0]!==idCol),ids=[],values=sensors.map(()=>[]);
    if(!sensors.length)throw Error(name+': no sensor columns.');
    let last=headerRow-1;
    const usedRows=[];
    for(let i=headerRow;i<rows.length;i++)if(columns.some(([c])=>trim(rows[i]?.[c]))){last=i;usedRows.push(i);}
    if(last<headerRow)throw Error(name+': no model predictions.');
    if(usedRows.length!==last-headerRow+1)throw Error(name+': an empty row occurs inside the prediction table.');
    if(usedRows.length*sensors.length>MAX_CELLS)throw Error('Too many prediction cells.');
    for(const rowIndex of usedRows){
      const row=rows[rowIndex]||[],id=idCol===undefined?String(ids.length+1):trim(row[idCol]);
      if(!id)throw Error(name+': missing model ID on row '+(rowIndex+1));
      ids.push(id);
      sensors.forEach(([c,s],j)=>values[j].push(num(row[c],name+' row '+(rowIndex+1)+' / '+s)));
    }
    if(new Set(ids).size!==ids.length)throw Error(name+': duplicate model IDs.');
    return {sensors:sensors.map(x=>x[1]),ids,values,name};
  }
  function readUncertainty(rows,sensors,options={}){
    let keys=headerMap(rows[0],'Uncertainty table',false);
    let format=options.format||'auto';
    const has=(...x)=>x.every(k=>keys.has(k));
    if(format==='auto')format=has('sensor','role','distribution','a','b')?'components':has('sensor','width')?'widths':'legacy';
    const byName=new Map(sensors.map(s=>[s,{components:[]} ])),types=new Map();
    if(format==='components'||format==='widths'){
      keys=headerMap(rows[0],'Uncertainty table');
      const required=format==='components'?['sensor','role','distribution','a','b']:['sensor','width'];
      if(!has(...required))throw Error('Uncertainty table requires '+required.join(', ')+'.');
      for(let i=1;i<rows.length;i++){
        const row=rows[i];if(!row||!row.some(v=>trim(v)))continue;
        const get=k=>trim(row[keys.get(k)]),s=get('sensor'),u=byName.get(s);
        if(!u)throw Error('Unknown sensor '+s+' in uncertainty row '+(i+1)+'.');
        const typ=get('sensor_type');
        if(typ&&types.has(s)&&types.get(s)!==typ)throw Error('Conflicting sensor types: '+s);
        if(typ)types.set(s,typ);
        if(format==='widths'){
          if(u.width!==undefined)throw Error('Duplicate width for '+s);
          u.width=num(get('width'),s+' width');if(u.width<0)throw Error('Negative uncertainty width for '+s);
        }else{
          const role=get('role').toLowerCase(),dist=get('distribution').toLowerCase(),a=num(get('a'),s),b=num(get('b'),s);
          u.components.push({role,distribution:dist==='gaussian'?'normal':dist,a,b});
        }
      }
    }else if(format==='legacy'){
      const columnIds=options.block?columnRange(options.block):sensors.map((_,i)=>i);
      if(columnIds.length!==sensors.length)throw Error('Legacy uncertainty column block must have '+sensors.length+' columns.');
      const regimes=[['model','uniform',options.modelRows??'6:13'],['measurement','uniform',options.measurementRows??'14:17'],
        ['model','normal',options.modelNormalRows],['measurement','normal',options.measurementNormalRows]];
      for(const [j,s] of sensors.entries()){
        const c=columnIds[j],u=byName.get(s);
        for(const [role,distribution,spec] of regimes){
          const rs=rowRange(spec);
          for(let i=0;i<rs.length;i+=2){
            const a=trim(rows[rs[i]]?.[c]),b=trim(rows[rs[i+1]]?.[c]);
            if(!a&&!b)continue;
            u.components.push({role,distribution,a:num(a,s+' row '+(rs[i]+1)),b:num(b,s+' row '+(rs[i+1]+1))});
          }
        }
      }
    }
    if(!['components','widths','legacy'].includes(format))throw Error('Unknown uncertainty format: '+format+'.');
    for(const [s,u] of byName)if(u.width===undefined&&!u.components.length)throw Error('Missing uncertainty for '+s+'. Check table format and row ranges.');
    return {byName,types};
  }
  function readTypes(rows,sensors,caseCount){
    let out=[],maxCases=0;
    for(let r=1;r<rows.length;r++){
      if(!trim(rows[r]?.[0]))continue;
      const type=trim(rows[r][0]),n=num(rows[r][1],'Parameter count row '+(r+1));
      if(!Number.isInteger(n)||n<0||n>sensors.length)throw Error('Invalid sensor-type count.');
      if(out.length+n>sensors.length)throw Error('Parameter file specifies too many sensors.');
      out.push(...Array(n).fill(type));
      if(trim(rows[r][2])){const l=num(rows[r][2],'Parameter load-test count');if(!Number.isInteger(l)||l<1)throw Error('Invalid load-test count.');maxCases=Math.max(maxCases,l);}
    }
    if(out.length!==sensors.length||(maxCases&&maxCases!==caseCount))throw Error('Parameter file sensor or load-test totals do not match prediction files.');
    return new Map(sensors.map((s,i)=>[s,out[i]]));
  }
  function align(predictions,uncertainties,typeMap=new Map()){
    if(!predictions.length||predictions.length!==uncertainties.length)throw Error('Prediction and uncertainty file counts do not match.');
    const {sensors,ids}=predictions[0],types=sensors.map(s=>typeMap.get(s)||'');
    const unique=new Set(predictions.map(p=>p.name));if(unique.size!==predictions.length)throw Error('Use distinct load-case filenames.');
    if(predictions.length*sensors.length*ids.length>MAX_CELLS)throw Error('Use at most 2 million model prediction cells across tests.');
    const cases=predictions.map((p,i)=>{
      const si=new Map(p.sensors.map((x,j)=>[x,j])),mi=new Map(p.ids.map((x,j)=>[x,j])),u=uncertainties[i];
      if(si.size!==sensors.length||mi.size!==ids.length||sensors.some(x=>!si.has(x))||ids.some(x=>!mi.has(x)))throw Error(p.name+': sensor labels and model IDs must match the first prediction file.');
      for(const [j,s] of sensors.entries()){
        const t=u.types.get(s);if(t&&types[j]&&types[j]!==t)throw Error('Conflicting sensor type: '+s);if(t)types[j]=t;
      }
      return {name:p.name,values:sensors.map(s=>ids.map(id=>p.values[si.get(s)][mi.get(id)])),uncertainties:sensors.map(s=>u.byName.get(s))};
    });
    return {sensors,ids,types,cases};
  }
  const api={parseCSV,csv,num,table,readFile,readXLSX,readWorkbook,readPrediction,readUncertainty,readTypes,align,columnRange,rowRange};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.SensorPlacementIO=api;
})(globalThis);
