# Research platform review — 3 December 2026

## Scope and method

The review separated independent auditing from implementation. Three audits covered monitoring algorithms and files; environmental assessment and decision analysis; and public pages, navigation, rendering and accessibility. Fixes were implemented independently in each corresponding area, then integrated into one review branch. Published datasets, historical case-study configurations (including Singapore static and dynamic measurements), archived numerical references, and paper attributions were retained. No external contact form was submitted.

### Findings and changes

| Priority | Area | Reproduction / consequence | Remediation |
|---|---|---|---|
| High | Bridge-network assessment | Scaling the Swiss replacement schedules to 10 bridges returned totals `[1,0,0]` rather than proportionate `[10,8,2]`: rounding each annual increment separately loses small increments. The 100- and 250-bridge examples also drift. | Round scaled cumulative counts and difference adjacent years; retain the exact published 3,903-bridge series. Test nonnegative integer counts and proportional totals. |
| High | Sensor placement | For predictions 0.1, 0.3, 0.5 and bin width 0.2, binary rounding incorrectly grouped two predictions. Correct entropy is log₂(3), not about 0.918 bits. | Align JavaScript and Python boundary handling and retain tests for nearby points that genuinely belong to different bins. |
| High | EDMF | Measurement 0.1 and prediction 0.3 should be admitted on an inclusive residual bound of 0.2; binary subtraction can incorrectly falsify it. | Use numerically stable inclusive comparisons; test exact boundary and nearby outside/inside values. |
| High | Combined monitoring workbook | Absent model IDs could silently pair rows from different load cases by position, even when order differed. | Require explicit model IDs in the combined format, retaining intentional legacy row-order mode. |
| High | Publications | The live publication lookup iterated a nonexistent top-level members field instead of member groups. It therefore never populated the ORCID query. | Read nested member groups; distinguish timeout/failure, partial results and genuine no-results states. |
| Medium | Network scenario method | Tiny GWP changes could switch from published curves to average-area estimates (7.721 to 8.089 Mt for Scenario 1), which is a change of method rather than a physical sensitivity. | Expose the method and approximation clearly; preserve the published curves at paper defaults. |
| Medium | Sensor uncertainty sampling | Identical uncertainty components in a different row order could give different seeded Monte Carlo widths. | Canonicalize component order and cache/sampling keys; preserve reproducibility. |
| Medium | EDMF replacement import and export | Failed imports could leave prior data available, and exported mixed uncertainty runs omitted MC configuration. | Clear stale results or display explicit source/state; record run settings required for reproducibility. |
| Medium | UHPFRC mix | A zero-mass inventory could imply a 100% carbon saving for a nonexistent cubic metre. Signed credits could obscure the net total; comparison functional units needed clarification. | Suppress invalid zero-mass comparisons; clarify the per-volume basis, retain the requested per-kilogram-first card layout, and include net impact in the plot. |
| Medium | Floor reuse | Positive break-even transport distances below half a displayed kilometre could be rendered as zero. | Use adaptive precision and clarify transport units. |
| Medium | Publications/cases | Two validation links referenced an absent EDMF fragment; generated paper app and Code & Papers pages were poorly connected to the publication overview. | Link the correct sensor-placement validation section; connect the three paper views and use findings labels for noninteractive records. |
| High | Generated paper URLs | The built-site browser check detected 32 missing publication resource and app destinations: Jekyll had created directory routes, not the linked `.html` paths. The existing public FLO:RE directory routes return HTTP 200; the `.html` URLs return 404. | Use the canonical directory routes in all paper navigation, explicitly set generator permalinks, and test both generated views for every paper. |
| Usability | Site header/footer | Desktop screenshots showed the two-line fixed navigation obscuring page headings, and the fixed footer covered useful screen space on mobile. | Put navigation and footer in the normal document flow; test heading overlap and mobile overflow. |
| Usability | Compact result tables | Mobile screenshots showed clipped comparison columns in VoI and reuse results. | Compact columns, wrapping labels and accessible scroll regions on narrow screens. |
| Usability | Tools catalogue | Dense reference links made the main app action difficult to find. | Make Open app and Code & Papers prominent, retain secondary links in compact resource groups. |
| Usability | Code & Papers | Long CTA text could overflow three-column resources at intermediary widths. | Wrap text and use responsive cards. |
| Usability | Network dependency | External CDN script failure could leave the app root completely blank. | Add an explicit loading/failure fallback with access to source and papers. |
| Usability | Monitoring charts | Dense entropies and parallel axes could make plots extremely wide. | Add optional Top-10/25/50 entropy views and fit/holdout/predict/parameter axis selection, named counts and horizontal-scroll hints, with full exports unchanged. |
| Usability | Value of information | Text/table comparison made cost components harder to compare; manual scenarios lacked comprehensive exported decision results. | Add decision-cost comparison bars and CSV outputs. |

### Numerical benchmarks independently checked

