---
layout: page
title: "Crêt de l’Anneau Viaduct"
description: "Neuchâtel, Switzerland · 2016–2019 (campaigns) · Steel–concrete composite viaduct"
permalink: /case-studies/cret-de-lanneau/
case_result_year: 2023
case_order: 10
case_summary: "Comparing the value of four monitoring techniques on a 195 m composite viaduct."
case_groups: ["Monitoring"]
case_papers: ["monitoring-information-gain","monitoring-information-value","sensing-bridge-behaviour","sensing-asset-management"]
case_image: "/assets/cases/cret-de-lanneau.webp"
og_image: "/assets/cases/cret-de-lanneau.webp"
case_alt: "Two views of the Crêt de l’Anneau Viaduct during the monitoring study."
case_credit: "Fig. 1a–b in Bertola, Henriques and Brühwiler (2023)"
case_source: "https://doi.org/10.1007/s13349-023-00685-6"
case_license: "CC BY 4.0"
case_finding_figures: [["monitoring-information-gain","/assets/papers/monitoring-information-gain-fig9.webp"],["monitoring-information-value","/assets/papers/monitoring-information-value-fig16.webp"]]
case_origin: "Earlier research"
case_origin_detail: "Earlier EPFL research on the monitoring and assessment of this Swiss viaduct."
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_context.html %}

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

The team reassessed 25 resistance, fatigue and serviceability checks for the 195 m composite viaduct. It incorporated static load tests, three years of strain records, weigh-in-motion data and non-destructive material tests, first individually and then in combination.

### Sensing system

Five strain gauges and five LVDTs measured strain and vertical displacement on the deck and steelwork during the truck test. For long-term monitoring, strain gauges on reinforcement and thermocouples recorded the response to traffic and temperature. A weigh-in-motion station upstream measured axle loads, and rebound-hammer and sound-velocity measurements characterised the concrete.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/cret-sensors.jpg" alt="Viaduct elevation and the instrumented cross-section. The drawing locates the displacement transducers and strain gauges on the test span." source="https://doi.org/10.1007/s13349-023-00685-6" credit="Fig. 1c–d in Bertola and Brühwiler (2023)" license="CC BY 4.0" %}
</div>

### Type of monitoring

The programme combined a quasi-static test in 2016, using a 40 t truck at about 10 km/h, with continuous strain and temperature monitoring from 2016 to 2019, traffic observation and non-destructive testing. Each dataset informed different checks.

### Model and interpretation

A full-bridge SCIA finite-element model used 2D and 1D elements, with a finer mesh in the instrumented span. Truck-test data and error-domain model falsification constrained the equivalent stiffness of cracked and less-cracked deck concrete and the rotational stiffness of the Gerber joints. Long-term strains informed fatigue demand, while measured axle loads informed the ultimate-limit-state traffic model.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/papers/monitoring-information-gain-fig2.webp" alt="Finite-element model of the viaduct and the refined mesh in the instrumented span." source="https://doi.org/10.1007/s13349-023-00685-6" credit="Fig. 2 in Bertola and Brühwiler (2023)" license="CC BY 4.0" %}
</div>

## Key findings

- The measurements answered different questions. Weigh-in-motion informed flexural checks at the supports, long-term strains informed reinforcement fatigue, and load tests helped assess slab deflection.
- The measured outcomes raised the mean degree of compliance by 36% and brought both initially insufficient fatigue checks above the compliance threshold. The technique that ranked highest changed with the assessment objective.

{% include case_publications.html %}
