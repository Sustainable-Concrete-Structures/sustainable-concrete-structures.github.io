# Uncertainty-aware sensor placement

Sustainable Concrete Structures Laboratory · University of Luxembourg

A standalone Python implementation of the hierarchical joint-entropy method developed for measurement-system design. It reproduces the uncertainty-based discretisation and forward selection in the supplied historical MATLAB workflow, including the extension that jointly considers multiple load tests at the same physical sensor.

**Inputs:** one workbook per load test (recommended), or separate prediction and uncertainty files (Excel or CSV). **Outputs:** information entropy by sensor and load test, cumulative joint entropy and marginal gain by selected sensor, all candidate scores, and computational time. Sensor types and load tests are not hard-coded. The solver uses a sparse partition-refinement representation of the hierarchical tree rather than constructing every possible histogram intersection.

## Browser interface

[Open the interactive sensor-placement tool](https://sustainable-concrete-structures.github.io/assets/tools/sensor-placement/). The browser version reads the same Excel/CSV inputs locally, computes per-sensor and joint entropy, displays a polar ranking chart, and exports SVG figures and CSV results. No workbooks are uploaded. The deterministic implementation was checked against the Python reference and the complete ZAG workbook (13/13 ranks; all entropy values match within 1e-12 bits).

The interface includes a downloadable **Excel input template pack** containing two prediction workbooks, three alternative uncertainty formats, and an optional parameter workbook. Each workbook has its data on the first sheet and instructions on a second sheet. Test the pack by loading both P-LT files and only U-components.xlsx; expected result: 8 models, 4 sensors, 2 load tests, 3.000 bits of joint entropy.

## Quick start

Use Python 3.10 or later. No Python packages or MATLAB are required.

```bash
cd code/sensor-placement
python -m sensor_placement --help
python -m sensor_placement --prediction examples/lt1.csv examples/lt2.csv \
  --uncertainty examples/uncertainties.csv --case-names LT1 LT2 \
  --output example-results
python -m unittest discover -s tests -v
```

The included example has 8 models, 4 physical sensors and 2 load tests. S1 carries 2 bits jointly across the tests, F1 contributes one independent bit, and the remaining sensors add no further information (3 bits is the theoretical maximum). The data are synthetic. The command defaults to ranking every candidate, including the plateau, as in the original MATLAB results. Add `--stop-no-gain` to stop at the first zero-gain step. Set `--max-sensors 12` to return only 12 selections.

## Recommended input: one Excel workbook per load test

Download the ready-to-use workbooks from the [online tool](https://sustainable-concrete-structures.github.io/assets/tools/sensor-placement/#templates-title). Each load test (LT1.xlsx, LT2.xlsx, etc.) contains three named data sheets:

| Sheet | Columns |
| --- | --- |
| Predictions | model_id, then one column per sensor; one row per model instance |
| Sensors | sensor, sensor_type, unit |
| Uncertainties | scenario, target, source, role, distribution, basis, a, b, reference |

All load tests must share the same physical sensor names and units and the same model IDs. Their prediction values and uncertainty definitions may differ. In Uncertainties, use one row per independent error source:

| scenario | target | source | role | distribution | basis | a | b | reference |
| --- | --- | --- | --- | --- | --- | ---: | ---: | --- |
| * | * | Load magnitude | model | uniform | percent | -2 | 5 | mean_abs |
| * | type:strain | Sensor accuracy | measurement | uniform | absolute | -2 | 2 | |
| * | D1 | Sensor accuracy | measurement | normal | absolute | 0 | 0.02 | |
| large | * | Load magnitude | model | uniform | percent | -5 | 15 | mean_abs |

A target of `*` applies to all candidates (use physical units carefully), `type:strain` applies to that sensor type, and an exact name applies to one sensor. The scenario `*` applies everywhere. A named scenario and/or more specific target can override the same role/source; ambiguous overlaps are rejected. The scenario must exist in all workbooks that define named scenarios. Each source is independent. Uniform a/b are lower/upper bounds; normal a/b are mean/std. Absolute values use the sensor's unit; for percentages use percentage points and a reference of `mean_abs` (mean absolute prediction in this LT), `max_abs`, or a nonnegative numerical reference. Leave reference blank for absolute components.

```bash
python -m sensor_placement --study LT1.xlsx LT2.xlsx --output results
python -m sensor_placement --study Beam-LT1.xlsx --scenario normal --output beam-results
```

The public beam benchmark reconstructs the idealised analytical example in Bertola, Pai & Smith (2021), §4.1, Eq. (9), [DOI](https://doi.org/10.1007/s13349-020-00454-9). It has 961 model instances, nine strain gauges and four published uncertainty scenarios plus a literal Table 3 alternative in a single workbook. The historical theoretical prediction workbook is reproduced to numerical precision. The `no` scenario reproduces the published entropy curve when geometry uncertainties are omitted; `no-table` keeps both geometric terms as written in Table 3. See the validation report for this discrepancy; no actual Powder Mill or other bridge measurements or unpublished field-model predictions are distributed.

## Legacy inputs (still supported)

### Predictions (one file per load test)

Use the original wide Excel layout: a header row of sensor names; one subsequent row per model instance; values in that sensor's units. The same sensor IDs and the same population are required for every load test.

| model_id (optional) | SG1 (strain) | D1 (deflection) | F1 (frequency) |
| --- | ---: | ---: | ---: |
| M1 | 10.1 | 0.12 | 3.1 |
| M2 | 13.5 | 0.19 | 3.3 |

The header can just be `SG1,D1,F1`, like P-ZAG.xlsx. If IDs are included, use `model_id`, `model`, or `--model-id-column NAME`; rows and columns can then be reordered across tests. **Without IDs, model row order must be identical**. The tool rejects missing numeric values, duplicate IDs, missing sensors and non-finite predictions. Use `--prediction-sheet` for a named Excel sheet and `--header-row` for a different header row. Excel formulas must have cached values (save the workbook after calculation).

### Uncertainty format A: original workbook

The default legacy layout reads uncertainty magnitudes by **column position**, just as the MATLAB code did (the workbook headers need not match predictions). For the supplied ZAG workbook:

| Row range | Meaning |
| --- | --- |
| 6–13 | four pairs of lower/upper modelling uniform uncertainties |
| 14–17 | two pairs of lower/upper measurement uniform uncertainties |
| 18–19 | normal measurement uncertainty, mean/std; ignored by default because the archived MATLAB entropy run disables these terms |

Zeros are valid; blank pairs are omitted, but half-empty pairs are rejected. All bounds must be in the same physical units as the corresponding predictions. Percentage uncertainties should first be converted to absolute units using the intended reference response, as in the original workbook's formulas. The tool does not arbitrarily infer a relative-error scale.

The original input files work directly:

```bash
python -m sensor_placement --prediction /path/to/P-ZAG.xlsx \
  --uncertainty /path/to/Uncertainties-ZAG.xlsx \
  --parameters /path/to/Para-ZAG.xlsx --output zag-results
```

The parameter workbook (optional) preserves the original sensor-type counts (one row per type in column A, count in B, load count in C). Individual sensor uncertainties are still read per column. To enable Gaussian terms explicitly, add `--measurement-normal-rows 18:19`. Custom legacy layouts are supported using `--model-rows 6:11 --measurement-rows 12:23`; choose the actual rows in your workbook. Normal modelling terms can likewise be specified with `--model-normal-rows`.

### Multiple load tests

For example, as in the Exeter study, supply five prediction files with corresponding uncertainty files. One physical instrument is selected once; its information across all five tests is evaluated jointly, not summed as independent entropies.

```bash
python -m sensor_placement \
  --prediction LT1.xlsx LT2.xlsx LT3.xlsx LT4.xlsx LT5.xlsx \
  --uncertainty U1.xlsx U2.xlsx U3.xlsx U4.xlsx U5.xlsx \
  --case-names LT1 LT2 LT3 LT4 LT5 --max-sensors 12 \
  --output five-load-results
```

If a single uncertainty workbook contains blocks for multiple tests, pass that file once and define the positions with `--uncertainty-columns` (one inclusive Excel column range per load test, including neither an ID nor separator columns). Example for 13 sensors with a separator column:

```bash
python -m sensor_placement --prediction LT1.xlsx LT2.xlsx LT3.xlsx \
  --uncertainty U-all.xlsx --uncertainty-columns A:M O:AA AC:AO \
  --output three-load-results
```

A single uncertainty file without blocks is reused for all load tests, with its legacy columns aligned to the first prediction table. To compare alternate locations (e.g. the OR/NOR alternatives in Exeter), use `--include-sensors SG1 SG2 D1 ...`. Run with a subset of load-test files to compare one to five tests. For comparisons with a fixed common confidence correction, set the same `--sidak-count` in each run; by default the correction is recalculated for each study design.

### Uncertainty format B: labelled components (CSV or XLSX)

A more flexible long table, one row per independent uncertainty source. Column `sensor_type` is optional. `uniform` uses endpoints a/b; `normal` uses mean and standard deviation a/b. Multiple components for a sensor are added. Each sensor may have different units, sensor types and distributions. `gaussian` is an alias of `normal`.

```csv
sensor,sensor_type,role,distribution,a,b
SG1,strain,model,uniform,-8,12
SG1,strain,measurement,uniform,-2,2
D1,deflection,model,uniform,-0.1,0.2
D1,deflection,measurement,normal,0,0.02
```

The code checks every sensor has uncertainty components. If you already have combined interval widths (e.g. from a separate uncertainty analysis), use a table `sensor,sensor_type,width`. These are **full widths**, with no further confidence correction applied. A zero width distinguishes distinct finite prediction values exactly. Each load case may have its own file.

## Method

1. For each sensor and load case, form the combined residual uncertainty `U = U_meas − U_model`. For target joint confidence `c` and `m` observations, the two tails each have probability `p = (1 - c^(1/m))/2` (Šidák correction). The default `c=0.95` and `m = number of candidate sensors × number of load tests` reproduce the supplied version of `find_bounds_new.m`. Use `--sidak-count 1` for uncorrected per-channel confidence. Independence of error components is assumed for convolution; the Šidák joint-confidence interpretation additionally assumes independent observations.
2. The width is the difference between the upper and lower quantiles. Independent uniform components (up to 12, well-scaled) use deterministic convolution via the generalised Irwin–Hall CDF. Normal-only distributions also have an analytic quantile. Mixed distributions use seeded Monte Carlo (1 million samples by default). To reproduce the original sampling approach for all components, set `--uncertainty-method mc --seed 2026`. The code checks that each MC tail contains at least ten expected samples; use more samples for extremely small tails. The seed is reproducible, not a recreation of an unknown historic MATLAB random stream.
3. Assign each prediction to an interval of this width, anchored at the minimum prediction for its sensor and load test. Retain every model, including singletons and models beyond empty histogram gaps. The original global model ensemble is used throughout to avoid shifting origins and changing bin semantics.
4. For each physical sensor, intersect the partitions across all selected load cases. Count occupied groups, with `p_j = n_j/N` for equally weighted models. Calculate single-sensor information entropy `H = -sum(p_j log2(p_j))`. Duplicate or redundant measurements contribute no extra information.
5. Start with the whole model population in one group; evaluate the joint partition after adding each unselected sensor. Select the one with largest cumulative entropy and refine the partition. Iterate. This implements the forward hierarchical strategy; it is a greedy search, not a guarantee of global optimality. Ties within 1e-12 bits select the last input sensor by default, like the archived script; use `--tie-break first` if desired.

The sparse algorithm is equivalent to intersecting all nonempty tree branches and avoids enumerating empty combinations. With N models, S candidate sensors, L load cases and K selected sensors, binning/initial partitions are O(NSL) and ranking is O(NKS), up to hash/histogram overhead. Memory is O(NSL + SK) for the channel labels and candidate history. The maximum possible entropy is log₂(N).

## Outputs

All CSV files have headers and one-based sensor indices corresponding to the first prediction file.

| File | Content |
| --- | --- |
| `sensor_entropy.csv` | information entropy per physical sensor (joint over the selected load tests), group count and relative entropy |
| `channel_entropy.csv` | each sensor/load case's lower and upper uncertainty quantiles, width, prediction range, occupied bins and entropy |
| `hierarchical_entropy.csv` | selected sensor and cumulative entropy, marginal gain, group statistics, wall/CPU time per step |
| `candidate_joint_entropy.csv` | joint entropy of every candidate with the already-selected configuration at each step |
| `Entropy_it.csv` | wide selection-step matrix, analogous to the legacy MATLAB variable (blank for already selected candidates) |
| `results.csv` | labelled selection matrix, analogous to the main relevant rows in the historical results file |
| `computational_time.csv`, `timing.json` | wall and CPU durations: input, uncertainty, binning, ranking, output and total |
| `metadata.json` | model count, confidence, multiplicity, seed and other settings |

Analysis time covers uncertainty, bin preparation and ranking; total includes workbook input and most output writing. Ambiguous models are models in groups of size >1, rather than the original code's misleading count of all retained models. Entropy and rankings are prospective model-based information metrics, **not** measured structural reliability, evidence of fitness for service, or a guarantee of actual identification. The model ensemble, uncertainty assumptions, bin phase, and candidate locations influence the result. This implementation does not include the separate outlier-detection, signal-to-noise, cost/MCDA or field-model-falsification methods from the historical research.

## Validation

See [validation report](validation/README.md) for the reproduced archived ZAG results, independent numerical checks, timings and limitations. Raw ZAG input workbooks are not distributed here; run the tool with your own copies.

## Research basis and credit

- M. Papadopoulou et al., *Sensor placement optimization for refinement of wind flow predictions through joint entropy and the effect of modelling error*, Entropy 16 (2014), 5078–5101.
- N. J. Bertola, M. Papadopoulou, D. Vernay and I. F. C. Smith, *Optimal multi-type sensor placement for structural identification by static-load testing*, Sensors 17 (2017), 2904. [DOI](https://doi.org/10.3390/s17122904). Equations 8–12 and Figure 5 describe the multi-load hierarchical algorithm.
- N. J. Bertola, M. Cinelli, S. Casset, S. Corrente and I. F. C. Smith, *A multi-criteria decision framework to support measurement-system design for bridge load testing*, Advanced Engineering Informatics 39 (2019), 186–202. [DOI](https://doi.org/10.1016/j.aei.2019.01.004). Exeter, 1–5 load tests and alternative candidate sets.
- N. J. Bertola and I. F. C. Smith, *A comparison of greedy and global searches for measurement-system design in bridge load testing*, SMAR 2019. [DOI](https://doi.org/10.3929/ethz-b-000384919).

The original MATLAB program was authored by Maria Papadopoulou and subsequently extended by Numa Bertola. This is a new implementation of the published algorithm; it does not redistribute the supplied MATLAB source or unpublished prediction/uncertainty workbooks. The earlier research was carried out in the Singapore-ETH Centre's Future Cities Laboratory, with Prof. Ian F. C. Smith as Principal Investigator.
