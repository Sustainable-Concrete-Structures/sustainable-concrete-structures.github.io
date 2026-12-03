---
layout: page
title: Tools & Data
permalink: /tools/
redirect_from: /repositories/
nav: true
nav_order: 2
description: Plan bridge measurements, compare strengthening scenarios and estimate the embodied carbon of UHPFRC mixes and reclaimed floors.
tool_groups:
  - title: Data-informed examination of existing structures
    id: monitoring
    tools:
      - title: Sensor placement and information gain
        id: sensor-placement-for-structural-monitoring
        url: /assets/tools/sensor-placement/
        description: Download editable Excel input templates or load your own Excel or CSV prediction and uncertainty files. Explore individual sensor entropy bars, cumulative joint entropy and sensor rankings in a polar bar chart across multiple load tests. Export the results and computational time.
        references:
          - [Code & Papers, /assets/tools/sensor-placement/code-and-papers.html]
          - [Measurement-system design research, /projects/measurement-system-design/]
          - [Singapore Flyover case, /case-studies/singapore/]
          - [Installation constraints and layout comparison, /assets/tools/sensor-placement-preview.html]
          - [Full Python algorithm (Excel/CSV inputs), "https://github.com/Sustainable-Concrete-Structures/sustainable-concrete-structures.github.io/tree/main/code/sensor-placement"]
          - [Algorithm validation and timings, "https://github.com/Sustainable-Concrete-Structures/sustainable-concrete-structures.github.io/tree/main/code/sensor-placement/validation"]
      - title: Error-domain model falsification (EDMF)
        id: error-domain-model-falsification
        url: /assets/tools/edmf/
        description: Identify model instances compatible with field measurements, uncertainty thresholds and multiple load tests. Explore bridge case studies and parameter identification. The predicted-information versus observed-falsification figures are available in the sensor-placement applet.
        references:
          - [Code & Papers, /assets/tools/edmf/code-and-papers.html]
          - [Excel input template, /assets/tools/edmf/EDMF-template.xlsx]
          - [Bridge case-study results, "/assets/tools/edmf/#case-studies"]
          - [Field validation (sensor placement), "/assets/tools/sensor-placement/#validation-2020"]
          - [Validation of sensor placement, /papers/validate-sensor-placement/]
          - [Source code and verification notes, "https://github.com/Sustainable-Concrete-Structures/sustainable-concrete-structures.github.io/tree/main/assets/tools/edmf"]
      - title: Compare the value of monitoring plans
        id: value-of-bridge-monitoring
        url: /assets/tools/monitoring-value-of-information.html
        description: Compare retaining or strengthening a bridge with and without monitoring. Use two layouts from the sensor-placement applet or enter test assumptions directly. The cost plot shows each plan’s break-even price.
        references:
          - [Code & Papers, /assets/tools/monitoring-value-of-information-code-and-papers.html]
          - [Start with two sensor layouts, "/assets/tools/sensor-placement-preview.html#layout-decision"]
          - [Bridge load-testing study, /papers/load-test-value/]
          - [Monitoring cost sensitivity, "/assets/tools/monitoring-value-of-information.html#cost-sensitivity"]
  - title: Regenerative strengthening of concrete bridges with UHPFRC
    id: bridge-strengthening
    tools:
      - title: Assess UHPFRC intervention across a bridge network
        id: uhpfrc-bridge-network-assessment
        url: /tools/uhpfrc-assessment/
        description: Compare strengthening and replacement over time. Explore the Swiss network scenarios or enter a replacement schedule to estimate carbon and cost savings.
        references:
          - [Code & Papers, /assets/tools/uhpfrc-assessment-code-and-papers.html]
          - [Swiss network study, /papers/swiss-bridge-network/]
      - title: Calculate the environmental impact of a UHPFRC mix
        id: uhpfrc-mix-impact
        url: /assets/tools/uhpfrc-mix/
        description: Edit material quantities and impact factors, or add constituents, to compare the global warming potential per cubic metre with a fixed reference mix.
        references:
          - [Code & Papers, /assets/tools/uhpfrc-mix/code-and-papers.html]
          - [Source code on GitHub, "https://github.com/Sustainable-Concrete-Structures/sustainable-concrete-structures.github.io/tree/main/assets/tools/uhpfrc-mix"]
  - title: Concrete reuse
    id: floor-reuse
    tools:
      - title: Explore reclaimed-slab floor designs at EPFL
        id: flore-floor-calculator
        url: https://flore.epfl.ch/
        description: Use the original FLO:RE calculator to explore floor configurations made with reclaimed concrete elements and compare their embodied carbon.
        references:
          - [Code & Papers, /assets/tools/flore-code-and-papers.html]
          - ["FLO:RE project", /projects/flore/]
      - title: Calculate floor carbon from project quantities
        url: /assets/tools/reuse-floor-carbon.html
        description: Compare a floor made with reclaimed components against a reference design. Enter component quantities, emission factors and haul distances to see the estimated emissions per square metre.
        references:
          - [Code & Papers, /assets/tools/reuse-floor-carbon-code-and-papers.html]
          - [Reclaimed-slab floor study, /papers/cut-slab-floors/]
          - ["FLO:RE prototype", /case-studies/flore/]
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

[Browse all publications]({{ '/publications/' | relative_url }})
