---
layout: page
title: "Powder Mill Bridge"
description: "Barre, Massachusetts, USA · Field monitoring"
permalink: /case-studies/powder-mill/
case_order: 8
case_summary: "Choosing sensor locations when more than one structural model is plausible."
case_groups: ["Monitoring"]
case_papers: ["multiple-model-classes"]
case_image: "/assets/cases/powder-mill.webp"
case_alt: "A test truck crosses Powder Mill Bridge while the instruments record its response."
case_credit: "Bertola, Pai and Smith · Fig. 11a"
case_source: "https://doi.org/10.1007/s13349-020-00454-9"
case_license: "CC BY 4.0"
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

A truck load test on this steel–concrete bridge provided 20 candidate strain-gauge readings. The study compared two plausible finite-element model classes, one of which treated the steel elastic modulus as an additional parameter. It ranked gauges jointly across the two classes and checked the resulting layout against the field data.

### Sensing system

Twenty strain gauges on the bottom flanges of four of the six steel girders recorded strains at 200 Hz as a 33 t truck crossed the bridge at 3 km/h. The analysis used one strain value per gauge at the truck position producing the largest response. Two suspect channels were omitted from the field comparison.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/powder-sensors.jpg" alt="Bridge elevation, cross-section and plan locating the truck relative to the installed strain gauges on six girders." source="https://link.springer.com/article/10.1007/s13349-020-00454-9/figures/12" credit="Bertola, Pai and Smith · Fig. 12" license="CC BY 4.0" %}
</div>

### Type of monitoring

The study used a truck passage to derive a representative static load case. It assessed sensor placements retrospectively, comparing predicted information gain with the number of models actually rejected by the measured strains.

### Model and interpretation

A three-dimensional shell finite-element model represented the concrete deck and steel girders. Springs represented the shear connection and support restraint. Two plausible model classes differed in whether the steel elastic modulus was estimated. Joint entropy ranked locations across both classes, and the measured strains were used to check the selected layouts.

## Key findings

- The joint ranking met the study’s 80% information-gain target with eight sensors, compared with ten for the conventional strategy. The selected gauges included some near the truck and others spread along the bridge.
- With field data, the eight-sensor layout rejected 96% and 84% of model instances in the two classes. The ten-sensor layout rejected 96% and 83%.

{% include case_figure.html image="/assets/papers/multiple-model-classes-fig16.png" alt="The eight selected strain-gauge locations across the six girders of Powder Mill Bridge." source="https://link.springer.com/article/10.1007/s13349-020-00454-9/figures/16" credit="Bertola, Pai and Smith (2021), Fig. 16" license="CC BY 4.0" %}

{% include case_publications.html %}
