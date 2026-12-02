# Error-domain model falsification (EDMF)

Browser-local research applet. One XLSX workbook per load test; all workbooks must share identical model IDs. Sensors may differ between tests.

| Sheet | Headers |
| --- | --- |
| Predictions | model_id, response columns |
| Sensors | sensor, sensor_type, unit |
| Measurements | sensor, value, use (fit / holdout / predict) |
| Uncertainties | scenario, target, source, role, distribution, basis, a, b, reference |
| Parameters (optional) | model_id, parameter columns |

Download [EDMF-template.xlsx](EDMF-template.xlsx) for a compact, editable and tested one-load-test workbook (9 synthetic model instances, 2 fit measurements and 1 holdout). A larger two-load-test synthetic example is also downloadable from the applet. Both contain instructions. Uniform a/b describe lower/upper bounds; normal a/b describe mean/std. Percentages use mean_abs by default, max_abs, an explicit nonnegative nominal magnitude or measured_abs for EDMF only. The pre-test entropy comparison also retains the prediction-mean default when an EDMF component explicitly uses the measured reference. The sensor-placement applet's prediction-mean default is unchanged.

The residual is P − M; combined error is measurement minus modelling uncertainty. The equal-tailed interval uses the fixed Šidák-adjusted confidence with count equal to the number of fit measurements unless a larger historical count is supplied. Quantiles use exact integration where possible and seeded Monte Carlo for mixtures. Models are falsified if any fit residual falls outside its interval; equality is accepted. Holdout and leave-one-out assessments preserve the fixed thresholds. Candidate models are equally plausible, not posterior probabilities. In a user's own analysis the predicted hierarchy and cumulative observed falsification use the same sensor order. The hierarchy is omitted when its work estimate exceeds 80 million model-channel comparisons; EDMF still runs. Files are processed locally.

## Response comparison by sensor

The sensor-by-sensor overview shows a box-and-whisker summary of model predictions relative to the measured response: `z = (prediction − measurement) / max(|Tlow|, |Thigh|)`. The measurement is at zero, and the shaded interval uses the actual asymmetric EDMF residual thresholds. Boxes span Q1–Q3 and show the median; whiskers show the minimum and maximum. Fit and holdout channels are distinguished. A ±2 zoom clips extreme values with arrows. Zero-threshold channels use the maximum absolute residual as a fallback scale. Uploaded studies retain the existing per-channel plot in original units; public archived cases contain only rounded dimensionless five-number summaries without raw observations, response matrices, absolute threshold magnitudes or model identifiers.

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
| Ferpècle | 97 | 9 | 9 | 17 |

Only population counts, entropy/falsification aggregates and normalized parameter histograms are published, not original measurements, uncertainty parameters, model identifiers or prediction matrices. Girarde agrees with the 2024 paper (12 CMS); Crêt uses the saved nine-fit/one-holdout configuration, distinct from the 2023 paper (11 CMS); no tuning was applied.

## Field validation: original 2020 and expanded seven-bridge dataset

The validation charts are now hosted in the [sensor-placement applet](../sensor-placement/#validation-2020); EDMF retains the archived case and private-study response plots.

[Bertola, Costa & Smith (2020)](https://doi.org/10.1109/JSEN.2020.2969470), Figures 3–6. Singapore's 10,000 predictions match exactly between the sensor-placement and EDMF archives. Separate pre-measurement uncertainty estimates yield 6.215933 bits; field-data uncertainty estimates yield 99.3% final falsification. Exeter's NOS2 ensemble matches the falsification predictions after converting camera deflection from metres to millimetres. Its archived 11-channel entropy calculation reaches 3.780412 bits in three informative channels; the six-channel observed reconstruction yields 96.57% falsification. Individual observed values use the archived one-channel counts. The cumulative observed order S1 then S5 is inferred from the published trend, not an original selection log; the exact source-to-paper IDs of the three zero-information gauges are unconfirmed. Rockingham's original MATLAB figure files give 1.511 bits and 72.7% falsification; the independent EDMF run rejects 218 of 300 models.

The original normalized individual comparison includes all 21 points (three coincident zeros). The original Eq. (7) new-information metric uses the recovered plotted sequences, omits zero denominators and reproduces the published unconstrained R² ≈ 0.984. Exeter's reconstructed observed and predicted sequences differ in order, as disclosed in the app.

The expanded comparison adds Girarde, Crêt de l’Anneau, the Slovenian bridge and Ferpècle. All 227,991 prediction entries across the first three added bridges’ complete source matrices (360 × 4, 806 × 10, 16,807 × 13) match exactly between the converted sensor-placement workbooks and the raw EDMF archives. Predicted entropies use the separate pre-test uncertainty workbooks; Crêt and the Slovenian bridge use their legacy pre-test scenarios. Observed individual falsification counts and final CMS (12, 34, 15 respectively) match the existing archive results exactly. Šidák counts are 4, 10 and 13, respectively. The Crêt holdout channel is excluded from the comparison. Added-case Eq. (7) metrics use the same predicted hierarchy for both series, omit zero individual performance, and use the theoretical maximum log₂(IMS) for entropy and IMS − 1 for the number of falsified models.

Ferpècle uses the 2023 DIANA archive: 97 numbered model instances, two modal frequencies, six displacements and one fibre-optic strain response. The separate measurements match the observation row in the prediction workbook. Model-relative uncertainty bounds match the 97-model prediction means; all nonzero uniform and normal components were retained. Both applets reproduce the same hierarchical order and final entropy (2.302127 bits); EDMF retains 17 models (80 falsified, 82.47%). Results were unchanged for seeds 1999 and 2027 at one million samples and for five million samples at seed 2026. The Ferpècle-specific MATLAB script reads E3:M92 (90 models), rather than all 97 complete model rows (E3:M99). Independent reimplementation of its exact Monte Carlo and rejection logic gives 12 candidates among the first 90 and 17 among all 97, unchanged across three one-million-sample trials. The applets and validation deliberately retain all 97 complete models. The archive is distinct from the 2025 paper’s 99-model, ten-measurement analysis (12 candidate models). The entropy reaches its maximum after six selections, while D3 at step seven falsifies 29 additional models; this discrepancy is preserved in both validation plots.

Both scatter plots now fit y = βx with β = Σxy/Σx², explicitly constrained to (0, 0). The displayed R² is centered (1 − SSE/SST, SST about the observed mean), so the unconstrained published value is not represented as the new constrained fit.

| Dataset | Points | Slope | Centered R² |
| --- | ---: | ---: | ---: |
| Individual performance, 2020 | 21 | 1.003722 | 0.892175 |
| Individual performance, all seven bridges | 56 | 0.845195 | 0.592265 |
| New information, 2020 | 18 | 0.976076 | 0.973878 |
| New information, all seven bridges | 48 | 0.922446 | 0.884705 |

The expanded comparison is a new analysis, not a result reported in the 2020 paper. Only aggregate series are published.

Run `node --test tests.cjs` to test residual signs, thresholds, holdouts, empty candidate sets, workbook roundtrip, reference scaling, model alignment and the aggregate benchmark calculations.

**Research use only:** EDMF compatibility does not establish structural safety, load capacity or reliability.
