"""End-to-end analysis and documented CSV/JSON outputs."""
from __future__ import annotations

import csv
from dataclasses import asdict
import hashlib
import json
import math
from pathlib import Path
from time import perf_counter, process_time

from .core import bin_predictions, entropy, hierarchical, sensor_partition
from .inputs import Predictions, Uncertainties, align_predictions
from .uncertainty import interval, interval_key, tail_probability
from collections import Counter


def analyse(cases: list[tuple[str, Predictions, Uncertainties]], *,
            confidence: float = .95, sidak_count: int | None = None,
            method: str = "auto", samples: int = 1_000_000, seed: int = 0,
            max_sensors: int | None = None, stop_no_gain: bool = False,
            tie_break: str = "last", include_sensors: list[str] | None = None,
            sensor_types: dict[str, str] | None = None) -> dict:
    """Run the complete uncertainty-aware hierarchical analysis.

    Cases are named physical load tests. Each prediction table must represent
    the same equally likely model instances and the same physical sensor IDs.
    """
    if not cases:
        raise ValueError("At least one load test is required")
    if len(set(c[0] for c in cases)) != len(cases):
        raise ValueError("Load-test names must be unique")
    reference = cases[0][1]
    all_sensors = reference.sensors
    sensor_indices = {sensor: i for i, sensor in enumerate(all_sensors)}
    if not all_sensors or not reference.model_ids:
        raise ValueError("Prediction tables must contain sensors and model instances")
    if include_sensors is not None:
        if not include_sensors or len(set(include_sensors)) != len(include_sensors):
            raise ValueError("Included sensors must be a nonempty unique list")
        unknown = set(include_sensors) - set(all_sensors)
        if unknown:
            raise ValueError(f"Unknown selected sensor(s): {sorted(unknown)}")
    sensors = [s for s in all_sensors if include_sensors is None or s in include_sensors]
    n = len(reference.model_ids)
    n_sidak = sidak_count if sidak_count is not None else len(sensors) * len(cases)
    p = tail_probability(confidence, n_sidak)
    types = dict(sensor_types or {})
    cache = {}
    bins = [[] for _ in sensors]
    channel_rows = []
    t0, cpu0 = perf_counter(), process_time()
    unc_wall, unc_cpu = 0.0, 0.0
    for case_name, prediction, uncertainty in cases:
        aligned = align_predictions(reference, prediction)
        for s_idx, s in enumerate(sensors):
            values = aligned.values[sensor_indices[s]]
            if s in uncertainty.types:
                sensor_type = uncertainty.types[s]
                if s in types and types[s] != sensor_type:
                    raise ValueError(f"Different type labels across load tests for {s}")
                types[s] = sensor_type
            start, cpu_start = perf_counter(), process_time()
            if s in uncertainty.widths:
                width = uncertainty.widths[s]
                lower, upper, resolved = -width / 2, width / 2, "provided-width"
            else:
                components = uncertainty.components.get(s)
                if not components:
                    raise ValueError(f"{case_name}: no uncertainty for {s}")
                # Identical distributions reuse the same deterministic/seeded interval.
                key = interval_key(components, method)
                if key not in cache:
                    # Stable seed by component definition: input reordering does not change samples.
                    digest = hashlib.sha256(repr(key).encode()).digest()
                    sub_seed = seed ^ int.from_bytes(digest[:8], "big")
                    cache[key] = interval(components, p, method=method,
                                          samples=samples, seed=sub_seed)
                lower, upper, resolved = cache[key]
                width = upper - lower
            unc_wall += perf_counter() - start
            unc_cpu += process_time() - cpu_start
            labels = bin_predictions(values, width)
            counts = Counter(labels)
            bins[s_idx].append(labels)
            channel_rows.append({"sensor": s, "load_case": case_name,
                                 "uncertainty_lower": lower, "uncertainty_upper": upper,
                                 "interval_width": width, "uncertainty_method": resolved,
                                 "minimum_prediction": min(values), "maximum_prediction": max(values),
                                 "occupied_bins": len(counts),
                                 "entropy_bits": entropy(counts.values())})
    labels = [sensor_partition(x) for x in bins]
    preparation_wall, preparation_cpu = perf_counter() - t0, process_time() - cpu0
    rank_start, rank_cpu = perf_counter(), process_time()
    result = hierarchical(labels, max_sensors=max_sensors, stop_no_gain=stop_no_gain,
                          tie_break=tie_break)
    ranking_wall, ranking_cpu = perf_counter() - rank_start, process_time() - rank_cpu
    single_rows = []
    for j, s in enumerate(sensors):
        single_rows.append({"sensor_index": sensor_indices[s] + 1, "sensor": s,
                            "sensor_type": types.get(s, ""), "entropy_bits": result.single_entropy[j],
                            "occupied_groups": len(set(labels[j])),
                            "entropy_fraction": result.single_entropy[j] / math.log2(n) if n > 1 else 0.0})
    steps = []
    for x in result.selected:
        s = sensors[x.sensor_index]
        row = asdict(x)
        row.update(sensor_index=sensor_indices[s] + 1, sensor=s, sensor_type=types.get(s, ""))
        steps.append(row)
    for row in channel_rows:
        row["sensor_type"] = types.get(row["sensor"], "")
    candidate_rows = [{"step": i + 1, "sensor_index": sensor_indices[sensors[j]] + 1,
                       "sensor": sensors[j], "joint_entropy_bits": h}
                      for i, scores in enumerate(result.candidate_entropies)
                      for j, h in scores.items()]
    return {"sensor_entropy": single_rows, "channel_entropy": channel_rows,
            "hierarchical_entropy": steps, "candidate_joint_entropy": candidate_rows,
            "metadata": {"model_count": n, "candidate_count": len(sensors),
                         "load_cases": [c[0] for c in cases], "confidence": confidence,
                         "sidak_count": n_sidak, "tail_probability": p,
                         "maximum_entropy_bits": math.log2(n), "uncertainty_method": method,
                         "monte_carlo_samples": samples, "seed": seed, "tie_break": tie_break,
                         "fixed_histogram_origin": "minimum of full ensemble per sensor/load case",
                         "stop_no_gain": stop_no_gain},
            "timing": {"uncertainty_wall_seconds": unc_wall, "uncertainty_cpu_seconds": unc_cpu,
                       "binning_and_preparation_wall_seconds": max(0, preparation_wall - unc_wall),
                       "binning_and_preparation_cpu_seconds": max(0, preparation_cpu - unc_cpu),
                       "ranking_wall_seconds": ranking_wall, "ranking_cpu_seconds": ranking_cpu,
                       "analysis_wall_seconds": preparation_wall + ranking_wall,
                       "analysis_cpu_seconds": preparation_cpu + ranking_cpu}}


