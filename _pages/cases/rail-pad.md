---
layout: page
title: "Train-depot wheel-flat test"
description: "Train depot, Singapore · 2019 (online study) · Instrumented ballasted railway track"
permalink: /case-studies/rail-pad/
case_result_year: 2019
case_order: 12
case_summary: "Estimating wheel-flat size from the force transmitted into the track."
case_groups: ["Monitoring"]
case_papers: ["wheel-flat-identification"]
case_image: "/assets/cases/rail-pad.webp"
case_illustration: "/assets/cases/illustrations/rail-pad.svg"
case_illustration_alt: "Conceptual instrumented railway track with ten force-sensing pads on five sleepers and a wheel-flat impact inset."
case_alt: "The test track at the Singapore depot and the force sensor installed beneath the rail."
case_credit: "Fig. 8a–b in Cao et al. (2023)"
case_source: "https://doi.org/10.1177/1475921719887117"
case_finding_figures: [["wheel-flat-identification","/assets/papers/wheel-flat-identification-fig17.webp"]]
case_origin: "Earlier research"
case_origin_detail: "Earlier collaborative railway-monitoring research led by Wen-Jun Cao and colleagues."
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_context.html %}

{% include case_figure.html image=page.case_illustration alt=page.case_illustration_alt credit="Original schematic prepared for this case study; not an as-built representation." original=true %}

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

Ten instrumented rail pads on five consecutive sleepers recorded forces as a train passed. The researchers selected 18 informative points from two force histories and compared those readings with train–track model predictions for different flat sizes, accounting for modelling and measurement uncertainty.

### Sensing system

Ten instrumented rail pads installed on five consecutive sleepers recorded vertical wheel–rail force histories. An upstream laser sensor recorded the instant each wheel passed a reference point, which helped align the force signals.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/rail-layout.jpg" alt="Five consecutive sleepers instrumented with force-sensing rail pads, with the longitudinal spacing shown." source="https://doi.org/10.1177/1475921719887117" credit="Fig. 7 in Cao et al. (2023)" %}
</div>

### Type of monitoring

A controlled train pass at 50 km/h produced time histories on the instrumented test track. The analysis isolated the wheel-flat impact and selected 18 informative points from two rail-pad records.

### Model and interpretation

A coupled train–track dynamics model represented the rail with a Timoshenko–Rayleigh beam, its supports with springs and dashpots, and the vehicle with a four-degree-of-freedom mass–spring–damper system. A nonlinear Hertz spring represented wheel–rail contact. Error-domain model falsification retained flat lengths whose simulated forces were compatible with the measured histories and the stated uncertainties.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/rail-model.jpg" alt="Coupled train–track dynamics model showing the vehicle masses, wheel–rail contact and rail supports." source="https://doi.org/10.1177/1475921719887117" credit="Fig. 9 in Cao et al. (2023)" %}
</div>

## Key findings

- The surviving models placed the flat length at 41–54 mm, within the 30–60 mm interval estimated by direct inspection.
- Neglecting uncertainty could lead to a smaller inferred defect and change the severity assigned to it.

{% include case_publications.html %}
