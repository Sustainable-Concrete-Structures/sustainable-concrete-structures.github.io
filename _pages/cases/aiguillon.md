---
layout: page
title: "Aiguillon Railway Bridge"
description: "Aiguillon, Switzerland · 2021 (construction) · Precast UHPFRC railway bridge"
permalink: /case-studies/aiguillon/
case_result_year: 2022
case_order: 5
case_summary: "Testing the cast joint between two precast UHPFRC elements before installing a railway bridge during a short closure."
case_groups: ["UHPFRC new design"]
case_papers: ["uhpfrc-keying-joint"]
case_external: [["Short span UHPFRC railway bridge in Switzerland – From design to implementation","https://doi.org/10.2749/prague.2022.0277"]]
case_image: "/assets/cases/aiguillon.webp"
og_image: "/assets/cases/aiguillon.webp"
case_alt: "Lifting the joined UHPFRC elements into position at the Aiguillon railway crossing."
case_credit: "Fig. 2c in Bertola et al. (2022)"
case_source: "https://doi.org/10.1617/s11527-022-01931-x"
case_license: "CC BY 4.0"
case_finding_figures: [["uhpfrc-keying-joint","/assets/papers/uhpfrc-keying-joint-fig9.webp"]]
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_context.html %}

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Structural design

The bridge carries a narrow-gauge railway across the Aiguillon road crossing. The 6.6 m span carries one narrow-gauge track and two side walkways. The trough is 5.7 m wide overall, as reported in the design and construction paper. The 60 mm deck slab is supported by 180 mm-deep transverse beams at 650 mm spacing. The trough was split longitudinally into two precast UHPFRC elements for transport. The contractor joined the halves beside the track with a cast-in-place UHPFRC key, then lifted the assembled deck into position with a mobile crane. The night-time installation took about three hours.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/aiguillon-design.jpg" alt="Bridge model showing the longitudinal cast-in-place key in green and the precast elements in blue, beside a photograph of the first precast element." source="https://doi.org/10.1617/s11527-022-01931-x" credit="Fig. 2a–b in Bertola et al. (2022)" license="CC BY 4.0" %}
</div>

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/aiguillon-drawings.jpg" alt="Bridge elevation at the road crossing and transverse section of the trough, with the track, ballast and side walkways." source="https://doi.org/10.2749/prague.2022.0277" credit="Trinh et al. (2022) · Figs. 2–3" %}
{% include case_figure.html image="/assets/cases/details/aiguillon-casting.jpg" alt="Factory casting of one half of the trough and site casting of the longitudinal key between the precast halves." source="https://doi.org/10.2749/prague.2022.0277" credit="Trinh et al. (2022) · Figs. 8–9" %}
</div>

## Structural analysis and joint test

A three-dimensional finite-element model was used to size the trough for rail traffic, including derailment loads. The design treated the walkway as the compression flange and the main girder as the tension flange under sagging bending. The joint verification neglected tensile resistance from the UHPFRC at the interfaces.

The steel fibres in the precast halves stop at the two interfaces with the cast-in-place key. EPFL tested a full-scale transverse beam before construction to check how those interfaces affected cracking and resistance. The setup loaded the specimen in bending, using displacement transducers and digital image correlation to trace deformation and crack opening.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/aiguillon-specimen.jpg" alt="Test specimen elevations and sections showing the precast elements, the cast-in-place key and reinforcement details." source="https://doi.org/10.1617/s11527-022-01931-x" credit="Fig. 3 in Bertola et al. (2022)" license="CC BY 4.0" %}
{% include case_figure.html image="/assets/papers/uhpfrc-keying-joint-fig5.webp" alt="Laboratory loading and instrumentation for the full-scale test specimen." source="https://doi.org/10.1617/s11527-022-01931-x" credit="Fig. 5 in Bertola et al. (2022)" license="CC BY 4.0" %}
</div>

## Key findings

- The specimen remained elastic through the 60 kN service-load cycles in the laboratory setup.
- The measured peak resistance agreed with the analytical prediction. The specimen continued to deform after peak load as the joint-interface crack opened.

{% include case_publications.html %}

## Project resources

- [Original project record and photographs](https://sites.google.com/view/numabertola/consultancy#:~:text=Aiguillon%20railway%20bridge)
