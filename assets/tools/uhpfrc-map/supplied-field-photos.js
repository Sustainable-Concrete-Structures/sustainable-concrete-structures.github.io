// Original field photographs supplied by photographer Numa Bertola on 7 December 2026.
// This file adds only the supplied photographs; other atlas data remains unchanged.
const ATLAS_SUPPLIED_FIELD_PHOTOS = {
  "CH-354": [
    {
      "src": "photos/pont-rouge-venoge-side-bertola.jpg",
      "credit": "Numa Bertola",
      "licence": "User-supplied project photograph; copyright retained",
      "licenceURL": null,
      "source": null,
      "caption": "Side view of the completed red footbridge over the Venoge."
    },
    {
      "src": "photos/pont-rouge-venoge-deck-bertola.jpg",
      "credit": "Numa Bertola",
      "licence": "User-supplied project photograph; copyright retained",
      "licenceURL": null,
      "source": null,
      "caption": "View along the red footbridge walking surface and curved parapets."
    }
  ],
  "CH-101": [
    {
      "src": "photos/viaduc-cudrex-bertola.webp",
      "credit": "Numa Bertola",
      "licence": "User-supplied project photograph; copyright retained",
      "licenceURL": null,
      "source": null,
      "caption": "View from below of the Cudrex viaduct, showing the concrete deck and supporting pier."
    }
  ],
  "CH-WEB-CRISSIER-RC179": [
    {
      "src": "photos/passerelle-rc179-crissier-bertola.webp",
      "credit": "Numa Bertola",
      "licence": "User-supplied project photograph; copyright retained",
      "licenceURL": null,
      "source": null,
      "caption": "Completed RC179 pedestrian and cycle footbridge near the Oassis district in Crissier."
    }
  ],
  "CH-241": [
    {
      "src": "photos/pont-noes-bertola.webp",
      "credit": "Numa Bertola",
      "licence": "User-supplied project photograph; copyright retained",
      "licenceURL": null,
      "source": null,
      "caption": "Side view of the Pont de Noës crossing the Rhône."
    }
  ]
};
for (const [id, photos] of Object.entries(ATLAS_SUPPLIED_FIELD_PHOTOS)) {
  const detail = ATLAS_DETAILS[id];
  if (!detail) continue;
  const incoming = new Set(photos.map(photo => photo.src));
  detail.photos = [...photos, ...detail.photos.filter(photo => !incoming.has(photo.src))];
}
ATLAS_META.photos = Object.values(ATLAS_DETAILS).filter(detail => detail.photos.length).length;
