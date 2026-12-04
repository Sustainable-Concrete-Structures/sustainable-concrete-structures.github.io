---
layout: page
title: Code & Papers
nav_title: Code & Papers
permalink: /code-and-papers/
nav: true
nav_order: 2.5
description: Source code, published papers, validation and research resources behind the laboratory's applets.
---

<link rel="stylesheet" href="{{ '/assets/tools/applet-tabs.css' | relative_url }}?v=1">
<nav class="applet-tabs" aria-label="Research tools and resources"><a href="{{ '/tools/' | relative_url }}">Interactive apps</a><a href="{{ '/code-and-papers/' | relative_url }}" aria-current="page">Code &amp; Papers</a></nav>

<p>Access the implementation, original research papers and available supplementary material for each interactive applet.</p>
<p><a href="https://github.com/Sustainable-Concrete-Structures/sustainable-concrete-structures.github.io">Lab GitHub repository</a> · <a href="{{ '/publications/' | relative_url }}">All publications</a></p>

<style>
.lab-code-group { margin:2rem 0; }
.lab-code-grid { display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:1rem; }
.lab-code-card { min-width:0;display:flex;flex-direction:column;padding:1rem;border:1px solid var(--global-divider-color,#9eaaaa);border-radius:.5rem; }
.lab-code-card h3 { font-size:1.15rem;line-height:1.35;margin:0 0 .6rem; }
.lab-code-card p { font-size:.92rem;margin:0 0 .85rem; }
.lab-code-actions { display:flex;gap:.7rem;flex-wrap:wrap;align-items:center;margin-top:auto; }
.lab-code-actions a { display:inline-block;padding:.5rem .65rem;font-weight:600;border:1px solid var(--global-theme-color,#11675c);border-radius:.35rem;text-decoration:none; }
.lab-code-actions .lab-code-primary { background:var(--global-theme-color,#11675c);color:var(--global-bg-color,#fff); }
.lab-code-actions a:hover { text-decoration:underline; }
.lab-code-actions a:focus-visible { outline:2px solid var(--global-theme-color,#11675c);outline-offset:3px; }
</style>

{% assign tools_page = site.pages | where: 'permalink', '/tools/' | first %}
{% for group in tools_page.tool_groups %}
<section class="lab-code-group" id="{{ group.id }}" aria-labelledby="code-heading-{{ group.id }}">
  <h2 id="code-heading-{{ group.id }}">{{ group.title | escape }}</h2>
  <div class="lab-code-grid">
  {% for tool in group.tools %}
    {% assign resource = nil %}
    {% for reference in tool.references %}
      {% if reference[0] == 'Code & Papers' %}{% assign resource = reference %}{% break %}{% endif %}
    {% endfor %}
    {% if resource %}
      {% assign code_url = resource[1] %}
      {% assign code_prefix = code_url | slice: 0 %}
      {% if code_prefix == '/' %}{% assign code_url = code_url | relative_url %}{% endif %}
      {% assign app_url = tool.url %}
      {% assign app_prefix = app_url | slice: 0 %}
      {% if app_prefix == '/' %}{% assign app_url = app_url | relative_url %}{% endif %}
      <article class="lab-code-card">
        <h3>{{ tool.title | escape }}</h3>
        <p>{{ tool.description | escape }}</p>
        <div class="lab-code-actions">
          <a class="lab-code-primary" href="{{ code_url | escape }}" aria-label="Code &amp; Papers: {{ tool.title | escape }}">Code &amp; Papers</a>
          <a href="{{ app_url | escape }}" aria-label="Open app: {{ tool.title | escape }}">Open app{% if tool.url contains '://' %} <span aria-hidden="true">↗</span>{% endif %}</a>
        </div>
      </article>
    {% endif %}
  {% endfor %}
  </div>
</section>
{% endfor %}
