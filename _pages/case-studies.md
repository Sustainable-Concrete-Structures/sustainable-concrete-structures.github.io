---
layout: page
title: Case Studies
permalink: /case-studies/
nav: true
nav_order: 4
description: Field applications of structural monitoring, bridge design and UHPFRC strengthening.
---

{% assign cases = site.pages | where_exp: "item", "item.case_order != nil" | sort: "case_order" %}
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:1rem">
{% for item in cases %}
  <article style="padding:1rem;border:1px solid #84939788;border-radius:.35rem">
    <small>{{ item.description | escape }}</small>
    <h2 style="font-size:1.3rem;margin:.35rem 0"><a href="{{ item.url | relative_url }}">{{ item.title | escape }}</a></h2>
    <p style="margin:0">{{ item.case_summary | escape }}</p>
  </article>
{% endfor %}
</div>
