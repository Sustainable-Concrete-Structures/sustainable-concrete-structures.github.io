---
layout: page
title: "Powder Mill Bridge"
description: "Barre, Massachusetts, United States · 2011 (campaign); 2021 (study) · Steel–concrete highway bridge"
permalink: /case-studies/powder-mill/
case_result_year: 2021
case_order: 8
case_summary: "Choosing sensor locations when more than one structural model is plausible."
case_groups: ["Monitoring"]
case_papers: ["multiple-model-classes"]
case_external: [["Sanayei et al. (2012) — Instrumentation, nondestructive testing, and finite-element model updating for bridge evaluation using strain measurements","https://doi.org/10.1061/(ASCE)BE.1943-5592.0000228"],["Rahmatalla and Karimpour (2021) — Infrastructure inspection during and after unexpected events, Phase III","https://matc-data.unl.edu/storage/research/final_reports/577_Rahmatalla_Infrastrucutre%20Inspection%20Phase%20III_Nov%202021_FinalCombined.pdf#page=25"]]
case_image: "/assets/cases/powder-mill-bridge.jpg"
og_image: "/assets/cases/powder-mill-bridge.jpg"
case_alt: "Underside of Powder Mill Bridge showing steel girders and concrete supports."
case_credit: "Photograph supplied by Numa Bertola"
case_origin: "Earlier research · Colleague field data"
case_origin_detail: "The Powder Mill field monitoring programme and 2011 truck-test data originated with colleagues at Tufts University. The 2021 paper acknowledges Masoud Sanayei for providing the dataset. Numa Bertola, Sai G. S. Pai and Ian F. C. Smith used the data in research conducted at the Singapore-ETH Centre’s Future Cities Laboratory before the Luxembourg laboratory was established."
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_context.html %}

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

The Powder Mill Bridge, formerly Vernon Avenue Bridge, was built in 2009 in Barre, Massachusetts. The 47 m, three-span steel–concrete bridge has six longitudinal I-section girders supporting a concrete deck. A 2011 truck load test provided 20 candidate strain-gauge readings. The study compared two plausible finite-element model classes, one of which treated the steel elastic modulus as an additional parameter. It ranked gauges jointly across the two classes and checked the resulting layout against the field data.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/powder-bridge-views.jpg" alt="Views of the test truck and the underside of the steel–concrete bridge." source="https://doi.org/10.1007/s13349-020-00454-9" credit="Fig. 11a–b in Bertola, Pai and Smith (2021)" license="CC BY 4.0" %}
</div>

### Sensing system

Twenty strain gauges on the bottom flanges of four of the six steel girders recorded strains at 200 Hz as a 33 t truck crossed the bridge at 3 km/h. The analysis used one strain value per gauge at the truck position producing the largest response. Two suspect channels were omitted from the field comparison.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/powder-sensors.jpg" alt="Bridge elevation, cross-section and plan locating the truck relative to the installed strain gauges on six girders." source="https://link.springer.com/article/10.1007/s13349-020-00454-9/figures/12" credit="Bertola, Pai and Smith · Fig. 12" license="CC BY 4.0" %}
</div>

### Type of monitoring

The study used a truck passage to derive a representative static load case. It assessed sensor placements retrospectively, comparing predicted information gain with the number of models actually rejected by the measured strains.

### Model and interpretation

The 2021 analysis represented the concrete deck and steel girders using three-dimensional shell elements. The researchers included railings and the footpath to reduce discrepancies between predicted and measured responses. Zero-length springs represented the deck-to-girder connections and the vertical and longitudinal bearing restraints. Fourteen candidate parameters described material stiffness, deck geometry, connection stiffness and support conditions.

Two parameter-reduction methods led to different plausible model classes:

| Model class | Parameter selection method | Parameters retained |
| --- | --- | --- |
| MC1 | Linear-regression sensitivity analysis | Concrete and steel Young’s moduli, edge thickness, longitudinal deck–girder connection stiffness and vertical stiffness of two interior supports |
| MC2 | Clustering and classification | Same set with steel Young’s modulus fixed |

The authors ranked sensors across both classes using joint entropy. The field measurements were subsequently compared with model predictions using error-domain model falsification, including measurement uncertainty, load uncertainty and model bias.

The following separate University of Iowa benchmark study provides an additional visual reference for the bridge’s geometry in a finite-element model. Its Abaqus model uses solid concrete and shell steel elements. It is a different numerical implementation from the 2021 sensor-placement study.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/powder-independent-fem.jpg" alt="Finite-element representation of the same bridge in a separate University of Iowa Abaqus benchmark study." source="https://matc-data.unl.edu/storage/research/final_reports/577_Rahmatalla_Infrastrucutre%20Inspection%20Phase%20III_Nov%202021_FinalCombined.pdf#page=25" credit="Rahmatalla and Karimpour (2021) · Fig. 3.1b" %}
</div>

## Key findings

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/powder-model-class-comparison.jpg" alt="Comparison of separate model-class sensor rankings and the joint-entropy result and combined ranking." source="https://doi.org/10.1007/s13349-020-00454-9" credit="Bertola, Pai and Smith · Figs. 14–15 (2021)" license="CC BY 4.0" %}
</div>

- The joint ranking met the study’s 80% information-gain target with eight sensors, compared with ten for the conventional strategy. The selected gauges included some near the truck and others spread along the bridge.
- With field data, the eight-sensor layout rejected 96% and 84% of model instances in the two classes. The ten-sensor layout rejected 96% and 83%.

{% include case_figure.html image="/assets/papers/multiple-model-classes-fig16.png" alt="The eight selected strain-gauge locations across the six girders of Powder Mill Bridge." source="https://link.springer.com/article/10.1007/s13349-020-00454-9/figures/16" credit="Bertola, Pai and Smith (2021), Fig. 16" license="CC BY 4.0" %}

{% include case_publications.html %}
