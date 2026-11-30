/* Use create(container, {readCSV}) once, then update(labels, rankingSteps, step, {example}).
   Reset when a new prediction dataset is loaded. Coordinates are held in browser memory. */
window.SensorPlacementMap = (() => {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const examplePositions = new Map([
    ['Midspan strain (microstrain)', [0.5, 0]],
    ['Nearby strain (microstrain)', [0.55, 0]],
    ['Support rotation (mrad)', [0, 0]],
    ['Quarter-span deflection (mm)', [0.25, 0]],
  ]);

  function element(name, text, attrs = {}) {
    const node = document.createElement(name);
    if (text !== undefined) node.textContent = text;
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  }

  function graphic(name, attrs, text) {
    const node = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function decodeCoordinates(csv, labels, readCSV) {
    const [header, ...rows] = readCSV(csv);
    if (!header || header.length !== 3 || header.map(x => x.toLowerCase()).join(',') !== 'sensor,x,y') {
      throw Error('Use the header sensor,x,y.');
    }
    const candidates = new Set(labels);
    const positions = new Map();
    for (const [index, row] of rows.entries()) {
      if (row.length !== 3) throw Error('Row ' + (index + 2) + ' needs a sensor name, x and y.');
      const [sensor, ...raw] = row;
      if (!candidates.has(sensor)) throw Error('Unrecognised sensor in row ' + (index + 2) + ': ' + sensor + '.');
      if (positions.has(sensor)) throw Error('The coordinates contain two rows for ' + sensor + '.');
      const values = raw.map(v => /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v) ? Number(v) : NaN);
      if (values.some(v => !Number.isFinite(v))) throw Error('Enter two finite coordinates in row ' + (index + 2) + '.');
      positions.set(sensor, values);
    }
    const missing = labels.filter(name => !positions.has(name));
    if (missing.length) throw Error('Missing coordinates for ' + missing.join(', ') + '.');
    return positions;
  }

  function quoteCSV(label) {
    return '"' + label.replaceAll('"', '""') + '"';
  }

  // One scale for both axes. Normalizing before subtraction also handles large coordinates.
  function projection(points) {
    const extent = Math.max(...points.flat().map(Math.abs)) || 1;
    const xs = points.map(p => p[0] / extent);
    const ys = points.map(p => p[1] / extent);
    const xmin = Math.min(...xs), xmax = Math.max(...xs), ymin = Math.min(...ys), ymax = Math.max(...ys);
    const dx = xmax - xmin, dy = ymax - ymin;
    const span = Math.max(dx / 490, dy / 170) || 1;
    return ([x, y]) => [
      300 + (x / extent - xmin - dx / 2) / span,
      114 - (y / extent - ymin - dy / 2) / span
    ];
  }

  function create(container, {readCSV}) {
    const map = element('section', undefined, {'aria-label': 'Sensor layout'});
    const title = element('h3', 'Sensor layout');
    const explanation = element('p', undefined, {class:'help'});
    const drawing = graphic('svg', {viewBox:'0 0 600 226', role:'img', 'aria-label':'Candidate and selected sensor locations'});
    drawing.style.cssText = 'display:block;width:100%;max-height:20rem;background:#f5f8f7;border:1px solid #ccd9d6;border-radius:.4rem';
    const inspector = element('label', 'Inspect location ');
    inspector.style.cssText = 'display:flex;align-items:center;flex-wrap:wrap;gap:.4rem;margin:.65rem 0';
    const locations = element('select');
    locations.style.cssText = 'max-width:100%;min-width:0';
    inspector.append(locations);
    const detail = element('p', undefined, {'aria-live':'polite'});
    const editor = element('details');
    const summary = element('summary', 'Enter or import coordinates');
    const help = element('p', 'Use one row per candidate sensor and the same length unit for x and y. Coordinates affect the drawing only.', {class:'help'});
    const upload = element('input', undefined, {type:'file', accept:'.csv,text/csv', 'aria-label':'Import sensor coordinates CSV'});
    const input = element('textarea', undefined, {rows:'5', spellcheck:'false', 'aria-label':'Sensor coordinates CSV'});
    const apply = element('button', 'Apply coordinates', {type:'button'});
    const feedback = element('p', '', {role:'status'});
    editor.append(summary, help, upload, input, apply, feedback);
    map.append(title, explanation, drawing, inspector, detail, editor);
    container.replaceChildren(map);

    let labels = [], steps = [], step = 0, positions = null, sample = false, key = '', revision = 0;
    let picked = '', datasetIsExample = false, statusBySensor = [];
    const rank = (index) => steps.slice(0, step).findIndex(s => s.sensor === index);

    function inspect() {
      picked = locations.value;
      if (!positions || !positions.has(picked)) return;
      const index = labels.indexOf(picked);
      const xy = positions.get(picked), i = rank(index);
      let status = 'Candidate at this step';
      if (statusBySensor[index] === 'unavailable') status = 'Unavailable for installation';
      else if (statusBySensor[index] === 'existing') status = 'Already installed · included in the starting layout';
      else if (i >= 0) status = 'Selected at step ' + (i + 1) + ' · gain ' + steps[i].gain.toFixed(3) + ' bits';
      detail.textContent = picked + ' · x = ' + xy[0] + ', y = ' + xy[1] + ' · ' + status + '.';
    }

    function render() {
      drawing.style.display = positions ? 'block' : 'none';
      inspector.hidden = detail.hidden = !positions;
      explanation.textContent = positions
        ? (sample ? 'Synthetic span. Coordinates are fractions of the span length. ' : 'Locations use your coordinate system. ') +
          'At step ' + step + ', numbers show selected sensors. Open circles are candidates.' +
          (statusBySensor.includes('existing') ? ' E marks an existing sensor.' : '') +
          (statusBySensor.includes('unavailable') ? ' Crosses mark unavailable locations.' : '')
        : 'Add coordinates to see the selected locations on your structure.';
      if (!positions) return;
      drawing.replaceChildren();
      const points = [...positions.values()];
      const project = projection(sample ? points.concat([[0,0], [1,0]]) : points);
      if (sample) {
        const [x1,y] = project([0,0]), [x2] = project([1,0]);
        drawing.append(graphic('line', {x1,y1:y,x2,y2:y,stroke:'#718179','stroke-width':4}));
        for (const x of [x1,x2]) {
          drawing.append(graphic('polygon', {points:`${x},${y+4} ${x-7},${y+15} ${x+7},${y+15}`,fill:'#718179'}));
        }
      }
      drawing.append(graphic('path',{d:'M20 180v30h30 M17 185l3-5 3 5 M45 207l5 3-5 3',fill:'none',stroke:'#526966'}));
      drawing.append(graphic('text',{x:17,y:172,'font-size':13,fill:'#344945'},'y'),graphic('text',{x:56,y:214,'font-size':13,fill:'#344945'},'x'));
      const ordered = labels.map((label,index)=>({label,index,chosen:rank(index)})).sort((a,b)=>a.chosen-b.chosen);
      for (const {label,index,chosen} of ordered) {
        const [cx,cy] = project(positions.get(label));
        const group = graphic('g', {});
        group.style.cursor = 'pointer';
        group.append(graphic('title',{},label));
        const availability = statusBySensor[index];
        if (availability === 'unavailable') {
          group.append(graphic('path',{d:`M${cx-6},${cy-6}l12,12 M${cx-6},${cy+6}l12,-12`,fill:'none',stroke:'#775651','stroke-width':3}));
        } else {
          const marked = chosen >= 0;
          const fill = availability === 'existing' ? '#425779' : marked ? '#006a64' : '#fff';
          group.append(graphic('circle',{cx,cy,r:marked ? 11 : 8,fill,stroke:'#214c49','stroke-width':2}));
          if (marked) group.append(graphic('text',{x:cx,y:cy+4,'text-anchor':'middle','font-size':12,'font-weight':700,fill:'#fff'},availability === 'existing' ? 'E' : String(chosen+1)));
        }
        group.addEventListener('click',()=>{locations.value=label;inspect();});
        drawing.append(group);
      }
      inspect();
    }

    function setCoordinates(csv) {
      const next = decodeCoordinates(csv, labels, readCSV);
      positions = next;
      sample = false;
      feedback.textContent = 'Coordinates loaded for ' + positions.size + ' locations.';
      render();
    }

    locations.addEventListener('change',inspect);
    input.addEventListener('input',()=>{revision++; feedback.textContent='Select Apply coordinates to update the map.';});
    apply.addEventListener('click',()=>{
      revision++;
      try {setCoordinates(input.value);} catch(e) {feedback.textContent=e.message;}
    });
    upload.addEventListener('change', async()=>{
      const file = upload.files[0];
      if (!file) return;
      const version = ++revision;
      try {
        if (file.size > 1e6) throw Error('Use a coordinate CSV under 1 MB.');
        const csv = await file.text();
        if (version !== revision) return;
        setCoordinates(csv);
        input.value = csv;
      } catch(e) {if (version === revision) feedback.textContent=e.message;}
      finally {if (version === revision) upload.value='';}
    });

    return {
      update(newLabels, newSteps, newStep, {example=false, status=[]} = {}) {
        statusBySensor = status;
        const signature = JSON.stringify(newLabels);
        labels = newLabels;
        steps = newSteps;
        step = newStep;
        if (key !== signature || datasetIsExample !== example) {
          key = signature;
          revision++;
          datasetIsExample = example;
          sample = example && labels.every(label=>examplePositions.has(label));
          positions = sample ? new Map(labels.map(label=>[label,examplePositions.get(label)])) : null;
          input.value = ['sensor,x,y', ...labels.map(label => quoteCSV(label)+','+(sample ? positions.get(label).join(',') : ','))].join('\n');
          locations.replaceChildren(...labels.map(label=>new Option(label,label)));
          picked = labels[0] || '';
          locations.value = picked;
          upload.value='';
          feedback.textContent='';
          editor.open = !sample;
        }
        render();
      },
      reset() {
        revision++;
        key='';
        labels=[];steps=[];step=0;sample=false;positions=null;picked='';
        input.value='';upload.value='';feedback.textContent='';
        locations.replaceChildren();
        render();
      }
    };
  }
  return {create};
})();
