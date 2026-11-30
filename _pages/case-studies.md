---
layout: page
title: Case Studies
permalink: /case-studies/
nav: true
nav_order: 4
description: Explore field investigations, prototypes and design studies, with links to the publications behind each case.
groups: ["Monitoring","Reuse","UHPFRC strengthening","UHPFRC new design"]
---

<nav aria-label="Case study topics">
{% for group in page.groups %}<a href="#{{ group | slugify }}">{{ group }}</a>{% unless forloop.last %} · {% endunless %}{% endfor %}
</nav>
{% assign cases = site.pages | where_exp: "item", "item.case_order != nil" | sort: "case_order" %}
{% for group in page.groups %}
<h2 id="{{ group | slugify }}" style="margin-top:2rem;scroll-margin-top:5rem">{{ group }}</h2>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:1rem">
{% for item in cases %}
  {% if item.case_groups contains group %}
  <article style="padding:1rem;border:1px solid #84939788;border-radius:.35rem">
    {% assign thumbnail = item.case_image %}{% unless thumbnail contains '://' %}{% assign thumbnail = thumbnail | relative_url %}{% endunless %}
    <a href="{{ item.url | relative_url }}" aria-label="{{ item.title | escape }}"><img src="{{ thumbnail | escape }}" alt="" loading="lazy" style="display:block;width:100%;height:10rem;object-fit:contain;background:#f7f7f7;margin-bottom:.75rem" /></a>
    <small>{{ item.description | escape }}</small>
    <h3 style="font-size:1.3rem;margin:.35rem 0"><a href="{{ item.url | relative_url }}">{{ item.title | escape }}</a></h3>
    <p style="margin:0 0 .5rem">{{ item.case_summary | escape }}</p>
    <a href="{{ item.url | relative_url }}#publications" aria-label="Publications for {{ item.title | escape }}">Publications</a>
  </article>
  {% endif %}
{% endfor %}
</div>
{% endfor %}
