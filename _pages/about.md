---
layout: page
title: Sustainable Concrete Structures Laboratory
nav_title: Home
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
    <p>Much of the civil infrastructure that future generations will rely on is already in service. We develop ways to make better use of existing concrete structures, upgrade them for today’s needs and extend their service life.</p>
    <p>We use measurements and models that link deterioration with structural behaviour to understand what limits performance. This helps us decide when to intervene, how to restore capacity and which elements can serve again when deconstruction becomes necessary.</p>
    <p><a href="{{ '/research-themes/' | relative_url }}"><strong>Explore research themes</strong></a> · <a href="{{ '/case-studies/' | relative_url }}">Find a case study</a> · <a href="{{ '/research/' | relative_url }}">See projects</a></p>
  </div>
  <figure style="margin:0"><img src="{{ '/assets/research/concrete-viaduct.webp' | relative_url }}" width="900" height="624" alt="View from the bridge deck towards a series of inclined towers and cables against a mountain slope."><figcaption class="lab-image-credit"><small>Source: laboratory research overview supplied by Numa Bertola.</small></figcaption></figure>
</section>

<h2 id="research-projects">Research themes</h2>
<div class="lab-home-projects">
  <article>
    <figure style="margin:0"><img src="{{ '/assets/research/load-test-bridge.webp' | relative_url }}" width="620" height="348" loading="lazy" alt="Two orange trucks on the bridge deck during a load test, with survey equipment below the deck."><figcaption class="lab-image-credit"><small>Source: laboratory research overview / Ferpècle monitoring project.</small></figcaption></figure>
    <h3>Data-informed examination of existing structures</h3>
    <p>We use distributed fibre-optic sensing and cholesteric liquid-crystal elastomer coatings to measure how concrete bridges respond to loading. We combine these measurements with finite-element models and physics-informed machine learning to develop digital twins and assess whether the structures have untapped load-bearing capacity.</p>
    <ul>
      <li><a href="{{ '/projects/ferpecle/' | relative_url }}">Ferpècle Bridge</a></li>
      <li><a href="{{ '/projects/brice/' | relative_url }}">BriCE crack-sensing coatings</a></li>
      <li><a href="{{ '/projects/measurement-system-design/' | relative_url }}">Sensor placement and value of information</a></li>
    </ul>
  </article>
  <article>
    <figure style="margin:0"><img src="{{ '/assets/research/ferpecle-sensing-strengthening.webp' | relative_url }}" width="620" height="352" loading="lazy" alt="Underside of Ferpècle Bridge with the strengthening layer and a sensing line labelled."><figcaption class="lab-image-credit"><small>Source: laboratory research overview / Ferpècle strengthening project (annotated photograph).</small></figcaption></figure>
    <h3>Regenerative strengthening with UHPFRC</h3>
    <p>We develop interventions with ultra-high-performance fibre-reinforced concrete (UHPFRC) to improve load-bearing performance and durability so existing bridges can meet current requirements. We study how strengthening changes structural behaviour and link lower-impact UHPFRC mixes to life-cycle comparisons of carbon emissions and costs across bridge networks.</p>
    <ul>
      <li><a href="{{ '/projects/bridgen/' | relative_url }}">BRIDGEN monitoring and strengthening</a></li>
      <li><a href="{{ '/projects/matters/' | relative_url }}">MATTERS repair and service-life extension</a></li>
      <li><a href="{{ '/projects/uhpfrc/' | relative_url }}">UHPFRC materials and bridge design</a></li>
    </ul>
  </article>
  <article>
    <figure style="margin:0"><img src="{{ '/assets/research/slab-installation.webp' | relative_url }}" width="620" height="413" loading="lazy" alt="Two workers in high-visibility clothing guide a slab hanging from four chains at a deconstruction site."><figcaption class="lab-image-credit"><small>Source: <a href="https://doi.org/10.1007/s44150-025-00138-2">Küpfer et al. (2025), Fig. 6a</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> (figure detail).</small></figcaption></figure>
    <h3><a href="{{ '/projects/concrete-reuse/' | relative_url }}">Concrete reuse</a></h3>
    <p>When deconstruction is unavoidable, we study how to reuse large concrete elements for a second service life. We test the strength and durability of reclaimed elements and develop models for their use in new structures. We apply this work to saw-cut slabs for floors and investigate the reuse of railway sleepers and prestressed concrete girders.</p>
    <ul>
      <li><a href="{{ '/projects/rescue/' | relative_url }}">ERC RESCUE and second-life design</a></li>
      <li><a href="{{ '/projects/flore/' | relative_url }}">FLO:RE reclaimed floor prototype</a></li>
      <li><a href="{{ '/projects/nexus/' | relative_url }}">NEXUS carbon uptake and crack repair</a></li>
    </ul>
  </article>
</div>

<h2>Regenerative maintenance of civil infrastructure</h2>
<p>Our central hypothesis is that we can engineer substantial service-life extension by identifying the mechanisms governing deterioration and designing interventions that avoid replacement in the foreseeable future. Our goal is to establish the scientific foundations of regenerative infrastructure engineering by linking advanced sensing, new behavior models that couple deterioration science with mechanics, regenerative strengthening, and structural reuse. Rather than treating monitoring, modeling, strengthening, and reusing as independent actions, our research aims to integrate them into a comprehensive framework delivering significant economic and environmental gains in civil infrastructure management.</p>
<figure class="lab-home-framework">
  <a href="{{ '/assets/research/regenerative-engineering-framework.webp' | relative_url }}"><img src="{{ '/assets/research/regenerative-engineering-framework.webp' | relative_url }}" width="914" height="400" alt="Structural performance over time. A green curve rises after strengthening and carries on to deconstruction and a second life. A dashed purple curve tracks successive maintenance interventions to demolition." loading="lazy"></a>
  <figcaption>The regenerative maintenance framework links assessment, strengthening and reuse over the life of a structure. Timely strengthening can restore performance and extend its first service life. When deconstruction becomes necessary, suitable elements can start a second service life. Source: laboratory research overview supplied by Numa Bertola (research framework).</figcaption>
</figure>

<details>
  <summary>Image credits and reuse</summary>
  <p>The bridge photographs and performance diagram come from the Sustainable Concrete Structures Laboratory’s research overview. The recovered slab photograph shows deconstruction for FLO:RE. <a href="https://doi.org/10.1007/s44150-025-00138-2">Küpfer et al. (2025), Fig. 6a</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
  <p>Research figures, photos and portraits are credited at the point of use. Site code licensing does not grant rights to third-party images. See the <a href="{{ '/image-credits/' | relative_url }}">image credits and reuse notes</a>.</p>
</details>

[Case studies]({{ '/case-studies/' | relative_url }}) · [Research tools]({{ '/tools/' | relative_url }}) · [People]({{ '/people/' | relative_url }}) · [Publications]({{ '/publications/' | relative_url }}) · [University research group](https://www.uni.lu/fstm-en/research-groups/sustainable-concrete-structures/)
