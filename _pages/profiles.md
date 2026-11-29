---
layout: page
title: People
permalink: /people/
nav: true
nav_order: 4
description: Sustainable Concrete Structures Laboratory, University of Luxembourg.
members:
  - name: Numa Bertola
    role: Group head
    github: NumaBertola
    orcid: 0000-0002-4151-3123
  - name: Francesco Fabbricatore
    role: Doctoral researcher in distributed fibre-optic sensing
    orcid: 0009-0003-2198-6868
---

{% for member in page.members %}
### {{ member.name }}

{{ member.role }}{% if member.github %} · [GitHub](https://github.com/{{ member.github }}){% endif %}{% if member.orcid %} · [ORCID](https://orcid.org/{{ member.orcid }}){% endif %}

{% endfor %}

[University group directory](https://www.uni.lu/fstm-en/research-groups/sustainable-concrete-structures/people/) · [Lab GitHub organization](https://github.com/Sustainable-Concrete-Structures)
