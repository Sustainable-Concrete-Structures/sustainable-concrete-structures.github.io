---
layout: page
title: "Rockingham Bridge"
description: "Australia · Field monitoring"
permalink: /case-studies/rockingham/
case_order: 7
case_summary: "Checking a sensor-placement prediction against what the instruments actually revealed."
case_groups: ["Monitoring"]
case_papers: ["validate-sensor-placement"]
case_external: [["A comparison of greedy and global searches for measurement-system design in bridge load testing","https://sbenrc.com.au/wp-content/uploads/2021/11/A-comparison-of-greedy-and-global-serches-for-measurement-system-design-in-bridge-load-testing.pdf"]]
case_image: "/assets/cases/rockingham.webp"
case_alt: "The instrumented cross-sections and sensor positions used during the Rockingham Bridge load test."
case_credit: "Bertola, Costa and Smith · Fig. 2c"
case_source: "https://doi.org/10.1109/JSEN.2020.2969470"
case_finding_figures: [["validate-sensor-placement","/assets/papers/validate-sensor-placement-fig6.webp"]]
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

The Rockingham Bridge load-test data, collected in 2014, were used to validate a sensor-placement method against actual readings. The workflow compared the predicted information gained by adding a measurement with the share of candidate structural models that the measured response ruled out.

### Sensing system

Five strain-gauge readings from the midspan section of the bridge were used. The gauges sampled the response of the prestressed-girder and cast-in-place deck system under a known static load.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/rockingham-sensors.jpg" alt="Half-joint instrumentation and field detail, followed by a plan and cross-section locating sensors and trucks for the bridge-span test." source="https://doi.org/10.5075/epfl-thesis-8040" credit="Bertola’s EPFL doctoral thesis · Figs. 6.48–6.49" %}
</div>

### Type of monitoring

The field data came from a 2014 static load test. The study reanalysed the same measurements in different sensor groupings to see how much each additional gauge improved the identification.

### Model and interpretation

The parametric bridge model treated the concrete Young’s moduli of the precast beams and the deck as separate unknowns. The study generated 300 candidate models from plausible ranges. It compared the information expected from each sensor grouping with the fraction of models rejected when its measured strains were introduced.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/rockingham-trucks-fem.jpg" alt="Trucks positioned for the static load test and the ANSYS model with sensor locations. The later validation analysis used a subset of the installed gauges." source="https://sbenrc.com.au/wp-content/uploads/2021/11/A-comparison-of-greedy-and-global-serches-for-measurement-system-design-in-bridge-load-testing.pdf#page=6" credit="Bertola et al. · Fig. 2" license="CC BY 4.0" %}
</div>

## Sensor placement algorithm comparison

The optimisation study compared sequential greedy search, a genetic algorithm (GA) and Probabilistic Global Search Lausanne (PGSL). It ranked candidate strain-gauge layouts by joint entropy, a measure of expected information gain, and compared the results with the layout selected by the field engineers.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/rockingham-optimisation-comparison.jpg" alt="Joint entropy versus sensor count for greedy search, PGSL, the genetic algorithm and the engineers’ layout. The right panel enlarges the range up to 17 sensors." source="https://sbenrc.com.au/wp-content/uploads/2021/11/A-comparison-of-greedy-and-global-serches-for-measurement-system-design-in-bridge-load-testing.pdf#page=7" credit="Bertola and Smith · Fig. 3" license="CC BY 4.0" %}
</div>

At **two and four sensors**, the global searches found layouts with slightly higher joint entropy than the greedy search. At **six, ten and sixteen sensors**, the greedy search gave higher joint entropy under the study’s computational budget. The global searches still offered several similarly informative layouts, giving engineers alternatives when on-site access constrained gauge placement.

## Key findings

- This comparison allowed the researchers to check both the value of an individual sensor and the benefit of adding it to a layout.
- Across the three validation bridges, including Rockingham, the added information predicted by the method closely tracked observed model rejection (R² = 0.984 for the pooled comparison).

{% include case_publications.html %}
