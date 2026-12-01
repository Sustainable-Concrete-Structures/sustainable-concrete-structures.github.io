---
layout: page
title: "Rockingham Bridge"
description: "Australia · Field monitoring"
permalink: /case-studies/rockingham/
case_order: 7
case_summary: "Checking a sensor-placement prediction against what the instruments actually revealed."
case_groups: ["Monitoring"]
case_papers: ["validate-sensor-placement"]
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

## Key findings

- This comparison allowed the researchers to check both the value of an individual sensor and the benefit of adding it to a layout.
- Across the three validation bridges, including Rockingham, the added information predicted by the method closely tracked observed model rejection (R² = 0.984 for the pooled comparison).

{% include case_publications.html %}