def _csv(path: Path, rows: list[dict], columns: list[str]):
    with path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=columns, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)


_TABLES = {
    "sensor_entropy": ["sensor_index", "sensor", "sensor_type", "entropy_bits", "occupied_groups", "entropy_fraction"],
    "channel_entropy": ["sensor", "sensor_type", "load_case", "uncertainty_lower", "uncertainty_upper",
                        "interval_width", "uncertainty_method", "minimum_prediction", "maximum_prediction",
                        "occupied_bins", "entropy_bits"],
    "hierarchical_entropy": ["step", "sensor_index", "sensor", "sensor_type", "joint_entropy_bits",
                             "gain_bits", "groups", "largest_group", "smallest_group",
                             "ambiguous_models", "wall_seconds", "cpu_seconds"],
    "candidate_joint_entropy": ["step", "sensor_index", "sensor", "joint_entropy_bits"],
}


def write_outputs(result: dict, output: str | Path, *, input_wall: float = 0.0,
                  input_cpu: float = 0.0, full_wall_start: float | None = None,
                  full_cpu_start: float | None = None):
    output = Path(output)
    output.mkdir(parents=True, exist_ok=True)
    write_start, cpu_start = perf_counter(), process_time()
    for name, fields in _TABLES.items():
        _csv(output / f"{name}.csv", result[name], fields)
    # An easily imported wide matrix; rows are original sensor indices.
    keys = result["sensor_entropy"]
    by_step = {(r["sensor_index"], r["step"]): r["joint_entropy_bits"]
               for r in result["candidate_joint_entropy"]}
    with (output / "Entropy_it.csv").open("w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f)
        k = len(result["hierarchical_entropy"])
        writer.writerow(["sensor_index", "sensor", *[f"step_{i}" for i in range(1, k + 1)]])
        for row in keys:
            writer.writerow([row["sensor_index"], row["sensor"],
                             *[by_step.get((row["sensor_index"], i), "") for i in range(1, k + 1)]])
    # Similar shape to the original MATLAB results.csv (rows = metrics, cols = selection steps),
    # clearly labelled rather than appending undocumented numbers.
    with (output / "results.csv").open("w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f)
        steps = result["hierarchical_entropy"]
        writer.writerow(["metric", *[x["step"] for x in steps]])
        for field in ("sensor_index", "sensor", "joint_entropy_bits", "largest_group",
                      "smallest_group", "ambiguous_models", "gain_bits"):
            writer.writerow([field, *[x[field] for x in steps]])
    timing = dict(result["timing"], input_wall_seconds=input_wall, input_cpu_seconds=input_cpu,
                  output_wall_seconds=perf_counter() - write_start,
                  output_cpu_seconds=process_time() - cpu_start)
    timing["total_wall_seconds"] = (perf_counter() - full_wall_start if full_wall_start is not None
                                    else input_wall + timing["analysis_wall_seconds"] + timing["output_wall_seconds"])
    timing["total_cpu_seconds"] = (process_time() - full_cpu_start if full_cpu_start is not None
                                   else input_cpu + timing["analysis_cpu_seconds"] + timing["output_cpu_seconds"])
    (output / "timing.json").write_text(json.dumps(timing, indent=2) + "\n", encoding="utf-8")
    with (output / "computational_time.csv").open("w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["stage", "wall_seconds", "cpu_seconds"])
        for stage in ("input", "uncertainty", "binning_and_preparation", "ranking", "analysis", "output", "total"):
            writer.writerow([stage, timing[f"{stage}_wall_seconds"], timing[f"{stage}_cpu_seconds"]])
    (output / "metadata.json").write_text(json.dumps(result["metadata"], indent=2) + "\n", encoding="utf-8")
    return timing
