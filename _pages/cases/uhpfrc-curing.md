---
layout: page
title: "Early-age UHPFRC beam"
description: "EPFL, Lausanne, Switzerland · 2025 (study) · Instrumented UHPFRC laboratory T-beam"
permalink: /case-studies/uhpfrc-curing/
case_result_year: 2025
case_original: true
case_order: 14
case_summary: "Following the hardening of a 4.2 m UHPFRC T-beam with embedded sensors."
case_groups: ["Monitoring"]
case_papers: ["early-age-uhpfrc"]
case_image: "/assets/cases/illustrations/uhpfrc-curing.svg"
case_alt: "Conceptual UHPFRC T-beam with embedded sensing and published monitoring quantities; sensor positions are symbolic."
case_credit: "Original explanatory schematic based on Bertola et al. (2025)."
case_source: "https://doi.org/10.1016/j.conbuildmat.2025.140319"
case_finding_figures: [["early-age-uhpfrc","/assets/papers/early-age-uhpfrc-fig13.webp"],["early-age-uhpfrc","/assets/papers/early-age-uhpfrc-fig3.webp"]]
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_context.html %}

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license original=page.case_original %}

## Assessment

Ultrasonic transducers and thermocouples were placed in a 4.2 m UHPFRC T-beam before casting. During the first 20 days, the transducers alternated between sending ultrasonic pulses and listening for acoustic emissions. The team used pulse travel times to estimate dynamic stiffness along different sensor paths.

### Sensing system

The 4.2 m beam contained 24 embedded ultrasonic transducers and 15 thermocouples. Each transducer could send a pulse to the others or listen for acoustic emissions from the hardening material. Thermocouples tracked the temperature history at multiple locations.

<div class="case-method-figures" markdown="0">
{% include case_figure.html image="/assets/papers/early-age-uhpfrc-fig1.webp" alt="The T-beam geometry and the embedded ultrasonic and temperature sensor layout." source="https://doi.org/10.1016/j.conbuildmat.2025.140319" credit="Fig. 1 in Bertola et al. (2025)" %}
</div>

### Type of monitoring

Laboratory monitoring covered the first 20 days after mixing. During active measurements, the network sent ultrasonic pulses and recorded their travel times. During passive periods, the same network recorded spontaneous acoustic events, which helped identify changes in material activity during curing.

### Model and interpretation

The analysis calculated P-wave velocity from travel time and the known distance between transducers. A linear-elastic wave relation converted velocity to a dynamic modulus using material density and an assumed Poisson’s ratio. The passive records were analysed using event statistics and compared with the temperature history.

## Key findings

- Acoustic activity continued after the early temperature peak. Around 185 hours, frequent bursts gave way to a lower event rate.
- The estimated dynamic modulus increased between about two and seventeen days. Differences between sensor paths remained, showing that stiffness evolved unevenly within the beam.

{% include case_publications.html %}
