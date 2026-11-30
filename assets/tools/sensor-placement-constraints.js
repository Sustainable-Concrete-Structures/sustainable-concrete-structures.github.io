/* Installation costs use integer hundredths of one user-selected currency. */
window.SensorPlacementConstraints = (() => {
  'use strict';
  const roles = [['optional', 'Available'], ['existing', 'Already installed'], ['unavailable', 'Unavailable']];
  const maxCost = 1e12;

  function hundredths(text, name) {
    const value = text.trim();
    if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(value) || Number(value) > maxCost)
      throw Error('Enter a nonnegative amount up to 1 trillion with at most two decimal places for ' + name + '.');
    const [whole, fraction = ''] = value.split('.');
    return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  }

  function create(body, spending, changed) {
    let controls = new Map();
    const grid = body.closest('table');
    spending.addEventListener('input', changed);

    function sync(labels) {
      grid.hidden = false;
      const oldLabels = [...controls.keys()];
      if (labels.length === oldLabels.length && labels.every((label, i) => label === oldLabels[i])) return;
      const previous = controls;
      controls = new Map();
      body.replaceChildren();
      for (const label of labels) {
        const row = body.insertRow();
        const heading = document.createElement('th');
        heading.scope = 'row';
        heading.textContent = label;
        row.append(heading);
        const status = document.createElement('select');
        status.setAttribute('aria-label', 'Availability of ' + label);
        for (const [value, name] of roles) status.add(new Option(name, value));
        const cost = document.createElement('input');
        cost.type = 'text';
        cost.inputMode = 'decimal';
        cost.setAttribute('aria-label', 'Installation cost for ' + label);
        cost.style.width = '7rem';
        const previousControl = previous.get(label);
        status.value = previousControl ? previousControl.status.value : 'optional';
        cost.value = previousControl ? previousControl.cost.value : '1';
        cost.disabled = status.value !== 'optional';
        row.insertCell().append(status);
        row.insertCell().append(cost);
        controls.set(label, {status, cost});
        status.addEventListener('change', () => { cost.disabled = status.value !== 'optional'; changed(); });
        cost.addEventListener('input', changed);
      }
    }

    function read(labels, countLimit) {
      sync(labels);
      const cap = spending.value.trim() === '' ? null : hundredths(spending.value, 'the spending limit');
      const status = labels.map(label => controls.get(label).status.value);
      const cost = labels.map((label, i) => status[i] === 'optional'
        ? hundredths(controls.get(label).cost.value, label) : 0);
      if (status.filter(x => x === 'existing').length > countLimit)
        throw Error('The sensor limit must include every already installed location. Increase the limit or change its availability.');
      return {status, cost, cap};
    }

    function clear() {
      controls = new Map();
      spending.value = '';
      body.replaceChildren();
      grid.hidden = true;
    }
    return {read, sync, clear, markStale() { grid.hidden = true; }};
  }

  return {create};
})();
