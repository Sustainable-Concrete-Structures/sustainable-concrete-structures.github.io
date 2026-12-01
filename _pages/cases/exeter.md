---
layout: page
title: "Exeter Bascule Bridge"
description: "Exeter, United Kingdom · 2017"
permalink: /case-studies/exeter/
case_order: 3
case_summary: "Testing whether information about the hydraulic supports could change a reserve-capacity assessment."
case_groups: ["Monitoring"]
case_papers: ["load-test-value","multi-criteria-load-testing","sparse-measurement-outliers","validate-sensor-placement"]
case_image: "/assets/cases/exeter.webp"
case_alt: "Bridge elevation and night-time truck load test on the Exeter Bascule Bridge."
case_credit: "Bertola, Proverbio and Smith · Fig. 8"
case_source: "https://doi.org/10.3389/fbuil.2020.00065"
case_license: "CC BY 4.0"
case_finding_figures: [["load-test-value","/assets/papers/load-test-value-fig13.webp"],["multi-criteria-load-testing","/assets/papers/multi-criteria-load-testing-fig9.webp"]]
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

Hydraulic jacks affect the stiffness of the 17.3 m bascule bridge when it is closed. A truck was positioned at five locations, and the team measured strain in the steelwork and vertical deflection. The analysis linked candidate sensor layouts to the serviceability and resistance decisions that the measurements might change.

### Sensing system

The field setup comprised 11 strain gauges on the steelwork and a precision camera viewing a target on the bridge to measure vertical deflection. The study compared candidate subsets of these measurement channels for each loading arrangement.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/exeter-sensors.jpg" alt="Plan and section of the Exeter Bascule Bridge showing installed deflection targets and strain gauges." source="https://doi.org/10.5075/epfl-thesis-8040" credit="Bertola’s EPFL doctoral thesis · Fig. 6.32" %}
</div>

### Type of monitoring

Five static truck-loading configurations tested the bridge in its closed position. Moving the truck changed the strain and deflection patterns used to assess how the hydraulic jacks participated in carrying traffic loads.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/exeter-trucks.jpg" alt="Five static load-test configurations with the truck at different positions along and across the span." source="https://doi.org/10.5075/epfl-thesis-8040" credit="Bertola’s EPFL doctoral thesis · Fig. 6.33" %}
</div>

### Model and interpretation

A parametric finite-element model varied the equivalent stiffness of the aluminium deck, the rotational stiffness of the north-bank hinges and the axial stiffness of the hydraulic jacks. The jack stiffness controlled the amount of additional restraint at their connection points. Predicted responses were compared across the possible sensor layouts to assess which measurements could change serviceability or resistance decisions.

## Key findings

- The load tests provided information on the contribution of the jacks to stiffness. Strength and nonlinear response remained important sources of uncertainty in ultimate resistance.
- Adding measurements narrowed the range of uncertain monitoring decisions for serviceability, with little effect on the benefit–cost threshold at which testing paid off.

{% include case_publications.html %}

## Project resources

- [Original monitoring record and figures](https://sites.google.com/view/numabertola/monitoring#:~:text=Exeter%20Bascule%20Bridge)
