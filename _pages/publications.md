---
layout: page
permalink: /publications/
title: Publications
description: Selected papers on bridge assessment, strengthening and concrete reuse.
nav: true
nav_order: 3
---

<!-- _pages/publications.md -->

<!-- Bibsearch Feature -->

{% include bib_search.liquid %}

<div class="publications">

{% bibliography %}

</div>

## Recent journal articles by group members

This list looks up the latest journal articles indexed under the ORCID IDs on the People page. It can include work from earlier appointments.

{% assign people_page = site.pages | where: 'permalink', '/people/' | first %}
<div id="member-works">
{% for member in people_page.members %}{% if member.orcid %}
<a data-member-orcid="{{ member.orcid | escape }}" href="https://orcid.org/{{ member.orcid | escape }}">{{ member.name | escape }}</a><br>
{% endif %}{% endfor %}
<button id="refresh-works" type="button">Load recent publications</button>
<p role="status" id="works-status"></p>
<ol id="recent-works"></ol>
</div>

<script>
(() => {
  const button = document.getElementById('refresh-works');
  const list = document.getElementById('recent-works');
  const status = document.getElementById('works-status');
  const members = Array.from(document.querySelectorAll('[data-member-orcid]'));
  async function loadMember(member) {
    const query = new URLSearchParams({filter: 'orcid:' + member.dataset.memberOrcid + ',type:journal-article', sort: 'published', order: 'desc', rows: '10', select: 'DOI,title,container-title,published'});
    const response = await fetch('https://api.crossref.org/works?' + query, {signal: AbortSignal.timeout(20000)});
    if (!response.ok) throw new Error('Crossref request failed');
    return (await response.json()).message.items;
  }
  button.addEventListener('click', async () => {
    button.disabled = true;
    status.textContent = 'Loading publication records from Crossref…';
    try {
      const results = await Promise.allSettled(members.map(loadMember));
      const available = results.filter(result => result.status === 'fulfilled');
      const unique = new Map();
      for (const result of available) {
        for (const work of result.value) {
          if (work.DOI && work.title?.[0]) unique.set(work.DOI.toLowerCase(), work);
        }
      }
      function dateKey(work) { return (work.published?.['date-parts']?.[0] || []).map(n => String(n).padStart(2, '0')).join('-'); }
      const works = Array.from(unique.values()).sort((a,b) => dateKey(b).localeCompare(dateKey(a))).slice(0,10);
      list.replaceChildren();
      for (const work of works) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = 'https://doi.org/' + work.DOI;
        link.textContent = work.title[0].replace(/<[^>]+>/g, '');
        item.append(link, ' · ' + (work['container-title']?.[0] || 'Journal article') + ' (' + dateKey(work).slice(0,4) + ')');
        list.appendChild(item);
      }
      status.textContent = works.length + ' recent articles found.' + (available.length < members.length ? ' Some records are unavailable. The ORCID links above provide another way to view them.' : '');
    } catch { status.textContent = 'Publication lookup is unavailable. Open a member’s ORCID profile above.'; }
    finally { button.disabled = false; }
  });
})();
</script>
