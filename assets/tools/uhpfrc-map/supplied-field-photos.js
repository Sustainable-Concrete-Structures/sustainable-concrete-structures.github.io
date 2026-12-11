// Contributor-supplied project photographs. Individual credits accompany each image.
const ATLAS_SUPPLIED_FIELD_PHOTOS = {
  "CH-343": [
    {
      "src": "photos/grand-pont-lausanne-numa-bertola.webp",
      "credit": "Numa Bertola",
      "licence": "User-supplied project photograph · copyright retained",
      "licenceURL": null,
      "source": null,
      "caption": "Placing and finishing the UHPFRC layer on the Grand-Pont deck in Lausanne."
    }
  ],
  "CH-434": [
    {
      "src": "photos/barboleuse-ingphi.jpg",
      "credit": "© INGPHI",
      "licence": "Project photograph · copyright retained",
      "licenceURL": null,
      "source": "https://ingphi.ch/projets/pont-et-estacades-sur-affluent-de-la-gryonne/",
      "caption": "Aerial view of the Barboleuse bridge during construction in Gryon."
    }
  ],
  "CH-456": [
    {
      "src": "photos/croix-dor-ingphi.webp",
      "credit": "Ingphi",
      "licence": "User-supplied project photograph; copyright retained",
      "licenceURL": null,
      "source": "https://ingphi.ch/projets/batiments-croix-dor-et-madeleine/",
      "caption": "Reinforcement installation during the Croix d’Or building renovation."
    }
  ],
  "CH-LI-SEPEY": [
    {
      "src": "photos/sepey-frutiger-deck.webp",
      "credit": "Frutiger",
      "licence": "User-supplied project photograph; copyright retained",
      "licenceURL": null,
      "source": "https://www.linkedin.com/posts/r%C3%A9fection-du-viaduc-du-s%C3%A9pey-rc-705-ugcPost-7387476760965296128-2zCu/",
      "caption": "Deck preparation and curb formwork during the rehabilitation of the Sépey viaduct."
    },
    {
      "src": "photos/sepey-frutiger-soffit.webp",
      "credit": "Frutiger",
      "licence": "User-supplied project photograph; copyright retained",
      "licenceURL": null,
      "source": "https://www.linkedin.com/posts/r%C3%A9fection-du-viaduc-du-s%C3%A9pey-rc-705-ugcPost-7387476760965296128-2zCu/",
      "caption": "Construction work on the soffit of the Sépey viaduct."
    }
  ],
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
const ATLAS_SCHILTZ_ARCHIVE_PHOTOS = {
  "CH-332": [
    {
      src: "photos/ch-332-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "The Aare bridge at Schinznach, viewed along the deck edge and river piers."
    }
  ],
  "CH-LI-VALAIS-FOUNDATIONS": [
    {
      src: "photos/ch-li-valais-foundations-vigier-ciment-01.webp",
      credit: "Vigier Ciment",
      caption: "Foundation works at the Usine Creux-de-Chippis."
    }
  ],
  "CH-090": [
    {
      src: "photos/ch-090-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "Side view of the Estacade des Moulins and its row of supporting columns."
    },
    {
      src: "photos/ch-090-philippe-schiltz-02.webp",
      credit: "Philippe Schiltz",
      caption: "Roadway on the Estacade des Moulins, alongside the retaining wall."
    }
  ],
  "CH-233": [
    {
      src: "photos/ch-233-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "Information board at the Geissfusssteg showing the bridge cross-section."
    },
    {
      src: "photos/ch-233-philippe-schiltz-02.webp",
      credit: "Philippe Schiltz",
      caption: "Side view of the Geissfusssteg spanning the stream."
    },
    {
      src: "photos/ch-233-philippe-schiltz-03.webp",
      credit: "Philippe Schiltz",
      caption: "View along the Geissfusssteg deck between the parapets."
    },
    {
      src: "photos/ch-233-philippe-schiltz-04.webp",
      credit: "Philippe Schiltz",
      caption: "Detail of the Geissfusssteg parapet at the bridge entrance."
    },
    {
      src: "photos/ch-233-philippe-schiltz-05.webp",
      credit: "Philippe Schiltz",
      caption: "The Geissfusssteg deck edge above the stream and stone abutment."
    }
  ]
};
for (const [id, photos] of Object.entries(ATLAS_SCHILTZ_ARCHIVE_PHOTOS)) {
  const gallery = ATLAS_DETAILS[id].photos;
  const existing = new Set(gallery.map(photo => photo.src));
  for (const photo of photos) {
    if (!existing.has(photo.src)) {
      gallery.push({ ...photo, licence: 'Contributor-supplied photograph · copyright retained', licenceURL: null, source: null });
    }
  }
}

ATLAS_META.photos = Object.values(ATLAS_DETAILS).filter(detail => detail.photos.length).length;

// Primary engineering reference covers both adjacent buildings; photograph is attached to Croix d'Or.
for (const id of ['CH-431','CH-456']) {
  const d = ATLAS_DETAILS[id];
  if (!d) continue;
  const url = 'https://ingphi.ch/projets/batiments-croix-dor-et-madeleine/';
  if (!d.references.some(r => r.url === url)) d.references.unshift({label: 'Ingphi — Bâtiments Croix d’Or et Madeleine (project and UHPFRC slab strengthening)', url, kind: 'Engineering project'});
}
