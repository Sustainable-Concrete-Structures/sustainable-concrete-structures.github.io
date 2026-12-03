---
layout: page
title: Publications
permalink: /publications/
nav: true
nav_order: 3
description: Journal articles by Numa Bertola, including work from earlier appointments.
---

<p><a href="https://scholar.google.com/citations?user=tbWJkVsAAAAJ">Google Scholar</a> · <a href="{{ '/research/' | relative_url }}">Projects</a> · <a href="{{ '/research-themes/' | relative_url }}">Research themes</a></p>
<label for="paper-search">Search by title, author, journal or year</label><br>
<input id="paper-search" type="search" style="width:100%;padding:.5rem" placeholder="e.g. load testing">
<p role="status" id="result-count"></p>
<div id="journal-list">
{% assign papers = site.data.lab_research.papers %}
{% assign years = papers | map: 'year' | uniq | sort | reverse %}
{% for year in years %}
<section data-year="{{ year }}" aria-labelledby="year-{{ year }}">
  <h2 id="year-{{ year }}">{{ year }}</h2>
  {% assign year_papers = papers | where: 'year', year %}
  {% for paper in year_papers %}{% include lab_paper_row.html %}{% endfor %}
</section>
{% endfor %}
</div>
<script>
(() => {
  const input = document.getElementById('paper-search');
  function normalise(text) {
    return text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
      .replace(/([a-z0-9]):(?=[a-z0-9])/g, '$1')
      .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }
  const sections = Array.from(document.querySelectorAll('#journal-list [data-year]'), section => ({
    section,
    rows: Array.from(section.querySelectorAll('article'), row => ({row, text: normalise(row.textContent)})),
  }));
  function filter() {
    const terms = normalise(input.value).split(' ').filter(Boolean);
    let count = 0;
    for (const {section, rows} of sections) {
      let matches = 0;
      for (const {row, text} of rows) {
        row.hidden = !terms.every(term => text.includes(term));
        if (!row.hidden) matches++;
      }
      section.hidden = matches === 0;
      count += matches;
    }
    document.getElementById('result-count').textContent = count + (count === 1 ? ' publication' : ' publications');
  }
  input.addEventListener('input', filter);
  filter();
})();
</script>

## Recent journal articles by group members


This list looks up the latest journal articles indexed under the ORCID IDs on the People page. It can include work from earlier appointments.

{% assign people_page = site.pages | where: 'permalink', '/people/' | first %}
<div id="member-works">
{% for group in people_page.member_groups %}
{% for member in group.members %}{% if member.orcid %}
<a data-member-orcid="{{ member.orcid | escape }}" href="https://orcid.org/{{ member.orcid | escape }}">{{ member.name | escape }}</a><br>
{% endif %}{% endfor %}
{% endfor %}
<button id="refresh-works" type="button" hidden>Load recent publications</button>
<noscript><p>Enable JavaScript to look up recent publications, or open an ORCID profile above.</p></noscript>
<p role="status" id="works-status"></p>
<div id="recent-works"></div>
</div>

<script>
(() => {
  const button = document.getElementById('refresh-works');
  const list = document.getElementById('recent-works');
  const status = document.getElementById('works-status');
  const members = Array.from(document.querySelectorAll('[data-member-orcid]'));
  if (!members.length) {
    status.textContent = 'No ORCID profiles are currently configured for this list.';
    return;
  }
  button.hidden = false;
  async function loadMember(member) {
    const query = new URLSearchParams({filter: 'orcid:' + member.dataset.memberOrcid + ',type:journal-article', sort: 'published', order: 'desc', rows: '10', select: 'DOI,title,container-title,published'});
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch('https://api.crossref.org/works?' + query, {signal: controller.signal});
      if (!response.ok) throw new Error('Crossref request failed');
      const items = (await response.json()).message?.items;
      if (!Array.isArray(items)) throw new Error('Invalid Crossref response');
      return items;
    } finally { clearTimeout(timer); }
  }
  button.addEventListener('click', async () => {
    button.disabled = true;
    status.textContent = 'Loading publication records from Crossref…';
    try {
      const results = await Promise.allSettled(members.map(loadMember));
      const available = results.filter(result => result.status === 'fulfilled');
      if (!available.length) throw new Error('No member requests succeeded');
      const unique = new Map();
      for (const result of available) {
        for (const work of result.value) {
          if (typeof work?.DOI === 'string' && typeof work.title?.[0] === 'string') unique.set(work.DOI.toLowerCase(), work);
        }
      }
      function dateKey(work) { return (work.published?.['date-parts']?.[0] || []).map(n => String(n).padStart(2, '0')).join('-'); }
      const works = Array.from(unique.values()).sort((a,b) => dateKey(b).localeCompare(dateKey(a))).slice(0,10);
      list.replaceChildren();
      let currentYear;
      let yearList;
      for (const work of works) {
        const year = dateKey(work).slice(0, 4) || 'Year unavailable';
        if (year !== currentYear) {
          const heading = document.createElement('h3');
          heading.textContent = year;
          yearList = document.createElement('ol');
          list.append(heading, yearList);
          currentYear = year;
        }
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = 'https://doi.org/' + work.DOI;
        link.textContent = work.title[0].replace(/<[^>]+>/g, '');
        item.append(link, ' · ' + (work['container-title']?.[0] || 'Journal article') + (year === 'Year unavailable' ? '' : ' (' + year + ')'));
        yearList.appendChild(item);
      }
      status.textContent = works.length + (works.length === 1 ? ' recent article found.' : ' recent articles found.') + (available.length < members.length ? ' Some records are unavailable. The ORCID links above provide another way to view them.' : '');
    } catch {
      status.textContent = 'Publication lookup is unavailable. Open a member’s ORCID profile above.' + (list.childElementCount ? ' Previous results remain below.' : '');
    }
    finally { button.disabled = false; }
  });
})();
</script>
