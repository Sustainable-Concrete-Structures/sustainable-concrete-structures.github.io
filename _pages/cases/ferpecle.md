---
layout: page
title: "Ferpècle Bridge"
description: "Les Haudères, Switzerland · 2023–2025"
permalink: /case-studies/ferpecle/
case_order: 1
case_summary: "Using load tests to check how a 1958 prestressed bridge carries traffic after its deck was widened and its supports restrained."
case_groups: ["Monitoring","UHPFRC strengthening"]
case_papers: ["ferpecle-dfos","ferpecle-static-system","bridge-load-testing-review"]
case_image: "/assets/cases/ferpecle.webp"
case_alt: "A static truck load test on the widened Ferpècle Bridge."
case_credit: "Fabbricatore and Bertola · Fig. 4b"
case_source: "https://doi.org/10.1177/14759217251384701"
case_external: [["Information gain of distributed fiber optic sensors for concrete bridge monitoring","https://doi.org/10.1016/j.prostr.2026.08.002"]]
case_finding_figures: [["ferpecle-dfos","/assets/papers/ferpecle-dfos-fig13.webp"],["ferpecle-static-system","/assets/papers/ferpecle-static-system-fig13.webp"]]
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

In 2023, a UHPFRC intervention widened the deck from 5.3 to 7.9 m and restrained the ends of the original prestressed girders. The team then used distributed fibre-optic sensing on both girders during truck load tests in 2023, 2024 and 2025. Independent displacement transducers provided a check on the deflections inferred from the strain profiles.

### Sensing system

Two fibre-optic cables, about 32 m long, were bonded to the outer webs of the prestressed girders. The interrogators recorded longitudinal strain at 2.6 mm spacing and 5 Hz. Six LVDTs provided independent vertical displacements, and thermocouples and mechanically isolated optical fibres helped separate temperature effects from vehicle-induced strain.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/papers/ferpecle-dfos-fig5.webp" alt="Elevation, plan and installation details for the two distributed fibre-optic lines and the six displacement transducers." source="https://doi.org/10.1177/14759217251384701" credit="Fabbricatore and Bertola · Fig. 5" %}
</div>

### Type of monitoring

The campaigns in 2023, 2024 and 2025 used repeat static truck tests, with varied transverse and longitudinal positions. Repeating LT1 allowed comparison across years after normalising strain by truck mass. The 2025 campaign also investigated thermal response and collected dynamic measurements.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/ferpecle-trucks.jpg" alt="The five static truck-load configurations and a field photograph from Ferpècle Bridge." source="https://doi.org/10.1177/14759217251384701" credit="Fabbricatore and Bertola · Fig. 4" %}
</div>

### Model and interpretation

The DFOS strain profiles informed the load share between girders and were compared with simply supported and fixed-ended beam predictions. With the inferred load share and restraint, the team integrated Euler–Bernoulli curvature to predict spanwise deflection and checked the result against the LVDTs. Local strain peaks were assessed separately against crack traces mapped from drone imagery.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/ferpecle-fem.jpg" alt="Finite-element model of the widened bridge and its restrained ends. The colour plot shows the computed deformation pattern." source="https://sites.google.com/view/numabertola/consultancy#:~:text=Ferp%C3%A8cle%20Bridge" credit="Ferpècle design study · Numa Bertola" %}
</div>

## Key findings

- The measured strain profiles in the two-truck test were closer to the fixed-ended beam prediction. This provided a field check on whether the strengthening had achieved the intended end restraint.
- The three-year monitoring analysis reported an average best-fit deflection discrepancy of 0.16 mm. In the 2024 two-truck test, the illustrated crack-detection procedure flagged 16 local strain peaks on girder CH2.
- The design study estimated 42% lower life-cycle cost and 55% lower environmental impact than replacement for the alternatives it examined.

{% include case_publications.html %}

## Interactive model identification

- [Sensor-placement results for Ferpècle]({{ '/assets/tools/sensor-placement/' | relative_url }}?case=ferpecle#verified-cases)
- [EDMF model-falsification results]({{ '/assets/tools/edmf/' | relative_url }}?case=ferpecle#case-studies)
- [Predicted versus observed information gain]({{ '/assets/tools/edmf/' | relative_url }}?case=ferpecle#validation-2020)

## Project resources

- [Ferpècle project]({{ '/projects/ferpecle/' | relative_url }})
- [Original monitoring record and figures](https://sites.google.com/view/numabertola/monitoring#:~:text=Ferp%C3%A8cle%20bridge)
- [Original intervention record](https://sites.google.com/view/numabertola/consultancy#:~:text=Ferp%C3%A8cle%20Bridge)
