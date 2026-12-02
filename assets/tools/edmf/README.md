# Error-domain model falsification (EDMF)

Browser-local research applet. One XLSX workbook per load test; all workbooks must share identical model IDs. Sensors may differ between tests.

| Sheet | Headers |
| --- | --- |
| Predictions | model_id, response columns |
| Sensors | sensor, sensor_type, unit |
| Measurements | sensor, value, use (fit / holdout / predict) |
| Uncertainties | scenario, target, source, role, distribution, basis, a, b, reference |
| Parameters (optional) | model_id, parameter columns |

The downloadable synthetic example contains instructions. Uniform a/b describe lower/upper bounds; normal a/b describe mean/std. Percentages use mean_abs by default, max_abs, an explicit nonnegative nominal magnitude or measured_abs for EDMF only. The pre-test entropy comparison also retains the prediction-mean default when an EDMF component explicitly uses the measured reference. The sensor-placement applet's prediction-mean default is unchanged.

The residual is P − M; combined error is measurement minus modelling uncertainty. The equal-tailed interval uses the fixed Šidák-adjusted confidence with count equal to the number of fit measurements unless a larger historical count is supplied. Quantiles use exact integration where possible and seeded Monte Carlo for mixtures. Models are falsified if any fit residual falls outside its interval; equality is accepted. Holdout and leave-one-out assessments preserve the fixed thresholds. Candidate models are equally plausible, not posterior probabilities. In a user's own analysis the predicted hierarchy and cumulative observed falsification use the same sensor order. The hierarchy is omitted when its work estimate exceeds 80 million model-channel comparisons; EDMF still runs. Files are processed locally.

## Archive validation (aggregate results only)

| Archive | Initial | Fit | Šidák count | CMS |
| --- | ---: | ---: | ---: | ---: |
| Girarde | 360 | 4 | 4 | 12 |
| Crêt de l'Anneau (saved holdout) | 806 | 9 | 10 | 34 |
| Singapore static + dynamic | 1000 | 10 | 10 | 7 |
| Exeter six-channel reconstruction | 3000 | 6 | 6 | 103 |
| Exeter saved one-fit study | 3000 | 1 | 1 | 3000 |
| Slovenian bridge | 16807 | 13 | 13 | 15 |
| Rockingham | 300 | 5 | 5 | 82 |

Only population counts, entropy/falsification aggregates and normalized parameter histograms are published, not original measurements, uncertainty parameters, model identifiers or prediction matrices. Girarde agrees with the 2024 paper (12 CMS); Crêt uses the saved nine-fit/one-holdout configuration, distinct from the 2023 paper (11 CMS); no tuning was applied.

## 2020 validation figures

[Bertola, Costa & Smith (2020)](https://doi.org/10.1109/JSEN.2020.2969470), Figures 3–6. Singapore's 10,000 predictions match exactly between the sensor-placement and EDMF archives. Separate pre-measurement uncertainty estimates yield 6.215933 bits; field-data uncertainty estimates yield 99.3% final falsification. Exeter's NOS2 ensemble matches the falsification predictions after converting camera deflection from metres to millimetres. Its archived 11-channel entropy calculation reaches 3.780412 bits in three informative channels; the six-channel observed reconstruction yields 96.57% falsification. Individual observed values use the archived one-channel counts. The cumulative observed order S1 then S5 is inferred from the published trend, not an original selection log; the exact source-to-paper IDs of the three zero-information gauges are unconfirmed. Rockingham's original MATLAB figure files give 1.511 bits and 72.7% falsification; the independent EDMF run rejects 218 of 300 models.

The normalized individual comparison includes all 21 points (three coincident zeros) and yields R² ≈ 0.897 (published 0.867). The Eq. (7) new-information metric uses the recovered plotted sequences, omits zero denominators and yields R² ≈ 0.984, slope 1.0335, intercept −0.0437, matching the paper's Figure 6. Exeter's reconstructed observed and predicted sequences differ in order, as disclosed in the app.

Run `node --test tests.cjs` to test residual signs, thresholds, holdouts, empty candidate sets, workbook roundtrip, reference scaling, model alignment and the aggregate benchmark calculations.

**Research use only:** EDMF compatibility does not establish structural safety, load capacity or reliability.
