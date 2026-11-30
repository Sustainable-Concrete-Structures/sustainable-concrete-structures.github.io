/* Transfer summary statistics between the two research tools in the same tab. */
window.SensorPlacementDecision = (() => {
  'use strict';

  function classify(ids, rows) {
    const known = new Set(ids);
    const insufficient = new Set();
    for (const row of rows) {
      if (row.length !== 1 || !known.has(row[0])) {
        throw Error('Enter one model ID from the matrix per row. Quote IDs containing commas.');
      }
      if (insufficient.has(row[0])) throw Error('List each model ID only once.');
      insufficient.add(row[0]);
    }
    if (!insufficient.size || insufficient.size === ids.length) {
      throw Error('Identify at least one insufficient-reserve model and leave at least one sufficient-reserve model.');
    }
    return insufficient;
  }

  function signals(partition, ids, insufficient, threshold) {
    const nBad = Array(partition.counts.length).fill(0);
    ids.forEach((id, i) => { if (insufficient.has(id)) nBad[partition.groups[i]]++; });
    let badFlags = 0;
    let goodFlags = 0;
    partition.counts.forEach((size, group) => {
      if (nBad[group] / size >= threshold) {
        badFlags += nBad[group];
        goodFlags += size - nBad[group];
      }
    });
    return {flagBad: badFlags / insufficient.size, flagGood: goodFlags / (ids.length - insufficient.size)};
  }

  function create({el, readCSV, applyLayout, addRow}) {
    let current;
    let lastModel;
    let payload;
    const boxes = ['a', 'b'].map(slot => el('decision-layout-' + slot));
    const cache = [null, null];
    const edited = [false, false];
    const badIDs = el('decision-insufficient');
    const thresholdField = el('decision-threshold');
    const priceField = el('decision-unit-price');
    const currencyField = el('decision-currency');
    const openButton = el('decision-open');
    const status = el('decision-status');
    const rows = el('decision-layout-rows');

    function selection(box) {
      return Array.from(box.querySelectorAll('input:checked'), input => Number(input.value));
    }

    function checkedLabels(box) {
      return selection(box).map(i => lastModel.labels[i]);
    }

    function getPlan(slot, bad, threshold, price) {
      const {model, bins, constraints, budget} = current;
      const indices = selection(boxes[slot]);
      const cents = indices.reduce((sum, i) => sum + constraints.cost[i], 0);
      const plan = slot === 0 ? 'A' : 'B';
      if (indices.length > budget) throw Error('Layout ' + plan + ' exceeds the installed sensor limit.');
      if (constraints.cap !== null && cents > constraints.cap) throw Error('Layout ' + plan + ' exceeds the additional spending limit.');
      const installationCost = cents / 100 * price;
      if (!Number.isFinite(installationCost) || installationCost > 1e15) {
        throw Error('The converted installation cost must be within the VoI applet limit of 1,000,000,000,000,000.');
      }
      const key = indices.join(',');
      if (cache[slot]?.key !== key) cache[slot] = {key, partition:applyLayout(bins, model.ids.length, indices)};
      return {sensors:indices.map(i => model.labels[i]), installationCost,
        ...signals(cache[slot].partition, model.ids, bad, threshold)};
    }

    function update() {
      payload = null;
      openButton.disabled = true;
      rows.replaceChildren();
      el('decision-preview').hidden = true;
      if (!current) return;
      try {
        const {ids} = current.model;
        const bad = classify(ids, readCSV(badIDs.value));
        const threshold = thresholdField.value.trim() === '' ? NaN : Number(thresholdField.value) / 100;
        if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) throw Error('Enter a flag threshold from 0 to 100%.');
        const price = Number(priceField.value);
        if (!Number.isFinite(price) || price <= 0) throw Error('Enter a positive value for one placement cost unit.');
        const currency = currencyField.value;
        if (!['EUR','CHF','USD','GBP'].includes(currency)) throw Error('Choose the currency for the cost comparison.');
        const layouts = boxes.map((box, slot) => getPlan(slot, bad, threshold, price));
        if (JSON.stringify(layouts[0].sensors) === JSON.stringify(layouts[1].sensors)) throw Error('Choose different sensor locations for layouts A and B.');
        const prior = bad.size / ids.length;
        payload = {version:1, currency, prior, threshold, modelCount:ids.length, insufficientCount:bad.size, layouts};
        const amount = new Intl.NumberFormat('en', {style:'currency', currency, maximumFractionDigits:2});
        const percent = new Intl.NumberFormat('en', {style:'percent', maximumFractionDigits:1});
        layouts.forEach((layout, i) => addRow(rows, [i === 0 ? 'A' : 'B', layout.sensors.length,
          percent.format(layout.flagBad), percent.format(layout.flagGood), amount.format(layout.installationCost)]));
        status.textContent = bad.size + ' of ' + ids.length + ' models have insufficient reserve. Starting probability in the decision analysis: ' + percent.format(prior) + '.';
        el('decision-preview').hidden = false;
        openButton.disabled = false;
      } catch (error) { status.textContent = error.message; }
    }

    function setAnalysis(analysis, example) {
      const previous = lastModel ? boxes.map(checkedLabels) : null;
      const {model, constraints, steps} = analysis;
      current = analysis;
      cache.fill(null);
      if (!lastModel) {
        badIDs.value = example ? 'M4\nM7\nM8' : '';
        priceField.value = example ? '1000' : '1';
        currencyField.value = 'EUR';
        thresholdField.value = '50';
      }
      el('decision-example').hidden = !example;
      const ranked = steps.map(step => step.sensor);
      const initial = [ranked, ranked.slice(0, Math.max(0, ranked.length - 1))];
      boxes.forEach((box, slot) => {
        box.replaceChildren();
        model.labels.forEach((name, i) => {
          const label = document.createElement('label');
          const input = document.createElement('input');
          input.type = 'checkbox';
          input.value = String(i);
          const role = constraints.status[i];
          input.checked = role === 'existing' || (role === 'optional' &&
            (previous && edited[slot] ? previous[slot].includes(name) : initial[slot].includes(i)));
          input.disabled = role !== 'optional';
          const suffix = role === 'existing' ? ' (existing)' : role === 'unavailable' ? ' (unavailable)' : '';
          label.append(input, ' ' + name + suffix);
          box.append(label);
        });
      });
      lastModel = model;
      el('decision-fallback').hidden = true;
      update();
    }

    function reset() {
      current = null;
      lastModel = null;
      payload = null;
      cache.fill(null);
      edited.fill(false);
    }

    boxes.forEach((box, slot) => {
      box.addEventListener('change', () => { edited[slot] = true; update(); });
      el('decision-step-' + (slot === 0 ? 'a' : 'b')).addEventListener('click', () => {
        if (!current) return;
        const count = Number(el('step').value);
        const ranked = new Set(current.steps.slice(0, count).map(step => step.sensor));
        for (const input of box.querySelectorAll('input')) {
          if (!input.disabled) input.checked = ranked.has(Number(input.value));
        }
        edited[slot] = true;
        update();
      });
    });
    [badIDs, thresholdField, priceField].forEach(field => field.addEventListener('input', update));
    currencyField.addEventListener('change', update);
    openButton.addEventListener('click', () => {
      update();
      if (!payload) return;
      try {
        const token = Array.from(window.crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2,'0')).join('');
        window.sessionStorage.setItem('scs:voi:' + token, JSON.stringify(payload));
        window.location.assign('monitoring-value-of-information.html#placement=' + token);
      } catch {
        status.textContent = 'This browser could not transfer the layouts. Open the VoI applet and enter the two rows from the table.';
        el('decision-fallback').hidden = false;
      }
    });
    return {setAnalysis, reset};
  }
  return {create};
})();
