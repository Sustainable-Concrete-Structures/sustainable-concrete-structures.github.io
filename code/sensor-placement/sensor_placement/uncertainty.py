"""Combine independent model and measurement uncertainty components."""
from __future__ import annotations

from dataclasses import dataclass
from itertools import product
from decimal import Decimal, localcontext
import math
import random
from statistics import NormalDist


@dataclass(frozen=True)
class Component:
    role: str  # 'model' or 'measurement'
    distribution: str  # 'uniform' or 'normal'
    a: float  # lower endpoint or mean
    b: float  # upper endpoint or std deviation

    def __post_init__(self):
        if self.role not in ("model", "measurement"):
            raise ValueError(f"Unknown uncertainty role: {self.role}")
        if not (math.isfinite(self.a) and math.isfinite(self.b)):
            raise ValueError("Nonfinite uncertainty parameter")
        if self.distribution == "uniform":
            if self.b < self.a:
                raise ValueError("Uniform upper endpoint is below lower endpoint")
        elif self.distribution == "normal":
            if self.b < 0:
                raise ValueError("Normal standard deviation must be nonnegative")
        else:
            raise ValueError(f"Unknown distribution: {self.distribution}")


def tail_probability(confidence: float, count: int) -> float:
    """One-sided Šidák-adjusted tail for a specified number of observations."""
    if not 0 < confidence < 1 or not isinstance(count, int) or count < 1:
        raise ValueError("Confidence must be between 0 and 1 and observation count positive")
    return -math.expm1(math.log(confidence) / count) / 2


def _exact_uniform_half_width(widths: list[float], p: float) -> float:
    """Symmetric sum-of-uniforms quantile by generalized Irwin–Hall CDF.

    Normalize widths to one and evaluate only the lower tail to limit cancellation.
    The caller limits dimensionality; MC remains available for other distributions.
    """
    if not widths:
        return 0.0
    span = math.fsum(widths)
    if len(widths) == 1:
        return span * (0.5 - p)
    if len(widths) > 5 or min(widths) / max(widths) < 0.01:
        # Avoid cancellation for numerous or strongly unequal component widths.
        with localcontext() as ctx:
            ctx.prec = max(90, 30 + sum(max(0, math.ceil(-math.log10(w/span))) for w in widths))
            ws = [Decimal(str(w)) for w in widths]
            total = sum(ws)
            rs = [w / total for w in ws]
            n = len(rs)
            den = Decimal(math.factorial(n)) * math.prod(rs)
            terms = [(sum((r for r, bit in zip(rs, mask) if bit), Decimal(0)), (-1)**sum(mask))
                     for mask in product((0, 1), repeat=n)]
            target = Decimal(str(p))
            lo, hi = Decimal(0), Decimal("0.5")
            for _ in range(64):
                q = (lo + hi) / 2
                cdf = sum((sign * (q - shift)**n for shift, sign in terms if q > shift), Decimal(0)) / den
                if cdf < target:
                    lo = q
                else:
                    hi = q
            return float(total * (Decimal("0.5") - (lo + hi) / 2))
    ratios = [w / span for w in widths]
    n = len(ratios)
    denom = math.factorial(n) * math.prod(ratios)
    terms = [(math.fsum(r for r, bit in zip(ratios, mask) if bit), (-1)**sum(mask))
             for mask in product((0, 1), repeat=n)]
    lo, hi = 0.0, 0.5
    for _ in range(64):
        q = (lo + hi) / 2
        cdf = math.fsum(sign * (q - shift)**n for shift, sign in terms if q > shift) / denom
        if cdf < p:
            lo = q
        else:
            hi = q
    return span * (0.5 - (lo + hi) / 2)


def _quantile(sorted_values: list[float], p: float) -> float:
    # MATLAB prctile convention: plotting positions (i - 0.5)/n.
    rank = p * len(sorted_values) - 0.5
    if rank <= 0:
        return sorted_values[0]
    if rank >= len(sorted_values) - 1:
        return sorted_values[-1]
    i = int(rank)
    return sorted_values[i] + (rank - i) * (sorted_values[i + 1] - sorted_values[i])


def _uncertainty_terms(components):
    widths = [c.b - c.a for c in components if c.distribution == "uniform" and c.b > c.a]
    stds = [c.b for c in components if c.distribution == "normal" and c.b > 0]
    supported = (not stds and len(widths) <= 12 and
                 (not widths or min(widths) / max(widths) >= 1e-12)) or not widths
    return widths, stds, supported


def interval_key(components, method="auto"):
    """Canonical component order for seeded Monte Carlo only."""
    widths, stds, supported = _uncertainty_terms(components)
    if (widths or stds) and (method == "mc" or (method == "auto" and not supported)):
        return tuple(sorted(components, key=lambda c: (c.role, c.distribution, c.a, c.b)))
    return tuple(components)


def interval(components: list[Component], p: float, *, method: str = "auto",
             samples: int = 1_000_000, seed: int = 0) -> tuple[float, float, str]:
    """Equal-tail interval of measurement minus modelling errors.

    'auto': exact for <=12 independent uniforms or normal-only uncertainties;
    seeded Monte Carlo for mixed distributions. 'mc' emulates the original
    sampling approach; 'exact' refuses unsupported distributions.
    """
    if not 0 < p < 0.5:
        raise ValueError("Tail probability must lie between zero and one half")
    if method not in ("auto", "exact", "mc"):
        raise ValueError("Invalid uncertainty method")
    centre = math.fsum((1 if c.role == "measurement" else -1) *
                       ((c.a + c.b) / 2 if c.distribution == "uniform" else c.a)
                       for c in components)
    widths, stds, supported = _uncertainty_terms(components)
    if not widths and not stds:
        return centre, centre, "constant"
    if method != "mc" and supported:
        half = (_exact_uniform_half_width(widths, p) if not stds else
                (NormalDist().inv_cdf(1 - p) if 1 - p < 1 else -NormalDist().inv_cdf(p)) * math.hypot(*stds))
        return centre - half, centre + half, "exact"
    if method == "exact":
        raise ValueError("Exact method supports uniform-only (up to 12 well-scaled components) or normal-only; use auto or mc")
    if samples < 2 or samples * p < 10:
        raise ValueError(f"Monte Carlo tail has fewer than 10 expected samples; increase --samples (tail={p:.3g})")
    components = interval_key(components, method)
    widths, stds, _ = _uncertainty_terms(components)
    centre = math.fsum((1 if c.role == "measurement" else -1) *
                       ((c.a + c.b) / 2 if c.distribution == "uniform" else c.a)
                       for c in components)
    rng = random.Random(seed)
    # Centered independent contributions are symmetric; subtracting modelling
    # errors changes their means, already accounted for in centre.
    sigma = math.hypot(*stds)
    vals = []
    for _ in range(samples):
        value = sum((rng.random() - 0.5) * w for w in widths)
        if sigma:
            value += rng.gauss(0, sigma)
        vals.append(centre + value)
    vals.sort()
    return _quantile(vals, p), _quantile(vals, 1 - p), "mc"
