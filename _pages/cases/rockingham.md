---
layout: page
title: "Rockingham Bridge"
description: "Near Perth, Western Australia · 2014 (campaign) · Prestressed concrete bridge over railway"
permalink: /case-studies/rockingham/
case_result_year: 2020
case_order: 7
case_summary: "Checking a sensor-placement prediction against what the instruments actually revealed."
case_groups: ["Monitoring"]
case_papers: ["validate-sensor-placement"]
case_external: [["A comparison of greedy and global searches for measurement-system design in bridge load testing","https://sbenrc.com.au/wp-content/uploads/2021/11/A-comparison-of-greedy-and-global-serches-for-measurement-system-design-in-bridge-load-testing.pdf"]]
case_image: "/assets/cases/rockingham-load-test.jpg"
og_image: "/assets/cases/rockingham-load-test.jpg"
case_alt: "Truck on Rockingham Bridge above the railway tracks."
case_credit: "Photograph supplied by Numa Bertola"
case_finding_figures: [["validate-sensor-placement","/assets/papers/validate-sensor-placement-fig6.webp"]]
case_origin: "Earlier research · Colleague field data"
case_origin_detail: "The 2014 field campaign was carried out by colleagues in Western Australia. Main Roads Western Australia provided the bridge case; Numa Bertola and Ian F. C. Smith used the data in earlier Singapore-ETH Centre and EPFL studies on measurement-system design."
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_context.html %}

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

The three-span bridge near Perth was built in the early 1970s with eight precast post-tensioned beams, a cast-in-place concrete deck and half-joints in the central span. The Rockingham Bridge load-test data collected in 2014 were used to validate a sensor-placement method against actual readings. The workflow compared the predicted information gained by adding a measurement with the share of candidate structural models that the measured response ruled out.

### Sensing system

The field engineers installed strain gauges on the main beams and additional displacement and strain sensors across the half-joints. The 2020 validation study used five midspan strain-gauge readings. The separate 2019 optimisation comparison reported six installed gauges and evaluated additional candidate positions along the beams.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/rockingham-sensors.jpg" alt="Half-joint instrumentation and field detail, followed by a plan and cross-section locating sensors and trucks for the bridge-span test." source="https://doi.org/10.5075/epfl-thesis-8040" credit="Bertola’s EPFL doctoral thesis · Figs. 6.48–6.49 (2020)" %}
</div>

### Type of monitoring

The field data came from a 2014 static load test. The study reanalysed the same measurements in different sensor groupings to see how much each additional gauge improved the identification.

### Model and interpretation

The earlier numerical investigation used an ANSYS Workbench solid-element model, treating the concrete Young’s moduli of the precast beams and cast-in-place deck as separate unknowns. The authors generated 300 model instances by Latin hypercube sampling. The half-joint measurements showed no significant movement during the test, so continuity of the beams was assumed for global response interpretation. The analysis accounted for modelling and measurement uncertainty and compared expected information gain with rejection of model instances using observed strains.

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
