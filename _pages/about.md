---
layout: page
title: Sustainable Concrete Structures Laboratory
permalink: /
description: Department of Engineering · University of Luxembourg
---

<style>
  .lab-home-intro { display:grid;grid-template-columns:1fr 1fr;gap:1.6rem;align-items:center;margin:1.5rem 0 2rem }
  .lab-home-intro h2 { font-size:clamp(1.6rem,3.6vw,2.35rem);margin:0 0 .65rem }
  .lab-home-intro img { display:block;width:100%;height:auto;border-radius:.35rem }
  .lab-home-intro p { margin:0 0 .8rem }
  .lab-home-projects { display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,13.5rem),1fr));gap:1.25rem;margin:1rem 0 2.25rem }
  .lab-home-projects article { min-width:0 }
  .lab-home-projects img { height:auto;width:100%;aspect-ratio:16/9;object-fit:cover;display:block;border-radius:.3rem }
  .lab-home-projects h3 { margin:.75rem 0 .4rem;font-size:1.23rem }
  .lab-home-projects p { margin:0 0 .5rem }
  .lab-home-projects ul { padding-inline-start:1.15rem;margin:0 }
  .lab-home-framework { margin:1rem 0 1.6rem }
  .lab-home-framework img { display:block;width:100%;height:auto;max-width:850px;background:white }
  .lab-home-framework figcaption { font-size:.93rem;margin-top:.5rem;max-width:75ch }
  @media (max-width:620px) { .lab-home-intro { grid-template-columns:1fr;gap:.6rem } }
</style>

<section class="lab-home-intro" aria-labelledby="lab-approach">
  <div>
    <h2 id="lab-approach">Regenerative infrastructure engineering</h2>
    <p>How much longer can a bridge carry traffic? Could its concrete serve in another structure? We use field measurements and structural models to uncover reserve capacity, design strengthening that extends service life, and assess elements for reuse when deconstruction becomes necessary.</p>
    <p><a href="{{ '/research-themes/' | relative_url }}"><strong>Explore research themes</strong></a> · <a href="{{ '/case-studies/' | relative_url }}">Find a case study</a> · <a href="{{ '/research/' | relative_url }}">See projects</a></p>
  </div>
  <img src="{{ '/assets/research/concrete-viaduct.webp' | relative_url }}" width="900" height="624" alt="View from the bridge deck towards a series of inclined towers and cables against a mountain slope.">
</section>

<h2 id="research-projects">Research themes</h2>
<div class="lab-home-projects">
  <article>
    <img src="{{ '/assets/research/load-test-bridge.webp' | relative_url }}" width="620" height="348" loading="lazy" alt="Two orange trucks on the bridge deck during a load test, with survey equipment below the deck.">
    <h3>Assess existing structures</h3>
    <p>We compare strains and deflections with model predictions to understand how bridges carry loads. Sensor placement and value-of-information analysis help us choose measurements that could change an engineering decision.</p>
    <ul>
      <li><a href="{{ '/projects/ferpecle/' | relative_url }}">Ferpècle Bridge</a></li>
      <li><a href="{{ '/projects/brice/' | relative_url }}">BriCE crack-sensing coatings</a></li>
      <li><a href="{{ '/projects/measurement-system-design/' | relative_url }}">Sensor placement and value of information</a></li>
    </ul>
  </article>
  <article>
    <img src="{{ '/assets/research/ferpecle-sensing-strengthening.webp' | relative_url }}" width="620" height="352" loading="lazy" alt="Underside of Ferpècle Bridge with the strengthening layer and a sensing line labelled.">
    <h3>Strengthen concrete bridges</h3>
    <p>Thin layers of ultra-high-performance fibre-reinforced concrete (UHPFRC) can protect a deck and change how forces travel through it. We test strengthening details, measure the response before and after intervention, and compare costs and emissions across bridge networks.</p>
    <ul>
      <li><a href="{{ '/projects/bridgen/' | relative_url }}">BRIDGEN monitoring and strengthening</a></li>
      <li><a href="{{ '/projects/matters/' | relative_url }}">MATTERS repair and service-life extension</a></li>
      <li><a href="{{ '/projects/uhpfrc/' | relative_url }}">UHPFRC materials and bridge design</a></li>
    </ul>
  </article>
  <article>
    <img src="{{ '/assets/research/slab-installation.webp' | relative_url }}" width="620" height="413" loading="lazy" alt="Two workers in high-visibility clothing guide a slab hanging from four chains at a deconstruction site.">
    <h3><a href="{{ '/projects/concrete-reuse/' | relative_url }}">Concrete reuse</a></h3>
    <p>A saw-cut floor slab, a recovered girder and a railway sleeper each bring a different loading history into their next use. We study what to measure before recovery and how to verify strength and durability for a second service life.</p>
    <ul>
      <li><a href="{{ '/projects/rescue/' | relative_url }}">ERC RESCUE and second-life design</a></li>
      <li><a href="{{ '/projects/flore/' | relative_url }}">FLO:RE reclaimed floor prototype</a></li>
      <li><a href="{{ '/projects/nexus/' | relative_url }}">NEXUS carbon uptake and crack repair</a></li>
    </ul>
  </article>
</div>

<h2>Regenerative maintenance of civil infrastructure</h2>
<figure class="lab-home-framework">
  <a href="{{ '/assets/research/regenerative-engineering-framework.webp' | relative_url }}"><img src="{{ '/assets/research/regenerative-engineering-framework.webp' | relative_url }}" width="914" height="400" alt="Structural performance over time. A green curve rises after strengthening and carries on to deconstruction and a second life. A dashed purple curve tracks successive maintenance interventions to demolition." loading="lazy"></a>
  <figcaption>Measurements help identify what governs performance as a structure ages. Strengthening can restore capacity before the safety limit is reached. At deconstruction, suitable elements can enter a second service life. The curves illustrate these possible paths. Figure from the laboratory’s research overview.</figcaption>
</figure>

<details>
  <summary>Image credits</summary>
  <p>The bridge photographs and performance diagram come from the Sustainable Concrete Structures Laboratory’s research overview. The recovered slab photograph shows deconstruction for FLO:RE. <a href="https://doi.org/10.1007/s44150-025-00138-2">Küpfer et al. (2025), Fig. 6a</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
</details>

[Case studies]({{ '/case-studies/' | relative_url }}) · [Research tools]({{ '/tools/' | relative_url }}) · [People]({{ '/people/' | relative_url }}) · [Publications]({{ '/publications/' | relative_url }}) · [University research group](https://www.uni.lu/fstm-en/research-groups/sustainable-concrete-structures/)
