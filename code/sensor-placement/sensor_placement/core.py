"""Exact sparse partition refinement for the published hierarchical entropy metric."""
from __future__ import annotations

from collections import Counter
from dataclasses import dataclass
import math
from time import perf_counter, process_time
from typing import Iterable, Sequence


def bin_predictions(values: Sequence[float], width: float) -> list[int]:
    """Half-open bins anchored at the minimum prediction; retain every model.

    Zero width is the limiting case: distinct predictions get distinct labels.
    """
    if not values or not all(math.isfinite(v) for v in values):
        raise ValueError("Predictions must be a nonempty finite sequence")
    if not math.isfinite(width) or width < 0:
        raise ValueError("Width must be finite and nonnegative")
    if width == 0:
        labels = {v: i for i, v in enumerate(sorted(set(values)))}
        return [labels[v] for v in values]
    origin = min(values)
    out = []
    for v in values:
        index = (v - origin) / width
        if not math.isfinite(index):
            raise ValueError("Bin index overflow: use consistent units and uncertainty widths")
        # Correct only roundoff-scale errors at an integer boundary; the
        # tolerance matches the browser implementation. Larger genuine
        # fractional positions remain in the lower half-open bin.
        nearest = round(index)
        tolerance = min(1e-9, 4 * math.ulp(1.0) * max(1, abs(index)))
        out.append(math.floor(nearest if abs(index - nearest) <= tolerance else index))
    return out


def partition(signatures: Iterable[object]) -> tuple[list[int], Counter]:
    """Sparse labels; order is irrelevant to probabilities and to tree refinement."""
    ids = {}
    labels = []
    counts = Counter()
    for x in signatures:
        i = ids.setdefault(x, len(ids))
        labels.append(i)
        counts[i] += 1
    return labels, counts


def entropy(counts: Iterable[int]) -> float:
    counts = list(counts)
    n = sum(counts)
    if n <= 0 or any(c < 0 for c in counts):
        raise ValueError("Entropy needs a nonempty distribution with nonnegative counts")
    return math.fsum(-(c / n) * math.log2(c / n) for c in counts if c)


def sensor_partition(load_bins: Sequence[Sequence[int]]) -> list[int]:
    """Joint partition for a physical sensor observed in all selected load tests."""
    if not load_bins or not load_bins[0] or any(len(v) != len(load_bins[0]) for v in load_bins):
        raise ValueError("Every sensor needs the same number of predictions in each load test")
    return partition(zip(*load_bins))[0]


@dataclass(frozen=True)
class Selection:
    step: int
    sensor_index: int
    joint_entropy_bits: float
    gain_bits: float
    groups: int
    largest_group: int
    smallest_group: int
    ambiguous_models: int
    wall_seconds: float
    cpu_seconds: float


@dataclass
class Ranking:
    single_entropy: list[float]
    selected: list[Selection]
    candidate_entropies: list[dict[int, float]]


def hierarchical(sensor_labels: Sequence[Sequence[int]], *, max_sensors: int | None = None,
                 stop_no_gain: bool = False, tie_break: str = "last",
                 tolerance: float = 1e-12) -> Ranking:
    """At every step maximise H(current partition, candidate partition).

    The Cartesian histogram of occupied groups is a sparse tree-level count,
    rather than a dense exponential array or pairwise set intersections.
    """
    s = len(sensor_labels)
    if s < 1 or not sensor_labels[0] or any(len(x) != len(sensor_labels[0]) for x in sensor_labels):
        raise ValueError("Sensor partitions must have an equal nonzero number of models")
    if max_sensors is None:
        max_sensors = s
    if not isinstance(max_sensors, int) or not 1 <= max_sensors <= s:
        raise ValueError("Sensor limit must lie between 1 and number of sensors")
    if tie_break not in {"first", "last"} or not math.isfinite(tolerance) or tolerance < 0:
        raise ValueError("Invalid tie-break or tolerance")
    n = len(sensor_labels[0])
    single = [entropy(Counter(v).values()) for v in sensor_labels]
    left = list(range(s))
    current = [0] * n
    previous = 0.0
    steps, candidates = [], []
    for step in range(1, max_sensors + 1):
        w0, cpu0 = perf_counter(), process_time()
        scores = {}
        for j in left:
            scores[j] = (single[j] if step == 1 else
                         entropy(Counter(zip(current, sensor_labels[j])).values()))
        peak = max(scores.values())
        tied = [j for j in left if peak - scores[j] <= tolerance]
        best = tied[-1] if tie_break == "last" else tied[0]
        if stop_no_gain and scores[best] - previous <= tolerance:
            break
        # Refine the chosen branch and carry ALL models, including singletons.
        current, counts = partition(zip(current, sensor_labels[best]))
        joint = entropy(counts.values())
        if joint + tolerance < previous:
            raise AssertionError("Partition refinement cannot reduce entropy")
        steps.append(Selection(step, best, joint, max(0.0, joint - previous),
                               len(counts), max(counts.values()), min(counts.values()),
                               sum(c for c in counts.values() if c > 1),
                               perf_counter() - w0, process_time() - cpu0))
        candidates.append(scores)
        left.remove(best)
        previous = joint
    return Ranking(single, steps, candidates)
