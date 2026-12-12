// Project-specific LCA and cost evidence for the downloadable project register.
// Do not substitute statistical benchmarks or the removed screening estimates.
// Values are normalized to the explicitly identified functional or treated area.
// Costs for partial works (e.g. UHPFRC supply + placement or precast elements)
// are deliberately not classified as material-only or the total project cost.
const ATLAS_PROJECT_METRICS = {
  "CH-357": {
    "total": {
      "value": 600,
      "scope": "Net construction sum for resurfacing the south parking area, including removal, both layers, joints, wheel stops and markings. The area is derived from nominal thicknesses.",
      "basis": "CHF 120,000 / 200 m². Each of the two layers covers 5 m³ / 0.025 m = 200 m². The same area is counted once.",
      "source": "Implenia Schweiz AG, Stadt Zürich, Belagssanierung Amtshaus 1, Parkplätze Süd, 2022, p. 1",
      "area": 200,
      "amount": 120000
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
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 5; columns P–Q",
      "area": 28380,
      "amount": 27600000
    },
    "works": {
      "value": 227.27272727272728,
      "amount": 5000000,
      "area": 22000,
      "scope": "ARGE UHPC package including removal, preparation, reinforcement, production and placement. Area from contractor.",
      "basis": "CHF 5,000,000 / 22,000 m²",
      "source": "Marti, Viaduc de Riddes, p. 1 | https://www.marti-solothurn.ch/de/Documents/PDF_Referenzen/Ultrahochfester-Faserbeton/Riddes_San_RiddesViadukt_21.pdf#page=1"
    }
  },
  "CH-085": {
    "lca": {
      "value": 122.22796672797121,
      "area": 25440,
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary; existing atlas/workbook matching retained; FEDRO phase schedule identifies Lac in 2014 and Montagne in 2015",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    },
    "total": {
      "value": 1360,
      "scope": "Shared cost of rehabilitation of both viaducts, including seismic works; common rate using combined area, not two separate CHF 68m costs",
      "basis": "68,000,000 CHF / 50,000 m² across CH-085 and CH-068.",
      "source": "FEDRO 2020 seismic safety report, §8.3, p.16 | https://www.astra.admin.ch/dam/astra/fr/dokumente/abteilung_strasseninfrastrukturallgemein/ablkaerungen-erdbebensicherheit-2020.pdf.download.pdf/Abkl%C3%A4rungen%20zur%20Erdbebensicherheit%20der%20Br%C3%BCckenbauwerke%20der%20Nationalstrassen%20-%20Abschlussbericht%202020.pdf#page=16",
      "area": 50000,
      "amount": 68000000,
      "amountField": "contract",
      "amountNote": "Both decks · shared contract"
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
      "scope": "Realized bridge strengthening; intervention GWP (production, site works, transport and removal), workbook Summary; existing atlas/workbook matching retained; FEDRO phase schedule identifies Lac in 2014 and Montagne in 2015",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Summary; 17 realized strengthening cases | https://doi.org/10.1038/s41467-026-69103-x"
    },
    "total": {
      "value": 1360,
      "scope": "Shared cost of rehabilitation of both viaducts, including seismic works; common rate using combined area, not two separate CHF 68m costs",
      "basis": "68,000,000 CHF / 50,000 m² across both viaducts. The shared amount is recorded once under CH-085.",
      "source": "FEDRO 2020 seismic safety report, §8.3, p.16 | https://www.astra.admin.ch/dam/astra/fr/dokumente/abteilung_strasseninfrastrukturallgemein/ablkaerungen-erdbebensicherheit-2020.pdf.download.pdf/Abkl%C3%A4rungen%20zur%20Erdbebensicherheit%20der%20Br%C3%BCckenbauwerke%20der%20Nationalstrassen%20-%20Abschlussbericht%202020.pdf#page=16",
      "area": 50000,
      "amountNote": "Both decks · CHF under CH-085"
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
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 14; columns P–Q",
      "area": 3382.5,
      "amount": 11660000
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
      "source": "Vorarlberg (2019): total rehabilitation cost | https://presse.vorarlberg.at/land/dist/vlk-59368.html; workbook deck area",
      "area": 3033.225,
      "amount": 7440000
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
    "unclear": {
      "value": 1667.7115987460816,
      "amount": 532000,
      "area": 319,
      "scope": "Workbook calculation with unspecified inputs. The contractor uses a different area for a defined package.",
      "basis": "P18 = 26.6 × 20 kCHF. CHF 532,000 / 319 m².",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 18, P–Q"
    },
    "works": {
      "value": 576.9230769230769,
      "amount": 300000,
      "area": 520,
      "scope": "Strengthening, waterproofing and local reprofiling over the area reported by the contractor.",
      "basis": "CHF 300,000 / 520 m²",
      "source": "Pegrila, Brücke über die Eisenbahn, Gamsen | https://pegrila.ch/de/bruecke-ueber-die-eisenbahn-gamsen/"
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
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 21; columns P–Q",
      "area": 15571.8,
      "amount": 39145000
    },
    "works": {
      "value": 203.57312577865116,
      "amount": 3170000,
      "area": 15571.8,
      "scope": "UHPFRC supply, mixing and installation on three bridge sections. Normalised to the workbook area, which may differ from the contractor’s treated area.",
      "basis": "CHF 3,170,000 / 15,571.8 m²",
      "source": "Marti, project reference 552 | https://www.marti-solothurn.ch/de/Referenzen/Detail?Co=Alle&Com=116&Con=Alle&Reg=Alle&Sort=Bauende+absteigend%2CMC_Marti_ConstructionTimeEnd%2CDESC&Txt=&Wor=Alle&Yea=Alle&referenceID=552 | Bertola, UHPFRC_sustainability.xlsx, Calculation, row 21"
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
      "source": "Sollertia project profile | https://sollertia.ch/portfolio/pont-de-guillermaux-a-payerne/; Bertola, UHPFRC_sustainability.xlsx, Calculation, row 8; columns P–Q",
      "area": 440,
      "amount": 1500000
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
      "basis": "Published approximate roadway rate. Workbook P13 derives CHF 1,170,000 from Q13 × 780 m². This is a calculation, not an independent invoice.",
      "source": "Journée CFUP 2019, PDF p. 43 | https://www.heia-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=43; Bertola, UHPFRC_sustainability.xlsx, Calculation, row 13; columns P–Q",
      "area": 780,
      "amountNote": "Only the total rate is published"
    },
    "works": {
      "value": 251.28205128205127,
      "scope": "UHPFRC supplied and placed; not material-only",
      "basis": "2,800 CHF/m³ × 70 m³ / 780 m² (workbook adopted area)",
      "source": "Journée CFUP 2019, PDF p. 43 | https://www.heia-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=43; Bertola, UHPFRC_sustainability.xlsx, Calculation, row 13; columns P–Q",
      "area": 780,
      "amount": 196000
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
      "source": "Liechtenstein Landtag, 5 March 2020 | https://www.landtag.li/kleineanfragenprint.aspx?id=19051&t=637194295992800044#page=1; workbook deck area",
      "area": 2369.25,
      "amount": 3900000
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
      "scope": "Rehabilitation including utilities and retaining wall works. The area is the workbook bridge area.",
      "basis": "4,400,000 CHF / 1,066.89 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 19; columns P–Q | Cellere, B-028 | https://cellere.ch/referenzen/ultrahochfester-faserverbundbaustoff-im-einsatz/",
      "area": 1066.89,
      "amount": 4400000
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
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 20; columns P–Q",
      "area": 400.26,
      "amount": 910000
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
      "value": 4238.416554206028,
      "amount": 155463,
      "area": 36.6795,
      "scope": "Full project including design and supervision, civil works, timber, UHPFRC, guardrails and surveying.",
      "basis": "CHF (15,000 + 61,288 + 22,586 + 41,215 + 13,996 + 1,378) / (10.45 × 3.51 m)",
      "source": "FOBA, UHFB-Holz-Brücke Fruttli, cost breakdown, p. 5 | https://www.fobatec.ch/de-wAssets/docs/Praxisbeispiele/de/1_3_8_1_3_2_02_UHFB-Holz-Bruecke_Fruttli_DF.pdf#page=5"
    },
    "works": {
      "value": 1123.6521762837554,
      "amount": 41215,
      "area": 36.6795,
      "scope": "UHPFRC supply and placement, included in the full project cost.",
      "basis": "CHF 41,215 / (10.45 × 3.51 m)",
      "source": "FOBA, UHFB-Holz-Brücke Fruttli, cost breakdown, p. 5 | https://www.fobatec.ch/de-wAssets/docs/Praxisbeispiele/de/1_3_8_1_3_2_02_UHFB-Holz-Bruecke_Fruttli_DF.pdf#page=5"
    }
  },
  "CH-430": {
    "lca": {
      "value": 300,
      "area": 260,
      "scope": "Approximate project-specific calculated intervention B1–B5; (500 × 260 − 52,000) / 260 = 300, also (1,000 × 260 − 182,000) / 260; replacement bounds are estimates",
      "source": "Kälin, Brühwiler & Bertola (2025), Fig. 22 | https://www.hta-fr.ch/media/4lvnjc5n/tagungsband_uhfb_2025_druck-aktualisiert-16.pdf#page=36"
    },
    "total": {
      "value": 3846.153846153846,
      "amount": 1000000,
      "area": 260,
      "scope": "Approximate total rehabilitation cost divided by bridge area.",
      "basis": "Approx. CHF 1,000,000 / 260 m²",
      "source": "Kälin, Brühwiler & Bertola, pp. 36–37 | Journée CFUP 2025, PDF p. 37 | https://www.hta-fr.ch/media/4lvnjc5n/tagungsband_uhfb_2025_druck-aktualisiert-16.pdf#page=37"
    }
  },
  "CH-375": {
    "total": {
      "value": 2520.324141204339,
      "scope": "Workbook reported total intervention/construction cost; exact inclusions not independently verified",
      "basis": "1,157,600 CHF / 459.306 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 38; columns P–Q",
      "area": 459.306,
      "amount": 1157600
    }
  },
  "CH-040": {
    "total": {
      "value": 1940,
      "scope": "Whole bridge rehabilitation and strengthening reported, not material-only",
      "basis": "Published rate per m² of roadway. Gross bridge dimensions include surfaces outside this denominator.",
      "source": "update 3/2014, Montbovon, p.7 | https://www.zement.at/downloads/update_3_14.pdf#page=7 | Journée CFUP 2015, PDF p. 123 | https://www.heia-fr.ch/media/32ujkndm/gesamt-tagungsband-uhfb-2015.pdf#page=123",
      "amount": 500000
    }
  },
  "CH-WEB-BROC": {
    "total": {
      "value": 2980,
      "scope": "Total intervention reported, not material-only",
      "basis": "Reported rate per m²; CHF 490,000 / 164.32 m² approximately",
      "source": "Journée CFUP 2025, PDF p. 26 | https://www.hta-fr.ch/media/4lvnjc5n/tagungsband_uhfb_2025_druck-aktualisiert-16.pdf#page=26",
      "area": 164.32,
      "amount": 490000
    }
  },
  "CH-083": {
    "total": {
      "value": 7605.095541401274,
      "scope": "Construction of footbridge itself excluding broader CHF 790,000 site works; ex VAT",
      "basis": "298,500 CHF / 39.25 m²",
      "source": "Journée CFUP 2015, PDF p. 95 | https://www.heia-fr.ch/media/32ujkndm/gesamt-tagungsband-uhfb-2015.pdf#page=95",
      "area": 39.25,
      "amount": 298500
    },
    "material": {
      "value": 496.81528662420385,
      "scope": "UHPFRC material only, excluding mould, prefabrication, prestress, transport and installation",
      "basis": "19,500 CHF / (15.7 m × 2.5 m useful width)",
      "source": "Journée CFUP 2015, PDF p. 95 | https://www.heia-fr.ch/media/32ujkndm/gesamt-tagungsband-uhfb-2015.pdf#page=95; PDF pp.86–87",
      "area": 39.25,
      "amount": 19500
    },
    "works": {
      "value": 3694.267515923567,
      "amount": 145000,
      "area": 39.25,
      "scope": "Prefabrication of nine elements. The separate material, mould, prestressing, transport and assembly items are excluded.",
      "basis": "CHF 145,000 / 39.25 m²",
      "source": "Journée CFUP 2015, PDF p. 95 | https://www.heia-fr.ch/media/32ujkndm/gesamt-tagungsband-uhfb-2015.pdf#page=95"
    }
  },
  "CH-145": {
    "total": {
      "value": 4600,
      "scope": "Construction of the footbridge itself only, including fabrication, transport, installation and prestressing",
      "basis": "Published roadway rate. The nominal clear surface used for fabrication gives a slightly different ratio.",
      "source": "Journée CFUP 2019, PDF p. 185 | https://www.heia-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=185",
      "amount": 240000
    },
    "works": {
      "value": 3487.933634992459,
      "amount": 185000,
      "area": 53.04,
      "scope": "Fabrication of 12 elements. Transport, installation and post-tensioning account for a further CHF 55,000.",
      "basis": "CHF 185,000 / (12 × 2.21 × 2.00 m nominal clear surface)",
      "source": "Journée CFUP 2019, PDF p. 185 | https://www.hta-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=185 | Journée CFUP 2019, PDF p. 180 | https://www.hta-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=180"
    }
  },
  "CH-244": {
    "works": {
      "value": 3140,
      "scope": "UHPFRC superstructure construction only; not entire bridge project or raw material",
      "basis": "Published cost CHF 480,000 for 153 m², excluding transition slabs",
      "source": "Journée CFUP 2023, PDF p. 82 | https://www.heia-fr.ch/media/ui2poppj/gesamt-tagungsband-uhfb-2023.pdf#page=82",
      "area": 153,
      "amount": 480000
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
      "source": "Trinh et al. (2023), TRACÉS | https://www.espazium.ch/fr/actualites/un-nouveau-pont-ferroviaire-entierement-en-cfup; Journée CFUP 2023, PDF p. 64 | https://www.heia-fr.ch/media/ui2poppj/gesamt-tagungsband-uhfb-2023.pdf#page=64",
      "area": 37.62,
      "amount": 400000
    },
    "works": {
      "value": 1488.5699096225412,
      "scope": "Two prefabricated UHPFRC deck elements, grounding and site transport; excludes other project costs, not material-only",
      "basis": "56,000 CHF / 37.62 m²",
      "source": "Journée CFUP 2023, PDF p. 69 | https://www.heia-fr.ch/media/ui2poppj/gesamt-tagungsband-uhfb-2023.pdf#page=69; Journée CFUP 2023, PDF p. 64 | https://www.heia-fr.ch/media/ui2poppj/gesamt-tagungsband-uhfb-2023.pdf#page=64",
      "area": 37.62,
      "amount": 56000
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
      "source": "Journée CFUP 2019, p.157 | https://www.heia-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=157",
      "area": 120,
      "amount": 515000
    }
  },
  "CH-HIRSCH": {
    "works": {
      "value": 3000,
      "scope": "UHPFRC works, not material only; separately reported total construction CHF 3m",
      "basis": "Published per m² of bridge",
      "source": "Journée CFUP 2025, PDF p. 86 | https://www.hta-fr.ch/media/4lvnjc5n/tagungsband_uhfb_2025_druck-aktualisiert-16.pdf#page=86",
      "area": 233.33333333333334,
      "amount": 700000
    },
    "total": {
      "value": 12857.142857142857,
      "scope": "Approximate total construction without approach routes; area inferred from reported CHF 700,000 UHPFRC works and CHF 3,000/m² (233.33 m²)",
      "basis": "3,000,000 CHF / 233.333 m²",
      "source": "Journée CFUP 2025, PDF p. 86 | https://www.hta-fr.ch/media/4lvnjc5n/tagungsband_uhfb_2025_druck-aktualisiert-16.pdf#page=86",
      "area": 233.33333333333334,
      "amount": 3000000
    }
  },
  "CH-016": {
    "total": {
      "value": 4888.888888888889,
      "scope": "Contractor construction sum including VAT, approaches included; normalized by span × carriageway width (approximate)",
      "basis": "330,000 CHF / 67.5 m²",
      "source": "Vetsch Klosters, Landquartbrücke Dalvazza 2008 project reference sheet, p.1",
      "area": 67.5,
      "amount": 330000
    }
  },
  "CH-022": {
    "works": {
      "value": 851,
      "scope": "Pilot waterproofing works (net, excl. VAT); not raw material purchase",
      "basis": "Reported CHF 15,827.80 over ca. 18.6 m² of UHPFRC surface",
      "source": "Bachdurchlass Brand, Escholzmatt, Bericht zu Pilotversuch UHFB, p.7",
      "area": 18.6,
      "amount": 15827.8
    }
  },
  "CH-165": {
    "total": {
      "value": 1090.909090909091,
      "scope": "Construction sum of reported rehabilitation; normalized by 110 m² carriageway coating",
      "basis": "120,000 CHF / 110 m²",
      "source": "Marti AG Bern, SBB Strassenüberführung Bollodingen, 2018 reference sheet, p.2",
      "area": 110,
      "amount": 120000
    }
  },
  "CH-215": {
    "works": {
      "value": 482.3529411764706,
      "scope": "Contract value of UHPFRC surface works (including hydrodemolition and grit); 85 m² treated area",
      "basis": "41,000 CHF / 85 m²",
      "source": "Marti AG, UHFB Trafostation Leissigen, reference sheet 2019, p.1",
      "area": 85,
      "amount": 41000
    }
  },
  "CH-128": {
    "total": {
      "value": 887.0967741935484,
      "scope": "Total construction including rehabilitation works; normalized by reported 3,100 m² waterproofed surface, not entire facility",
      "basis": "2,750,000 CHF / 3,100 m²",
      "source": "Walpen AG, Instandsetzung Verladeanlage Goppenstein project sheet, p.1",
      "area": 3100,
      "amount": 2750000
    }
  },
  "CH-356": {
    "total": {
      "value": 2365,
      "scope": "Contractor total rehabilitation scope including masonry repair; normalized by reported 200 m² UHPFRC waterproofed surface",
      "basis": "473,000 CHF / 200 m²",
      "source": "Implenia, Sanierung PU Orisbach Liestal, reference sheet 2022, p.1",
      "area": 200,
      "amount": 473000
    }
  },
  "CH-320": {
    "total": {
      "value": 1904.7619047619048,
      "scope": "Whole bridge strengthening/rehabilitation works; reported surface 840 m²",
      "basis": "1,600,000 CHF / 840 m²",
      "source": "DIC, Renforcement et assainissement du Pont des Fenils, project reference sheet 11902, p.1",
      "area": 840,
      "amount": 1600000
    }
  },
  "CH-189": {
    "total": {
      "value": 2012,
      "scope": "Reported construction sum including widening, joints, restraints and other work; 5,000 m² bridge area",
      "basis": "10,060,000 CHF / 5,000 m²",
      "source": "Implenia, Pont sur le Lavapesson, project reference sheet 2019, p.1",
      "area": 5000,
      "amount": 10060000
    }
  },
  "CH-321": {
    "unclear": {
      "value": 1621.5339711366955,
      "scope": "Combined cost of bridge rehabilitation and adjacent retaining wall no.273; bridge share cannot be isolated",
      "basis": "CHF 1m / (88.1 m × approx. 7 m carriageway); illustrative normalization of combined cost",
      "source": "DIC, Réfection du Pont sur le Vélard et du mur n°273, project reference 11816, p.1",
      "area": 616.7,
      "amount": 1000000
    }
  },
  "CH-069": {
    "works": {
      "value": 300,
      "scope": "Structural works (gros œuvre), not material-only or complete building costs",
      "basis": "240,000 CHF / 800 m² strengthened slab",
      "source": "0905.3 Renforcement BFUP – Versoix, 2014 design office project sheet; Journée CFUP 2015, p.130 | https://www.heia-fr.ch/media/32ujkndm/gesamt-tagungsband-uhfb-2015.pdf#page=130",
      "area": 800,
      "amount": 240000
    }
  },
  "CH-117": {
    "total": {
      "value": 14611.546685673558,
      "scope": "Total contractor construction works, excluding railway-owned costs and design; normalized by two prefabricated deck panels (edge beams excluded from area)",
      "basis": "820,000 CHF / (2 × 6.10 m × 4.60 m)",
      "source": "Escher et al., Journée CFUP 2019, pp.164–165 | https://www.heia-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=165",
      "area": 56.12,
      "amount": 820000
    },
    "works": {
      "value": 2191.732002851034,
      "scope": "Manufacture of UHPFRC prefabricated elements (15% of contractor construction works); not raw material cost",
      "basis": "15% × 820,000 CHF / (2 × 6.10 m × 4.60 m)",
      "source": "Escher et al., Journée CFUP 2019, pp.164–165 | https://www.heia-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=165",
      "area": 56.12,
      "amount": 123000
    }
  },
  "CH-070": {
    "total": {
      "value": 2150,
      "amount": 2500000,
      "area": 1160,
      "scope": "Bridge rehabilitation construction only. The reported sum and rate are rounded.",
      "basis": "Published CHF 2,150/m² for 1,160 m². Approximate construction sum of CHF 2.5m.",
      "source": "Feller & Hartenbach, pp. 112–114 | Journée CFUP 2015, PDF p. 114 | https://www.heia-fr.ch/media/32ujkndm/gesamt-tagungsband-uhfb-2015.pdf#page=114"
    },
    "works": {
      "value": 200,
      "area": 1160,
      "scope": "UHPFRC works included in rehabilitation.",
      "basis": "Published share per m² of bridge surface.",
      "source": "Feller & Hartenbach, pp. 112–114 | Journée CFUP 2015, PDF p. 114 | https://www.heia-fr.ch/media/32ujkndm/gesamt-tagungsband-uhfb-2015.pdf#page=114"
    }
  },
  "CH-118": {
    "total": {
      "value": 1600,
      "amount": 2400000,
      "area": 1500,
      "scope": "Construction including masonry rehabilitation and ballast trough. Excludes design.",
      "basis": "CHF 2,400,000 / 1,500 m²",
      "source": "Jokisch et al. | Journée CFUP 2019, PDF p. 31 | https://www.hta-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=31"
    }
  },
  "CH-042": {
    "works": {
      "value": 2300,
      "scope": "UHPFRC pier treatment in the pilot project. Preliminary tests and monitoring excluded.",
      "basis": "Published rate per m² of treated pier surface.",
      "source": "Journée CFUP 2019, PDF p. 75 | https://www.hta-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=75"
    }
  },
  "CH-343": {
    "total": {
      "value": 3600,
      "amount": 9000000,
      "area": 2500,
      "scope": "Bridge rehabilitation works excluding VAT, temporary footbridge and ancillary measures.",
      "basis": "CHF 9,000,000 / 2,500 m²",
      "source": "TRACÉS, Remise en état du Grand-Pont à Lausanne | https://www.espazium.ch/fr/actualites/remise-en-etat-du-grand-pont-lausanne"
    }
  },
  "CH-283": {
    "total": {
      "value": 8664.0625,
      "amount": 1663500,
      "area": 192,
      "scope": "Footbridge construction. Construction cost and reference area from the same SIA 416 entry.",
      "basis": "CHF 1,663,500 / 192 m²",
      "source": "Prix Béton 2025, entry 1306 | https://2025.prixbeton.ch/fr/projets-d-infrastructure/1306/Passerelle-du-Rosel"
    }
  },
  "CH-354": {
    "total": {
      "value": 11000,
      "amount": 550000,
      "area": 50,
      "scope": "Main footbridge only. No amount assigned to the adjacent culvert CH-355. Construction cost and reference area from the same SIA 416 entry.",
      "basis": "CHF 550,000 / 50 m²",
      "source": "Prix Béton 2025, entry 1088 | https://2025.prixbeton.ch/fr/projets-d-infrastructure/1088/Passerelle-sur-la-Venoge"
    }
  },
  "CH-412": {
    "total": {
      "value": 8000,
      "amount": 4400000,
      "area": 550,
      "scope": "Overpass replacement project including conventional side spans. Construction cost and reference area from the same SIA 416 entry.",
      "basis": "CHF 4,400,000 / 550 m²",
      "source": "Prix Béton 2025, entry 1359 | https://2025.prixbeton.ch/fr/projets-d-infrastructure/1359/N09-Passage-superieur-RC-de-Chenaule?lang=fr"
    }
  },
  "CH-278": {
    "works": {
      "value": 4345.60327198364,
      "amount": 255000,
      "area": 58.68,
      "scope": "Bridge works excluding abutments. The workbook supplies the deck dimensions.",
      "basis": "CHF 255,000 / (16.30 × 3.60 m)",
      "source": "suissemelio, Kanton Schwyz, 2023, p. 11 | https://www.suissemelio.ch/media/files/2023-kanton-schwyz/strukturverbesserungen_im_spannungsfeld_w7WapGP.pdf#page=11 | Bertola, UHPFRC_sustainability.xlsx, Calculation, row 39"
    }
  },
  "CH-314": {
    "works": {
      "value": 560,
      "amount": 1400000,
      "area": 2500,
      "scope": "Tunnel rehabilitation contract including vault and portals. Normalised to the vault surface only.",
      "basis": "CHF 1,400,000 / 2,500 m²",
      "source": "Marti, Frinvillier, tunnel T5, p. 1 | https://www.marti-solothurn.ch/de/Documents/PDF_Referenzen/Ultrahochfester-Faserbeton/Frinvillier_Tunnel%20T5_21.pdf"
    }
  },
  "CH-342": {
    "unclear": {
      "value": 1390.8205841446454,
      "amount": 950000,
      "area": 683.05,
      "scope": "Contractor project sheet. Its scope cannot be reconciled with the CHF 1.15m newsletter figure.",
      "basis": "CHF 950,000 / (71.90 × 9.50 m)",
      "source": "Marti, project reference 499 | https://www.marti-solothurn.ch/de/Referenzen/Detail?Co=Alle&Com=116&Con=Alle&Reg=Alle&Sort=Bauende+absteigend%2CMC_Marti_ConstructionTimeEnd%2CDESC&Txt=&Wor=Alle&Yea=Alle&referenceID=499 | Brückenbau 1/2 2024, dimensions | https://www.verlagsgruppewiederspahn.eu/wp-content/uploads/Brueckenbau_1_2_2024_web.pdf#page=151"
    }
  }
};

// Comparisons, credits, shared contracts and sums with no matching area.
// amountField selects a reported CHF amount for Projects independently of the unit rate.
// A missing cost area never triggers a fallback to the bridge area.
const ATLAS_COST_CONTEXT = {
  "CH-LI-ESCHENBERG": [
    {
      "label": "Approved credit",
      "amount": 6830000,
      "amountField": "budget",
      "amountNote": "Construction credit only",
      "scope": "Construction credit for the depot. The city estimates CHF 7,730,000 including CHF 900,000 for design. These figures overlap.",
      "source": "Stadt Winterthur, Forstwerkhof Eschenberg, 2024.34 | https://stadt.winterthur.ch/themen/bauen-umwelt/staedtische-bauprojekte/hochbauten/aktuelle-projekte/forstwerkhof-eschenberg"
    }
  ],
  "CH-LI-CHERNAT": [
    {
      "label": "Estimate",
      "amount": 5900000,
      "amountField": "budget",
      "amountNote": "Project estimate incl. VAT",
      "scope": "Replacement project including ancillary road works, fees and VAT. The deck area is unknown.",
      "source": "Canton du Valais, message 267625, costs and financing. Radio Chablais | https://radiochablais.ch/infos/chablais/101341-securite-renforcee-sur-la-rc-111-le-demi-pont-de-chernat-sera-remplace-dici-2027"
    }
  ],
  "CH-SO-2026": [
    {
      "label": "Shared contract",
      "amount": 889857.8,
      "amountField": "contract",
      "amountNote": "Both bridges incl. VAT",
      "scope": "Award to Marti AG Solothurn for both structures including concrete repairs, steelwork and waterproofing. The 290 m² applies only to waterproofing.",
      "source": "SIMAP 25797, award published via TEXFY | https://www.texfy.ch/de/ausschreibungen/54a54ea9-e623-4a8f-ae83-a936f94565af"
    }
  ],
  "CH-085": [
    {
      "label": "Workbook",
      "value": 1375.7861635220127,
      "amount": 35000000,
      "area": 25440,
      "scope": "Allocation in the workbook. The two rows sum to CHF 70m. FEDRO reports CHF 68m jointly. The FEDRO schedule dates Lac to 2014 and Montagne to 2015.",
      "basis": "CHF 35,000,000 / 25,440 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 6, P–Q"
    }
  ],
  "CH-068": [
    {
      "label": "Workbook",
      "value": 1425.0814332247558,
      "amount": 35000000,
      "area": 24560,
      "scope": "Allocation in the workbook. The two rows sum to CHF 70m. FEDRO reports CHF 68m jointly. The FEDRO schedule dates Lac to 2014 and Montagne to 2015.",
      "basis": "CHF 35,000,000 / 24,560 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 7, P–Q"
    }
  ],
  "CH-084": [
    {
      "label": "Workbook",
      "value": 2954.5454545454545,
      "amount": 1300000,
      "area": 440,
      "scope": "Contractor figure matches the workbook. The engineer reports CHF 1.50m. The scopes differ or remain unresolved.",
      "basis": "CHF 1,300,000 / 440 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 8, P–Q | Implenia, Pont de Guillermaux, 2015, p. 1"
    }
  ],
  "CH-192": [
    {
      "label": "Workbook",
      "value": 2439.647569830791,
      "amount": 7400000,
      "area": 3033.225,
      "scope": "Rounded workbook figure. The regional authority reports CHF 7.44m.",
      "basis": "CHF 7,400,000 / 3,033.225 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 15, P–Q"
    }
  ],
  "CH-223": [
    {
      "label": "Workbook",
      "value": 1688.297984594281,
      "amount": 4000000,
      "area": 2369.25,
      "scope": "Workbook figure. The Liechtenstein parliamentary response gives CHF 3.9m.",
      "basis": "CHF 4,000,000 / 2,369.25 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 16, P–Q"
    }
  ],
  "CH-244": [
    {
      "label": "Workbook",
      "value": 3076.923076923077,
      "amount": 480000,
      "area": 156,
      "scope": "Same superstructure sum with a different area. The publication uses 153 m² excluding transition slabs.",
      "basis": "CHF 480,000 / (26 × 6 m). Q36 is blank.",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 36, P36 and dimensions"
    }
  ],
  "CH-375": [
    {
      "label": "Contract",
      "value": 2658.358479967603,
      "amount": 1221000,
      "area": 459.306,
      "scope": "Contractor figure for widening. The comparison uses the workbook intervention area including approaches. The scope difference is unresolved.",
      "basis": "CHF 1,221,000 / 459.306 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 38 | PraderLosinger, 21-1284, p. 1 | https://praderlosinger.ch/sites/default/files/2024-02/21-1284_Pont%20sur%20la%20Borgne_Les%20Haud%C3%A8res_2023_FR.pdf#page=1"
    }
  ],
  "CH-222": [
    {
      "label": "Workbook",
      "value": 2254.285714285714,
      "amount": 78900,
      "area": 35,
      "scope": "Workbook scope unresolved. The 35 m² area also applies to the LCA. The itemised project account uses the published dimensions.",
      "basis": "CHF 78,900 / 35 m²",
      "source": "Bertola, UHPFRC_sustainability.xlsx, Calculation, row 37, P–Q"
    }
  ],
  "CH-307": [
    {
      "label": "Comparison",
      "amount": 25000000,
      "scope": "Reported project works. The coverage of this figure relative to the workbook total is unresolved.",
      "basis": "CHF 25,000,000",
      "source": "TRACÉS, Réfection du viaduc de Riddes | https://www.espazium.ch/fr/actualites/refection-du-viaduc-de-riddes"
    }
  ],
  "CH-HIRSCH": [
    {
      "label": "Contract",
      "amount": 2000000,
      "scope": "Contractor amount. The conference paper gives CHF 3m for the wider construction scope.",
      "basis": "CHF 2,000,000",
      "source": "STRABAG, Neubau Fussgängerbrücke Hirschen | https://www.strabag.ch/projekte/neubau-fussgaengerbruecke-hirschen"
    }
  ],
  "CH-070": [
    {
      "label": "Comparison",
      "amount": 3000000,
      "scope": "Broader amount including planning and emergency measures.",
      "basis": "CHF 3,000,000",
      "source": "Feller & Hartenbach, pp. 112–114 | Journée CFUP 2015, PDF p. 114 | https://www.heia-fr.ch/media/32ujkndm/gesamt-tagungsband-uhfb-2015.pdf#page=114"
    }
  ],
  "CH-081": [
    {
      "label": "Cross-reference",
      "scope": "See CH-070 for the overall Jupiterbrücke rehabilitation. No separate cost for this waterproofing record.",
      "basis": "",
      "source": "Feller & Hartenbach, pp. 112–114 | Journée CFUP 2015, PDF p. 114 | https://www.heia-fr.ch/media/32ujkndm/gesamt-tagungsband-uhfb-2015.pdf#page=114"
    }
  ],
  "CH-118": [
    {
      "label": "Comparison",
      "value": 1800,
      "amount": 2700000,
      "area": 1500,
      "scope": "Includes design. This amount covers the same works as the construction figure.",
      "basis": "CHF 2,700,000 / 1,500 m²",
      "source": "Jokisch et al. | Journée CFUP 2019, PDF p. 31 | https://www.hta-fr.ch/media/vmvibli0/gesamt-tagungsband-uhfb-2019.pdf#page=31"
    }
  ],
  "CH-042": [
    {
      "label": "Comparison",
      "value": 2250,
      "amount": 27000,
      "area": 12,
      "scope": "FEDRO record for the pilot. Approximate treated area explains the small difference from the published rate.",
      "basis": "CHF 27,000 / approx. 12 m²",
      "source": "FEDRO, FG-K - LISTE des projets CFUP.xlsx, ASTRA-Projekte UHFB, 4 October 2024, Chlosterstrasse",
      "amountField": "works",
      "amountNote": "FEDRO amount · published rate from a separate source"
    }
  ],
  "CH-342": [
    {
      "label": "Comparison",
      "value": 1683.6249176487813,
      "amount": 1150000,
      "area": 683.05,
      "scope": "Alternative contractor figure including additional works. The split between packages is unknown.",
      "basis": "CHF 1,150,000 / 683.05 m²",
      "source": "Marti, Kundenzeitung, spring 2023, p. 3 | https://www.marti-solothurn.ch/Documents/Martizeitung_PDF/MAR_23_Kundenzeitung_Fruehling_WEB.pdf#page=3 | Brückenbau 1/2 2024, dimensions | https://www.verlagsgruppewiederspahn.eu/wp-content/uploads/Brueckenbau_1_2_2024_web.pdf#page=151"
    }
  ],
  "CH-041": [
    {
      "label": "Shared contract",
      "amount": 4800000,
      "scope": "Both A9 bridges including utilities and joints. The 5,000 m² site area and 1,410 m² waterproofing area have different scopes.",
      "basis": "CHF 4,800,000",
      "source": "PraderLosinger, Avançon, 21-1168, p. 1 | FEDRO, FG-K - LISTE des projets CFUP.xlsx, ASTRA-Projekte UHFB, 4 October 2024, row 31",
      "amountField": "contract"
    }
  ],
  "CH-247": [
    {
      "label": "Estimate",
      "amount": 2000000,
      "scope": "Combined UHPFRC package for both directions, approx. 6,800 m². The register gives about CHF 300/m². No allocation to the S–N deck.",
      "basis": "CHF 2,000,000",
      "source": "FEDRO, FG-K - LISTE des projets CFUP.xlsx, ASTRA-Projekte UHFB, 4 October 2024, J60"
    }
  ],
  "CH-141": [
    {
      "label": "Shared tender",
      "amount": 4650000,
      "scope": "Boli, Mettlen and Linden, 2018–19. The merged CHF 4.65m tender is recorded once under CH-141. No single-deck allocation.",
      "basis": "CHF 4,650,000 / (6,925 + 3,120 + 13,840 m²) gives CHF 194.68/m² across the group. The register cites approx. CHF 260/m². Difference unresolved.",
      "source": "FEDRO, FG-K - LISTE des projets CFUP.xlsx, ASTRA-Projekte UHFB, 4 October 2024, J50:J52",
      "amountField": "contract"
    }
  ],
  "CH-142": [
    {
      "label": "Shared tender",
      "scope": "Boli, Mettlen and Linden, 2018–19. The merged CHF 4.65m tender is recorded once under CH-141. No single-deck allocation.",
      "basis": "CHF 4,650,000 / (6,925 + 3,120 + 13,840 m²) gives CHF 194.68/m² across the group. The register cites approx. CHF 260/m². Difference unresolved.",
      "source": "FEDRO, FG-K - LISTE des projets CFUP.xlsx, ASTRA-Projekte UHFB, 4 October 2024, J50:J52",
      "amountField": "contract"
    }
  ],
  "CH-143": [
    {
      "label": "Shared tender",
      "scope": "Boli, Mettlen and Linden, 2018–19. The merged CHF 4.65m tender is recorded once under CH-141. No single-deck allocation.",
      "basis": "CHF 4,650,000 / (6,925 + 3,120 + 13,840 m²) gives CHF 194.68/m² across the group. The register cites approx. CHF 260/m². Difference unresolved.",
      "source": "FEDRO, FG-K - LISTE des projets CFUP.xlsx, ASTRA-Projekte UHFB, 4 October 2024, J50:J52",
      "amountField": "contract"
    }
  ],
  "CH-183": [
    {
      "label": "Shared tender",
      "scope": "Boli, Mettlen and Linden, 2018–19. The merged CHF 4.65m tender is recorded once under CH-141. No single-deck allocation.",
      "basis": "CHF 4,650,000 / (6,925 + 3,120 + 13,840 m²) gives CHF 194.68/m² across the group. The register cites approx. CHF 260/m². Difference unresolved.",
      "source": "FEDRO, FG-K - LISTE des projets CFUP.xlsx, ASTRA-Projekte UHFB, 4 October 2024, J50:J52",
      "amountField": "contract"
    }
  ],
  "CH-184": [
    {
      "label": "Shared tender",
      "scope": "Boli, Mettlen and Linden, 2018–19. The merged CHF 4.65m tender is recorded once under CH-141. No single-deck allocation.",
      "basis": "CHF 4,650,000 / (6,925 + 3,120 + 13,840 m²) gives CHF 194.68/m² across the group. The register cites approx. CHF 260/m². Difference unresolved.",
      "source": "FEDRO, FG-K - LISTE des projets CFUP.xlsx, ASTRA-Projekte UHFB, 4 October 2024, J50:J52",
      "amountField": "contract"
    }
  ],
  "CH-185": [
    {
      "label": "Shared tender",
      "scope": "Boli, Mettlen and Linden, 2018–19. The merged CHF 4.65m tender is recorded once under CH-141. No single-deck allocation.",
      "basis": "CHF 4,650,000 / (6,925 + 3,120 + 13,840 m²) gives CHF 194.68/m² across the group. The register cites approx. CHF 260/m². Difference unresolved.",
      "source": "FEDRO, FG-K - LISTE des projets CFUP.xlsx, ASTRA-Projekte UHFB, 4 October 2024, J50:J52",
      "amountField": "contract"
    }
  ],
  "CH-093": [
    {
      "label": "Works",
      "amount": 450000,
      "scope": "Champ-Coco works. No matching surface in the register.",
      "basis": "CHF 450,000",
      "source": "FEDRO, FG-K - LISTE des projets CFUP.xlsx, ASTRA-Projekte UHFB, 4 October 2024, J24",
      "amountField": "works"
    }
  ],
  "CH-407": [
    {
      "label": "Final account",
      "amount": 2438258.95,
      "scope": "Approved gross expenditure including approach road works, before CHF 731,300 reimbursement. No matching reference area verified.",
      "basis": "CHF 2,438,258.95",
      "source": "Winterthur, Stadtrat 2026/216, 25 February 2026 | https://stadt.winterthur.ch/stadtratsbeschluesse/beschluesse-des-stadtrats/stadtratssitzung-vom-25-februar-2026/stadtratssitzung-vom-25-februar-2026/2026-216-abrechnung-der-gebunden-erklaerten-ausgaben-projekt-nr-5007370-flugplatzstrasse-bruecke-ueber-sbb-instandsetzung-minderkosten/%40%40download/file/2026_216%20%28Abrechnung%20der%20gebunden%20erkl%C3%A4rten%20Ausgaben%20Projekt%20Nr.%205007370%20Flugplatzstr%29.pdf#page=2",
      "amountField": "total",
      "amountNote": "Gross final account incl. approaches"
    }
  ],
  "CH-273": [
    {
      "label": "In progress",
      "amount": 1500000,
      "scope": "Municipal figure during construction. No final area and account verified together.",
      "basis": "CHF 1,500,000",
      "source": "Montreux, Vivre à Montreux, February 2021, p. 7 | https://www.montreux.ch/fileadmin/documents/commune-de-montreux.ch/images/Vivre_a_Montreux/VAM51-fe__vrier2021.pdf#page=7",
      "amountField": "interim"
    }
  ],
  "CH-101": [
    {
      "label": "Voted credit",
      "amount": 5450000,
      "scope": "Approved credit for the viaduct. The final works account was unavailable.",
      "basis": "CHF 5,450,000",
      "source": "Canton de Vaud, Grand Conseil, 2 May 2017, p. 126 | https://www.vd.ch/fileadmin/user_upload/organisation/gc/Compil_OJ_GC/compil_oj_gc_02mai17.pdf#page=126",
      "amountField": "budget"
    }
  ],
  "CH-LI-PENEY": [
    {
      "label": "Approved credit",
      "amount": 13981000,
      "scope": "Approved investment credit including VAT and escalation for strengthening, compliance and widening. Actual expenditure unavailable.",
      "source": "Canton Geneva, Law 13572, 21 March 2025, Art. 1 | https://ge.ch/grandconseil/data/loisvotee/L13572.pdf#page=1",
      "amountField": "budget"
    }
  ],
  "CH-059": [
    {
      "label": "Works",
      "amount": 630000,
      "scope": "Structural works. No matching area verified.",
      "basis": "CHF 630,000",
      "source": "Boss & Associés, Estacade des Combes, p. 1",
      "amountField": "works"
    }
  ],
  "CH-079": [
    {
      "label": "Contract",
      "amount": 1400000,
      "scope": "Includes the retaining wall. The viaduct share is unknown.",
      "basis": "CHF 1,400,000",
      "source": "J.-M. Luisoni, Estacades du Léman, 2014, p. 1",
      "amountField": "contract",
      "amountNote": "Contract incl. retaining wall"
    }
  ],
  "CH-306": [
    {
      "label": "Project sum",
      "amount": 500000,
      "scope": "Footbridge project. The 23 m span alone does not establish a deck area.",
      "basis": "CHF 500,000",
      "source": "Basler & Hofmann, Weinbergliweg, p. 1",
      "amountField": "total"
    }
  ],
  "CH-330": [
    {
      "label": "Final account",
      "amount": 780735.95,
      "scope": "Construction excluding VAT, CHF 840,852.60 including VAT. The 260 m² figure refers to formwork.",
      "basis": "CHF 780,735.95",
      "source": "DSP / INGE Wy+, Doku VoMa Brücke Weinland West, 18 November 2022, pp. 6–7",
      "amountField": "total",
      "amountNote": "Final account excl. VAT and design"
    },
    {
      "label": "Design fees",
      "amount": 63523.05,
      "scope": "Design excluding VAT, CHF 68,414.35 including VAT. Separate from the construction account.",
      "basis": "CHF 63,523.05",
      "source": "DSP / INGE Wy+, Doku VoMa Brücke Weinland West, 18 November 2022, pp. 6–7"
    }
  ],
  "CH-155": [
    {
      "label": "Project sum",
      "amount": 13000000,
      "scope": "Includes retaining walls and CHF 11m of construction works. The local treatment covers only 540 m².",
      "basis": "CHF 13,000,000",
      "source": "Aegerter & Bosshardt, Erhaltungsprojekt Osttangente Basel, p. 1",
      "amountField": "total",
      "amountNote": "Project incl. retaining walls"
    }
  ],
  "CH-291": [
    {
      "label": "Contract",
      "amount": 155000,
      "scope": "Bridge B-252. No verified area matching the contract.",
      "basis": "CHF 155,000",
      "source": "Implenia, Süessbach B-252, Windisch, 2021, p. 1",
      "amountField": "contract"
    }
  ],
  "CH-292": [
    {
      "label": "Project sum",
      "amount": 1100000,
      "scope": "UHPFRC treatment covers part of the footway. No separate amount for this work.",
      "basis": "CHF 1,100,000",
      "source": "KSL Ingenieure, Limmatbrücke B-069, Turgi, p. 1",
      "amountField": "total"
    }
  ],
  "CH-248": [
    {
      "label": "Contract",
      "amount": 5500000,
      "scope": "Cable duct benches of variable width. No comparable surface area established.",
      "basis": "CHF 5,500,000",
      "source": "Implenia, UHFB EHS Bankett Schöneichtunnel, 2021, p. 1",
      "amountField": "contract"
    }
  ],
  "CH-358": [
    {
      "label": "Project sum",
      "amount": 6720000,
      "scope": "Excluding VAT. Includes GENILAC and promenade works. No package price for the 2,400 m² treatment.",
      "basis": "CHF 6,720,000",
      "source": "Implenia, Quai du Seujet, 22-0395, p. 1",
      "amountField": "total",
      "amountNote": "Project incl. promenade works"
    },
    {
      "label": "City share",
      "amount": 1883000,
      "scope": "Ville de Genève share within the wider project. No separate UHPFRC amount.",
      "basis": "CHF 1,883,000",
      "source": "Implenia, Quai du Seujet, 22-0395, p. 1"
    }
  ],
  "CH-167": [
    {
      "label": "Contract",
      "amount": 1049000,
      "scope": "Includes masonry work. The reported 1,850 m² refers to scaffolding.",
      "basis": "CHF 1,049,000",
      "source": "Walo, Lehnenviadukt Rhonewald II, Kandergrund, 2018, p. 1",
      "amountField": "contract",
      "amountNote": "Contract incl. masonry"
    }
  ],
  "CH-060": [
    {
      "label": "Shared contract",
      "amount": 540000,
      "scope": "Includes culvert works. The contractor reference is dated 2013. The intervention year is 2014. No separate structure sum.",
      "basis": "CHF 540,000",
      "source": "Marti, Unterführung Karrengasse, 2013, p. 1",
      "amountField": "contract"
    }
  ],
  "CH-088": [
    {
      "label": "Contract",
      "amount": 780000,
      "scope": "Landfill works. No matching area verified.",
      "basis": "CHF 780,000",
      "source": "Marti, ZAKU Deponie Eielen, 2015, p. 1",
      "amountField": "contract"
    }
  ],
  "CH-032": [
    {
      "label": "Shared contract",
      "amount": 1150000,
      "scope": "One contract for CH-032, CH-035. Recorded once under CH-032. No individual allocations.",
      "basis": "CHF 1,150,000 combined.",
      "source": "Implenia, Ormont-Dessous & Ormont-Dessus, RC 706, 2012, p. 1",
      "amountField": "contract"
    }
  ],
  "CH-035": [
    {
      "label": "Shared contract",
      "scope": "One contract for CH-032, CH-035. Recorded once under CH-032. No individual allocations.",
      "basis": "CHF 1,150,000 combined.",
      "source": "Implenia, Ormont-Dessous & Ormont-Dessus, RC 706, 2012, p. 1",
      "amountField": "contract"
    }
  ],
  "CH-043": [
    {
      "label": "Shared contract",
      "amount": 680000,
      "scope": "One contract for CH-043, CH-044, CH-045. Recorded once under CH-043. No individual allocations.",
      "basis": "CHF 680,000 combined.",
      "source": "Implenia, Estacades RC 716, 2013, p. 1",
      "amountField": "contract"
    }
  ],
  "CH-044": [
    {
      "label": "Shared contract",
      "scope": "One contract for CH-043, CH-044, CH-045. Recorded once under CH-043. No individual allocations.",
      "basis": "CHF 680,000 combined.",
      "source": "Implenia, Estacades RC 716, 2013, p. 1",
      "amountField": "contract"
    }
  ],
  "CH-045": [
    {
      "label": "Shared contract",
      "scope": "One contract for CH-043, CH-044, CH-045. Recorded once under CH-043. No individual allocations.",
      "basis": "CHF 680,000 combined.",
      "source": "Implenia, Estacades RC 716, 2013, p. 1",
      "amountField": "contract"
    }
  ],
  "CH-LI-PORT": [
    {
      "label": "Reported cost",
      "amount": 6500000,
      "scope": "Approximately CHF 6.5 million for the rehabilitation. Excludes the separate pedestrian and cycle bridge.",
      "source": "Canton Bern, TBA update, December 2021 | https://www.bvd.be.ch/de/start/dienstleistungen/newsletter-tba-update/tba-update-dezember-2021.html",
      "amountField": "total"
    }
  ],
  "CH-295": [
    {
      "label": "Reported cost",
      "amount": 1740000,
      "scope": "Approximate rehabilitation cost reported by a member of the engineering team. No final account available.",
      "source": "Baublatt, Schrähbachbrücke rehabilitation | https://www.baublatt.ch/baubranche/europaeische-tage-des-denkmals-unterwegs-im-kraftwerk-waegital-in-siebnen-34976",
      "amountField": "total"
    }
  ],
  "CH-347": [
    {
      "label": "Estimate",
      "amount": 235000,
      "scope": "Rehabilitation estimate including prior work. The approved spending limit was CHF 250,000.",
      "source": "Canton Solothurn, RRB 2022/699, §2.3 | https://rrb.so.ch/beschlussnummer/2022_699/download/8a4cc2a5ec31444f8021d576862987e3/#page=2",
      "amountField": "budget"
    }
  ],
  "CH-362": [
    {
      "label": "Expenditure",
      "amount": 1514233.6,
      "scope": "City expenditure through 31 December 2023 for comprehensive rehabilitation, account I5100691.",
      "source": "City of Bern, 2023 accounts, volume 1, §11.8.1 | https://www.bern.ch/themen/stadt-recht-und-politik/finanzen/rechnung/archiv-jahresberichte/archiv-2020-bis-2021/2023/jb-hrm-band-1-2023-web-mai-2024.pdf#page=146",
      "amountField": "interim",
      "amountNote": "Spending through 2023"
    }
  ],
  "CH-WEB-HUNDSRUGGEN": [
    {
      "label": "Construction sum",
      "amount": 200000,
      "amountField": "total",
      "scope": "Approximate cost of the full footbridge rehabilitation. The contractor reports CHF 0.2 million.",
      "source": "Specogna Bau AG, Brücke Hundsruggen, 2024 | https://specogna-bau.ch/leistungen/betoninstandsetzung/",
      "amountNote": "Approx. construction sum"
    },
    {
      "label": "Approved credit",
      "amount": 147000,
      "amountField": "budget",
      "scope": "Municipal credit for rehabilitation. The initial budget was CHF 130,000.",
      "source": "Gemeinde Niederhasli via Nau.ch, Haslibach bridge rehabilitation | https://www.nau.ch/ort/bulach/niederhasli-grunes-licht-fur-bruckensanierung-haslibach-66725416"
    }
  ]
};

// Keep numerical columns individually filterable; group their evidence and provenance.
function atlasProjectMetrics(id) {
  const evidence = ATLAS_PROJECT_METRICS[id] || {};
  const number = value => Number.isFinite(value) ? Number(value.toFixed(2)) : null;
  const describe = v => [v.scope, v.basis, v.source].filter(Boolean).join(' | ');
  const lca = evidence.lca || {};
  const costTypes = [['material','Material only'],['works','Partial works'],['total','Total'],['unclear','Scope unclear']];
  const selected = costTypes.flatMap(([key,label]) => {
    const v = evidence[key];
    return v ? [label + ': ' + describeCost(v)] : [];
  });
  const context = (ATLAS_COST_CONTEXT[id] || []).map(v =>
    (v.amountField ? 'CHF evidence · ' : 'Context only · ') + v.label + (v.value != null ? ' (' + number(v.value) + ' CHF/m²)' : '') + ': ' + describeCost(v));
  function describeCost(v) {
    const amount = v.amount != null ? 'CHF ' + v.amount.toLocaleString('en-US') : '';
    const area = v.area != null ? v.area.toLocaleString('en-US',{maximumFractionDigits:5}) + ' m²' : '';
    const detail = describe(v);
    return [amount && !detail.includes(amount.slice(4)) ? amount : '',
      area && !detail.includes(area) ? area : '',detail].filter(Boolean).join(' | ');
  }
  const costNotes = [...selected,...context].join(' || ');
  return [
    number(lca.value),
    ...costTypes.map(([key]) => number(evidence[key]?.value)),
    describe(lca) || null, costNotes || null
  ];
}
