---
layout: page
title: "Powder Mill Bridge"
description: "Barre, Massachusetts, USA · Field monitoring"
permalink: /case-studies/powder-mill/
case_order: 8
case_summary: "Choosing sensor locations when more than one structural model is plausible."
case_groups: ["Monitoring"]
case_papers: ["multiple-model-classes"]
case_image: "/assets/cases/powder-mill.webp"
case_alt: "A test truck crosses Powder Mill Bridge while the instruments record its response."
case_credit: "Bertola, Pai and Smith · Fig. 11a"
case_source: "https://doi.org/10.1007/s13349-020-00454-9"
case_license: "CC BY 4.0"
---

[← All case studies]({{ '/case-studies/' | relative_url }})

{% include case_figure.html image=page.case_image alt=page.case_alt credit=page.case_credit source=page.case_source license=page.case_license %}

## Assessment

A truck load test on this steel–concrete bridge provided 20 candidate strain-gauge readings. The study compared two plausible finite-element model classes, one of which treated the steel elastic modulus as an additional parameter. It ranked gauges jointly across the two classes and checked the resulting layout against the field data.

## Key findings

- The joint ranking met the study’s 80% information-gain target with eight sensors, compared with ten for the conventional strategy. The selected gauges included some near the truck and others spread along the bridge.
- With field data, the eight-sensor layout rejected 96% and 84% of model instances in the two classes. The ten-sensor layout rejected 96% and 83%.

{% include case_figure.html image="https://media.springernature.com/lw685/springer-static/image/art%3A10.1007%2Fs13349-020-00454-9/MediaObjects/13349_2020_454_Fig16_HTML.png" alt="The eight selected strain-gauge locations across the six girders of Powder Mill Bridge." source="https://link.springer.com/article/10.1007/s13349-020-00454-9/figures/16" credit="Bertola, Pai and Smith (2021), Fig. 16" license="CC BY 4.0" %}

{% include case_publications.html %}
