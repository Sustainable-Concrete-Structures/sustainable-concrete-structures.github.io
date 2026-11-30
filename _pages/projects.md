---
layout: page
title: Projects
permalink: /projects/
nav: true
nav_order: 1
description: Select a research project to explore its papers, applets and open data.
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
  .lab-project-heading h2 { margin: 0; font-size: 1.18rem; line-height: 1.25; }
  .lab-project-link:hover { text-decoration: none; }
  .lab-project-link:is(:hover, :focus-visible) h2 { text-decoration: underline; }
  .lab-project-link p { margin: .8rem 0 0; color: var(--global-text-color); }
  .lab-project-tool { margin: .75rem 0 0; }
  .lab-project-credits { margin-top: 1rem; }
</style>

<ul class="lab-project-grid">
{% for project in site.data.lab_research.projects %}
  {% assign thumbnail = site.data.project_thumbnails[project.slug] %}
  <li id="{{ project.slug | escape }}">
    <a class="lab-project-link" href="{{ '/projects/' | relative_url }}{{ project.slug }}/" aria-labelledby="{{ project.slug | escape }}-title">
      <div class="lab-project-heading">
        {% if thumbnail %}<img src="{{ '/assets/projects/thumbnails/' | relative_url }}{{ project.slug }}.webp" width="360" height="240" loading="lazy" decoding="async" alt="{{ thumbnail.alt | escape }}">{% endif %}
        <h2 id="{{ project.slug | escape }}-title">{{ project.name | escape }} <span aria-hidden="true">→</span></h2>
      </div>
      <p>{{ project.description | escape }}</p>
    </a>
    {% if project.slug == 'flore' %}<p class="lab-project-tool"><a href="https://flore.epfl.ch/">Open the FLO:RE calculator at EPFL</a></p>{% endif %}
    {% if project.slug == 'uhpfrc' %}<p class="lab-project-tool"><a href="{{ '/assets/tools/uhpfrc-assessment.html' | relative_url }}">Open the UHPFRC network assessment tool</a></p>{% endif %}
  </li>
{% endfor %}
</ul>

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
