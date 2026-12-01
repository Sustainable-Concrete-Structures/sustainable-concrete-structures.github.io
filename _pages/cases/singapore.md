---
layout: page
title: "Singapore Flyover"
description: "Singapore · 2016"
permalink: /case-studies/singapore/
case_order: 2
case_summary: "Choosing sensor types and locations for static truck loading and vibration testing on a 32 m prestressed concrete span."
case_groups: ["Monitoring"]
case_papers: ["multi-type-sensors","static-dynamic-testing","validate-sensor-placement"]
case_image: "/assets/cases/singapore-flyover-load-test.png"
case_full_image: "/assets/cases/singapore-flyover-night.jpg"
show_photo_on_papers: true
case_alt: "Two trucks on the Singapore flyover during the nighttime load test."
case_credit: "Photograph supplied by Numa Bertola · Full view in Table I, Bertola et al. (2020)"
case_source: "https://doi.org/10.1109/JSEN.2020.2969470"
installation_image: "/assets/cases/singapore.webp"
installation_alt: "Installing sensors beneath the girders of the Singapore flyover."
installation_credit: "Cyber Civil Infrastructure, Singapore-ETH Centre · field photograph"
installation_source: "https://sites.google.com/view/numabertola/monitoring"
case_second_image: "/assets/cases/singapore-layout.webp"
case_second_alt: "Plan views and cross-sections locate the survey targets and strain gauges on the Singapore flyover."
case_second_credit: "Bertola et al. · Fig. 6"
case_second_source: "https://doi.org/10.3390/s17122904"
case_second_license: "CC BY 4.0"
case_finding_figures: [["multi-type-sensors","/assets/papers/multi-type-sensors-fig15.webp"]]
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_figure.html image=page.case_image full=page.case_full_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

The team instrumented the 32 m prestressed concrete span with strain gauges, inclinometers and targets for deflection measurements. Three truck positions excited different parts of the structure. Accelerometer data provided a complementary view of the bridge’s dynamic response.

### Sensing system

Eight girder strain gauges, two parapet inclinometers and four targets measured strains, rotations and deflections. A laser tracker observed the deflection targets from below the bridge. Ten parapet accelerometers recorded vibrations during the dynamic tests.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image=page.case_second_image alt=page.case_second_alt credit=page.case_second_credit source=page.case_second_source license=page.case_second_license %}
{% include case_figure.html image=page.installation_image alt=page.installation_alt credit=page.installation_credit source=page.installation_source %}
</div>

### Type of monitoring

Three static load configurations used symmetric and one-sided truck placements to excite different responses. Dynamic testing included eight free-vibration tests following truck passages at different speeds, plus 15 minutes of ambient vibration. The two datasets informed the measurement-system design together.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/singapore-trucks.jpg" alt="Three static load-test layouts placing the trucks on different sides and longitudinal positions of the flyover span." source="https://doi.org/10.3390/s17122904" credit="Bertola et al. · Fig. 7" license="CC BY 4.0" %}
</div>

### Model and interpretation

Parametric finite-element models represented the deck, four prestressed girders and bearings. The static study varied the concrete stiffnesses of the deck, girders and barriers, and the bearings’ rotational and vertical stiffnesses. The combined static–dynamic study varied equivalent concrete stiffness and density and the two bearing stiffnesses. It used information from static responses and natural frequencies to guide accelerometer placement.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/singapore-fem.jpg" alt="The first eight mode shapes predicted by the finite-element study, with their corresponding mean natural frequencies." source="https://doi.org/10.1016/j.jsv.2019.114953" credit="Bertola and Smith · Fig. 7" %}
</div>

## Key findings

- Ranking sensor locations across all three truck positions gave more information for a fixed number of observations than considering only a subset. Sensors with strong signals could still add little if they distinguished the same models.
- **Static measurements alone.** Truck-load deflections and inclinations narrowed the ranges for concrete stiffness and bearing rotational stiffness.
- **Dynamic measurements alone.** Natural frequencies narrowed the ranges for concrete stiffness and density.
- **Both together.** The combined data narrowed all four parameter ranges, including longitudinal bearing stiffness, which either test alone constrained weakly.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/singapore-static-dynamic-comparison.jpg" alt="Parallel-coordinate plot of the four parameter ranges retained with static data alone (purple), dynamic data alone (green) and both together (red)." source="https://doi.org/10.1016/j.jsv.2019.114953" credit="Bertola and Smith · Fig. 19" %}
</div>

{% include case_publications.html %}

## Project resources

- [Measurement-system design project]({{ '/projects/measurement-system-design/' | relative_url }})
- [Original monitoring record and figures](https://sites.google.com/view/numabertola/monitoring#:~:text=Singapore%20Flyover%20Bridge)
