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
        photo: "https://www.uni.lu/en/person-image/NTAwNzM1MDJfX051bWEgSm95IEJFUlRPTEE=--2048x2048"
        photo_position: "50% 20%"
        photo_source: https://www.uni.lu/fstm-en/research-groups/sustainable-concrete-structures/people/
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
        photo: "https://www.dica.polimi.it/assets/dottorandi/10305109_1790588793.jpg"
        photo_source: https://www.dica.polimi.it/en/dottorato/phd-graduates/
        role: Postdoctoral Researcher
        bio: >-
          Marco works on BriCE, which uses colour-changing coatings to detect and track cracks in concrete.
          His doctoral research at Politecnico di Milano examined how glass textile-reinforced cementitious composites can strengthen existing reinforced concrete structures.
        profile_url: /projects/brice/
        profile_label: BriCE project
      - name: Francesco Fabbricatore
        photo: "https://www.uni.lu/en/person-image/NTAwODUwNDdfX0ZyYW5jZXNjbyBGQUJCUklDQVRPUkU=--2048x2048"
        photo_position: "50% 10%"
        photo_source: https://www.uni.lu/fstm-en/research-groups/sustainable-concrete-structures/people/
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
        photo: "https://events.luxinnovation.lu/images/event/745990e0-6470-f111-ac9a-000d3aac2300/entity/person/91ea7f8f-7c70-f111-ac9b-6045bd954d86/photo/perla-el-boueiz.webp?mw=160&stamp=2026-06-25T11%3A00%3A48.51"
        photo_source: https://events.luxinnovation.lu/e/european-funding-opportunities-for-the-constructio/speaker/91ea7f8f-7c70-f111-ac9b-6045bd954d86/perla-el-boueiz
        role: Research Assistant
        bio: >-
          Perla contributed to BriCE and co-authored a study on using colour-changing coatings to detect and track cracks in concrete.
        profile_url: /projects/brice/
        profile_label: BriCE project
---


<style>
  .lab-member-group { margin: 1.75rem 0 2rem; }
  .lab-member-card {
    display: grid;
    grid-template-columns: 7.5rem minmax(0, 1fr);
    gap: 1.25rem;
    align-items: start;
    padding: 1.15rem 0;
    border-bottom: 1px solid var(--global-divider-color, #a9b6b8);
  }
  .lab-member-card h3 { margin: 0 0 .3rem; font-size: 1.25rem; }
  .lab-member-role { font-weight: 600; margin: 0 0 .6rem; }
  .lab-member-card p:last-child { margin-bottom: 0; }
  .lab-member-photo, .lab-member-initials {
    display: block;
    width: 100%;
    aspect-ratio: 1 / 1;
    border-radius: .45rem;
    object-fit: cover;
  }
  .lab-member-initials {
    display: grid;
    place-items: center;
    font-size: 1.7rem;
    font-weight: 600;
    background: #84939722;
    color: var(--global-text-color);
    border: 1px solid #84939755;
  }
  .lab-member-photo[hidden], .lab-member-initials[hidden] { display: none; }
  .lab-member-links { font-size: .93rem; }
  @media (max-width: 480px) {
    .lab-member-card { grid-template-columns: 4.5rem minmax(0, 1fr); gap: .8rem; }
    .lab-member-initials { font-size: 1.25rem; }
  }
</style>

{% for group in page.member_groups %}
<section class="lab-member-group" markdown="0" aria-labelledby="member-group-{{ forloop.index }}">
  <h2 id="member-group-{{ forloop.index }}">{{ group.title | escape }}</h2>
  {% for member in group.members %}
    <article class="lab-member-card">
      <div class="lab-member-avatar">
        {% assign names = member.name | split: ' ' %}
        {% assign last_name = names | last %}
        {% if member.photo %}
          <img class="lab-member-photo" src="{{ member.photo | escape }}" alt="Portrait of {{ member.name | escape }}" width="320" height="320" loading="lazy" decoding="async" style="object-position: {{ member.photo_position | default: '50% 50%' | escape }}" onerror="this.hidden=true;this.nextElementSibling.hidden=false">
        {% endif %}
        <div class="lab-member-initials" aria-hidden="true"{% if member.photo %} hidden{% endif %}>{{ names.first | slice: 0, 1 }}{{ last_name | slice: 0, 1 }}</div>
      </div>
      <div>
        <h3>{{ member.name | escape }}</h3>
        <p class="lab-member-role">{{ member.role | escape }}</p>
        <p>{{ member.bio | escape }}</p>
        {% assign profile_url = member.profile_url %}
        {% assign profile_prefix = profile_url | slice: 0, 1 %}
        {% if profile_prefix == '/' %}{% assign profile_url = profile_url | relative_url %}{% endif %}
        <p class="lab-member-links"><a href="{{ profile_url | escape }}">{{ member.profile_label | escape }}</a>{% if member.github %} · <a href="https://github.com/{{ member.github }}">GitHub</a>{% endif %}{% if member.orcid %} · <a href="https://orcid.org/{{ member.orcid }}">ORCID</a>{% endif %}{% if member.photo_source %} · <a href="{{ member.photo_source | escape }}">Photo credit</a>{% endif %}</p>
      </div>
    </article>
  {% endfor %}
</section>
{% endfor %}

[University group directory](https://www.uni.lu/fstm-en/research-groups/sustainable-concrete-structures/people/) · [Lab GitHub organization](https://github.com/Sustainable-Concrete-Structures)
