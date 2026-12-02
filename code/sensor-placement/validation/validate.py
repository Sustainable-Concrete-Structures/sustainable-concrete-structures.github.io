"""Repeatable numerical checks against archived ZAG and published study designs.

No original prediction/uncertainty workbook is redistributed.
Run from repository's code/sensor-placement directory.
"""
from __future__ import annotations

import argparse
import csv
import json
import math
from pathlib import Path
import random
from time import perf_counter, process_time
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from sensor_placement.core import bin_predictions, hierarchical, sensor_partition
from sensor_placement.inputs import read_predictions, read_uncertainties, read_legacy_parameters, Predictions, Uncertainties
from sensor_placement.run import analyse
from collections import Counter


def full_signature_oracle(channels, result):
    """Independent reconstruction of tuple histograms at each iteration.

    Works from original load-bin tuples instead of using/refining integer
    partition labels. Verifies all candidate scores, not just the winner.
    """
    n = len(channels[0][0])
    signatures = [list(zip(*ls)) for ls in channels]
    chosen = [()] * n
    remaining = list(range(len(channels)))
    max_error = 0.0
    for step, actual in zip(result.selected, result.candidate_entropies):
        scores = {}
        for s in remaining:
            groups = Counter(chosen[m] + signatures[s][m] for m in range(n))
            h = -sum((v/n)*math.log2(v/n) for v in groups.values())
            scores[s] = h
            max_error = max(max_error, abs(h - actual[s]))
        peak = max(scores.values())
        winner = max(s for s in remaining if peak - scores[s] <= 1e-12)
        assert winner == step.sensor_index
        chosen = [chosen[m] + signatures[winner][m] for m in range(n)]
        counts = Counter(chosen)
        assert step.groups == len(counts)
        assert step.largest_group == max(counts.values())
        assert step.ambiguous_models == sum(v for v in counts.values() if v > 1)
        assert abs(step.joint_entropy_bits - scores[winner]) < 1e-10
        remaining.remove(winner)
    assert max_error < 1e-10, max_error
    return max_error


def synthetic_design(n, sensor_types, tests, seed):
    """Artificial ensemble only: shares dimensions and sensor categories, not field/FEM data."""
    rng = random.Random(seed)
    params = [(rng.random(), rng.random(), rng.random()) for _ in range(n)]
    channels = []
    for s, typ in enumerate(sensor_types):
        scale = {"strain": 60.0, "deflection": 3.0, "rotation": 20.0}[typ]
        load_bins = []
        for lt in range(tests):
            # Different synthetic response mixtures by sensor and excitation.
            coefs = [(s + 3 * lt + 2 * k) % (5 + k) + 1 for k in range(3)]
            vals = [scale * sum(c * p for c, p in zip(coefs, row)) / sum(coefs) for row in params]
            width = scale * (.16 + .02 * ((s + lt) % 5))
            load_bins.append(bin_predictions(vals, width))
        channels.append(load_bins)
    return channels


def validate_published_designs():
    runs = []
    # Sensors (2017), Section 2.2.2/2.2.3, equations 8–12 and Figure 5.
    # 14 instrument locations, three types, three loads, 1000 instances.
    channels = synthetic_design(1000, ["strain"] * 8 + ["deflection"] * 4 + ["rotation"] * 2, 3, 17)
    for loads in (1, 2, 3):
        runs.append(run_synthetic("Singapore-like", channels, range(14), loads, 14))
    # AEI (2019), Sections 4–5: 96 OR (64 strain, 32 deflection),
    # 48 NOR (32 strain, 16 deflection); 1–5 tests; 2–12 instruments.
    channels = synthetic_design(1000, ["strain"] * 64 + ["deflection"] * 32, 5, 19)
    for loads in range(1, 6):
        for label, inds in (("Exeter-like OR", list(range(96))),
                            ("Exeter-like NOR", list(range(32)) + list(range(64, 80)))):
            runs.append(run_synthetic(label, channels, inds, loads, 12))
    return runs


def run_synthetic(label, channels, indices, loads, budget):
    selected = [channels[i][:loads] for i in indices]
    start = perf_counter()
    result = hierarchical([sensor_partition(ls) for ls in selected], max_sensors=budget)
    wall = perf_counter() - start
    discrepancy = full_signature_oracle(selected, result)
    hs = [s.joint_entropy_bits for s in result.selected]
    assert all(a <= b + 1e-12 for a, b in zip(hs, hs[1:]))
    assert max(hs) <= math.log2(len(selected[0][0])) + 1e-12
    return {"benchmark": label, "models": len(selected[0][0]), "candidates": len(selected),
            "load_tests": loads, "sensors_selected": budget,
            "first_joint_entropy_bits": hs[0], "final_joint_entropy_bits": hs[-1],
            "oracle_max_error_bits": discrepancy, "ranking_wall_seconds": wall}


