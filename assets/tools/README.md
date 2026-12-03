# Research applets

These browser tools process their inputs locally. The applet-specific pages link to the source and supporting publications through their **Code & Papers** tab.

## Calculation modules

| Tool | Numerical implementation |
| --- | --- |
| Sensor placement | `sensor-placement/engine.js`; Python reference in `code/sensor-placement/` |
| EDMF | `edmf/core.js` |
| Shared workbook parsing and uncertainty rules | `sensor-placement/io.js`, `sensor-placement/study.js` |
| Sensor-layout companion | `sensor-placement-preview.html`, and its map, constraints and decision extensions |
| Monitoring value of information | `monitoring-decision-core.js` |
| UHPFRC network assessment | `uhpfrc-network-core.js`, `uhpfrc-network-data.js`, `uhpfrc-network-python.js` |
| UHPFRC mix | `uhpfrc-mix/core.js` |
| Reuse floor carbon | `reuse-floor-core.js` |

Calculation modules can be imported in Node independently of browser controls. The workbook adapter opens a multi-sheet XLSX once. Both monitoring tools use the same scenario matching, source-specific rule precedence, and relative-uncertainty scaling; EDMF alone permits an explicit measured-value reference for observed falsification.

The Swiss network calculator retains the exact published series at the corresponding reference inputs. Each carbon and cost series is independently recalculated when its relevant inputs change; the entered management budget is in actual bridges per year. Custom schedules are validated, not silently shifted or rounded. The generated Python script includes the original published curves and the active custom schedule.

## Regression checks

From the repository root, with Node 24 and Python 3.10+:

```sh
node --test test/lab-applets.test.cjs assets/tools/edmf/tests.cjs
node code/sensor-placement/tests/browser-engine.test.cjs
node code/sensor-placement/tests/browser-study.test.cjs
node code/sensor-placement/tests/browser-templates.test.cjs
cd code/sensor-placement && python -m unittest discover -s tests -v
```

The applet-specific workflow runs these tests without the Jekyll theme dependencies. The regression tests protect the existing beam benchmarks, EDMF candidate sets, network reference curves, mix quantities and carbon factors, and check malformed inputs and boundary conditions. No private field prediction matrices or measurements are included.
