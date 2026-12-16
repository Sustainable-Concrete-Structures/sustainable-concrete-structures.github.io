// Contributor-supplied project photographs. Individual credits accompany each image.
const ATLAS_SUPPLIED_FIELD_PHOTOS = {
  "CH-231": [
    {
      "src": "photos/ch-231-champel-mcs.jpg",
      "credit": "MCS",
      "licence": "Contributor-supplied photograph · copyright retained",
      "licenceURL": null,
      "source": null,
      "caption": "Placing the 30 mm UHPFRC layer on the third floor at Avenue de Champel 14, Geneva, on 13 August 2020."
    }
  ],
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
  "CH-287": [
    {
      src: "photos/ch-287-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "The Aiguillon railway underpass viewed from the road between the stone abutments."
    }
  ],
  "CH-285": [
    {
      src: "photos/ch-285-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "One of the footbridges at Schulhaus Gross, viewed from the path."
    }
  ],
  "CH-056": [
    {
      src: "photos/ch-056-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "The timber road bridge across the Drostobel near Klosters."
    }
  ],
  "CH-326": [
    {
      src: "photos/ch-326-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "View along the deck of the Kanderbrücke at Mülenen."
    }
  ],
  "CH-273": [
    {
      src: "photos/ch-273-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "The elevated end of the Chaumény footbridge seen from the steps below."
    }
  ],
  "CH-145": [
    {
      src: "photos/ch-145-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "The underside and slotted parapet of the Bouveret footbridge."
    }
  ],
  "CH-390": [
    {
      src: "photos/ch-390-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "The perforated parapet of the Chemin de la Piscine footbridge over the Vièze."
    }
  ],
  "CH-391": [
    {
      src: "photos/ch-391-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "The Piscine footbridge seen along the tree-lined Vièze in Monthey."
    }
  ],
  "CH-241": [
    {
      src: "photos/ch-241-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "The Pont de Noës crossing the Rhône, viewed from the riverbank."
    }
  ],
  "CH-198": [
    {
      src: "photos/ch-198-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "The Pont de la Vy-Creuse above the railway tracks in Gland."
    },
    {
      src: "photos/ch-198-philippe-schiltz-02.webp",
      credit: "Philippe Schiltz",
      caption: "View along the underside of the Pont de la Vy-Creuse, showing the deck edge and piers."
    }
  ],
  "CH-355": [
    {
      src: "photos/ch-355-philippe-schiltz-02.webp",
      credit: "Philippe Schiltz",
      caption: "Side view of the Pont Rouge culvert crossing and its red lattice parapets."
    },
    {
      src: "photos/ch-355-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "Approach to the small Pont Rouge crossing, with the longer footbridge visible beyond."
    }
  ],
  "CH-411": [
    {
      src: "photos/ch-411-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "The steel span of the Wipkinger railway viaduct meets the masonry arches in Zürich."
    },
    {
      src: "photos/ch-411-philippe-schiltz-02.webp",
      credit: "Philippe Schiltz",
      caption: "View along the adjacent walkway toward the steel truss and masonry arches of the Wipkinger viaduct."
    },
    {
      src: "photos/ch-411-philippe-schiltz-03.webp",
      credit: "Philippe Schiltz",
      caption: "A train crosses the steel span of the Wipkinger viaduct above the street."
    }
  ],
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
  ],
  "CH-LI-GIACOMETTI": [
    {
      src: "photos/ch-li-giacometti-implenia-01.webp",
      credit: "Implenia",
      caption: "Crew at work on the Freudenbergzentrum parking deck on Giacomettistrasse."
    }
  ],
  "CH-141": [
    {
      src: "photos/ch-141-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "Exposed reinforcement alongside the freshly placed layer on the Boli bridge deck."
    }
  ],
  "CH-142": [
    {
      src: "photos/ch-142-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "Paving machine above the reinforcement on the Mettlen bridge deck."
    }
  ],
  "CH-105": [
    {
      src: "photos/ch-105-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "View through the road underpass at Assens."
    },
    {
      src: "photos/ch-105-philippe-schiltz-02.webp",
      credit: "Philippe Schiltz",
      caption: "Roadway and footway above the Assens underpass."
    }
  ],
  "CH-072": [
    {
      src: "photos/ch-072-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "Side elevation of the Ropraz overpass."
    },
    {
      src: "photos/ch-072-philippe-schiltz-02.webp",
      credit: "Philippe Schiltz",
      caption: "Roadway and pedestrian markings across the Ropraz overpass."
    }
  ],
  "CH-023": [
    {
      src: "photos/ch-023-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "Side elevation of the Montpreveyres overpass."
    },
    {
      src: "photos/ch-023-philippe-schiltz-02.webp",
      credit: "Philippe Schiltz",
      caption: "View through the Montpreveyres underpass, between its supporting columns."
    }
  ],
  "CH-033": [
    {
      src: "photos/ch-033-eugen-bruhwiler-01.webp",
      credit: "Eugen Brühwiler",
      caption: "Crew placing material on the Avenue de Provence overpass in Lausanne."
    },
    {
      src: "photos/ch-033-philippe-schiltz-02.webp",
      credit: "Philippe Schiltz",
      caption: "Steel girders beneath the Avenue de Provence overpass."
    },
    {
      src: "photos/ch-033-philippe-schiltz-03.webp",
      credit: "Philippe Schiltz",
      caption: "The overpass viewed from Avenue de Provence beside the tracks."
    }
  ],
  "CH-038": [
    {
      src: "photos/ch-038-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "Pont Chollet viewed from the road below in Vuarrens."
    }
  ],
  "CH-036": [
    {
      src: "photos/ch-036-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "Underside of the Pont St.-Germain above the Venoge."
    },
    {
      src: "photos/ch-036-philippe-schiltz-02.webp",
      credit: "Philippe Schiltz",
      caption: "Longitudinal beams and abutment of the Pont St.-Germain."
    }
  ],
  "CH-037": [
    {
      src: "photos/ch-037-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "The bridge over the Sadaz, viewed from the stream."
    },
    {
      src: "photos/ch-037-philippe-schiltz-02.webp",
      credit: "Philippe Schiltz",
      caption: "Roadway across the Sadaz bridge."
    }
  ],
  "CH-062": [
    {
      src: "photos/ch-062-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "Arch of the bridge over the Buron beneath the deck edge."
    },
    {
      src: "photos/ch-062-philippe-schiltz-02.webp",
      credit: "Philippe Schiltz",
      caption: "Road surface and guardrails on the Buron bridge."
    }
  ],
  "CH-089": [
    {
      src: "photos/ch-089-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "Road approach to the bridge over the Canal d’Entreroches."
    },
    {
      src: "photos/ch-089-philippe-schiltz-02.webp",
      credit: "Philippe Schiltz",
      caption: "Side elevation of the bridge over the Canal d’Entreroches."
    }
  ],
  "CH-091": [
    {
      src: "photos/ch-091-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "The arch of the Veyron bridge, viewed from the stream."
    },
    {
      src: "photos/ch-091-philippe-schiltz-02.webp",
      credit: "Philippe Schiltz",
      caption: "Roadway across the Veyron bridge."
    }
  ],
  "CH-101": [
    {
      src: "photos/ch-101-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "The curved deck and a supporting pier of the Viaduc de Cudrex."
    }
  ],
  "CH-063": [
    {
      src: "photos/ch-063-philippe-schiltz-01.webp",
      credit: "Philippe Schiltz",
      caption: "Underside and piers of the Viaduc de Moudon seen from the riverbank."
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
