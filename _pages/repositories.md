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
