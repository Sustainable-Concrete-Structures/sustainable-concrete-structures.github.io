---
layout: page
title: Projects
permalink: /research/
nav: true
nav_order: 1
description: Research projects in concrete assessment, strengthening and reuse.
---

<style>
  .lab-project-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
    gap: 1rem;
    padding: 0;
    list-style: none;
  }
  .lab-project-grid > li {
    min-width: 0;
    padding: 1rem;
    border: 1px solid #84939788;
    border-radius: .35rem;
  }
  .lab-project-link { display: block; }
  .lab-project-heading { display: flex; align-items: center; gap: .75rem; }
  .lab-project-heading img {
    width: min(6rem, 26vw);
    height: auto;
    flex: none;
    border-radius: .2rem;
  }
  .lab-project-heading :is(h3,h4) { margin: 0; font-size: 1.18rem; line-height: 1.25; }
  .lab-project-link:hover { text-decoration: none; }
  .lab-project-link:is(:hover, :focus-visible) :is(h3,h4) { text-decoration: underline; }
  .lab-project-link p { margin: .8rem 0 0; color: var(--global-text-color); }
  .lab-status-group { margin: 1.5rem 0 2rem; }
  .lab-status-group h3 { font-size: 1.35rem; }
  .lab-card-period { font-size: .94rem; }
  .lab-period-basis { display: block; }
  .lab-card-period .lab-start, .lab-card-period .lab-end { display: inline-block; }
  [data-status="upcoming"] .lab-start, [data-status="ongoing"] .lab-end,
  [data-status="completed"] .lab-end { font-weight: 650; }
  .lab-project-tool { margin: .75rem 0 0; }
  .lab-research-group { scroll-margin-top:5rem; margin:2rem 0; }
  .lab-project-funding { margin:.85rem 0 0; padding-top:.65rem; border-top:1px solid var(--global-divider-color,#acb8ba); font-size:.93rem; }
  .lab-project-credits { margin-top: 1rem; }
</style>

<p id="research-themes" class="lab-research-group"><a href="{{ '/research-themes/' | relative_url }}">Explore the laboratory’s research themes</a>.</p>
{% assign today = site.time | date: '%Y-%m-%d' %}
{% assign projects = site.data.lab_research.projects | where_exp: 'project', "project.research_type != 'theme'" | sort: 'name' %}
<section class="lab-research-group" aria-labelledby="funded-projects" data-project-statuses>
<h2 id="funded-projects">Research projects</h2>
<p>Status follows each project’s published dates or, where indicated, its funding period.</p>
<noscript><p>Status as of {{ site.time | date: '%-d %B %Y' }}.</p></noscript>
{% assign groups = 'ongoing,upcoming,completed,undated' | split: ',' %}
{% for group in groups %}
  {% capture cards %}
    {% for project in projects %}
      {% assign start_day = project.period.start %}
      {% assign end_day = project.period.end %}
      {% assign start_precision = start_day | size %}
      {% assign end_precision = end_day | size %}
      {% if start_precision == 4 %}{% assign start_day = start_day | append: '-01-01' %}{% endif %}
      {% if end_precision == 4 %}{% assign end_day = end_day | append: '-12-31' %}{% endif %}
      {% if start_day == nil %}
        {% assign status = 'undated' %}
      {% elsif today < start_day %}
        {% assign status = 'upcoming' %}
      {% elsif end_day and today > end_day %}
        {% assign status = 'completed' %}
      {% else %}
        {% assign status = 'ongoing' %}
      {% endif %}
      {% if status == group %}{% include lab_research_card.html project=project status=status order=forloop.index start=start_day end=end_day %}{% endif %}
    {% endfor %}
  {% endcapture %}
  {% assign cards = cards | strip %}
  <section class="lab-status-group" data-status-group="{{ group }}" aria-labelledby="{{ group }}-projects"{% if group == 'undated' and cards == empty %} hidden{% endif %}>
    <h3 id="{{ group }}-projects">{% if group == 'undated' %}Dates to be confirmed{% else %}{{ group | capitalize }}{% endif %}</h3>
    <ul class="lab-project-grid">{{ cards }}</ul>
    {% unless group == 'undated' %}<p data-status-empty{% unless cards == empty %} hidden{% endunless %}>No {{ group }} projects.</p>{% endunless %}
  </section>
{% endfor %}
</section>

<script src="{{ '/assets/js/research-project-status.js' | relative_url }}" defer></script>

<details class="lab-project-credits">
  <summary>Image credits</summary>
  <p>Displayed thumbnails are details of the credited photographs and figures; source-only items are listed for reference.</p>
  <ul>
    {% for project in projects %}
      {% assign thumbnail = site.data.project_thumbnails[project.slug] %}
      {% if thumbnail %}
        {% assign source = thumbnail.source %}
        {% assign first_char = source | slice: 0 %}
        {% if first_char == '/' %}{% assign source = source | relative_url %}{% endif %}
        <li><strong>{{ project.name | escape }}</strong> · <a href="{{ source | escape }}">{{ thumbnail.credit | escape }}</a>{% if thumbnail.license_url %} · <a href="{{ thumbnail.license_url | escape }}">{{ thumbnail.license | escape }}</a>{% elsif thumbnail.link_only %} · {{ thumbnail.license | default: 'Reproduction permission not confirmed' | escape }}{% endif %}</li>
      {% endif %}
    {% endfor %}
  </ul>
</details>
