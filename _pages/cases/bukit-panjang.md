---
layout: page
title: "Bukit Panjang Hawker Centre excavation"
description: "Bukit Panjang, Singapore · 2021–2023 (studies) · 10 m excavation retaining walls"
permalink: /case-studies/bukit-panjang/
case_result_year: 2023
og_image: /assets/research/regenerative-engineering-framework.webp
case_order: 11
case_summary: "Selecting wall-deflection readings across four excavation stages."
case_groups: ["Monitoring"]
case_papers: ["measurement-point-selection","excavation-back-analysis"]
case_image: "/assets/cases/bukit-panjang.webp"
case_illustration: "/assets/cases/illustrations/bukit-panjang.svg"
case_illustration_alt: "Conceptual excavation cross-section showing two strut levels, wall-deflection monitoring and published measurement-selection results."
case_alt: "The Bukit Panjang excavation, where inclinometers recorded the movement of the retaining wall."
case_credit: "Fig. 6 in Bertola et al. (2023) · Photograph courtesy of Lian Soon Construction Pte Ltd"
case_source: "https://doi.org/10.1007/s13349-023-00711-7"
case_finding_figures: [["excavation-back-analysis","/assets/papers/excavation-back-analysis-fig8.webp"],["measurement-point-selection","/assets/papers/measurement-point-selection-fig11.webp"]]
case_origin: "Earlier research"
case_origin_detail: "Earlier published geotechnical-monitoring research conducted before the Luxembourg laboratory was established."
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_context.html %}

{% include case_figure.html image=page.case_illustration alt=page.case_illustration_alt credit="Original schematic prepared for this case study; not an as-built representation." original=true %}

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

Inclinometers recorded how retaining walls deflected during four stages of a 10 m excavation. Candidate finite-element models represented different combinations of soil properties. The researchers ranked readings across depths and excavation stages by how much new information they contributed once other measurements had been selected.

### Sensing system

Wall inclinometers measured lateral deflection profiles at multiple depths. The 2021 back-analysis study compared eight inclinometer locations. A subsequent analysis evaluated the individual readings from each profile across four excavation stages.

### Type of monitoring

This was stage-by-stage geotechnical monitoring during construction. Readings were collected as excavation advanced and the two levels of strutting were installed. Conditions at each stage informed predictions of wall movement at subsequent stages.

### Model and interpretation

Two- and three-dimensional PLAXIS models simulated the excavation sequence, groundwater flow and consolidation. The soils were represented by the Hardening Soil model with small-strain stiffness, and the rock by Hoek–Brown. The 2D model generated candidate deflection profiles, while the 3D model accounted for corner effects. Error-domain model falsification retained soil parameter combinations that matched the selected readings within stated uncertainties.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/bukit-fem.jpg" alt="The two plane-strain finite-element sections and the three-dimensional excavation model, annotated with the wall inclinometer locations." source="https://link.springer.com/article/10.1007/s13349-023-00711-7/figures/7" credit="Fig. 7 in Bertola et al. (2023), adapted in the article from Wang et al., reference 60" license="CC BY 4.0" %}
</div>

## Key findings

- The value of an inclinometer depended on the other readings already selected. Adding readings with similar predicted responses brought diminishing returns.
- The smaller, complementary set increased information gain at the same probability of correct identification and reduced the cost of model updating.

{% include case_publications.html %}
