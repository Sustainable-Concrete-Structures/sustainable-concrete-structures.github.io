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
        portrait_name: Prof. Numa Bertola
        portrait_role: PI
        photo: "/assets/people/numa-bertola.jpg"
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
        portrait_name: Dr. Marco Rampini
        portrait_role: Postdoc
        photo: "/assets/people/marco-rampini.jpg"
        role: Postdoctoral Researcher
        bio: >-
          Marco works on BriCE, which uses colour-changing coatings to detect and track cracks in concrete.
          His doctoral research at Politecnico di Milano examined how glass textile-reinforced cementitious composites can strengthen existing reinforced concrete structures.
        profile_url: /projects/brice/
        profile_label: BriCE project
      - name: Francesco Fabbricatore
        photo: "/assets/people/francesco-fabbricatore.jpg"
        portrait_role: PhD
        role: Doctoral Researcher
        bio: >-
          Francesco develops methods to assess prestressed concrete bridges using distributed fibre-optic sensing and static load tests.
          His work on the Ferpècle Bridge uses strain measurements to detect cracks, estimate deflections and study how temperature affects the bridge’s response.
        profile_url: https://orbilu.uni.lu/profile?uid=50085047
        profile_label: Publications
        orcid: 0009-0003-2198-6868
      - name: Raphael Saraiva
        photo: "/assets/people/raphael-saraiva.png"
        portrait_role: PhD
        role: Doctoral Researcher
        bio: >-
          Raphael contributes to BRIDGEN, a collaboration with Université Laval that combines structural monitoring and strengthening to extend the service life of existing concrete bridges.
        profile_url: /projects/bridgen/
        profile_label: BRIDGEN project
      - name: Jacques Aoustin
        photo: "/assets/people/jacques-aoustin.png"
        portrait_role: PhD
        role: Doctoral Researcher
        bio: >-
          Jacques works on carbon uptake and the durability of reused concrete within NEXUS. He has a background in concrete recycling and mineral carbonation.
          At TU Delft, he used handheld X-ray fluorescence to identify cement types in concrete as part of research on increasing the use of recycled concrete aggregates.
        profile_url: https://repository.tudelft.nl/record/uuid%3A6e394791-799e-436d-aabb-c01cef597b80
        profile_label: TU Delft thesis
      - name: Joey Hucher
        portrait_role: PhD
        role: Doctoral Researcher
        bio: >-
          Joey brings a background in geotechnical engineering to MATTERS.
          The project develops methods to extend the service life of transport infrastructure and assess reclaimed concrete elements for reuse.
        profile_url: /projects/matters/
        profile_label: MATTERS project
      - name: Seyedali GHAEMMAGHAMI HEZAVEH
        portrait_role: Student assistant
        role: Student Assistant
  - title: Incoming Members
    members:
      - name: Elias Silva
        portrait_role: Incoming PhD
        role: Incoming Doctoral Researcher
        bio: >-
          Elias will join the laboratory as a doctoral researcher on the MATTERS project, which develops methods for extending the service life of transport infrastructure.
        profile_url: /projects/matters/
        profile_label: MATTERS project
  - title: Past Members
    members:
      - name: Perla El Boueiz
        photo: "/assets/people/perla-el-boueiz.jpg"
        portrait_role: Former research assistant
        role: Research Assistant
        bio: >-
          Perla contributed to BriCE and co-authored a study on using colour-changing coatings to detect and track cracks in concrete.
        profile_url: /projects/brice/
        profile_label: BriCE project
      - name: Andrea Kiss
        portrait_role: MSc student (2025)
        role: MSc Student (2025)
        thesis: "Advantages of graphene in steel fibre reinforced concrete for industrial flooring"
      - name: Youssef Elkerdany
        portrait_role: MSc student (2025)
        role: MSc Student (2025)
        thesis: "Finite element modeling and structural assessment of a concrete bridge before and after widening"
      - name: André Magalhaes
        portrait_role: MSc student (2026)
        role: MSc Student (2026)
        thesis: "Design of a UHPFRC footbridge in Mersch"
      - name: Chioma Omenyi
        portrait_role: MSc student (2026)
        role: MSc Student (2026)
        thesis: "Design of reused-concrete elements for a building in Luxembourg"
---


<style>
  .lab-member-group { margin: 1.75rem 0 2rem; }
  .lab-portrait-grid {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 1.1rem .7rem;
    align-items: start;
    margin: 1.2rem 0;
  }
  .lab-portrait-card {
    display: grid;
    grid-template-rows: minmax(2.9rem, auto) auto auto;
    justify-items: center;
    text-align: center;
    gap: .6rem;
    min-width: 0;
  }
  .lab-portrait-name {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 0;
    font-size: 1rem;
    font-weight: 650;
    line-height: 1.25;
    text-align: center;
    overflow-wrap: anywhere;
  }
  .lab-member-avatar {
    display: grid;
    place-items: center;
    width: min(100%, 8.5rem);
    aspect-ratio: 1 / 1;
  }
  /* Keep the original image proportions; the circular presentation matches
     the slide without enlarging or cropping the source photograph. */
  .lab-member-photo {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center;
    border-radius: 50%;
  }
  .lab-member-initials {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    font-size: 1.7rem;
    font-weight: 600;
    background: #84939722;
    color: var(--global-text-color);
    border: 1px solid #84939755;
    box-sizing: border-box;
  }
  .lab-member-photo[hidden], .lab-member-initials[hidden] { display: none; }
  .lab-portrait-role { font-weight: 550; font-size: .95rem; margin: 0; line-height: 1.35; }
  .lab-member-bios { margin: 2.5rem 0 1.5rem; }
  .lab-member-bio-group { margin: 1.25rem 0 1.8rem; }
  .lab-member-card {
    padding: 1.1rem 0;
    border-bottom: 1px solid var(--global-divider-color, #a9b6b8);
    scroll-margin-top: 1rem;
  }
  .lab-member-card h4 { margin: 0 0 .3rem; font-size: 1.2rem; }
  .lab-member-role { font-weight: 600; margin: 0 0 .6rem; }
  .lab-member-card p:last-child { margin-bottom: 0; }
  .lab-member-links, .lab-member-projects { font-size: .93rem; }
  .lab-member-projects { margin:.35rem 0; line-height:1.5; }
  @media (max-width: 760px) {
    .lab-portrait-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.5rem .9rem; }
  }
  @media (max-width: 430px) {
    .lab-portrait-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .lab-member-initials { font-size: 1.4rem; }
  }
