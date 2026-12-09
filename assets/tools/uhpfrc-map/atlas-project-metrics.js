// Project-specific LCA and cost evidence for the downloadable project register.
// Do not substitute statistical benchmarks or the removed screening estimates.
// Values are normalized to the explicitly identified functional or treated area.
// Costs for partial works (e.g. UHPFRC supply + placement or precast elements)
// are deliberately not classified as material-only or the total project cost.
const ATLAS_PROJECT_METRICS = {
  "CH-357": {
    "total": {
      "value": 120000 / (5 / 0.025),
      "scope": "Net construction sum for resurfacing the south parking area, including removal, both layers, joints, wheel stops and markings. The area is derived from nominal thicknesses.",
      "basis": "CHF 120,000 / 200 m². Each of the two layers covers 5 m³ / 0.025 m = 200 m². The same area is counted once.",
      "source": "Implenia Schweiz AG, Stadt Zürich, Belagssanierung Amtshaus 1, Parkplätze Süd, 2022, p. 1"
    }
  },
  "CH-307": {
    "lca": {
      "value": 130.4094177695611,
      "area": 28380,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    },
    "total": {
      "value": 972.5158562367865,
      "scope": "Workbook reported total intervention/construction cost; exact inclusions not independently verified",
      "basis": "27,600,000 CHF / 28,380 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 5; columns P–Q"
    }
  },
  "CH-085": {
    "lca": {
      "value": 122.22796672797121,
      "area": 25440,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary; existing atlas/workbook matching retained; FEDRO phase schedule identifies Lac in 2014 and Montagne in 2015 (inventory labels/years require reconciliation)",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    },
    "total": {
      "value": 1360,
      "scope": "Shared cost of rehabilitation of both viaducts, including seismic works; common rate using combined area, not two separate CHF 68m costs",
      "basis": "68,000,000 CHF / 50,000 m²",
      "source": "FEDRO 2020 seismic safety report, §8.3, p.16 | https://www.astra.admin.ch/dam/astra/fr/dokumente/abteilung_strasseninfrastrukturallgemein/ablkaerungen-erdbebensicherheit-2020.pdf.download.pdf/Abkl%C3%A4rungen%20zur%20Erdbebensicherheit%20der%20Br%C3%BCckenbauwerke%20der%20Nationalstrassen%20-%20Abschlussbericht%202020.pdf#page=16"
    },
    "works": {
      "value": 230,
      "scope": "UHPFRC strengthening works including placement, not the entire rehabilitation; published first phase (2014, Lac per FEDRO traffic schedule)",
      "basis": "Published CHF/m² of roadway surface (not material-only)",
      "source": "Brühwiler (2014) | https://www.espazium.ch/de/node/4609 | https://a9-vennes-villeneuve.ofrou.ch/index00ac.html?aid=110"
    }
  },
  "CH-068": {
    "lca": {
      "value": 120.15504169892051,
      "area": 24560,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary; existing atlas/workbook matching retained; FEDRO phase schedule identifies Lac in 2014 and Montagne in 2015 (inventory labels/years require reconciliation)",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    },
    "total": {
      "value": 1360,
      "scope": "Shared cost of rehabilitation of both viaducts, including seismic works; common rate using combined area, not two separate CHF 68m costs",
      "basis": "68,000,000 CHF / 50,000 m²",
      "source": "FEDRO 2020 seismic safety report, §8.3, p.16 | https://www.astra.admin.ch/dam/astra/fr/dokumente/abteilung_strasseninfrastrukturallgemein/ablkaerungen-erdbebensicherheit-2020.pdf.download.pdf/Abkl%C3%A4rungen%20zur%20Erdbebensicherheit%20der%20Br%C3%BCckenbauwerke%20der%20Nationalstrassen%20-%20Abschlussbericht%202020.pdf#page=16"
    }
  },
  "CH-247": {
    "lca": {
      "value": 180.1831067765629,
      "area": 3382.5,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    },
    "total": {
      "value": 3447.1544715447153,
      "scope": "Workbook reported total intervention/construction cost; exact inclusions not independently verified",
      "basis": "11,660,000 CHF / 3,382.5 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 14; columns P–Q"
    }
  },
  "CH-192": {
    "lca": {
      "value": 188.4749245550148,
      "area": 3033.225,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    },
    "total": {
      "value": 2452.8348539920385,
      "scope": "Reported project total (cross-border financing); no separate material share",
      "basis": "7,440,000 CHF / 3,033.225 m²",
      "source": "Vorarlberg (2019): total rehabilitation cost | https://presse.vorarlberg.at/land/dist/vlk-59368.html; workbook deck area"
    }
  },
  "CH-241": {
    "lca": {
      "value": 179.83592048963493,
      "area": 609,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    }
  },
  "CH-239": {
    "lca": {
      "value": 185.259355745592,
      "area": 319,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    },
    "total": {
      "value": 1667.7115987460816,
      "scope": "Workbook reported total intervention/construction cost; exact inclusions not independently verified",
      "basis": "532,000 CHF / 319 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 18; columns P–Q"
    }
  },
  "CH-331": {
    "lca": {
      "value": 138.4501522273563,
      "area": 15571.8,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    },
    "total": {
      "value": 2513.8391194338483,
      "scope": "Workbook reported total intervention/construction cost; exact inclusions not independently verified",
      "basis": "39,145,000 CHF / 15,571.8 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 21; columns P–Q"
    }
  },
  "CH-084": {
    "lca": {
      "value": 150.84618431476295,
      "area": 440,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    },
    "total": {
      "value": 3409.090909090909,
      "scope": "Reported engineering portfolio project cost; workbook lists CHF 1.30m, source scope difference unresolved",
      "basis": "CHF 1.50m / 440 m² (workbook deck area)",
      "source": "Sollertia project profile | https://sollertia.ch/portfolio/pont-de-guillermaux-a-payerne/; Bertola, UHPFRC_sustainability.xlsx, Calculation, row 8; columns P–Q"
    }
  },
  "CH-233": {
    "lca": {
      "value": 162.49085218518383,
      "area": 88.228,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    },
    "unclear": {
      "value": 7640,
      "scope": "Workbook unit cost recorded, but cost inclusions and original documentation unclear",
      "basis": "Calculation Q9 = 7.64 kCHF/m² × 1,000",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 9; columns P–Q"
    }
  },
  "CH-184": {
    "lca": {
      "value": 187.14893260263858,
      "area": 1352.8,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    }
  },
  "CH-185": {
    "lca": {
      "value": 179.7887918192403,
      "area": 4770.4,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    }
  },
  "CH-183": {
    "lca": {
      "value": 181.12426637987753,
      "area": 2954.8,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    }
  },
  "CH-146": {
    "lca": {
      "value": 180.67910449788295,
      "area": 780,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    },
    "total": {
      "value": 1500,
      "scope": "Whole works, reported approximate unit cost",
      "basis": "Published per m² of roadway; user workbook also reports CHF 1,170,000 / 780 m²",
      "source": "Journée CFUP 2019, PDF p. 43 | https://www.heia-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=43; Bertola, UHPFRC_sustainability.xlsx, Calculation, row 13; columns P–Q"
    },
    "works": {
      "value": 251.28205128205127,
      "scope": "UHPFRC supplied and placed; not material-only",
      "basis": "2,800 CHF/m³ × 70 m³ / 780 m² (workbook adopted area)",
      "source": "Journée CFUP 2019, PDF p. 43 | https://www.heia-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=43; Bertola, UHPFRC_sustainability.xlsx, Calculation, row 13; columns P–Q"
    }
  },
  "CH-223": {
    "lca": {
      "value": 152.60663069690588,
      "area": 2369.25,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    },
    "total": {
      "value": 1646.0905349794239,
      "scope": "Reported total rehabilitation cost shared by Liechtenstein and St Gallen; at time of works",
      "basis": "3,900,000 CHF / 2,369.25 m²",
      "source": "Liechtenstein Landtag, 5 March 2020 | https://www.landtag.li/kleineanfragenprint.aspx?id=19051&t=637194295992800044#page=1; workbook deck area"
    }
  },
  "CH-332": {
    "lca": {
      "value": 225.82357804185455,
      "area": 1066.89,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    },
    "total": {
      "value": 4124.136508918445,
      "scope": "Workbook reported total intervention/construction cost; exact inclusions not independently verified",
      "basis": "4,400,000 CHF / 1,066.89 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 19; columns P–Q"
    }
  },
  "CH-023": {
    "lca": {
      "value": 146.9008913483582,
      "area": 400.26,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    },
    "total": {
      "value": 2273.522210563134,
      "scope": "Workbook reported total intervention/construction cost; exact inclusions not independently verified",
      "basis": "910,000 CHF / 400.26 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 20; columns P–Q"
    }
  },
  "CH-413": {
    "lca": {
      "value": 1087.1410569797376,
      "area": 465,
      "scope": "Realized new UHPFRC bridge; project construction GWP, workbook Summary",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; PS Mély | https://doi.org/10.1038/s41467-026-69103-x"
    }
  },
  "CH-222": {
    "lca": {
      "value": 300.3142857142857,
      "area": 35,
      "scope": "Built timber–UHPFRC design; 80-year whole-life superstructure, construction + maintenance + end of life; 10.511 t / 35 m²",
      "source": "Bertola et al. (2021), Fig. 9 | https://doi.org/10.3390/su132212399"
    },
    "total": {
      "value": 2254.285714285714,
      "scope": "Workbook reported total intervention/construction cost; exact inclusions not independently verified",
      "basis": "78,900 CHF / 35 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 37; columns P–Q"
    }
  },
  "CH-430": {
    "lca": {
      "value": 300,
      "area": 260,
      "scope": "Approximate project-specific calculated intervention B1–B5; (500 × 260 − 52,000) / 260 = 300, also (1,000 × 260 − 182,000) / 260; replacement bounds are estimates",
      "source": "Kälin, Brühwiler & Bertola (2025), Fig. 22 | https://www.hta-fr.ch/media/4lvnjc5n/tagungsband_uhfb_2025_druck-aktualisiert-16.pdf#page=36"
    }
  },
  "CH-375": {
    "total": {
      "value": 2520.324141204339,
      "scope": "Workbook reported total intervention/construction cost; exact inclusions not independently verified",
      "basis": "1,157,600 CHF / 459.306 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 38; columns P–Q"
    }
  },
  "CH-040": {
    "total": {
      "value": 1940,
      "scope": "Whole bridge rehabilitation and strengthening reported, not material-only",
      "basis": "Published per m² of bridge surface",
      "source": "update 3/2014, Montbovon, p.7 | https://www.zement.at/downloads/update_3_14.pdf#page=7"
    }
  },
  "CH-WEB-BROC": {
    "total": {
      "value": 2980,
      "scope": "Total intervention reported, not material-only",
      "basis": "Reported rate per m²; CHF 490,000 / 164.32 m² approximately",
      "source": "Journée CFUP 2025, PDF p. 24 | https://www.hta-fr.ch/media/4lvnjc5n/tagungsband_uhfb_2025_druck-aktualisiert-16.pdf#page=24"
    }
  },
  "CH-083": {
    "total": {
      "value": 7605.095541401274,
      "scope": "Construction of footbridge itself excluding broader CHF 790,000 site works; ex VAT",
      "basis": "298,500 CHF / 39.25 m²",
      "source": "Journée CFUP 2015, PDF p. 95 | https://www.heia-fr.ch/media/32ujkndm/gesamt-tagungsband-uhfb-2015.pdf#page=95"
    },
    "material": {
      "value": 496.81528662420385,
      "scope": "UHPFRC material only, excluding mould, prefabrication, prestress, transport and installation",
      "basis": "19,500 CHF / (15.7 m × 2.5 m useful width)",
      "source": "Journée CFUP 2015, PDF p. 95 | https://www.heia-fr.ch/media/32ujkndm/gesamt-tagungsband-uhfb-2015.pdf#page=95; PDF pp.86–87"
    }
  },
  "CH-145": {
    "total": {
      "value": 4600,
      "scope": "Construction of the footbridge itself only, including fabrication, transport, installation and prestressing",
      "basis": "Published rate per m² of roadway",
      "source": "Journée CFUP 2019, PDF p. 185 | https://www.heia-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=185"
    }
  },
  "CH-244": {
    "works": {
      "value": 3140,
      "scope": "UHPFRC superstructure construction only; not entire bridge project or raw material",
      "basis": "Published cost CHF 480,000 for 153 m², excluding transition slabs",
      "source": "Journée CFUP 2023, PDF p. 82 | https://www.heia-fr.ch/media/ui2poppj/gesamt-tagungsband-uhfb-2023.pdf#page=82"
    }
  },
  "CH-350": {
    "total": {
      "value": 5900,
      "scope": "New bridge works, ex VAT, no deep foundations",
      "basis": "Published rate per m² of deck",
      "source": "Journée CFUP 2023, PDF p. 121 | https://www.heia-fr.ch/media/ui2poppj/gesamt-tagungsband-uhfb-2023.pdf#page=121"
    }
  },
  "CH-287": {
    "total": {
      "value": 10632.64221158958,
      "scope": "Overall bridge construction reported",
      "basis": "400,000 CHF / 37.62 m²",
      "source": "Trinh et al. (2023), TRACÉS | https://www.espazium.ch/fr/actualites/un-nouveau-pont-ferroviaire-entierement-en-cfup; Journée CFUP 2023, PDF p. 64 | https://www.heia-fr.ch/media/ui2poppj/gesamt-tagungsband-uhfb-2023.pdf#page=64"
    },
    "works": {
      "value": 1488.5699096225412,
      "scope": "Two prefabricated UHPFRC deck elements, grounding and site transport; excludes other project costs, not material-only",
      "basis": "56,000 CHF / 37.62 m²",
      "source": "Journée CFUP 2023, PDF p. 69 | https://www.heia-fr.ch/media/ui2poppj/gesamt-tagungsband-uhfb-2023.pdf#page=69; Journée CFUP 2023, PDF p. 64 | https://www.heia-fr.ch/media/ui2poppj/gesamt-tagungsband-uhfb-2023.pdf#page=64"
    }
  },
  "CH-140": {
    "works": {
      "value": 520,
      "scope": "UHPFRC wearing surface including grit (Splitt); not raw material only",
      "basis": "Published per m² of treated surface",
      "source": "Journée CFUP 2019, PDF p. 157 | https://www.heia-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=157"
    },
    "total": {
      "value": 4291.666666666667,
      "scope": "Reported total construction cost, bridge length including approaches as reported",
      "basis": "515,000 CHF / (40.00 m × 3.00 m)",
      "source": "Journée CFUP 2019, p.157 | https://www.heia-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=157"
    }
  },
  "CH-HIRSCH": {
    "works": {
      "value": 3000,
      "scope": "UHPFRC works, not material only; separately reported total construction CHF 3m",
      "basis": "Published per m² of bridge",
      "source": "Journée CFUP 2025, PDF p. 86 | https://www.hta-fr.ch/media/4lvnjc5n/tagungsband_uhfb_2025_druck-aktualisiert-16.pdf#page=86"
    },
    "total": {
      "value": 12857.142857142857,
      "scope": "Approximate total construction without approach routes; area inferred from reported CHF 700,000 UHPFRC works and CHF 3,000/m² (233.33 m²)",
      "basis": "3,000,000 CHF / 233.333 m²",
      "source": "Journée CFUP 2025, PDF p. 86 | https://www.hta-fr.ch/media/4lvnjc5n/tagungsband_uhfb_2025_druck-aktualisiert-16.pdf#page=86"
    }
  },
  "CH-016": {
    "total": {
      "value": 4888.888888888889,
      "scope": "Contractor construction sum including VAT, approaches included; normalized by span × carriageway width (approximate)",
      "basis": "330,000 CHF / 67.5 m²",
      "source": "Vetsch Klosters, Landquartbrücke Dalvazza 2008 project reference sheet, p.1"
    }
  },
  "CH-022": {
    "works": {
      "value": 851,
      "scope": "Pilot waterproofing works (net, excl. VAT); not raw material purchase",
      "basis": "Reported CHF 15,827.80 over ca. 18.6 m² of UHPFRC surface",
      "source": "Bachdurchlass Brand, Escholzmatt, Bericht zu Pilotversuch UHFB, p.7"
    }
  },
  "CH-165": {
    "total": {
      "value": 1090.909090909091,
      "scope": "Construction sum of reported rehabilitation; normalized by 110 m² carriageway coating",
      "basis": "120,000 CHF / 110 m²",
      "source": "Marti AG Bern, SBB Strassenüberführung Bollodingen, 2018 reference sheet, p.2"
    }
  },
  "CH-215": {
    "works": {
      "value": 482.3529411764706,
      "scope": "Contract value of UHPFRC surface works (including hydrodemolition and grit); 85 m² treated area",
      "basis": "41,000 CHF / 85 m²",
      "source": "Marti AG, UHFB Trafostation Leissigen, reference sheet 2019, p.1"
    }
  },
  "CH-128": {
    "total": {
      "value": 887.0967741935484,
      "scope": "Total construction including rehabilitation works; normalized by reported 3,100 m² waterproofed surface, not entire facility",
      "basis": "2,750,000 CHF / 3,100 m²",
      "source": "Walpen AG, Instandsetzung Verladeanlage Goppenstein project sheet, p.1"
    }
  },
  "CH-356": {
    "total": {
      "value": 2365,
      "scope": "Contractor total rehabilitation scope including masonry repair; normalized by reported 200 m² UHPFRC waterproofed surface",
      "basis": "473,000 CHF / 200 m²",
      "source": "Implenia, Sanierung PU Orisbach Liestal, reference sheet 2022, p.1"
    }
  },
  "CH-320": {
    "total": {
      "value": 1904.7619047619048,
      "scope": "Whole bridge strengthening/rehabilitation works; reported surface 840 m²",
      "basis": "1,600,000 CHF / 840 m²",
      "source": "DIC, Renforcement et assainissement du Pont des Fenils, project reference sheet 11902, p.1"
    }
  },
  "CH-189": {
    "total": {
      "value": 2012,
      "scope": "Reported construction sum including widening, joints, restraints and other work; 5,000 m² bridge area",
      "basis": "10,060,000 CHF / 5,000 m²",
      "source": "Implenia, Pont sur le Lavapesson, project reference sheet 2019, p.1"
    }
  },
  "CH-321": {
    "unclear": {
      "value": 1621.5339711366955,
      "scope": "Combined cost of bridge rehabilitation and adjacent retaining wall no.273; bridge share cannot be isolated",
      "basis": "CHF 1m / (88.1 m × approx. 7 m carriageway); illustrative normalization of combined cost",
      "source": "DIC, Réfection du Pont sur le Vélard et du mur n°273, project reference 11816, p.1"
    }
  },
  "CH-069": {
    "works": {
      "value": 300,
      "scope": "Structural works (gros œuvre), not material-only or complete building costs",
      "basis": "240,000 CHF / 800 m² strengthened slab",
      "source": "0905.3 Renforcement BFUP – Versoix, 2014 design office project sheet; Journée CFUP 2015, p.130 | https://www.heia-fr.ch/media/32ujkndm/gesamt-tagungsband-uhfb-2015.pdf#page=130"
    }
  },
  "CH-117": {
    "total": {
      "value": 14611.546685673558,
      "scope": "Total contractor construction works, excluding railway-owned costs and design; normalized by two prefabricated deck panels (edge beams excluded from area)",
      "basis": "820,000 CHF / (2 × 6.10 m × 4.60 m)",
      "source": "Escher et al., Journée CFUP 2019, pp.164–165 | https://www.heia-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=165"
    },
    "works": {
      "value": 2191.732002851034,
      "scope": "Manufacture of UHPFRC prefabricated elements (15% of contractor construction works); not raw material cost",
      "basis": "15% × 820,000 CHF / (2 × 6.10 m × 4.60 m)",
      "source": "Escher et al., Journée CFUP 2019, pp.164–165 | https://www.heia-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=165"
    }
  }
};
// Keep numerical columns individually filterable; group their evidence and provenance.
const ATLAS_PROJECT_METRIC_COLUMNS = [
  'lca_gwp_kgco2e_m2','lca_functional_area_m2',
  'material_cost_chf_m2','uhpfrc_or_partial_works_cost_chf_m2',
  'total_cost_chf_m2','unclassified_reported_cost_chf_m2',
  'lca_method_and_source','cost_scope_basis_and_sources'
];
function atlasProjectMetricCSV(id) {
  const evidence = ATLAS_PROJECT_METRICS[id] || {};
  const number = value => Number.isFinite(value) ? Number(value.toFixed(2)) : null;
  const describe = v => [v.scope, v.basis, v.source].filter(Boolean).join(' | ');
  const lca = evidence.lca || {};
  const costTypes = [['material','Material only'],['works','Partial works'],['total','Total'],['unclear','Scope unclear']];
  const costNotes = costTypes.flatMap(([key,label]) => evidence[key] ? [label + ': ' + describe(evidence[key])] : []).join(' || ');
  return [
    number(lca.value), number(lca.area),
    ...costTypes.map(([key]) => number(evidence[key]?.value)),
    describe(lca) || null, costNotes || null
  ];
}
