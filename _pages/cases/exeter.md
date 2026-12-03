---
layout: page
title: "Exeter Bascule Bridge"
description: "Exeter, United Kingdom · 2017 (campaign) · Movable bascule bridge"
permalink: /case-studies/exeter/
case_result_year: 2020
case_order: 3
case_summary: "Testing whether information about the hydraulic supports could change a reserve-capacity assessment."
case_groups: ["Monitoring"]
case_papers: ["load-test-value","multi-criteria-load-testing","sparse-measurement-outliers","validate-sensor-placement"]
case_image: "/assets/cases/exeter-load-test.jpg"
og_image: "/assets/cases/exeter-load-test.jpg"
case_alt: "Truck on the Exeter Bascule Bridge during nighttime loading."
case_credit: "Photograph supplied by Numa Bertola"
case_finding_figures: [["load-test-value","/assets/papers/load-test-value-fig13.webp"]]
case_origin: "Earlier research"
case_origin_detail: "2017 field testing and subsequent research at the Singapore-ETH Centre and EPFL, with University of Exeter support."
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_context.html %}

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

Hydraulic jacks affect the stiffness of the 17.3 m bascule bridge when it is closed. A truck was positioned at five locations, and the team measured strain in the steelwork and vertical deflection. The analysis linked candidate sensor layouts to the serviceability and resistance decisions that the measurements might change.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/exeter.webp" alt="Bridge elevation identifying the deck, bearing devices and hydraulic jacks, with a photograph of the nighttime load test." source="https://doi.org/10.3389/fbuil.2020.00065" credit="Fig. 8 in Bertola, Proverbio and Smith (2020)" license="CC BY 4.0" %}
</div>

### Sensing system

The field setup comprised 11 strain gauges on the steelwork and a precision camera viewing a target on the bridge to measure vertical deflection. The study compared candidate subsets of these measurement channels for each loading arrangement.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/exeter-sensors.jpg" alt="Plan and section of the Exeter Bascule Bridge showing installed deflection targets and strain gauges." source="https://doi.org/10.5075/epfl-thesis-8040" credit="Fig. 6.32 in Bertola’s EPFL doctoral thesis (2020)" %}
</div>

### Type of monitoring

Five static truck-loading configurations tested the bridge in its closed position. Moving the truck changed the strain and deflection patterns used to assess how the hydraulic jacks participated in carrying traffic loads.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/exeter-trucks.jpg" alt="Five static load-test configurations with the truck at different positions along and across the span." source="https://doi.org/10.5075/epfl-thesis-8040" credit="Fig. 6.33 in Bertola’s EPFL doctoral thesis (2020)" %}
</div>

### Model and interpretation

A parametric finite-element model varied the equivalent stiffness of the aluminium deck, the rotational stiffness of the north-bank hinges and the axial stiffness of the hydraulic jacks. The jack stiffness controlled the amount of additional restraint at their connection points. Predicted responses were compared across the possible sensor layouts to assess which measurements could change serviceability or resistance decisions.

## Recommended sensor layouts

The multi-criteria decision analysis (MCDA) first ranked candidate sensors by joint entropy. It then used SMAA–PROMETHEE to compare layouts by expected information gain, monitoring cost, installation effort, outlier detection and robustness to sensor failure. The trade-off curves show why the choice depends on priorities. Information gain rose rapidly at first and then levelled off as more sensors were added, while costs continued to rise.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/exeter-mcda-tradeoff.jpg" alt="Expected joint entropy and monitoring cost versus sensor count for five static load tests with sensor locations outside the area over the river." source="https://doi.org/10.1016/j.aei.2019.01.004" credit="Fig. 10 in Bertola et al. (2019)" %}
</div>

All five preference settings retained the **five truck-load positions** and placed sensors away from the area over the river. Extra load positions added information at relatively little cost, whereas installing sensors over the river added expense for a small information gain.

| Setting | Asset manager’s priority | Recommended sensors |
| --- | --- | ---: |
| 1 | Equal weight across criteria | 6 |
| 2 | Information gain, with specified weight ranges | 11 |
| 3 | Information gain, with criteria ranked by importance | 12 |
| 4 | Low cost, with specified weight ranges | 4 |
| 5 | Low cost, with criteria ranked by importance | 3 |

Most recommended gauges lay between the north-bank bearing devices and the hydraulic jack, where the strains informed the uncertain support stiffnesses. The deflection target was selected only in the two layouts that prioritised information gain.

<div class="case-method-figures" markdown="0">
{% assign exeter_mcda = site.data.paper_evidence['multi-criteria-load-testing'] %}
{% assign exeter_choices = exeter_mcda.figures | where: 'label', 'Figure 9' | first %}
{% include lab_evidence_figure.html fig=exeter_choices doi="10.1016/j.aei.2019.01.004" %}
</div>

## Key findings

- The load tests provided information on the contribution of the jacks to stiffness. Strength and nonlinear response remained important sources of uncertainty in ultimate resistance.
- Adding measurements narrowed the range of uncertain monitoring decisions for serviceability, with little effect on the benefit–cost threshold at which testing paid off.

{% include case_publications.html %}

## Project resources

- [Original monitoring record and figures](https://sites.google.com/view/numabertola/monitoring#:~:text=Exeter%20Bascule%20Bridge)