| Application | Expected reference |
|---|---|
| Sensor placement, theoretical beam | Five original final joint entropies: 6.766518433926654; 6.155840720887838; 5.132224422192342; 3.4780961516334985; 0.5576379173373521 bits. Ranks and entropies must remain unchanged. |
| EDMF | Default example: 625 initial instances, 44 candidates; Ferpècle reference: 97 initial instances, 17 candidates. |
| UHPFRC mix | UB 1,763.30; UA 1,367.41 kg CO₂e/m³. |
| Reuse floor (illustrative inventory, not a new published FLO:RE result) | 4.31246 vs 66.35210 kg CO₂e/m²; savings 62.03964 kg CO₂e/m² (93.50064%). |
| Monitoring VoI | No-test expected cost €75,000; Plan A after-information €39,750, gross value €35,250, total €51,750, net €23,250; Plan B total €53,500 and net €21,500. |
| UHPFRC network | Published 80-year curves and current app default horizon preserved; 10 bridges now produce proportional S1/S2/S3 replacement counts 10, 8, 2. |

The environmental/VoI auditors performed 234,664 successful independent arithmetic assertions across randomized decision policies, inventories, unit conversions, network schedules and discounting (the known pre-fix small-network scaling error is separately documented). Monitoring audits performed 60 independent joint-histogram checks and 100 independently enumerated randomized EDMF fit/holdout/predict examples, in addition to the existing regression suites and five published beam reference checks. The local baseline ran 22 JavaScript and 16 Python tests successfully. Seven mocked publication API/DOM scenarios and five search cases across the 30 actual publication records were checked, and the original sitemap had 69 live HTTP-200 page routes. Static review found 165 structured internal data links and 208 literal app references; two generated validation fragment links were corrected. Case catalogue filtering passed 20 checks and project status classification passed six date scenarios. Publication search now treats accent and punctuation variants consistently (e.g. Küpfer/Kupfer).

These checks are not a new validation of the engineering assumptions, calibration datasets or publications; they test implementation consistency, numerical invariants and published benchmarks. The independently hosted FLO:RE scientific app is linked, not modified or certified by this repository review.

### Repeatable browser regression

The deployment workflow builds the Jekyll site and runs a Playwright smoke test against the actual output before publishing. It exercises main routes and selected case pages, checks generated sitemap targets and rendered local links, opens app resource tabs, and tests default benchmarks, real interactive controls, charts and downloads. It records page errors, local HTTP failures, desktop and 390 px mobile screenshots, and measured document overflow. The results are uploaded as a GitHub Actions artifact; failure blocks production deploy. The dedicated numerical workflow continues to run JavaScript and Python regression tests.

An independent post-fix exhaustive network check also tested every integer network size from 10 to 50,000 over 80 years and three scenarios (23,995,694 successful assertions), and found exact equality of the original published arrays. Monitoring post-fix checks independently compared 150 randomized ordinary exact studies with the baseline and tested failed-import recovery using the real engine. The combined review commit was fetched into the local workspace and verified: 30 Node tests passed (including generated Python schedule parity), all three standalone sensor browser-engine/study/template suites passed, and all 19 Python unit tests passed. Local browser launch was blocked by the managed execution environment, and the available local Ruby 2.6 cannot build the current Bundler 4 project. The first production-build browser test ran in CI and produced desktop/mobile screenshots and a JSON report. It checked 69 sitemap routes, and the app benchmark checks passed for EDMF, sensor placement (after correcting the nine-sensor test fixture), VoI, reuse, mix and bridge network. The preview correctly stopped at 2 of the 3 budgeted sensors (no further information gain); the smoke fixture now expects that. Actual screenshots revealed header overlap, partially clipped chart labels and mobile table clipping; link checks exposed the paper URL issue. These findings were addressed in further implementation passes, with stronger browser checks (including zero-mass mixes, small network scaling, invalid EDMF upload recovery, CSV exports and the two embedded paper calculators). The second rendered review confirmed canonical publication links and desktop/mobile layouts: 22 of 23 page/app checks passed, and all 69 sitemap routes plus generated paper views resolved; the only remaining failure was a smoke-test action that tried clicking a button inside a collapsed details control. The fixture now opens the control first. The CI workflow is the authoritative source for the latest browser status and screenshots. This report distinguishes source-based observations from measured numerical and rendered checks.

### Other CI checks

The repository's inherited theme visual, integration and upgrade workflows already failed at Ruby setup on the current runner; they are not substituted for the research-platform browser checks. The existing whole-repository formatting check likewise has pre-existing issues. These unrelated checks are retained rather than suppressed.

### Follow-up opportunities

- Extend the new compact chart views with keyboard-managed exploration, and consider pagination of very large overview plots while keeping full data in tables and exports.
- Continue converging chart styles and units across applets; use clear local scrolling and accessible controls on narrow screens.
- For full offline reproducibility of the network app, replace external run-time transpilation and CDN dependencies with locally built assets in a dedicated follow-up.
- Add recurring automated checks for external scholarly APIs and paper links; transient external failures should be reported separately from local application errors.
- Exercise uploaded real study workbooks in a private reproducibility run; keep nonpublic datasets outside the public repository.
