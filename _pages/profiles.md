---
layout: page
title: People
permalink: /people/
nav: true
nav_order: 4
description: Sustainable Concrete Structures Laboratory, University of Luxembourg.
member_groups:
  - title: Current Members
    members:
      - name: Numa Bertola
        role: Assistant Professor and Group Head
        bio: >-
          Numa leads the Sustainable Concrete Structures Laboratory at the University of Luxembourg.
          His research combines bridge monitoring, UHPFRC strengthening and the reuse of structural concrete elements to extend service life.
          He completed his PhD at the Singapore-ETH Centre and held a postdoctoral position at EPFL before joining the University of Luxembourg in 2024.
        profile_url: https://www.uni.lu/fstm-en/people/numa-joy-bertola/
        profile_label: University profile
        github: NumaBertola
        orcid: 0000-0002-4151-3123
      - name: Marco Rampini
        role: Postdoctoral Researcher
        bio: >-
          Marco works on BriCE, which uses colour-changing coatings to detect and track cracks in concrete.
          His doctoral research at Politecnico di Milano examined how glass textile-reinforced cementitious composites can strengthen existing reinforced concrete structures.
        profile_url: /projects/brice/
        profile_label: BriCE project
      - name: Francesco Fabbricatore
        role: Doctoral Researcher
        bio: >-
          Francesco develops methods to assess prestressed concrete bridges using distributed fibre-optic sensing and static load tests.
          His work on the Ferpècle Bridge uses strain measurements to detect cracks, estimate deflections and study how temperature affects the bridge’s response.
        profile_url: https://orbilu.uni.lu/profile?uid=50085047
        profile_label: Publications
        orcid: 0009-0003-2198-6868
      - name: Raphael Saraiva
        role: Doctoral Researcher
        bio: >-
          Raphael contributes to BRIDGEN, a collaboration with Université Laval that combines structural monitoring and strengthening to extend the service life of existing concrete bridges.
        profile_url: /projects/bridgen/
        profile_label: BRIDGEN project
      - name: Jacques Aoustin
        role: Doctoral Researcher
        bio: >-
          Jacques has a background in concrete recycling and mineral carbonation.
          At TU Delft, he used handheld X-ray fluorescence to identify cement types in concrete as part of research on increasing the use of recycled concrete aggregates.
        profile_url: https://repository.tudelft.nl/record/uuid%3A6e394791-799e-436d-aabb-c01cef597b80
        profile_label: TU Delft thesis
      - name: Joey Hucher
        role: Doctoral Researcher
        bio: >-
          Joey brings a background in geotechnical engineering to MATTERS.
          The project develops methods to extend the service life of transport infrastructure and assess reclaimed concrete elements for reuse.
        profile_url: /projects/matters/
        profile_label: MATTERS project
  - title: Past Members
    members:
      - name: Perla El Boueiz
        role: Research Assistant
        bio: >-
          Perla contributed to BriCE and co-authored a study on using colour-changing coatings to detect and track cracks in concrete.
        profile_url: /projects/brice/
        profile_label: BriCE project
---

{% for group in page.member_groups %}
## {{ group.title }}

{% for member in group.members %}
### {{ member.name }}

**{{ member.role }}**

{{ member.bio }}

{% assign profile_url = member.profile_url %}
{% assign profile_prefix = profile_url | slice: 0, 1 %}
{% if profile_prefix == '/' %}{% assign profile_url = profile_url | relative_url %}{% endif %}
[{{ member.profile_label }}]({{ profile_url }}){% if member.github %} · [GitHub](https://github.com/{{ member.github }}){% endif %}{% if member.orcid %} · [ORCID](https://orcid.org/{{ member.orcid }}){% endif %}

{% endfor %}
{% endfor %}

[University group directory](https://www.uni.lu/fstm-en/research-groups/sustainable-concrete-structures/people/) · [Lab GitHub organization](https://github.com/Sustainable-Concrete-Structures)
