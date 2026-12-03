---
layout: page
title: "Ferpècle Bridge"
description: "Les Haudères, Valais, Switzerland · 2023–2025 (campaigns) · Prestressed concrete girder bridge"
permalink: /case-studies/ferpecle/
case_order: 1
case_summary: "Using load tests to check how a 1958 prestressed bridge carries traffic after its deck was widened and its supports restrained."
case_groups: ["Monitoring","UHPFRC strengthening"]
case_papers: ["ferpecle-dfos","ferpecle-static-system","bridge-load-testing-review"]
case_image: "/assets/cases/ferpecle-monitoring-photo.jpg"
og_image: "/assets/cases/ferpecle-monitoring-photo.jpg"
case_alt: "A static truck load test on the widened Ferpècle Bridge."
case_credit: "Photograph supplied by Numa Bertola · monitoring project"
case_external: [["Information gain of distributed fiber optic sensors for concrete bridge monitoring","https://doi.org/10.1016/j.prostr.2026.08.002","Procedia Structural Integrity 85, 367–374 (2026)"]]
case_finding_figures: [["ferpecle-dfos","/assets/papers/ferpecle-dfos-fig13.webp"],["ferpecle-static-system","/assets/papers/ferpecle-static-system-fig13.webp"]]
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_context.html %}

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

In 2023, a UHPFRC intervention widened the deck from 5.3 to 7.9 m and restrained the ends of the original prestressed girders. The team then used distributed fibre-optic sensing on both girders during truck load tests in 2023, 2024 and 2025. Independent displacement transducers provided a check on the deflections inferred from the strain profiles.

### Sensing system

Two fibre-optic cables, about 32 m long, were bonded to the outer webs of the prestressed girders. The interrogators recorded longitudinal strain at 2.6 mm spacing and 5 Hz. Six LVDTs provided independent vertical displacements, and thermocouples and mechanically isolated optical fibres helped separate temperature effects from vehicle-induced strain.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/papers/ferpecle-dfos-fig5.webp" alt="Elevation, plan and installation details for the two distributed fibre-optic lines and the six displacement transducers." source="https://doi.org/10.1177/14759217251384701" credit="Fig. 5 in Fabbricatore and Bertola (2025)" %}
</div>

### Type of monitoring

The campaigns in 2023, 2024 and 2025 used repeat static truck tests, with varied transverse and longitudinal positions. Repeating LT1 allowed comparison across years after normalising strain by truck mass. The 2025 campaign also investigated thermal response and collected dynamic measurements.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/ferpecle-trucks.jpg" alt="The five static truck-load configurations and a field photograph from Ferpècle Bridge." source="https://doi.org/10.1177/14759217251384701" credit="Fig. 4 in Fabbricatore and Bertola (2025)" %}
</div>

### Model and interpretation

The DFOS strain profiles informed the load share between girders and were compared with simply supported and fixed-ended beam predictions. With the inferred load share and restraint, the team integrated Euler–Bernoulli curvature to predict spanwise deflection and checked the result against the LVDTs. Local strain peaks were analysed separately as possible opening or closing cracks; the independent drone imagery provides a qualitative comparison, not a reported complete detection benchmark.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/cases/details/ferpecle-fem.jpg" alt="Finite-element model of the widened bridge and its restrained ends. The colour plot shows the computed deformation pattern." source="https://sites.google.com/view/numabertola/consultancy#:~:text=Ferp%C3%A8cle%20Bridge" credit="Ferpècle design study · Numa Bertola" %}
</div>

## Key findings

- The measured strain profiles in the two-truck test were closer to the fixed-ended beam prediction. This provided a field check on whether the strengthening had achieved the intended end restraint.
- The [2026 monitoring study](https://doi.org/10.1016/j.prostr.2026.08.002), Fig. 3e–f, fitted one Monte Carlo configuration to the LVDT measurements across the three campaigns and reported a mean discrepancy of 0.16 mm. For scale, the illustrated response curves reach roughly 4.4 mm on CH1 and 2.2 mm on CH2, with LVDT readings of several millimetres. This pooled absolute error is not a relative error or an independent holdout result. In the 2024 LT5 CH2 signal, 16 strain peaks passed the consistency criteria and were interpreted as opening cracks (Fig. 5). The paper does not report a complete one-to-one drone-map match count, false positives or missed cracks; the detection rate therefore cannot be inferred.
- The [2025 intervention study](https://doi.org/10.1061/JBENF2.BEENG-7234), Fig. 13, estimated 42% lower discounted life-cycle costs (CHF) and 55% lower global warming potential (kg CO₂e) than a hypothetical new reinforced-concrete bridge.

## Basis of the life-cycle comparison

The functional unit is the use of the same crossing for **80 years**. The intervention and replacement scenarios include construction/rehabilitation and maintenance (A1–B5, as defined in the study), with demolition of the original bridge included for replacement; final end of life of the new or retained structure is excluded. The UHPFRC option assumes asphalt renewal every 20 years, whereas replacement includes renewal of asphalt, waterproofing and expansion joints every 20 years and concrete rehabilitation after 40 years. The assessment uses Swiss KBOB factors, 50 km material transport and a **2% annual discount rate** for maintenance costs. Inspection and failure costs are assumed equal. The intervention construction costs are observed project costs; the replacement estimate comes from its preliminary design. See the [study methodology](https://doi.org/10.1061/JBENF2.BEENG-7234).

{% include case_publications.html %}

## Project resources

- [Ferpècle project]({{ '/projects/ferpecle/' | relative_url }})
- [Original monitoring record and figures](https://sites.google.com/view/numabertola/monitoring#:~:text=Ferp%C3%A8cle%20bridge)
- [Original intervention record](https://sites.google.com/view/numabertola/consultancy#:~:text=Ferp%C3%A8cle%20Bridge)
