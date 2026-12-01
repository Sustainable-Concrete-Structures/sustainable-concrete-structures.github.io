(() => {
  const root = document.querySelector('[data-case-catalogue]');
  if (!root) return;

  const form = root.querySelector('[data-case-controls]');
  const fields = ['q', 'topic', 'method'].map(name => form.elements.namedItem(name));
  const [query, topic, method] = fields;
  const count = root.querySelector('[data-case-count]');
  const empty = root.querySelector('[data-case-empty]');
  const reset = root.querySelector('[data-case-reset]');

  function normalise(text) {
    return text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
      .replace(/([a-z0-9]):(?=[a-z0-9])/g, '$1')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }

  const methodLabels = new Map(Array.from(method.options, option => [option.value, option.textContent]));
  const groups = Array.from(root.querySelectorAll('[data-case-group]'), group => {
    const cards = Array.from(group.querySelectorAll('[data-case-id]'), card => {
      const methods = card.dataset.caseMethods.split(' ');
      const labels = methods.map(id => methodLabels.get(id)).join(' ');
      return {
        card,
        id: card.dataset.caseId,
        methods,
        text: normalise([card.textContent, card.dataset.caseKeywords, labels].join(' ')),
      };
    });
    return { group, topic: group.dataset.caseGroup, cards };
  });

  function render() {
    const terms = normalise(query.value).split(' ').filter(Boolean);
    const matches = new Set();
    const showUniqueCases = Boolean(terms.length || topic.value || method.value);

    for (const section of groups) {
      let hasMatches = false;
      for (const item of section.cards) {
        const visible = (!topic.value || section.topic === topic.value)
          && (!method.value || item.methods.includes(method.value))
          && terms.every(term => item.text.includes(term))
          && (!showUniqueCases || !matches.has(item.id));
        item.card.hidden = !visible;
        if (visible) {
          matches.add(item.id);
          hasMatches = true;
        }
      }
      section.group.hidden = !hasMatches;
    }

    const label = matches.size === 1 ? 'case study' : 'case studies';
    count.textContent = matches.size + ' ' + label;
    empty.hidden = matches.size !== 0;
    reset.disabled = !fields.some(field => field.value);
  }

  function restoreFilters() {
    const params = new URLSearchParams(location.search);
    for (const field of fields) {
      const value = params.get(field.name) || '';
      field.value = value;
      // A stale or unknown link may include a value that the select cannot display.
      if (field.selectedIndex === -1) field.value = '';
    }
    render();
  }

  function updateFilters() {
    render();
    const url = new URL(location.href);
    for (const field of fields) {
      const value = field.value.trim();
      if (value) url.searchParams.set(field.name, value);
      else url.searchParams.delete(field.name);
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url.href);
  }

  query.addEventListener('input', updateFilters);
  topic.addEventListener('change', updateFilters);
  method.addEventListener('change', updateFilters);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', event => {
    event.preventDefault();
    for (const field of fields) field.value = '';
    updateFilters();
  });
  window.addEventListener('popstate', restoreFilters);

  restoreFilters();
  form.hidden = false;
  root.querySelector('[data-case-jump]').hidden = true;
})();