</style>

{% for group in page.member_groups %}
<section class="lab-member-group" markdown="0" aria-labelledby="member-group-{{ forloop.index }}">
  <h2 id="member-group-{{ forloop.index }}">{{ group.title | escape }}</h2>
  <div class="lab-portrait-grid">
    {% for member in group.members %}
      <div class="lab-portrait-card">
        <a class="lab-portrait-name" href="#profile-{{ member.name | slugify }}">{{ member.portrait_name | default: member.name | escape }}</a>
        <div class="lab-member-avatar">
          {% assign names = member.name | split: ' ' %}
          {% assign last_name = names | last %}
          {% if member.photo %}
            <img class="lab-member-photo" src="{{ member.photo | escape }}" alt="Portrait of {{ member.name | escape }}" width="320" height="320" decoding="async" onerror="this.hidden=true;this.nextElementSibling.hidden=false">
          {% endif %}
          <div class="lab-member-initials" aria-hidden="true"{% if member.photo %} hidden{% endif %}>{{ names.first | slice: 0, 1 }}{{ last_name | slice: 0, 1 }}</div>
        </div>
        <p class="lab-portrait-role">{{ member.portrait_role | default: member.role | escape }}</p>
      </div>
    {% endfor %}
  </div>
</section>
{% endfor %}

<section class="lab-member-bios" markdown="0" aria-labelledby="member-profiles">
  <h2 id="member-profiles">Member profiles</h2>
  {% for group in page.member_groups %}
    <section class="lab-member-bio-group" aria-labelledby="profile-group-{{ forloop.index }}">
      <h3 id="profile-group-{{ forloop.index }}">{{ group.title | escape }}</h3>
      {% for member in group.members %}
        <article class="lab-member-card" id="profile-{{ member.name | slugify }}">
          <h4>{{ member.name | escape }}</h4>
          <p class="lab-member-role">{{ member.role | escape }}</p>
          {% if member.bio %}<p>{{ member.bio | escape }}</p>{% endif %}
          {% if member.thesis %}<p class="lab-member-thesis"><strong>MSc thesis:</strong> {{ member.thesis | escape }}</p>{% endif %}
          {% assign member_key = member.name | slugify %}
          {% assign linked_projects = '' | split: ',' %}
          {% assign linked_themes = '' | split: ',' %}
          {% for project in site.data.lab_research.projects %}
            {% for person in project.profile.team %}
              {% if person[2] == member_key %}
                {% if project.research_type == 'theme' %}
                  {% assign linked_themes = linked_themes | push: project %}
                {% else %}
                  {% assign linked_projects = linked_projects | push: project %}
                {% endif %}
                {% break %}
              {% endif %}
            {% endfor %}
          {% endfor %}
          {% if linked_projects.size > 0 %}<p class="lab-member-projects"><strong>Projects:</strong> {% for project in linked_projects %}<a href="{{ '/projects/' | relative_url }}{{ project.slug }}/">{{ project.name | escape }}</a>{% unless forloop.last %} · {% endunless %}{% endfor %}</p>{% endif %}
          {% if linked_themes.size > 0 %}<p class="lab-member-projects"><strong>Research themes:</strong> {% for project in linked_themes %}<a href="{{ '/projects/' | relative_url }}{{ project.slug }}/">{{ project.research_title | default: project.name | escape }}</a>{% unless forloop.last %} · {% endunless %}{% endfor %}</p>{% endif %}
          {% assign profile_url = member.profile_url %}
          {% assign profile_prefix = profile_url | slice: 0, 1 %}
          {% if profile_prefix == '/' %}{% assign profile_url = profile_url | relative_url %}{% endif %}
          {% assign profile_is_project = false %}{% if member.profile_url contains '/projects/' and linked_projects.size > 0 %}{% assign profile_is_project = true %}{% endif %}
          {% capture member_links %}{% assign separator = '' %}{% if member.profile_url and profile_is_project == false %}<a href="{{ profile_url | escape }}">{{ member.profile_label | escape }}</a>{% assign separator = ' · ' %}{% endif %}{% if member.github %}{{ separator }}<a href="https://github.com/{{ member.github }}">GitHub</a>{% assign separator = ' · ' %}{% endif %}{% if member.orcid %}{{ separator }}<a href="https://orcid.org/{{ member.orcid }}">ORCID</a>{% assign separator = ' · ' %}{% endif %}{% if member.photo_source %}{{ separator }}<a href="{{ member.photo_source | escape }}">Photo credit</a>{% endif %}{% endcapture %}
          {% assign member_links = member_links | strip %}
          {% if member_links != empty %}<p class="lab-member-links">{{ member_links }}</p>{% endif %}
        </article>
      {% endfor %}
    </section>
  {% endfor %}
</section>

[University group directory](https://www.uni.lu/fstm-en/research-groups/sustainable-concrete-structures/people/) · [Lab GitHub organization](https://github.com/Sustainable-Concrete-Structures)