def validate_zag(folder, output):
    start = perf_counter()
    pred = read_predictions(folder/"P-ZAG.xlsx")
    unc = read_uncertainties(folder/"Uncertainties-ZAG.xlsx", pred.sensors)
    types = read_legacy_parameters(folder/"Para-ZAG.xlsx", pred.sensors, 1)
    input_wall = perf_counter() - start
    refs = []
    with (folder/"results.csv").open(encoding="utf-8-sig", errors="replace") as f:
        rows = list(csv.reader(f))
    historical_times = []
    for i, r in enumerate(rows[:-5]):
        # Only completed forward hierarchy runs of this model population.
        if (i > 0 and len(r) == len(pred.sensors) + 1 and r[0] == ""
                and all(v.isdigit() for v in r[1:])
                and sorted(map(int, r[1:])) == list(range(1, len(pred.sensors)+1))
                and "timecomputation=" in rows[i-1][0].replace(" ", "")
                and rows[i+4][1:] == [str(len(pred.model_ids))]*len(pred.sensors)):
            refs.append(([int(v) for v in r[1:]], [float(v) for v in rows[i+1][1:]]))
            historical_times.append(float(rows[i-1][0].replace(" ", "").split("=")[-1]))
    # Earlier runs use earlier versions/settings of the workbook (not supplied).
    # The final two runs are the corresponding completed reference outputs.
    total_archived = len(refs)
    if total_archived < 2:
        raise ValueError("Fewer than two archived ZAG runs found in results.csv")
    refs, historical_times = refs[-2:], historical_times[-2:]
    assert len(pred.model_ids) == 16807 and len(pred.sensors) == 13
    results = {}
    for method in ("exact", "mc"):
        t0, c0 = perf_counter(), process_time()
        r = analyse([("ZAG", pred, unc)], sensor_types=types, method=method, seed=2026)
        duration = perf_counter() - t0
        cpu = process_time() - c0
        order = [x["sensor_index"] for x in r["hierarchical_entropy"]]
        hs = [x["joint_entropy_bits"] for x in r["hierarchical_entropy"]]
        errors = [max(abs(a-b) for a,b in zip(hs, ref_h)) for _,ref_h in refs]
        assert all(order == ref_order for ref_order, _ in refs), order
        assert max(errors) < .02, errors
        if method == "exact":
            channel_labels = [[bin_predictions(pred.values[j], row["interval_width"])]
                              for j, row in enumerate(r["channel_entropy"])]
            oracle_result = hierarchical([sensor_partition(x) for x in channel_labels])
            oracle_error = full_signature_oracle(channel_labels, oracle_result)
        else:
            oracle_error = None
        results[method] = {"order": order, "entropy": hs, "max_error_per_reference": errors,
                           "oracle_max_error_bits": oracle_error,
                           "input_wall_seconds": input_wall, "analysis_wall_seconds": duration,
                           "analysis_cpu_seconds": cpu, "timing": r["timing"]}
    with (output/"zag_comparison.csv").open("w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["step","selected_sensor_index","selected_sensor",*[f"archived_run_{i+1}_bits" for i in range(len(refs))],
                    "exact_bits","mc_seed_2026_bits"])
        for i, s in enumerate(results["exact"]["order"]):
            w.writerow([i+1,s,pred.sensors[s-1],*[h[i] for _,h in refs],results["exact"]["entropy"][i],
                        results["mc"]["entropy"][i]])
    (output/"zag_metrics.json").write_text(json.dumps({"models": len(pred.model_ids),
        "reference_runs": len(refs), "older_same_size_runs_not_compared": total_archived-len(refs),
        "archived_cpu_seconds": historical_times, "exact":results["exact"],"mc":results["mc"]},indent=2)+"\n")
    return results


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--zag-folder", type=Path, help="Directory with original P-ZAG, Para-ZAG, Uncertainties-ZAG and results.csv")
    p.add_argument("--output", type=Path, default=Path("validation/output"))
    args = p.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    runs = validate_published_designs()
    with (args.output/"published_designs_synthetic.csv").open("w",newline="") as f:
        writer=csv.DictWriter(f,fieldnames=list(runs[0]))
        writer.writeheader()
        writer.writerows(runs)
    print(f"Passed {len(runs)} synthetic study-design configurations; maximum candidate score error = {max(r['oracle_max_error_bits'] for r in runs):.3g} bits.")
    if args.zag_folder:
        r = validate_zag(args.zag_folder,args.output)
        print("ZAG: both methods reproduce all archived selected sensor indices.")
        for method, x in r.items():
            print(f"{method}: H_final={x['entropy'][-1]:.6f} bits; max discrepancy={max(x['max_error_per_reference']):.6f} bits; analysis={x['analysis_wall_seconds']:.3f} s (input {x['input_wall_seconds']:.3f} s).")


if __name__ == "__main__":
    main()
