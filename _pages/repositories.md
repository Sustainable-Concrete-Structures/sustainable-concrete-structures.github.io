---
layout: page
title: Tools & Data
nav_title: Tools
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
      - title: Swiss UHPFRC Atlas
        id: uhpfrc-map
        url: /assets/tools/uhpfrc-map/
        launch_label: Explore the atlas
        description: Explore 503 documented Swiss applications through a clustered map, photographic atlas, searchable project register and annual statistics. Filter by year, canton, structure and intervention; open individual project profiles or download the filtered inventory.
        references:
          - [Code & Papers, /assets/tools/uhpfrc-map/code-and-papers.html]
          - [Map of UHPFRC applications at MCS-EPFL, "https://www.epfl.ch/labs/mcs/mcs-laboratory-for-maintenance-and-safety-of-structures/uhpfrc-map-switzerland/"]
      - title: Calculate the environmental impact of a UHPFRC mix
        id: uhpfrc-mix-impact
        url: /assets/tools/uhpfrc-mix/
        description: Edit material quantities and impact factors, or add constituents, to compare the global warming potential per cubic metre with a fixed reference mix.
        references:
          - [Code & Papers, /assets/tools/uhpfrc-mix/code-and-papers.html]
          - [Source code on GitHub, "https://github.com/Sustainable-Concrete-Structures/sustainable-concrete-structures.github.io/tree/main/assets/tools/uhpfrc-mix"]
  - title: Structural reuse of concrete elements
    id: floor-reuse
    tools:
      - title: Atlas of Reused Concrete (ARC)
        id: atlas-of-reused-concrete
        url: https://concrete-reuse.epfl.ch/
        attribution: "External tool · Developed by the Structural Xploration Lab (SXL), EPFL, a research partner"
        launch_label: Explore the Atlas
        description: An interactive database documenting construction projects worldwide that incorporate structurally reused concrete elements, with a map, project photographs, technical information and references.
        visual:
          asset: /assets/cases/flore.webp
          alt: A person walking on the FLO:RE floor prototype constructed with reclaimed concrete slabs and steel profiles.
          caption: "Example of structural concrete reuse: FLO:RE prototype."
          credit: "Küpfer et al. (2025), Fig. 2"
          source: https://doi.org/10.1007/s44150-025-00138-2
          license: CC BY 4.0
          license_url: https://creativecommons.org/licenses/by/4.0/
        references:
          - [Atlas of Reused Concrete at EPFL, "https://www.epfl.ch/schools/enac/atlas-of-reused-concrete/"]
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
.lab-tools-topics { display:flex; flex-wrap:wrap; gap:.5rem; margin:0 0 1.5rem; }
.lab-tools-topics a { display:inline-block; padding:.4rem .7rem; border:1px solid var(--global-divider-color,#9eaaaa); border-radius:.35rem; }
.lab-tools-group { margin:2rem 0; scroll-margin-top:5rem; }
.lab-tools-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr)); gap:1rem; }
.lab-tools-grid article { display:flex; flex-direction:column; min-width:0; border:1px solid var(--global-divider-color,#9eaaaa); border-radius:.5rem; padding:1rem; scroll-margin-top:5rem; }
.lab-tools-grid h3 { font-size:1.2rem; line-height:1.35; margin:0 0 .55rem; }
.lab-tools-grid p { margin:0 0 .8rem; }
.lab-tools-grid a { overflow-wrap:anywhere; }
.lab-tools-grid .lab-tool-badge { align-self:flex-start; margin:0 0 .5rem; padding:.15rem .45rem; border:1px solid var(--global-divider-color,#9eaaaa); border-radius:.25rem; font-size:.8rem; font-weight:500; }
.lab-tools-grid .lab-tool-visual { margin:0 0 .85rem; }
.lab-tools-grid .lab-tool-visual img { display:block;width:100%;height:auto;aspect-ratio:2.4/1;object-fit:contain;border-radius:.3rem;background:#f7f7f7; }
.lab-tools-grid .lab-tool-visual figcaption { font-size:.75rem;line-height:1.35;margin-top:.45rem;overflow-wrap:anywhere; }
.lab-tools-grid .lab-tool-actions { display:flex; flex-wrap:wrap; gap:.5rem; align-items:center; margin-top:auto; }
.lab-tool-actions a { display:inline-block; padding:.55rem .7rem; border:1px solid var(--global-theme-color,#11675c); border-radius:.35rem; font-weight:600; line-height:1.3; text-decoration:none; }
.lab-tool-actions .lab-tool-launch { background:var(--global-theme-color,#11675c); color:var(--global-bg-color,#fff); }
.lab-tool-actions a:hover { text-decoration:underline; }
.lab-tool-actions .lab-tool-launch:hover { color:var(--global-bg-color,#fff); }
.lab-tools-grid footer { margin-top:.85rem; padding-top:.75rem; border-top:1px solid var(--global-divider-color,#9eaaaa); font-size:.88rem; }
.lab-tools-grid summary { cursor:pointer; font-weight:500; }
.lab-tools-grid ul { margin:.6rem 0 0; padding-left:1.1rem; }
.lab-tools-grid li + li { margin-top:.35rem; }
.lab-tools-grid :is(a,summary):focus-visible, .lab-tools-topics a:focus-visible { outline:2px solid var(--global-theme-color,#11675c); outline-offset:3px; }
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
      {% if tool.attribution %}<span class="lab-tool-badge">{{ tool.attribution | escape }}</span>{% elsif tool.url contains '://' %}<span class="lab-tool-badge">External tool</span>{% endif %}
      <h3>{{ tool.title | escape }}</h3>
      {% if tool.visual %}
      <figure class="lab-tool-visual">
        <img src="{{ tool.visual.asset | relative_url }}" alt="{{ tool.visual.alt | escape }}" loading="lazy" decoding="async">
        <figcaption>{{ tool.visual.caption | escape }} <a href="{{ tool.visual.source | escape }}">{{ tool.visual.credit | escape }}</a> · <a href="{{ tool.visual.license_url | escape }}">{{ tool.visual.license | escape }}</a>.</figcaption>
      </figure>
      {% endif %}
      <p>{{ tool.description | escape }}</p>
      <div class="lab-tool-actions">
        <a class="lab-tool-launch" href="{{ target | escape }}" aria-label="{{ tool.launch_label | default: 'Open app' | escape }}: {{ tool.title | escape }}">{{ tool.launch_label | default: 'Open app' | escape }}{% if tool.url contains '://' %} <span aria-hidden="true">↗</span>{% endif %}</a>
        {% for reference in tool.references %}
          {% if reference[0] == 'Code & Papers' %}
            {% assign reference_url = reference[1] %}
            {% assign first_char = reference_url | slice: 0 %}
            {% if first_char == '/' %}{% assign reference_url = reference_url | relative_url %}{% endif %}
            <a href="{{ reference_url | escape }}" aria-label="Code &amp; Papers: {{ tool.title | escape }}">Code &amp; Papers</a>
          {% endif %}
        {% endfor %}
      </div>
      <footer>
        <details>
          <summary>Related resources</summary>
          <ul>
            {% for reference in tool.references %}
              {% unless reference[0] == 'Code & Papers' %}
                {% assign reference_url = reference[1] %}
                {% assign first_char = reference_url | slice: 0 %}
                {% if first_char == '/' %}{% assign reference_url = reference_url | relative_url %}{% endif %}
                <li><a href="{{ reference_url | escape }}">{{ reference[0] | escape }}</a></li>
              {% endunless %}
            {% endfor %}
          </ul>
        </details>
      </footer>
    </article>
  {% endfor %}
  </div>
</section>
{% endfor %}

[Browse all publications]({{ '/publications/' | relative_url }})
