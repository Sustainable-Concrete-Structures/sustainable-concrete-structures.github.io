---
layout: page
title: Tools & Data
permalink: /tools/
redirect_from: /repositories/
nav: true
nav_order: 2
description: Interactive results and research code.
---

## Bridge carbon calculator

Figure 4c compares two Swiss highway overpasses of similar size and function. For each square metre of deck, the replacement project accounted for **1,085 kg CO₂e** and the UHPFRC strengthening project for **179.8 kg CO₂e**. Choose an area to see what these two intensities imply at the same scale.

<div id="overpass-calculator" style="padding:1.25rem;border:1px solid currentColor;border-radius:8px;margin:1.5rem 0">
<label for="deck-area"><strong>Deck area (m²)</strong></label>
<input id="deck-area" type="number" min="0.01" max="10000000" step="any" value="1" required style="margin:.4rem;padding:.3rem;width:9rem;color:inherit;background:transparent;border:1px solid currentColor;border-radius:4px">
<button id="unit-area" type="button">Reset to 1 m²</button>
<div aria-live="polite" id="carbon-output">
<p>Replacement <strong id="new-total">1,085 kg CO₂e</strong></p>
<div aria-hidden="true" style="height:12px;background:#697985;width:100%;border-radius:2px"></div>
<p>UHPFRC strengthening <strong id="strength-total">179.8 kg CO₂e</strong></p>
<div aria-hidden="true" style="height:12px;background:#218773;width:16.57%;border-radius:2px"></div>
<p id="carbon-saving"><strong>905.2 kg CO₂e saved (83.4%)</strong></p>
</div>
<p id="area-error" role="status"></p>
<button type="button" id="carbon-export">Download scenario as CSV</button>
</div>

The area scales both project totals linearly. The percentage difference stays constant. These intensities come from two completed projects. A site-specific assessment would require its own material quantities and construction assumptions.

