---
layout: page
title: Case Studies
nav_title: Cases
permalink: /case-studies/
nav: true
nav_order: 4
og_image: /assets/research/regenerative-engineering-framework.webp
description: Results, assumptions and methods from current laboratory research, earlier collaborations and engineering applications.
groups: ["Monitoring","UHPFRC","UHPFRC strengthening","UHPFRC new design","Reuse","Lab activity"]
---

<style>
  .lab-case-catalogue [hidden] { display: none !important; }
  .lab-case-controls {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) repeat(3, minmax(0, 1fr));
    gap: .75rem;
    padding: 1rem;
    border: 1px solid var(--global-divider-color, #849397);
    border-radius: .45rem;
  }
  .lab-case-controls label { display: block; font-weight: 600; margin-bottom: .25rem; }
  .lab-case-controls :is(input, select) {
    display: block; width: 100%; min-height: 2.65rem; padding: .4rem .55rem;
    border: 1px solid var(--global-text-color-light, #647477); border-radius: .25rem;
    background: var(--global-bg-color, white); color: var(--global-text-color, #1d2729); font: inherit;
  }
  .lab-case-controls :is(input, select):focus-visible, .lab-case-controls button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
  .lab-case-count { display: flex; grid-column: 1 / -1; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: .25rem 1rem; }
  .lab-case-count p { margin: 0; }
  .lab-case-count button { border: 1px solid currentColor; border-radius: .25rem; background: none; color: inherit; padding: .3rem .6rem; }
  .lab-case-count button:disabled { opacity: .6; }
  .lab-case-collection { margin: 2rem 0; }
  .lab-case-group { margin: 1.75rem 0 2rem; scroll-margin-top: 2rem; }
  .lab-case-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: 1rem; }
  .lab-case-card { display: flex; flex-direction: column; min-width: 0; padding: 1rem; border: 1px solid var(--global-divider-color, #84939788); border-radius: .45rem; }
  .lab-image-credit { display:block; font-size:.75rem; line-height:1.35; margin:.15rem 0 .5rem; overflow-wrap:anywhere; }
  .lab-case-card img, .lab-case-placeholder { display: block; width:100%; height: 10rem; object-fit: contain; background: #f7f7f7; margin-bottom: .75rem; border-radius: .25rem; }
  .lab-case-placeholder { display: grid; place-items: center; min-width: 0; padding: .9rem; background: #176b6311; color: var(--global-text-color); text-align: center; }
  .lab-case-placeholder span { font-weight: 650; max-width: 18ch; }
  .lab-case-card small { display: block; color: var(--global-text-color, #1d2729); line-height: 1.4; }
  .lab-case-card h3, .lab-case-card h4 { font-size: 1.25rem; margin: .45rem 0; }
  .lab-case-card p { margin: 0 0 .65rem; }
  .lab-case-meta { margin-bottom: .45rem; }
  .lab-case-meta span { display: block; }
  .lab-case-result { font-weight: 650; border-left: 3px solid var(--global-theme-color, #176b63); padding: .45rem 0 .45rem .65rem; line-height: 1.45; }
  .lab-case-card footer { margin-top: auto; font-size: .88rem; padding-top: .5rem; }
  .lab-case-methods, .lab-case-areas { padding-inline-start: 0; margin: 0 0 .6rem; list-style: none; display: flex; flex-wrap: wrap; gap: .3rem; }
  .lab-case-methods a, .lab-case-areas a { display: inline-block; padding: .13rem .45rem; border: 1px solid #84939788; border-radius: .9rem; font-size: .8rem; line-height: 1.4; }
  .lab-case-areas a { background: #176b6310; font-weight: 600; }
  .lab-case-empty { margin: 1.25rem 0; }
  .lab-activity-label { color: var(--global-theme-color, #176b63); font-weight: 700; font-size: .8rem; }
  @media (max-width: 800px) { .lab-case-controls { grid-template-columns: repeat(2,minmax(0,1fr)); } }
  @media (max-width: 420px) { .lab-case-controls { grid-template-columns: minmax(0,1fr); } }
</style>

<div class="lab-case-catalogue" data-case-catalogue markdown="0">
  <form class="lab-case-controls" aria-label="Filter case studies" data-case-controls hidden>
    <div class="lab-case-search"><label for="case-search">Search case studies</label><input id="case-search" name="q" type="search" placeholder="e.g. DFOS, concrete floors, Singapore"></div>
    <div><label for="case-topic">Research area</label><select id="case-topic" name="topic"><option value="">All areas</option>{% for group in page.groups %}<option value="{{ group | slugify }}">{{ group | escape }}</option>{% endfor %}</select></div>
    <div><label for="case-method">Method</label><select id="case-method" name="method"><option value="">All methods</option>{% for method in site.data.case_catalogue.methods %}<option value="{{ method[0] }}">{{ method[1] | escape }}</option>{% endfor %}</select></div>
    <div><label for="case-location">Location</label><select id="case-location" name="location"><option value="">All locations</option><option value="switzerland">Switzerland</option><option value="singapore">Singapore</option><option value="united-kingdom">United Kingdom</option><option value="united-states">United States</option><option value="australia">Australia</option><option value="design-study">Numerical study (no field site)</option></select></div>
    <div class="lab-case-count"><p role="status" data-case-count></p><button type="reset" data-case-reset>Clear filters</button></div>
  </form>
  <p class="lab-case-empty" data-case-empty hidden>No case studies or lab activities match these filters. Try a broader search or clear the filters.</p>
  {% assign cases = site.pages | where_exp: 'item', 'item.case_order != nil' | sort: 'case_order' %}
  {% assign sections = 'featured,monitoring,uhpfrc,reuse,lab-activity' | split: ',' %}
  {% for section in sections %}
    {% if section == 'monitoring' %}
    <div id="other" class="lab-case-collection" data-case-collection>
      <h2>Earlier collaborations and engineering applications</h2>
      <p>Research with colleagues at EPFL, the Singapore-ETH Centre and other institutions, along with documented engineering projects. Cases are grouped by research area and ordered by the latest published results, newest first.</p>
    {% endif %}
    <section id="{{ section }}" class="lab-case-group" aria-labelledby="heading-{{ section }}" data-case-group="{{ section }}">
      {% case section %}
        {% when 'featured' %}<h2 id="heading-{{ section }}">Featured research</h2><p>Current and recent research on bridge assessment, regeneration and structural reuse, including collaborative work.</p>
        {% when 'monitoring' %}<h3 id="heading-{{ section }}">Monitoring</h3>
        {% when 'uhpfrc' %}<h3 id="heading-{{ section }}">UHPFRC</h3>
        {% when 'reuse' %}<h3 id="heading-{{ section }}">Reuse</h3>
        {% when 'lab-activity' %}<h2 id="heading-{{ section }}">Lab activity</h2><p>Laboratory experiments, materials investigations and related testing programmes from current research and earlier collaborations.</p>
      {% endcase %}
      <div class="lab-case-grid">
      {% assign section_cases = cases %}
      {% unless section == 'featured' %}{% assign section_cases = cases | sort: 'case_result_year' | reverse %}{% endunless %}
      {% for item in section_cases %}
        {% assign slug = item.permalink | split: '/' | last %}
        {% assign details = site.data.case_details[slug] %}
        {% assign render_section = nil %}
        {% if details.featured %}
          {% assign render_section = 'featured' %}
        {% elsif item.case_groups contains 'Lab activity' %}
          {% assign render_section = 'lab-activity' %}
        {% elsif item.case_groups contains 'Monitoring' %}
          {% assign render_section = 'monitoring' %}
        {% elsif item.case_groups contains 'UHPFRC strengthening' or item.case_groups contains 'UHPFRC new design' %}
          {% assign render_section = 'uhpfrc' %}
        {% elsif item.case_groups contains 'Reuse' %}
          {% assign render_section = 'reuse' %}
        {% endif %}
        {% if section == render_section %}
          {% assign record = site.data.case_catalogue.cases[slug] %}
          {% assign method_ids = record.methods | join: ' ' %}
          {% assign topics = item.case_groups | join: '|' %}
          {% assign thumbnail = item.case_image %}
          {% unless thumbnail contains '://' %}{% assign thumbnail = thumbnail | relative_url %}{% endunless %}
          {% assign card_url = item.url | relative_url %}
          {% assign count = item.case_papers.size | plus: item.case_external.size %}
          {% assign first_paper = site.data.lab_research.papers | where: 'slug', item.case_papers.first | first %}
          {% assign first_external = item.case_external | first %}
          <article class="lab-case-card" data-case-id="{{ slug | escape }}" data-result-year="{{ item.case_result_year }}" data-case-topics="{{ topics | escape }}" data-case-methods="{{ method_ids | escape }}" data-case-location="{{ details.location | escape }}" data-case-keywords="{{ record.keywords | escape }}">
            <a href="{{ card_url }}">
              {% if details.image_policy == 'display' %}<img src="{{ thumbnail | escape }}" alt="{{ item.case_alt | escape }}" loading="lazy">
              {% elsif item.case_illustration %}<img src="{{ item.case_illustration | relative_url | escape }}" alt="{{ item.case_illustration_alt | escape }}" loading="lazy" class="lab-case-illustration">
              {% else %}<div class="lab-case-placeholder"><span>{{ details.type | escape }}</span></div>{% endif %}
              {% if section == 'featured' or section == 'lab-activity' %}<h3>{{ item.title | escape }}</h3>{% else %}<h4>{{ item.title | escape }}</h4>{% endif %}
            </a>
            {% assign omit_image_credit = false %}
            {% if details.image_policy == "display" and item.case_credit contains "Photograph supplied by Numa Bertola" and item.case_source == nil %}{% assign omit_image_credit = true %}{% endif %}
            {% unless omit_image_credit %}<small class="lab-image-credit">{% if details.image_policy != "display" and item.case_illustration %}Original schematic · Original photograph: {% else %}Image source: {% endif %}{% if item.case_source %}<a href="{{ item.case_source | escape }}">{{ item.case_credit | escape }}</a>{% else %}{{ item.case_credit | escape }}{% endif %}{% if details.image_policy != "display" %} · linked; reuse permission not confirmed{% elsif item.case_license == "CC BY 4.0" %} · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>{% elsif item.case_license == "CC BY-NC-ND 4.0" %} · <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/">CC BY-NC-ND 4.0</a> (full figure){% elsif slug == "uhpfrc-curing" %} · <a href="https://www.elsevier.com/about/policies-and-standards/copyright">Author reuse rights</a>{% endif %}</small>{% endunless %}
            <small class="lab-case-meta"><span>{% if item.case_result_kind == "project" %}Project results{% else %}Study results{% endif %}: {{ item.case_result_year }}</span><span>{{ details.place | escape }}</span>{% if details.type %}<span>{{ details.type | escape }}</span>{% endif %}</small>
            <p class="lab-case-result">{{ details.headline | escape }}</p>
            <small>{{ details.provenance | escape }}</small>
            <ul class="lab-case-areas" aria-label="Research areas">{% for topic in item.case_groups %}<li><a href="{{ '/case-studies/' | relative_url }}?topic={{ topic | slugify }}">{{ topic | escape }}</a></li>{% endfor %}</ul>
            <ul class="lab-case-methods" aria-label="Methods">{% for method_id in record.methods %}{% assign method = site.data.case_catalogue.methods | where_exp: 'entry', 'entry[0] == method_id' | first %}<li><a href="{{ '/case-studies/' | relative_url }}?method={{ method_id | url_encode }}">{{ method[1] | escape }}</a></li>{% endfor %}</ul>
            <footer>{% if first_paper %}<a href="https://doi.org/{{ first_paper.doi | escape }}">Source paper (DOI)</a>{% elsif first_external %}<a href="{{ first_external[1] | escape }}">Source record</a>{% endif %}{% if count > 1 %} · {{ count }} sources{% endif %}</footer>
          </article>
        {% endif %}
      {% endfor %}
      {% if section == 'lab-activity' %}
        {% for activity in site.data.case_catalogue.lab_activities %}
          {% assign activity_topics = activity.topics | join: '|' %}
          {% assign activity_methods = activity.methods | join: ' ' %}
          <article class="lab-case-card lab-laboratory-link" data-case-activity="{{ activity.id | escape }}" data-case-topics="{{ activity_topics | escape }}" data-case-methods="{{ activity_methods | escape }}" data-case-location="{{ activity.location | escape }}" data-case-keywords="{{ activity.keywords | escape }}">
            <a href="{{ activity.url | relative_url }}">
              <img src="{{ activity.image | relative_url }}" alt="{{ activity.alt | escape }}" loading="lazy">
              <h3>{{ activity.title | escape }}</h3>
            </a>
            <small class="lab-activity-label">Related laboratory test · {{ activity.year }}</small>
            <small class="lab-case-meta">{{ activity.place | escape }}</small>
            <p>{{ activity.summary | escape }}</p>
            <ul class="lab-case-areas" aria-label="Research areas">{% for topic in activity.topics %}<li><a href="{{ '/case-studies/' | relative_url }}?topic={{ topic | slugify }}">{{ topic | escape }}</a></li>{% endfor %}</ul>
            <ul class="lab-case-methods" aria-label="Methods">{% for method_id in activity.methods %}{% assign method = site.data.case_catalogue.methods | where_exp: 'entry', 'entry[0] == method_id' | first %}<li><a href="{{ '/case-studies/' | relative_url }}?method={{ method_id | url_encode }}">{{ method[1] | escape }}</a></li>{% endfor %}</ul>
            <footer>{% if activity.id != "brice-beam-tests" %}Image source: {{ activity.credit | escape }}{% if activity.id == "aiguillon-joint-test" %} · <a href="https://creativecommons.org/licenses/by/4.0/">Licence</a>{% endif %} · {% endif %}<a href="{{ activity.doi | escape }}">Source publication</a></footer>
          </article>
        {% endfor %}
      {% endif %}
      </div>
    </section>
    {% if section == 'reuse' %}</div>{% endif %}
  {% endfor %}
</div>
<script src="{{ '/assets/js/case-catalogue.js' | relative_url }}?v=4" defer></script>
