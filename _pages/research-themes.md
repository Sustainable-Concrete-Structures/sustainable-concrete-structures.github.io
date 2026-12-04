---
layout: page
title: Research Themes
nav_title: Themes
permalink: /research-themes/
nav: true
nav_order: 0.5
description: Regenerative infrastructure engineering for existing concrete structures.
---

<style>
  .lab-themes-overview { margin: 1.25rem 0 2rem; }
  .lab-themes-overview img { display: block; width: 100%; height: auto; max-width: 100%; background: white; }
  .lab-themes-overview figcaption { margin-top: .5rem; }
  .lab-theme {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    gap: 1.25rem;
    align-items: start;
    margin: 1.75rem 0;
    padding-top: 1.25rem;
    border-top: 1px solid var(--global-divider-color, #acb8ba);
    scroll-margin-top: 5rem;
  }
  .lab-theme h2 { margin: 0 0 .55rem; }
  .lab-theme figure { margin: 0; }
  .lab-theme img { display: block; width: 100%; height: auto; border-radius: .3rem; }
  .lab-theme figcaption { margin-top: .4rem; font-size: .9rem; }
  .lab-theme ul { margin-bottom: 0; padding-inline-start: 1.2rem; }
  @media (max-width: 620px) { .lab-theme { grid-template-columns: minmax(0, 1fr); gap: .75rem; } }
</style>

<p>Much of the infrastructure future generations will rely on is already in service. We study how to extend the life of concrete structures by identifying reserve capacity and the mechanisms that govern deterioration, then designing interventions that restore performance. When deconstruction becomes necessary, we study how recovered elements can serve in new structures.</p>

<figure class="lab-themes-overview">
  <a href="{{ '/assets/research/three-research-themes.jpg' | relative_url }}"><img src="{{ '/assets/research/three-research-themes.jpg' | relative_url }}" width="2000" height="927" alt="Three complementary priorities: increase service duration through structural monitoring, regenerate structural performance through UHPFRC intervention, and reuse instead of recycling through reused-concrete floor systems."></a>
  <figcaption>Three complementary research priorities: extending service duration, regenerating structural performance and reusing concrete elements. <small>Source: research overview supplied by Numa Bertola; underlying quarry photograph creator not identified.</small></figcaption>
</figure>

<nav aria-label="Research themes">
  <a href="#data-informed-examination">Data-informed examination</a> · <a href="#regenerative-strengthening">Regenerative strengthening</a> ·
  <a href="#concrete-reuse">Concrete reuse</a>
</nav>

<section id="data-informed-examination" class="lab-theme" aria-labelledby="examination-title">
  <div>
    <h2 id="examination-title">Data-informed examination of existing structures</h2>
    <p>How much capacity does an existing bridge still have? We combine load tests and measurements from new sensing technologies (distributed fibre optics and cholesteric liquid-crystal elastomer coatings) with finite-element models and physics-informed machine learning. We use these data to update structural models and to identify additional reserve capacity that engineers may overlook. Sensor placement and value-of-information analysis help determine which measurements can change a decision.</p>
    <ul>
      <li><a href="{{ '/projects/ferpecle/' | relative_url }}">Ferpècle Bridge</a></li>
      <li><a href="{{ '/projects/brice/' | relative_url }}">BriCE crack-sensing coatings</a></li>
      <li><a href="{{ '/projects/measurement-system-design/' | relative_url }}">Measurement-system design and value of information</a></li>
      <li><a href="{{ '/assets/tools/edmf/' | relative_url }}">Error-domain model falsification (EDMF) applet</a></li>
      <li><a href="{{ '/case-studies/' | relative_url }}?topic=monitoring">Explore monitoring case studies</a></li>
    </ul>
  </div>
  <figure style="margin:0"><img src="{{ '/assets/research/load-test-bridge.webp' | relative_url }}" width="620" height="348" loading="lazy" alt="Two trucks on a bridge during a load test, with survey equipment below the deck."><figcaption class="lab-image-credit"><small>Source: laboratory research overview / Ferpècle monitoring project.</small></figcaption></figure>
</section>

<section id="regenerative-strengthening" class="lab-theme" aria-labelledby="strengthening-title">
  <div>
    <h2 id="strengthening-title">Regenerative strengthening of concrete bridges</h2>
    <p>We develop interventions using ultra-high-performance fibre-reinforced concrete (UHPFRC) to increase load-bearing capacity and improve durability. We test how thin protective layers and strengthening details change the way a bridge carries loads. Our work links lower-impact UHPFRC mixes and the measured response of individual bridges to estimates of life-cycle costs and carbon emissions across bridge networks.</p>
    <ul>
      <li><a href="{{ '/projects/uhpfrc/' | relative_url }}">UHPFRC strengthening and new design</a></li>
      <li><a href="{{ '/projects/bridgen/' | relative_url }}">BRIDGEN monitoring and strengthening</a></li>
      <li><a href="{{ '/projects/matters/' | relative_url }}">MATTERS repair and service-life extension</a></li>
      <li><a href="{{ '/case-studies/' | relative_url }}?topic=uhpfrc-strengthening">Explore UHPFRC strengthening case studies</a></li>
    </ul>
  </div>
  <figure style="margin:0"><img src="{{ '/assets/research/ferpecle-sensing-strengthening.webp' | relative_url }}" width="620" height="352" loading="lazy" alt="Underside of the Ferpècle Bridge with its strengthening layer and sensing line labelled."><figcaption class="lab-image-credit"><small>Source: laboratory research overview / Ferpècle strengthening project (annotated photograph).</small></figcaption></figure>
</section>

<section id="concrete-reuse" class="lab-theme" aria-labelledby="reuse-title">
  <div>
    <h2 id="reuse-title">Concrete reuse</h2>
    <p>When a structure must be deconstructed, we study how to give its concrete elements a second service life. Saw-cutting slabs, walls and beams can alter reinforcement anchorage and expose new surfaces. We combine measurements before deconstruction with mechanical and durability tests to predict how recovered elements will perform under new loads and exposure. We apply this work to reclaimed concrete floors and study the reuse of railway sleepers and prestressed concrete girders.</p>
    <ul>
      <li><a href="{{ '/projects/concrete-reuse/' | relative_url }}">Concrete reuse case studies and publications</a></li>
      <li><a href="{{ '/projects/rescue/' | relative_url }}">ERC RESCUE second-life assessment and design</a></li>
      <li><a href="{{ '/case-studies/flore/' | relative_url }}">FLO:RE reclaimed floor prototype</a></li>
      <li><a href="{{ '/case-studies/' | relative_url }}?topic=reuse">Explore reuse case studies</a></li>
    </ul>
  </div>
  <figure>
    <img src="{{ '/assets/research/slab-installation.webp' | relative_url }}" width="620" height="413" loading="lazy" alt="Two workers guide a recovered concrete slab suspended from lifting chains.">
    <figcaption>Slab recovery for FLO:RE. <a href="https://doi.org/10.1007/s44150-025-00138-2">Küpfer et al. (2025), Fig. 6a</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</figcaption>
  </figure>
</section>
