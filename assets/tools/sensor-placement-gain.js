(function () {
  'use strict';

  const svgNamespace = 'http://www.w3.org/2000/svg';
  const bits = new Intl.NumberFormat('en', { maximumFractionDigits: 4 });

  function amount(value) {
    const formatted = bits.format(value);
    return formatted + (formatted === '1' ? ' bit' : ' bits');
  }

  function node(name, text) {
    const element = document.createElement(name);
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function svgNode(parent, name, attributes, text) {
    const element = document.createElementNS(svgNamespace, name);
    for (const [attribute, value] of Object.entries(attributes)) {
      element.setAttribute(attribute, String(value));
    }
    if (text !== undefined) element.textContent = text;
    parent.append(element);
    return element;
  }

  // The ranking table and this chart share the same step objects and model labels.
  window.renderSensorPlacementGain = function (container, steps, labels, budget, selectedStep = steps.length) {
    container.replaceChildren();
    container.append(node('h3', 'Information gained per sensor'));
    if (!steps.length) {
      container.append(node('p', 'The feasible layout distinguishes one model group and gains 0 bits.'));
      return;
    }

    const stepNumber = Math.max(0, Math.min(steps.length, selectedStep));
    const current = steps[stepNumber - 1];
    const finalTotal = steps[steps.length - 1].total;
    const available = Math.max(1, budget, steps.length);
    const left = 34, right = 385, top = 12, bottom = 124;
    const ceiling = Math.max(1, Math.ceil(finalTotal));
    const x = count => left + (right - left) * count / available;
    const y = value => bottom - (bottom - top) * value / ceiling;

    let description = 'Before the first sensor, the layout distinguishes one group and contains 0 bits of information.';
    if (current?.existing) description = 'The existing layout provides ' + amount(current.total) + ' across ' + stepNumber + ' installed sensors.';
    else if (current) description = 'Step ' + stepNumber + ' · ' + labels[current.sensor] + ' adds ' + amount(current.gain) +
      ', bringing the layout to ' + amount(current.total) + '.';
    const summary = node('p', description);
    container.append(summary);

    const figure = node('figure');
    figure.style.cssText = 'margin:0 0 1rem;max-width:34rem';
    const caption = node('figcaption', 'Cumulative information (line) and gain per sensor (bars), in bits.' +
      (steps.some(s => s.existing) ? ' Existing sensors are shown first in input order.' : ''));
    figure.append(caption);
    const svg = svgNode(figure, 'svg', {
      viewBox: '0 0 400 162', role: 'img',
      'aria-label': 'Information gain across ' + steps.length + ' ranked sensors, ending at ' + amount(finalTotal) + '.',
      style: 'display:block;width:100%;height:auto;margin-top:.3rem;font:13px system-ui,sans-serif'
    });

    const ticks = ceiling === 1 ? [0, 0.5, 1] : [0, ceiling / 2, ceiling];
    for (const value of ticks) {
      svgNode(svg, 'line', { x1: left, x2: right, y1: y(value), y2: y(value), stroke: '#c4cfcf' });
      svgNode(svg, 'text', { x: left - 6, y: y(value) + 4, 'text-anchor': 'end', fill: '#30454c' }, bits.format(value));
    }

    const barWidth = Math.min(25, (right - left) / available * 0.65);
    for (const [index, step] of steps.entries()) {
      const bar = svgNode(svg, 'rect', {
        x: x(index + 1) - barWidth / 2, y: y(step.gain),
        width: barWidth, height: Math.max(0, bottom - y(step.gain)), fill: step.existing ? '#425779' : '#76899b'
      });
      svgNode(bar, 'title', {}, labels[step.sensor] + ' adds ' + amount(step.gain) + '.');
    }

    const points = [[x(0), y(0)], ...steps.map((step, index) => [x(index + 1), y(step.total)])];
    svgNode(svg, 'polyline', {
      points: points.map(point => point.join(',')).join(' '),
      fill: 'none', stroke: '#00655e', 'stroke-width': 2.5, 'stroke-linejoin': 'round'
    });
    svgNode(svg, 'circle', {
      cx: points[stepNumber][0], cy: points[stepNumber][1],
      r: 4, fill: '#00655e', stroke: 'white', 'stroke-width': 1.4
    });

    const interval = Math.max(1, Math.ceil(available / 4));
    const counts = new Set([0, available]);
    for (let count = interval; count + interval / 2 < available; count += interval) counts.add(count);
    for (const count of counts) {
      svgNode(svg, 'text', { x: x(count), y: bottom + 16, fill: '#30454c', 'text-anchor': 'middle' }, String(count));
    }
    svgNode(svg, 'text', { x: (left + right) / 2, y: 155, fill: '#30454c', 'text-anchor': 'middle' }, 'Installed sensors');
    container.append(figure);
  };
})();
