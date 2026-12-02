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

The full prediction matrices for these previously published field studies were not included in the supplied inputs. Numerical agreement with the actual figures and layouts in those publications therefore cannot be claimed. Instead, the method is tested in two ways:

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
| no | 6.155841 | S1, S5, S2 |
| normal | 5.132224 | S1, S6, S2 |
| large | 3.478096 | S1, S2, S4 |
| very-large | 0.557638 | S1, S9, S8 |

The browser and Python implementations agree on these results. The 2021 paper used historical uncertainty sampling; the deterministic results are not claimed to exactly reproduce all published plots. The generated two-load-test, multi-type template also gives 3.000 bits, with SG1 ranked first and F1 ranked second. The regression test exercises shared type-level rules, percent conversion, sensor-specific overrides, ambiguous-source rejection, inconsistent units and scenario selection.

```bash
node code/sensor-placement/tests/browser-study.test.cjs
# Optional: compare all predictions to the supplied theoretical beam workbook:
node code/sensor-placement/tests/browser-study.test.cjs assets/tools/sensor-placement '/path/to/Beam test'
```

No original workbooks or real bridge measurement data are distributed with this benchmark.
