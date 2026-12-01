// Jekyll groups projects on build. Keep that grouping current between deployments.
(() => {
  const root = document.querySelector('[data-project-statuses]');
  if (!root) return;
  const groups = Array.from(root.querySelectorAll('[data-status-group]'));
  const cards = Array.from(root.querySelectorAll('li[data-status]'))
    .sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));

  function statusOn(day, { start, end }) {
    if (!start) return 'undated';
    if (day < start) return 'upcoming';
    if (end && day > end) return 'completed';
    return 'ongoing';
  }

  let timer;
  function refresh() {
    const now = new Date();
    const day = now.toISOString().slice(0, 10);
    for (const card of cards) {
      const status = statusOn(day, card.dataset);
      if (status === card.dataset.status) continue;
      const destination = groups.find(group => group.dataset.statusGroup === status);
      const list = destination.querySelector('ul');
      const next = Array.from(list.children)
        .find(item => Number(item.dataset.order) > Number(card.dataset.order));
      list.insertBefore(card, next || null);
      card.dataset.status = status;
      const startLabel = card.querySelector('[data-start-label]');
      const endLabel = card.querySelector('[data-end-label]');
      if (startLabel) {
        const startedLabel = card.dataset.end ? 'Started' : 'Since';
        startLabel.textContent = status === 'upcoming' ? 'Starts' : startedLabel;
      }
      if (endLabel) endLabel.textContent = status === 'completed' ? 'Ended' : 'Ends';
    }
    for (const group of groups) {
      const filled = group.querySelector('ul').childElementCount > 0;
      const emptyMessage = group.querySelector('[data-status-empty]');
      if (emptyMessage) emptyMessage.hidden = filled;
      else group.hidden = !filled;
    }
    clearTimeout(timer);
    const nextDay = new Date(now);
    nextDay.setUTCHours(24, 0, 0, 0);
    timer = setTimeout(refresh, nextDay - now + 50);
  }

  refresh();
  window.addEventListener('pageshow', refresh);
})();
