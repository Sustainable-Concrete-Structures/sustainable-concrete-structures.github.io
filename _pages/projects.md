---
layout: page
title: Projects
permalink: /projects/
nav: true
nav_order: 1
description: Select a research project to explore its papers, applets and open data.
---

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:1rem">
{% for project in site.data.lab_research.projects %}
<div id="{{ project.slug }}" style="padding:1rem;border:1px solid #84939788;border-radius:.35rem"><a style="display:block;text-decoration:none" href="{{ '/projects/' | relative_url }}{{ project.slug }}/"><strong style="font-size:1.2rem">{{ project.name | escape }} →</strong><span style="display:block;color:var(--global-text-color);margin-top:.35rem">{{ project.description | escape }}</span></a>
{% if project.slug == 'flore' %}<p><a href="https://flore.epfl.ch/">Open the FLO:RE calculator at EPFL</a></p>{% endif %}
{% if project.slug == 'uhpfrc' %}<p><a href="{{ '/assets/tools/uhpfrc-assessment.html' | relative_url }}">Open the UHPFRC network assessment tool</a></p>{% endif %}
</div>
{% endfor %}
</div>
