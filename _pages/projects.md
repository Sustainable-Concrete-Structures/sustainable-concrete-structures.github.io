---
layout: page
title: Research
permalink: /research/
nav: true
nav_order: 1
description: Funded projects and research themes in concrete assessment, strengthening and reuse.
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
  .lab-project-heading h3 { margin: 0; font-size: 1.18rem; line-height: 1.25; }
  .lab-project-link:hover { text-decoration: none; }
  .lab-project-link:is(:hover, :focus-visible) h3 { text-decoration: underline; }
  .lab-project-link p { margin: .8rem 0 0; color: var(--global-text-color); }
  .lab-project-tool { margin: .75rem 0 0; }
  .lab-research-group { scroll-margin-top:5rem; margin:2rem 0; }
  .lab-project-funding { margin:.85rem 0 0; padding-top:.65rem; border-top:1px solid var(--global-divider-color,#acb8ba); font-size:.93rem; }
  .lab-project-credits { margin-top: 1rem; }
</style>

<nav aria-label="Research categories"><a href="#funded-projects">Funded projects</a> · <a href="#research-themes">Research themes</a></nav>
{% assign research_groups = 'funded,theme' | split: ',' %}
{% for group in research_groups %}
  {% assign items = site.data.lab_research.projects | where: 'research_type', group %}
  {% if group == 'funded' %}
    {% assign section_id = 'funded-projects' %}
    {% assign section_title = 'Funded projects' %}
    {% assign items = items | sort: 'name' %}
  {% else %}
    {% assign section_id = 'research-themes' %}
    {% assign section_title = 'Research themes' %}
  {% endif %}
<section class="lab-research-group" aria-labelledby="{{ section_id }}">
<h2 id="{{ section_id }}">{{ section_title }}</h2>
{% if group == 'theme' %}<p>These themes bring together publications, field studies and tools across individual grants.</p>{% endif %}
<ul class="lab-project-grid">
{% for project in items %}
  {% assign thumbnail = site.data.project_thumbnails[project.slug] %}
  <li id="{{ project.slug | escape }}">
    <a class="lab-project-link" href="{{ '/projects/' | relative_url }}{{ project.slug }}/" aria-labelledby="{{ project.slug | escape }}-title">
      <div class="lab-project-heading">
        {% if thumbnail %}<img src="{{ '/assets/projects/thumbnails/' | relative_url }}{{ project.slug }}.webp" width="360" height="240" loading="lazy" decoding="async" alt="{{ thumbnail.alt | escape }}">{% endif %}
        <h3 id="{{ project.slug | escape }}-title">{{ project.research_title | default: project.name | escape }} <span aria-hidden="true">→</span></h3>
      </div>
      {% if project.period %}{% include lab_project_period.html period=project.period compact=true %}{% endif %}
      <p>{{ project.description | escape }}</p>
    </a>
    {% if project.funding %}
    <p class="lab-project-funding">{{ project.funding.funder | escape }}<br><strong>{{ project.funding.amount | escape }}</strong> {{ project.funding.scope | escape }}</p>
    {% endif %}
    {% if project.slug == 'flore' %}<p class="lab-project-tool"><a href="https://flore.epfl.ch/">Open the FLO:RE calculator at EPFL</a></p>{% endif %}
    {% if project.slug == 'uhpfrc' %}<p class="lab-project-tool"><a href="{{ '/tools/uhpfrc-assessment/' | relative_url }}">Open the UHPFRC network assessment tool</a></p>{% endif %}
  </li>
{% endfor %}
</ul>
</section>
{% endfor %}

<details class="lab-project-credits">
  <summary>Image credits</summary>
  <p>The thumbnails are cropped from the following photographs and figures.</p>
  <ul>
    {% for project in site.data.lab_research.projects %}
      {% assign thumbnail = site.data.project_thumbnails[project.slug] %}
      {% if thumbnail %}
        {% assign source = thumbnail.source %}
        {% assign first_char = source | slice: 0 %}
        {% if first_char == '/' %}{% assign source = source | relative_url %}{% endif %}
        <li><strong>{{ project.name | escape }}</strong> · <a href="{{ source | escape }}">{{ thumbnail.credit | escape }}</a>{% if thumbnail.cc_by %} · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>{% endif %}</li>
      {% endif %}
    {% endfor %}
  </ul>
</details>
