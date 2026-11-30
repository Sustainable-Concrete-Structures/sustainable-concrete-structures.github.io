---
layout: page
title: Tools & Data
permalink: /tools/
redirect_from: /repositories/
nav: true
nav_order: 2
description: Plan bridge measurements, compare strengthening scenarios and estimate the embodied carbon of floor reuse.
tool_groups:
  - title: Monitoring and assessment
    id: monitoring
    tools:
      - title: Rank candidate sensor locations
        id: sensor-placement-for-structural-monitoring
        url: /assets/tools/sensor-placement-preview.html
        description: Rank feasible sensor locations from predicted load-test responses. Account for existing sensors, inaccessible locations and installation costs, then map the layout and check its sensitivity to uncertainty.
        references:
          - [Measurement-system design project, /projects/measurement-system-design/]
          - [Singapore Flyover case, /case-studies/singapore/]
      - title: Compare the value of monitoring plans
        id: value-of-bridge-monitoring
        url: /assets/tools/monitoring-value-of-information.html
        description: Compare acting now with one or two proposed monitoring plans. Plot net value against monitoring cost to find each plan’s break-even price.
        references:
          - [Bridge load-testing study, /papers/load-test-value/]
          - [Monitoring cost sensitivity, "/assets/tools/monitoring-value-of-information.html#cost-sensitivity"]
      - title: Plot measured fibre-optic strains
        url: "#dfos-strain-profile-viewer"
        description: Upload one or two CSV profiles of position and strain to compare the measurements along a member.
        references:
          - [Ferpècle Bridge case, /case-studies/ferpecle/]
  - title: Floor reuse
    id: floor-reuse
    tools:
      - title: Explore reclaimed-slab floor designs at EPFL
        id: flore-floor-calculator
        url: https://flore.epfl.ch/
        description: Use the original FLO:RE calculator to explore floor configurations made with reclaimed concrete elements and compare their embodied carbon.
        references:
          - ["FLO:RE project", /projects/flore/]
      - title: Calculate floor carbon from project quantities
        url: /assets/tools/reuse-floor-carbon.html
        description: Compare a floor made with reclaimed components against a reference design. Enter component quantities, emission factors and haul distances to see the estimated emissions per square metre.
        references:
          - [Reclaimed-slab floor study, /papers/cut-slab-floors/]
          - ["FLO:RE prototype", /case-studies/flore/]
  - title: Bridge strengthening
    id: bridge-strengthening
    tools:
      - title: Assess UHPFRC intervention across a bridge network
        id: uhpfrc-bridge-network-assessment
        url: /assets/tools/uhpfrc-assessment.html
        description: Compare strengthening and replacement over time. Explore the Swiss network scenarios or enter a replacement schedule to estimate carbon and cost savings.
        references:
          - [Swiss network study, /papers/swiss-bridge-network/]
      - title: Compare carbon for two overpass interventions
        url: "#bridge-carbon-calculator"
        description: Enter a deck area to scale the reported emissions from two Swiss projects, one strengthened with UHPFRC and one replaced.
        references:
          - [Swiss motorway overpasses, /case-studies/swiss-overpasses/]
---

<style>
.lab-tools-topics { display:flex; flex-wrap:wrap; gap:.5rem 1.2rem; margin:0 0 1.5rem; }
.lab-tools-group { margin:2rem 0; scroll-margin-top:5rem; }
.lab-tools-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr)); gap:1rem; }
.lab-tools-grid article { display:flex; flex-direction:column; min-width:0; border:1px solid var(--global-divider-color,#9eaaaa); border-radius:.4rem; padding:1rem; }
.lab-tools-grid h3 { font-size:1.2rem; line-height:1.35; margin:0 0 .55rem; }
.lab-tools-grid p { margin:0 0 .8rem; }
.lab-tools-grid footer { margin-top:auto; font-size:.88rem; }
.lab-tools-grid a { overflow-wrap:anywhere; }
</style>

<nav class="lab-tools-topics" aria-label="Tool categories">
{% for group in page.tool_groups %}<a href="#{{ group.id }}">{{ group.title | escape }}</a>{% endfor %}
</nav>
{% for group in page.tool_groups %}
<section id="{{ group.id }}" class="lab-tools-group" aria-labelledby="heading-{{ group.id }}">
  <h2 id="heading-{{ group.id }}">{{ group.title | escape }}</h2>
  <div class="lab-tools-grid">
  {% for tool in group.tools %}
    {% assign target = tool.url %}
    {% assign first_char = target | slice: 0 %}
    {% if first_char == '/' %}{% assign target = target | relative_url %}{% endif %}
    <article{% if tool.id %} id="{{ tool.id }}"{% endif %}>
      <h3><a href="{{ target | escape }}">{{ tool.title | escape }}</a></h3>
      <p>{{ tool.description | escape }}</p>
      <footer>{% for reference in tool.references %}<a href="{{ reference[1] | relative_url }}">{{ reference[0] | escape }}</a>{% unless forloop.last %} · {% endunless %}{% endfor %}</footer>
    </article>
  {% endfor %}
  </div>
</section>
{% endfor %}

## Bridge carbon calculator

{% capture tool %}{% include lab_overpass.md %}{% endcapture %}{{ tool | markdownify }}

## DFOS strain profile viewer

{% capture tool %}{% include lab_dfos.md %}{% endcapture %}{{ tool | markdownify }}

[Browse all publications and study tools]({{ '/publications/' | relative_url }})
