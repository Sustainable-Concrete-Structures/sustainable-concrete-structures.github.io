# Validation and reproducibility

## 1. Direct reproduction of the supplied ZAG experiment

Original input files (private/local): `P-ZAG.xlsx`, `Uncertainties-ZAG.xlsx`, `Para-ZAG.xlsx`, and archived `results.csv` in the supplied Sensors_ZAG folder. The dataset has 16,807 model instances, 13 candidate sensor channels and one load case. The original run used hierarchical forward selection (algorithm 3, objective 2, function 1), independent uniform model and measurement components, a 0.95 target confidence and 13 Šidák observations. The commented-out normal uncertainty rows were not enabled.

The last two completed MATLAB runs in the archive are the references. Earlier runs include other ensemble sizes and/or different settings; even three earlier runs of the same ensemble size differ substantially. Their original input versions/settings are unavailable, so the comparison does not pool them with the latest two. The table in [zag_comparison.csv](reference/zag_comparison.csv) gives every selection, both archived entropies, and both new estimates. [zag_metrics.json](reference/zag_metrics.json) records settings and timing.

| Metric | Archived MATLAB run 1 | Archived MATLAB run 2 | New deterministic | New Monte Carlo |
|---|---:|---:|---:|---:|
| Correct sensor index at each step | Reference | Reference | 13/13 | 13/13 |
| Joint entropy after first sensor (bits) | 1.9945 | 1.9945 | 1.994597 | 1.994493 |
| Joint entropy after 5 sensors (bits) | 9.2193 | 9.2230 | 9.222230 | 9.224537 |
| Final joint entropy (bits) | 9.9839 | 9.9865 | 9.984893 | 9.986373 |
| Largest absolute discrepancy across both reference curves (bits) | — | — | 0.004663 | 0.006440 |
| CPU time, as recorded (s) | 566.79 | 559.94 | about 1.23 (including file input/output) | about 9.16 (including file input/output) |

The selection sequence is **13, 9, 11, 10, 7, 5, 4, 3, 2, 8, 6, 12, 1**. There is no further entropy increase after the 11th selection (sensor index 6, channel SG1). In the seed-2026 Monte Carlo run, using 1,000,000 samples per distribution, expect small changes in bin widths and thus entropies relative to the non-seeded historical MATLAB output. Deterministic convolution removes this randomness for the uniform-only case. The two new timing values are representative CLI runs measured on the local computer on 2 Dec 2026; see recorded timings for individual stages. Hardware, interpreter and environment differ from the historic MATLAB runs, so these are observed timings, not a controlled speed-up benchmark.

The validator checks the exact sensor sequence, a maximum entropy difference of 0.02 bits at every step, and compares the deterministic full candidate scores with an independent reconstruction of complete joint signatures. Raw predictions and uncertainty workbooks are deliberately not in the public repository.

```bash
python validation/validate.py --zag-folder '/path/to/Sensors_ZAG copy' \
  --output validation/output
```

## 2. Prior research methodology: Singapore and Exeter

During the initial validation the full prediction matrices for these field studies had not been supplied. Singapore's matrices were subsequently provided and separately checked in the additional archival cross-checks below. Numerical agreement with the original publication figures cannot be claimed from the initial synthetic checks. Instead, the method is tested in two ways:

- Mathematical reproduction of equations 8–12 and the hierarchy in Figure 5 of Bertola et al. (2017), using a separately implemented direct tuple-histogram reference that recomputes all candidate joint entropies at each step. Closed-form uncertainty tests also verify uniform and Gaussian convolution, model/measurement signs, the confidence correction and Monte Carlo repeatability.
- Synthetic experiments with the study design dimensions documented in the papers. No field observations, FEM predictions or bridge-specific parameters are used in these synthetic ensembles.

| Benchmark design | Models | Candidate locations | Load tests | Selection limit |
|---|---:|---:|---|---:|
| Singapore-like (Sensors 2017, three sensor types) | 1,000 | 14 | 1, 2, 3 | 14 |
| Exeter-like OR (AEI 2019, strain + deflection) | 1,000 | 96 | 1–5 | 12 |
| Exeter-like NOR (AEI 2019, strain + deflection) | 1,000 | 48 | 1–5 | 12 |

