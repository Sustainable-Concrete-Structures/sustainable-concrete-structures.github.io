---
layout: page
title: "Bukit Panjang Hawker Centre excavation"
description: "Bukit Panjang, Singapore · 2021–2023 (studies) · 10 m excavation retaining walls"
permalink: /case-studies/bukit-panjang/
case_result_year: 2023
case_license: "CC BY 4.0"
og_image: "/assets/cases/details/bukit-fem.jpg"
case_order: 11
case_summary: "Selecting wall-deflection readings across four excavation stages."
case_groups: ["Monitoring"]
case_papers: ["measurement-point-selection","excavation-back-analysis"]
case_image: "/assets/cases/details/bukit-fem.jpg"
case_alt: "Excavation sections and three-dimensional finite-element model showing inclinometer locations, walls and struts."
case_credit: "Fig. 7 in Bertola et al. (2023)"
case_source: "https://link.springer.com/article/10.1007/s13349-023-00711-7/figures/7"
case_finding_figures: [["excavation-back-analysis","/assets/papers/excavation-back-analysis-fig8.webp"],["measurement-point-selection","/assets/papers/measurement-point-selection-fig11.webp"]]
case_origin: "Earlier research"
case_origin_detail: "Earlier published geotechnical-monitoring research conducted before the Luxembourg laboratory was established."
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_context.html %}

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

Inclinometers recorded how retaining walls deflected during four stages of a 10 m excavation. Candidate finite-element models represented different combinations of soil properties. The researchers ranked readings across depths and excavation stages by how much new information they contributed once other measurements had been selected.

### Sensing system

Wall inclinometers measured lateral deflection profiles at multiple depths. The 2021 back-analysis study compared eight inclinometer locations. A subsequent analysis evaluated the individual readings from each profile across four excavation stages.

### Type of monitoring

This was stage-by-stage geotechnical monitoring during construction. Readings were collected as excavation advanced and the two levels of strutting were installed. Conditions at each stage informed predictions of wall movement at subsequent stages.

### Model and interpretation

Two- and three-dimensional PLAXIS models simulated the excavation sequence, groundwater flow and consolidation. The soils were represented by the Hardening Soil model with small-strain stiffness, and the rock by Hoek–Brown. The 2D model generated candidate deflection profiles, while the 3D model accounted for corner effects. Error-domain model falsification retained soil parameter combinations that matched the selected readings within stated uncertainties.

The [original excavation photograph (Fig. 6)](https://link.springer.com/article/10.1007/s13349-023-00711-7/figures/6), courtesy of Lian Soon Construction Pte Ltd, remains available in the source article.

## Key findings

- The value of an inclinometer depended on the other readings already selected. Adding readings with similar predicted responses brought diminishing returns.
- The smaller, complementary set increased information gain at the same probability of correct identification and reduced the cost of model updating.

{% include case_publications.html %}
