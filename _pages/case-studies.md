---
layout: page
title: Case Studies
permalink: /case-studies/
nav: true
nav_order: 4
description: Explore laboratory research, earlier collaborative studies and engineering applications, with links to the publications behind each case.
groups: ["Monitoring","Reuse","UHPFRC strengthening","UHPFRC new design"]
---

<style>
  .lab-case-catalogue [hidden] { display: none !important; }
  .lab-case-controls {
    display: grid;
    grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr) minmax(0, 1.35fr);
    gap: .75rem;
    padding: 1rem;
    border: 1px solid var(--global-divider-color, #849397);
    border-radius: .45rem;
  }
  .lab-case-controls label { display: block; font-weight: 600; margin-bottom: .25rem; }
  .lab-case-controls :is(input, select) {
    display: block;
    width: 100%;
    min-height: 2.65rem;
    padding: .4rem .55rem;
    border: 1px solid var(--global-text-color-light, #647477);
    border-radius: .25rem;
    background: var(--global-bg-color, white);
    color: var(--global-text-color, #1d2729);
    font: inherit;
  }
  .lab-case-controls :is(input, select):focus-visible,
  .lab-case-controls button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
  .lab-case-count {
    display: flex;
    grid-column: 1 / -1;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: .25rem 1rem;
  }
  .lab-case-count p { margin: 0; }
  .lab-case-count button {
    border: 1px solid currentColor;
    border-radius: .25rem;
    background: none;
    color: inherit;
    padding: .3rem .6rem;
  }
  .lab-case-count button:disabled { opacity: .6; }
  .lab-case-group { margin: 1.75rem 0 2rem; scroll-margin-top: 5rem; }
  .lab-case-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: 1rem; }
  .lab-case-card {
    display: flex;
    flex-direction: column;
    padding: 1rem;
    border: 1px solid #84939788;
    border-radius: .35rem;
  }
  .lab-case-card img { display: block; width: 100%; height: 10rem; object-fit: contain; background: #f7f7f7; margin-bottom: .75rem; }
  .lab-case-card small { color: var(--global-text-color, #1d2729); }
  .lab-case-card h3 { font-size: 1.3rem; margin: .35rem 0; }
  .lab-case-card p { margin: 0 0 .55rem; }
  .lab-case-card footer { margin-top: auto; font-size: .9rem; }
  .lab-case-methods { padding-inline-start: 0; margin: 0 0 .65rem; list-style: none; display: flex; flex-wrap: wrap; gap: .25rem .4rem; }
  .lab-case-methods a {
    display: inline-block;
    padding: .1rem .45rem;
    border: 1px solid #84939788;
    border-radius: 1rem;
    font-size: .82rem;
    line-height: 1.45;
  }
  .lab-case-empty { margin: 1.25rem 0; }
  @media (max-width: 700px) {
    .lab-case-controls { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .lab-case-search { grid-column: 1 / -1; }
  }
  @media (max-width: 420px) {
    .lab-case-controls { grid-template-columns: minmax(0, 1fr); }
  }
</style>

<div class="lab-case-catalogue" data-case-catalogue markdown="0">
  <nav aria-label="Case study topics" data-case-jump>
    {% for group in page.groups %}<a href="#{{ group | slugify }}">{{ group | escape }}</a>{% unless forloop.last %} · {% endunless %}{% endfor %}
  </nav>

  <form class="lab-case-controls" aria-label="Filter case studies" data-case-controls hidden>
    <div class="lab-case-search">
      <label for="case-search">Search case studies</label>
      <input id="case-search" name="q" type="search" placeholder="e.g. DFOS, concrete floors, Singapore">
    </div>
    <div>
      <label for="case-topic">Research area</label>
      <select id="case-topic" name="topic">
        <option value="">All areas</option>
        {% for group in page.groups %}<option value="{{ group | slugify }}">{{ group | escape }}</option>{% endfor %}
      </select>
    </div>
    <div>
      <label for="case-method">Method</label>
      <select id="case-method" name="method">
        <option value="">All methods</option>
        {% for method in site.data.case_catalogue.methods %}<option value="{{ method[0] }}">{{ method[1] | escape }}</option>{% endfor %}
      </select>
    </div>
    <div class="lab-case-count">
      <p role="status" data-case-count></p>
      <button type="reset" data-case-reset>Clear filters</button>
    </div>
  </form>

  <p class="lab-case-empty" data-case-empty hidden>No cases match these filters. Try a broader search or clear the filters.</p>
  {% assign cases = site.pages | where_exp: "item", "item.case_order != nil" | sort: "case_order" %}
  {% for group in page.groups %}
  {% assign group_id = group | slugify %}
  <section id="{{ group_id }}" class="lab-case-group" aria-labelledby="heading-{{ group_id }}" data-case-group="{{ group_id }}">
    <h2 id="heading-{{ group_id }}">{{ group | escape }}</h2>
    <div class="lab-case-grid">
      {% for item in cases %}
        {% if item.case_groups contains group %}
          {% assign slug = item.permalink | split: '/' | last %}
          {% assign record = site.data.case_catalogue.cases[slug] %}
          {% assign method_ids = record.methods | join: ' ' %}
          {% assign thumbnail = item.case_image %}
          {% unless thumbnail contains '://' %}{% assign thumbnail = thumbnail | relative_url %}{% endunless %}
          {% assign card_url = item.url | relative_url %}
          <article class="lab-case-card" data-case-id="{{ slug | escape }}" data-case-methods="{{ method_ids | escape }}" data-case-keywords="{{ record.keywords | escape }}">
            <a href="{{ card_url }}">
              <img src="{{ thumbnail | escape }}" alt="" loading="lazy">
              <small>{{ item.description | escape }}{% if item.case_origin %}<br>{{ item.case_origin | escape }}{% endif %}</small>
              <h3>{{ item.title | escape }}</h3>
            </a>
            <p>{{ item.case_summary | escape }}</p>
            {% if record.methods %}
            <ul class="lab-case-methods" aria-label="Methods">
              {% for method_id in record.methods limit: 3 %}
                {% assign method = site.data.case_catalogue.methods | where_exp: 'entry', 'entry[0] == method_id' | first %}
                <li><a href="{{ '/case-studies/' | relative_url }}?method={{ method_id | url_encode }}">{{ method[1] | escape }}</a></li>
              {% endfor %}
            </ul>
            {% endif %}
            <footer><a href="{{ card_url }}#publications" aria-label="Publications for {{ item.title | escape }}">Publications</a></footer>
          </article>
        {% endif %}
      {% endfor %}
    </div>
  </section>
  {% endfor %}
</div>

<script src="{{ '/assets/js/case-catalogue.js' | relative_url }}?v=2" defer></script>