All **13 study-design configurations** passed. The maximum discrepancy in any candidate entropy against direct joint histograms is about **7.3 × 10⁻¹⁴ bits** (floating-point rounding). Each selected sequence also agrees with the independent reference, every model is retained in the partition, and all entropy curves are nondecreasing and bounded by log₂(1,000) = 9.965784 bits. The synthetic results in [published_designs_synthetic.csv](reference/published_designs_synthetic.csv) test algorithm equivalence and realistic problem sizes, not actual bridge performance. The 48/96-candidate, five-load, twelve-sensor Exeter-like runs verify that the legacy limits are removed. The smaller unit tests extend further to seven load tests.

## 3. Automated regression coverage

```bash
python -m unittest discover -s tests -v
python validation/validate.py --output validation/output
```

The 13 unit tests cover known entropy values, redundant sensors, complementary load observations, tie-handling, empty bins, exact bin boundaries, zero width, 1,000-model entropy bounds, full-tuple oracle comparison, independently evaluated uncertainty quantiles, seeded Monte Carlo, Excel/CSV formats, cached formulas, model-ID reordering and rejection of missing inputs. The second command runs the 13 synthetic study designs without any private inputs.

Relevant publications: [Bertola et al. (2017)](https://doi.org/10.3390/s17122904), [Bertola et al. (2019)](https://doi.org/10.1016/j.aei.2019.01.004), and [Bertola & Smith (2019)](https://doi.org/10.3929/ethz-b-000384919).

## 4. Browser implementation verification

The [interactive browser interface](https://sustainable-concrete-structures.github.io/assets/tools/sensor-placement/) uses an independent JavaScript implementation of the same partition-refinement metric. Tested with the original ZAG XLSX workbooks in the browser: all 16,807 model instances were read, all 13 selected sensors agreed in order, and final joint entropy was 9.984893 bits. In Node, all deterministic joint-entropy values agreed with the Python reference within 1e-12 bits. Sixty randomized direct-histogram comparisons across 1–7 load tests, analytic uncertainty checks, mixed Monte Carlo repeatability and input checks also passed.

Run from the repository root (Node.js 22+):

```bash
node code/sensor-placement/tests/browser-engine.test.cjs
# Optional: verify the original private ZAG workbook as well.
node code/sensor-placement/tests/browser-engine.test.cjs assets/tools/sensor-placement '/path/to/Sensors_ZAG copy'
```


## Theoretical beam benchmark and one-workbook-per-LT input

The online tool generates a self-contained `Beam-LT1.xlsx` using Eq. (9) of Bertola, Pai & Smith (2021), §4.1 ([DOI](https://doi.org/10.1007/s13349-020-00454-9)). The supplied idealised beam workbook uses 31 elastic moduli (25–40 GPa) and 31 rotational stiffnesses (8e10–1.2e11 N mm/rad, linear grid), rather than a newly generated log-spaced grid. All 8,649 predicted absolute strains agree with the supplied theoretical workbook to a maximum absolute difference of 7.11e-14 microstrain. The original normal-uncertainty workbook and the new rule-based workbook produce the identical ranking and cumulative entropy at every step using the deterministic 95% confidence method.

| Scenario | Ultimate joint entropy (bits) | First three selected sensors |
| --- | ---: | --- |
| no | 6.766518 | S6, S1, S7 |
| no-table (literal Table 3) | 6.155841 | S1, S5, S2 |
| normal | 5.132224 | S1, S6, S2 |
| large | 3.478096 | S1, S2, S4 |
| very-large | 0.557638 | S1, S9, S8 |

The published Fig. 8/Table 5 gives 6.77, 5.12, 3.48 and 0.56 bits. The published no-uncertainty curve and Fig. 9 ranking are reproduced when both geometric ±1% contributions are omitted, despite Table 3 stating that both are common to all scenarios. The literal Table 3 interpretation is separately retained as `no-table`. This is an observed numerical equivalence, not evidence about which historical script settings were actually used. The normal case differs from the rounded published value by 0.0122 bits; large and very large agree to the published precision. Ordering among zero-gain ties in the very-large scenario is not identifiable. The generated two-load-test, multi-type template also gives 3.000 bits, with SG1 ranked first and F1 ranked second. The regression test exercises shared type-level rules, percent conversion, sensor-specific overrides, ambiguous-source rejection, inconsistent units and scenario selection.

```bash
node code/sensor-placement/tests/browser-study.test.cjs
# Optional: compare all predictions to the supplied theoretical beam workbook:
node code/sensor-placement/tests/browser-study.test.cjs assets/tools/sensor-placement '/path/to/Beam test'
```

No original workbooks or real bridge measurement data are distributed with this benchmark.


## Additional archival cross-checks (converted study workbooks)

The read-only gallery publishes only aggregate entropy and ranking information, not raw data. All seven conventional load-test workbooks were read by both Python and JavaScript; the excavation dataset is not a conventional fixed-interval input.

| Case | Recomputed final entropy (bits) | Archived final entropy (bits) | Ranking agreement |
| --- | ---: | ---: | --- |
| ZAG | 9.984893 | 9.9839–9.9865 | 13/13; previous verified reference |
| Girarde | 3.425043 | 3.4382 | 4/4 |
| Crêt de l’Anneau (all components, 10 sensors) | 3.879927 | 3.867093 | Six informative selections agree; zero-gain ties differ |

Girarde's historical uniform frequency bounds reproduce the archived ordering. The published global framework paper reports model falsification, not a numeric entropy curve, and specifies Gaussian frequency error; the Gaussian sensitivity run gives 3.453138 bits at one million samples. The gallery therefore shows the archived curve and explicitly identifies the independently recomputed endpoint. For Crêt de l’Anneau, the archived ten-sensor case requires enabling all eight uniform source pairs (including rows 18–21). The maximum per-step entropy discrepancy is 0.0132 bits. The published 2023 Fig. 12 uses a filtered nine-sensor set and a different model population, so it cannot be classified as exact reproduction from the supplied 806 models. The filtered nine-sensor sensitivity run is close to the historical filtered endpoint but is not shown as paper reproduction. Tiny uniform uncertainty widths (down to a 1e-12 ratio) now use the stable deterministic convolution in both implementations, eliminating avoidable Monte Carlo variability in Crêt's very small terms.

The supplied Singapore LT1–LT3 prediction files now run; unlike the older synthetic-only test described in Section 2, their actual uncertainty assumptions are incomplete for LT2 and LT3. Under the archived parameter interpretation and the separately reconstructed Table 2 component interpretation, the expected benefit of combining the load tests is recovered, but numerical agreement with 2017 Fig. 14 and the full Fig. 13 order has not been established. Therefore, the 2017 three-static-test result is not included in the verified gallery. The separate 2020 static–dynamic dataset below has its own verification. Bukit Panjang's 600 candidates and model-instance-dependent Gaussian distributions are outside the present fixed-interval browser solver; no reduction of its per-model distributions is assumed.


## Additional supplied case studies: Singapore static/dynamic, Rockingham and Exeter

These are private input conversions. The raw inputs were read without modifying them; the web gallery uses only aggregate information-entropy and selection-order values. The two implementations use independent random generators for mixed uncertainty models.

| Archive | Models | Candidate channels | Load tests | Recomputed final entropy | Reference |
| --- | ---: | ---: | ---: | ---: | --- |
| Singapore static + dynamic | 1,000 | 10 | One combined measurement ensemble | 6.215933 bits | 2020 IEEE Sensors J., Fig. 5(a), approximately 6.2 bits |
| Rockingham (installed configuration) | 300 | 6 | 1 | 1.834128 bits (default); 1.429578 bits (count 160) | SMAR 2019 Fig. 3, engineer configuration, approximately 1.43 bits |
| Exeter (installed instruments) | 1,000 | 12 | 5 | 5.723512 bits (browser, 1M samples); 5.663593 bits (Python, 1M samples) | No matching 12-channel joint-entropy curve in the published MCDA |

**Singapore static + dynamic.** The 2020 paper [Bertola, Costa & Smith](https://doi.org/10.1109/JSEN.2020.2969470) explicitly studies four natural frequencies, four deflection targets and two inclinometers with 1,000 model instances. The prediction sheet contains 1,000 data rows, then two summary rows separated by a blank; the summaries are excluded. Every one of the 10,000 model predictions and all saved uncertainty pairs were retained. The default 95% confidence / Šidák count 10 produces the published Fig. 3(a) individual-entropies and Fig. 5(a) joint-entropy trend closely; the final result is about 6.216 bits and the first three selections are I2, F1 and P1. Visual reference readings from the figures are approximate, not tabulated numerical values. Holding the uncertainty intervals fixed at count 10, the static-only and dynamic-only endpoints are 4.343337 and 2.633912 bits. The archive contains only four frequencies rather than the eight used in the distinct 2019 JSV Fig. 14 comparison.

**Rockingham.** Both supplied matrices have six matching strain-gauge columns and 300 models, although the parameter workbook lists five sensors. The six actual sensors agree with the installed configuration described in [Bertola & Smith (2019), SMAR](https://doi.org/10.3929/ethz-b-000384919). A negative mean strain reverses some stored uniform endpoints; ordering each pair preserves its exact two values. All six channels are preserved. At the default count 6 the deterministic endpoint is 1.834128 bits. A sensitivity reconstruction with count 160, inferred from the conference paper's reported search-scale ratio 3200/20, yields 1.429578 bits and a curve closely matching the plotted six-sensor engineer configuration. The historical Šidák count is not explicitly documented, so this is a qualified reconstruction, not a claim that 160 is proven to have been used. The 2020 paper describes a distinct five-gauge dataset, whose selection and exact settings are not supplied. The 2019 global and greedy optimization over the additional sensor candidate positions cannot be reproduced from the six installed channels alone.

**Exeter.** The uncertainty workbook contains five blocks of twelve channels plus a separator after each block. The 60,000 original prediction values and all 540 stored uncertainty components were matched exactly in the five new files. Each prediction matrix has 1,000 model instances and 12 channels (one camera + 11 strain gauges). The separate legacy parameter workbook is inconsistent with these matrices and was not used to discard channels. Uniform components are retained from rows 6–19; Gaussian repeatability mean/std pairs are retained from rows 20–23. At the default joint multiplicity of 60 and 1,000,000 seeded samples per mixed channel, JavaScript gives 5.723512 bits, Python 5.663593 bits. Both select S1 first and identify the same five informative instruments; their ordering after S1 differs because of sampling and discretization. Using the full-run interval widths for all load-test subsets (common Šidák count 60) gives the final joint entropies below for the browser run; they increase monotonically when adding tests.

| Load tests | Final joint entropy (bits) |
| --- | ---: |
| LT1 | 3.265213 |
| LT1–2 | 4.228489 |
| LT1–3 | 4.825775 |
| LT1–4 | 5.236969 |
| LT1–5 | 5.723512 |

The [2019 MCDA study](https://doi.org/10.1016/j.aei.2019.01.004) instead optimizes sets of 96 OR or 48 NOR potential locations (Fig. 7), and the 2020 validation study uses six measured channels and 3,000 models. These supplied 12-channel matrices therefore support a reproducible installed-instrument comparison, not an exact numerical reproduction of either published full optimization. The gallery labels this distinction.


## Original candidate-set archives: Singapore 2019, Exeter and excavation

The newly located original model ensembles and historical MATLAB outputs were reviewed without modifying or distributing the source files. The benchmark acceptance criterion is near agreement in final joint entropy (less than 1% relative error) and agreement among the first three selected channels, with a near-equivalent third choice accepted for Exeter. This is archival validation within tolerance, not exact replication of every published figure or every rank.

| Configuration | Models | Candidates | Selected | Archived final H (bits) | Recomputed H (bits) | First three (archive / recomputed) |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Singapore Flyover (2019) · static + dynamic | 1000 | 14 | 14 | 6.9988 | 7.023107 | I2, M1, P1 / I2, M1, P1 |
| Singapore Flyover (2019) · static only | 1000 | 6 | 6 | 4.4110 | 4.410523 | I2, P1, I1 / I2, P1, I1 |
| Singapore Flyover (2019) · dynamic only | 1000 | 8 | 8 | 3.3686 | 3.378114 | M1, M6, M7 / M1, M6, M7 |
| Exeter Bascule Bridge · OR (5 load tests) | 1000 | 96 | 12 | 7.1452 | 7.099885 | S61, S63, S46 / S61, S63, S64 |
| Exeter Bascule Bridge · NOR (5 load tests) | 1000 | 48 | 12 | 7.1405 | 7.095936 | S61, S63, S44 / S61, S63, S64 |
| Bukit Panjang excavation · inclinometer S10 | 1000 | 59 | 16 | 1.9385 | 1.945580 | P45, P30, P15 / P45, P30, P15 |
| Bukit Panjang excavation · inclinometers S4 + S10 | 1000 | 119 | 19 | 3.1793 | 3.157533 | P46, P47, P90 / P46, P47, P90 |

- **Singapore 2019:** [Journal of Sound and Vibration](https://doi.org/10.1016/j.jsv.2019.114953), original 14-channel ensemble, distinct from the 2020 ten-channel benchmark. Static and dynamic standalone archives use their own uncertainty files and Šidák counts of 6 and 8; combined count is 14. First-step entropy differences remain visible in the archived-reference curves. The eight-frequency historical runs contain alternatives with M1 or M8 as the first selection; the M1 run is the reference in the table.
- **Exeter 2019:** [Advanced Engineering Informatics](https://doi.org/10.1016/j.aei.2019.01.004), 96 OR (over the river) and 48 NOR (not over the river) potential channels, five load tests. Selection budget is 12 and the Šidák count is 12 times the included test count. To benchmark the original archive, historical uncertainty handling was retained: saved rows 6–21 as uniform components, the final normal component omitted. This includes an historical Gaussian indexing issue; it is not a corrected uncertainty specification. After the same first two sensors, the new third selection yields 5.53856 bits, versus 5.53536 bits for the archived OR third and 5.51468 for the archived NOR third when evaluated with the new metric (0.06% and 0.43% differences). Multi-load-test comparison curves are independently recomputed using the corresponding Šidák count for each test count.
- **Excavation 2021:** [Wang et al.](https://doi.org/10.1016/j.aei.2021.101296). Historical treatment of model-specific uncertainty is preserved by subtracting model-specific mean error from each prediction and using the mean standard deviation per measurement point for its normal interval. These two archived subsets use 59 and 119 points. The 2023 study's distinct 528-point available data subset has not been reproduced. The earlier 600-point input remains outside the browser candidate limit.

All seven final entropies differ from the selected historical run by less than 1%; five configurations match the first three selections exactly, and both Exeter variants match the first two. Only rounded aggregate entropy values, candidate labels and ordering are displayed. No source workbooks, model-instance predictions, field measurements, or uncertainty parameters are distributed.


## Ferpècle Bridge: matched sensor placement and EDMF

The supplied 2023 DIANA prediction archive contains 97 numbered model instances (two frequencies, six displacements and one fibre-optic strain response). The observed row and printed mean row were excluded from the model population. Mean-relative modelling uncertainty components match the independently evaluated prediction means; all nonzero uniform and Gaussian measurement components were retained. Global confidence is 95%, with fixed Šidák count 9. The browser's seeded Monte Carlo integration uses 1,000,000 samples. The two applets reproduce the same hierarchy and final joint entropy of **2.302127 bits**, with the first three selections F2, D5 and FO. The results (including EDMF's 17 surviving models) agree across three seeds and a 5,000,000-draw check. No independent historical entropy curve was supplied, so the sensor-placement results are a reproducible new analysis rather than an archival curve comparison. The observed falsification increases by 29 models at step seven (D3), after the predicted joint entropy has plateaued. This discrepancy is preserved in the seven-bridge field-validation plots. The original and converted input workbooks are kept privately; the website publishes only aggregate results.
