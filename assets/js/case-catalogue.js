(() => {
  const root = document.querySelector('[data-case-catalogue]');
  if (!root) return;
  const form = root.querySelector('[data-case-controls]');
  const fields = ['q', 'topic', 'method', 'location'].map(name => form.elements.namedItem(name));
  const [query, topic, method, locationFilter] = fields;
  const count = root.querySelector('[data-case-count]');
  const empty = root.querySelector('[data-case-empty]');
  const reset = root.querySelector('[data-case-reset]');
  const normalise = text => text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
    .replace(/([a-z0-9]):(?=[a-z0-9])/g, '$1').replace(/[^a-z0-9]+/g, ' ').trim();
  const slug = text => normalise(text).replace(/ /g, '-');
  const methodLabels = new Map(Array.from(method.options, option => [option.value, option.textContent]));
  const groups = Array.from(root.querySelectorAll('[data-case-group]'), section => ({
    section,
    cards: Array.from(section.querySelectorAll('[data-case-id], [data-case-activity]'), card => {
      const methods = card.dataset.caseMethods.split(' ').filter(Boolean);
      return {card, isActivity: card.hasAttribute('data-case-activity'), methods, topics: card.dataset.caseTopics.split('|').map(slug), location: card.dataset.caseLocation,
        text: normalise([card.textContent, card.dataset.caseKeywords, ...methods.map(id => methodLabels.get(id)||'')].join(' '))};
    })
  }));
  function render() {
    const terms = normalise(query.value).split(' ').filter(Boolean);
    let total = 0, activityTotal = 0;
    for (const {section,cards} of groups) {
      let matches = 0;
      for (const item of cards) {
        const topicMatches = !topic.value || item.topics.includes(topic.value) || (topic.value === 'uhpfrc' && item.topics.some(value => value.startsWith('uhpfrc-')));
        const visible = topicMatches
          && (!method.value || item.methods.includes(method.value))
          && (!locationFilter.value || item.location === locationFilter.value)
          && terms.every(term => item.text.includes(term));
        item.card.hidden = !visible;
        if (visible) {
          matches++;
          if (item.isActivity) activityTotal++; else total++;
        }
      }
      section.hidden = matches === 0;
    }
    for (const collection of root.querySelectorAll('[data-case-collection]')) {
      collection.hidden = !Array.from(collection.querySelectorAll('[data-case-group]')).some(section => !section.hidden);
    }
    count.textContent = total + (total === 1 ? ' case study' : ' case studies') + (activityTotal ? ' · ' + activityTotal + (activityTotal === 1 ? ' lab test link' : ' lab test links') : '');
    empty.hidden = total + activityTotal !== 0;
    reset.disabled = !fields.some(field => field.value);
  }
  function restoreFilters() {
    const params = new URLSearchParams(location.search);
    for (const field of fields) {
      field.value = params.get(field.name) || '';
      if (field.selectedIndex === -1) field.value = '';
    }
    render();
  }
  function updateFilters() {
    render(); const url = new URL(location.href);
    for (const field of fields) {
      const value = field.value.trim();
      if (value) url.searchParams.set(field.name,value); else url.searchParams.delete(field.name);
    }
    if (url.href !== location.href) history.replaceState(history.state,'',url.href);
  }
  query.addEventListener('input',updateFilters);
  for (const field of [topic,method,locationFilter]) field.addEventListener('change',updateFilters);
  form.addEventListener('submit',event=>event.preventDefault());
  form.addEventListener('reset',event=>{event.preventDefault();for(const field of fields)field.value='';updateFilters();});
  window.addEventListener('popstate',restoreFilters);
  restoreFilters(); form.hidden=false;
})();
