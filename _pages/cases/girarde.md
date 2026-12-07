---
layout: page
title: "Girarde Bridge"
description: "Near Lausanne, Switzerland · 2020 (campaign); 2024 (online paper) · Existing concrete slab bridge"
permalink: /case-studies/girarde/
case_result_year: 2024
case_order: 9
case_summary: "Examining a 1963 concrete slab bridge whose structural drawings were missing."
case_groups: ["Monitoring"]
case_papers: ["data-informed-examination"]
case_image: "/assets/cases/girarde.webp"
case_illustration: "/assets/cases/illustrations/girarde.svg"
case_illustration_alt: "Conceptual load-test elevation, three deflection measurement targets, hollow-core hypothesis and published identification results."
case_alt: "A side view of the Girarde Bridge, examined when its original structural drawings were unavailable."
case_credit: "Fig. 8A in Bertola, Schiltz and Brühwiler (2026)"
case_source: "https://doi.org/10.1080/15732479.2024.2337088"
case_finding_figures: [["data-informed-examination","/assets/papers/data-informed-examination-fig13.webp"]]
case_origin: "Earlier research"
case_origin_detail: "The case study originated in earlier EPFL work by Numa Bertola, Philippe Schiltz and Eugen Brühwiler. The article was published in 2024 with an additional University of Luxembourg affiliation."
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_context.html %}

{% include case_figure.html image=page.case_illustration alt=page.case_illustration_alt credit="Original schematic prepared for this case study; not an as-built representation." original=true %}

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

Missing documentation left uncertainty about the geometry, reinforcement and supports of the 16.5 m bridge. The team surveyed the bridge and investigated the materials, then compared static and dynamic measurements with candidate finite-element models.

### Sensing system

The static test measured vertical deflection against a fixed reference at quarter-span, midspan and three-quarter-span. Ambient vibration records supplied a natural frequency of 7.44 Hz. A subsequent ground-penetrating radar survey independently checked the cross-section and looked for signs of prestressing.

### Type of monitoring

The 2020 campaign combined staged static truck loading and ambient-vibration testing. The truck loads increased from 200 to 300 and then 600 kN, with unloading after each level. The combination of static deflection and dynamic response helped distinguish competing structural hypotheses.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/girarde-trucks.jpg" alt="The static load test used one truck for the 200 kN configuration and two for the 600 kN configuration." source="https://doi.org/10.1080/15732479.2024.2337088" credit="Fig. 11 in Bertola and Brühwiler (2026)" %}
</div>

### Model and interpretation

The team built two three-dimensional DIANA shell models, one with a solid cross-section and one with voids. The 360 candidate models varied the concrete modulus, asphalt stiffness and support rotational restraint. Error-domain model falsification retained 12 models based on the load-test and vibration data. The separate radar survey also found a hollow section.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/girarde-fem.jpg" alt="Hollow-section numerical model, finite-element mesh, predicted first vibration mode and static deflection under the test load." source="https://doi.org/10.1080/15732479.2024.2337088" credit="Fig. 10 in Bertola and Brühwiler (2026)" %}
</div>

## Key findings

- Using the static and dynamic tests together narrowed the plausible models to a hollow section with no rotational restraint at the supports. Each test alone left ambiguity about the structural configuration.
- The revised structural checks supported continued use of the bridge.

{% include case_publications.html %}
