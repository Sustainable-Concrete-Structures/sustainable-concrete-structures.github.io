---
layout: page
title: People
permalink: /people/
nav: true
nav_order: 4
description: Sustainable Concrete Structures Laboratory, University of Luxembourg.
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
  - name: Francesco Fabbricatore
    role: Doctoral Researcher
    bio: >-
      Francesco develops methods to assess prestressed concrete bridges using distributed fibre-optic sensing and static load tests.
      His work on the Ferpècle Bridge uses strain measurements to detect cracks, estimate deflections and study how temperature affects the bridge’s response.
    profile_url: https://orbilu.uni.lu/profile?uid=50085047
    profile_label: Publications
    orcid: 0009-0003-2198-6868
---

{% for member in page.members %}
## {{ member.name }}

**{{ member.role }}**

{{ member.bio }}

[{{ member.profile_label }}]({{ member.profile_url }}){% if member.github %} · [GitHub](https://github.com/{{ member.github }}){% endif %}{% if member.orcid %} · [ORCID](https://orcid.org/{{ member.orcid }}){% endif %}

{% endfor %}

[University group directory](https://www.uni.lu/fstm-en/research-groups/sustainable-concrete-structures/people/) · [Lab GitHub organization](https://github.com/Sustainable-Concrete-Structures)