[Paper, source data and supplementary code](https://doi.org/10.1038/s41467-026-69103-x) · [Lab GitHub](https://github.com/Sustainable-Concrete-Structures)

<script>
(() => {
  const areaInput = document.getElementById('deck-area');
  const download = document.getElementById('carbon-export');
  const format = new Intl.NumberFormat('en-GB', {maximumFractionDigits: 2});
  const replacement = 1085;
  const strengthening = 179.8;
  function update() {
    const area = areaInput.valueAsNumber;
    const valid = areaInput.validity.valid && Number.isFinite(area);
    document.getElementById('carbon-output').hidden = !valid;
    download.disabled = !valid;
    document.getElementById('area-error').textContent = valid ? '' : 'Enter a deck area between 0.01 and 10,000,000 m².';
    if (!valid) return;
    document.getElementById('new-total').textContent = format.format(area * replacement) + ' kg CO₂e';
    document.getElementById('strength-total').textContent = format.format(area * strengthening) + ' kg CO₂e';
    document.getElementById('carbon-saving').textContent = format.format(area * (replacement - strengthening)) + ' kg CO₂e saved (83.4%)';
  }
  areaInput.addEventListener('input', update);
  document.getElementById('unit-area').addEventListener('click', () => { areaInput.value = 1; update(); });
  download.addEventListener('click', () => {
    if (!areaInput.validity.valid) return;
    const area = areaInput.valueAsNumber;
    const rows = [['scenario','area_m2','intensity_kgCO2e_per_m2','total_kgCO2e','source_doi'], ...[['replacement',replacement],['UHPFRC strengthening',strengthening]].map(([name,rate]) => [name,area,rate,Number((area * rate).toFixed(4)),'10.1038/s41467-026-69103-x'])];
    const url = URL.createObjectURL(new Blob([rows.map(row => row.join(',')).join('\n')], {type:'text/csv;charset=utf-8'}));
    const link = document.createElement('a'); link.href = url; link.download = 'overpass-carbon-scenario.csv'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  update();
})();
</script>

## DFOS strain profile viewer

Plot a measured longitudinal strain profile from a local CSV. Use two columns headed `position_m` and `strain_ue`, with position in metres and strain in microstrain. One file represents one girder and load case. Load a second file to compare profiles with the same position origin. Files are processed in your browser.

<div id="dfos-viewer" style="border:1px solid currentColor;border-radius:8px;padding:1.25rem">
<label for="profile-a"><strong>Profile A</strong></label> <input type="file" id="profile-a" accept=".csv,text/csv"><br>
<label for="profile-b"><strong>Profile B</strong></label> <input type="file" id="profile-b" accept=".csv,text/csv">
<p id="dfos-status" role="status">Choose a CSV to plot its measured values.</p>
<canvas id="strain-plot" width="960" height="440" hidden style="width:100%;height:auto" aria-label="Longitudinal measured strain profiles"></canvas>
<p id="dfos-legend"></p>
</div>

[Read the bridge monitoring methodology](https://doi.org/10.1177/14759217251384701)

<script>
(() => {
  const canvas = document.getElementById('strain-plot');
  const status = document.getElementById('dfos-status');
  const legend = document.getElementById('dfos-legend');
  const profiles = [null, null];
  const colors = ['#156595', '#a44c20'];
  function parse(text) {
    const lines = text.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
    const delimiter = lines[0].includes(';') ? ';' : ',';
    const fields = lines.shift().trim().split(delimiter).map(v => v.trim());
    const x = fields.indexOf('position_m'), y = fields.indexOf('strain_ue');
    if (x < 0 || y < 0) throw Error('The header must include position_m and strain_ue.');
    const points = [];
    for (const [i, line] of lines.entries()) {
      if (!line.trim()) continue;
      const cells = line.split(delimiter).map(v => v.trim());
      if (!cells[x] || !cells[y] || !Number.isFinite(Number(cells[x])) || !Number.isFinite(Number(cells[y]))) throw Error('Check the numeric values on line ' + (i+2) + '.');
      points.push([Number(cells[x]), Number(cells[y])]);
    }
    if (points.length < 2) throw Error('At least two observations are required.');
    return points.sort((a,b) => a[0]-b[0]);
  }
  function draw() {
    const active = profiles.filter(Boolean);
    canvas.hidden = !active.length;
    legend.textContent = profiles.map((p,i) => p ? (i ? 'B (orange) · ' : 'A (blue) · ') + p.name + ' · ' + p.points.length + ' points' : '').filter(Boolean).join(' | ');
    if (!active.length) return;
    let xmin=Infinity, xmax=-Infinity, ymin=Infinity, ymax=-Infinity;
    for (const p of active) for (const [x,y] of p.points) { xmin=Math.min(xmin,x); xmax=Math.max(xmax,x); ymin=Math.min(ymin,y); ymax=Math.max(ymax,y); }
    if (xmin === xmax) { xmin-=0.5; xmax+=0.5; }
    if (ymin === ymax) { ymin-=1; ymax+=1; }
    const ctx = canvas.getContext('2d'), left=90, right=915, top=32, bottom=365;
    const X = x => left + (x-xmin)/(xmax-xmin)*(right-left);
    const Y = y => bottom - (y-ymin)/(ymax-ymin)*(bottom-top);
    ctx.fillStyle='#fff'; ctx.fillRect(0,0,canvas.width,canvas.height);ctx.font='16px system-ui'; ctx.lineWidth=1;
    for (let i=0;i<=5;i++) {
      const f=i/5, x=left+(right-left)*f, y=bottom-(bottom-top)*f;
      ctx.strokeStyle='#d3d8db';ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();
      ctx.fillStyle='#26363f';ctx.textAlign='right';ctx.fillText(Number((ymin+(ymax-ymin)*f).toPrecision(4)),left-8,y+5);
      ctx.textAlign='center';ctx.fillText(Number((xmin+(xmax-xmin)*f).toPrecision(4)),x,bottom+26);
    }
    ctx.fillText('Position along girder (m)',(left+right)/2,bottom+57);ctx.textAlign='left';ctx.fillText('Strain (µε)',10,20);
    profiles.forEach((p,i) => { if(!p)return;ctx.strokeStyle=colors[i];ctx.lineWidth=2;ctx.setLineDash(i?[7,3]:[]);ctx.beginPath();p.points.forEach(([x,y],j) => { if(j)ctx.lineTo(X(x),Y(y));else ctx.moveTo(X(x),Y(y)); });ctx.stroke();ctx.setLineDash([]); });
  }
  ['profile-a','profile-b'].forEach((id,i) => {
    const input=document.getElementById(id);
    input.addEventListener('change', async () => {
      const file=input.files[0];profiles[i]=null;draw();if(!file)return;
      try { if(file.size>10000000)throw Error('Choose a file smaller than 10 MB.');const points=parse(await file.text());if(input.files[0]!==file)return;profiles[i]={name:file.name,points};draw();status.textContent='Profiles share the same position and strain axes.'; }
      catch(err){if(input.files[0]===file)status.textContent=err.message;}
    });
  });
})();
</script>
