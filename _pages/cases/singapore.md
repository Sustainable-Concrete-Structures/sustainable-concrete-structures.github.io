---
layout: page
title: "Singapore Flyover"
description: "Singapore · 2016 (campaign) · Prestressed concrete flyover"
permalink: /case-studies/singapore/
case_result_year: 2020
case_order: 2
case_summary: "Choosing sensor types and locations for static truck loading and vibration testing on a 32 m prestressed concrete span."
case_groups: ["Monitoring"]
case_papers: ["multi-type-sensors","static-dynamic-testing","validate-sensor-placement"]
case_external: [["Cao, Koh and Smith (2019) — Enhancing static-load-test identification of bridges using dynamic data","https://doi.org/10.1016/j.engstruct.2019.02.041"]]
case_image: "/assets/cases/singapore-load-test.jpg"
og_image: "/assets/cases/singapore-load-test.jpg"
case_full_image: "/assets/cases/singapore-load-test.jpg"
show_photo_on_papers: true
case_alt: "Trucks on the Singapore flyover during a nighttime load test."
case_credit: "Photograph supplied by Numa Bertola"
installation_image: "/assets/cases/singapore.webp"
installation_alt: "Installing sensors beneath the girders of the Singapore flyover."
installation_credit: "Photograph supplied by Numa Bertola · Cyber Civil Infrastructure, Singapore-ETH Centre"
installation_source: "https://sites.google.com/view/numabertola/monitoring"
case_second_image: "/assets/cases/singapore-layout.webp"
case_second_alt: "Plan views and cross-sections locate the survey targets and strain gauges on the Singapore flyover."
case_second_credit: "Bertola et al. · Fig. 6"
case_second_source: "https://doi.org/10.3390/s17122904"
case_second_license: "CC BY 4.0"
case_finding_figures: [["multi-type-sensors","/assets/papers/multi-type-sensors-fig15.webp"]]
case_origin: "Earlier collaborative research"
case_origin_detail: "2016 field campaign and subsequent studies at the Singapore-ETH Centre’s Future Cities Laboratory and EPFL, with the support of Singapore’s Land Transport Authority. The published research involved Numa Bertola and colleagues before the Luxembourg laboratory was established."
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_context.html %}

{% include case_figure.html image=page.case_image full=page.case_full_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

The flyover has four precast prestressed concrete girders and a concrete deck carrying three traffic lanes. The earlier Singapore-ETH Centre research compared static and vibration data to identify structural properties. The field team instrumented the 32 m span with strain gauges, inclinometers and targets for deflection measurements. Three truck positions excited different parts of the structure. Accelerometer data provided a complementary view of the bridge’s dynamic response.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/singapore-bridge-views.jpg" alt="Daytime view of the flyover and the four precast girders viewed from underneath." source="https://doi.org/10.1016/j.engstruct.2019.02.041" credit="Fig. 2 · FCL-CCI in Cao, Koh and Smith (2019)" %}
</div>

### Sensing system

Eight girder strain gauges, two parapet inclinometers and four targets measured strains, rotations and deflections. A laser tracker observed the deflection targets from below the bridge. Ten parapet accelerometers recorded vibrations during the dynamic tests.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image=page.case_second_image alt=page.case_second_alt credit=page.case_second_credit source=page.case_second_source license=page.case_second_license %}
{% include case_figure.html image=page.installation_image alt=page.installation_alt credit=page.installation_credit source=page.installation_source original=true %}
</div>

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/singapore-dynamic-layout.jpg" alt="Plan, underside view, cross-section and elevation showing the accelerometers and static measurements used for the combined study." source="https://doi.org/10.1016/j.jsv.2019.114953" credit="Fig. 6 in Bertola and Smith (2019)" %}
</div>

### Type of monitoring

The static tests used three alternative load configurations: six trucks placed symmetrically, followed by four-truck arrangements on opposite sides of the span. The asymmetric configurations complement the symmetric test by producing different inclinations and strains. Dynamic testing included eight free-vibration tests following truck passages at different speeds, plus 15 minutes of ambient vibration. The two datasets informed the measurement-system design together.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/singapore-trucks.jpg" alt="Three static load-test layouts placing the trucks on different sides and longitudinal positions of the flyover span." source="https://doi.org/10.3390/s17122904" credit="Fig. 7 in Bertola et al. (2017)" license="CC BY 4.0" %}
</div>

### Model and interpretation

The related structural-identification study by Cao, Koh and Smith used an ANSYS three-dimensional solid-element model of the deck and four girders. Linear springs represented the bearing conditions. The authors included stiffness and mass properties among the uncertain variables and interpreted the measured static and dynamic responses using error-domain model falsification (EDMF).

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/singapore-solid-mesh.jpg" alt="Three-dimensional solid-element mesh with four longitudinal girders; the inset shows a detail of the mesh." source="https://doi.org/10.1016/j.engstruct.2019.02.041" credit="Fig. 6 in Cao, Koh and Smith (2019)" %}
</div>

The 2017 sensor-placement study used five uncertain model parameters, including separate concrete stiffnesses for the deck, precast girders and barriers. The 2019 combined static–dynamic study considered four equivalent material and bearing parameters. It sampled 1,000 model instances using Latin hypercube sampling, compared the predicted static and modal responses, and evaluated the complementary information from deflections, inclinations and natural frequencies.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/singapore-fem.jpg" alt="The first eight mode shapes predicted by the finite-element study, with their corresponding mean natural frequencies." source="https://doi.org/10.1016/j.jsv.2019.114953" credit="Fig. 7 in Bertola and Smith (2019)" %}
</div>

## Key findings

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/singapore-information-comparison.jpg" alt="Individual information entropy and joint entropy curves for static-only, dynamic-only and combined measurements." source="https://doi.org/10.1016/j.jsv.2019.114953" credit="Fig. 14 in Bertola and Smith (2019)" %}
</div>

The combined measurement set had higher expected joint entropy than either data type alone, consistent with the later reduction in the retained parameter ranges.

- Ranking sensor locations across all three truck positions gave more information for a fixed number of observations than considering only a subset. Sensors with strong signals could still add little if they distinguished the same models.
- **Static measurements alone.** Truck-load deflections and inclinations narrowed the ranges for concrete stiffness and bearing rotational stiffness.
- **Dynamic measurements alone.** Natural frequencies narrowed the ranges for concrete stiffness and density.
- **Both together.** The combined data narrowed all four parameter ranges, including the bearing stiffness parameter K<sub>long</sub>, which either test alone constrained weakly.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/singapore-static-dynamic-comparison.jpg" alt="Parallel-coordinate plot of the four parameter ranges retained with static data alone (purple), dynamic data alone (green) and both together (red)." source="https://doi.org/10.1016/j.jsv.2019.114953" credit="Fig. 19 in Bertola and Smith (2019)" %}
</div>

{% include case_publications.html %}

## Project resources

- [Measurement-system design project]({{ '/projects/measurement-system-design/' | relative_url }})
- [Original monitoring record and figures](https://sites.google.com/view/numabertola/monitoring#:~:text=Singapore%20Flyover%20Bridge)
