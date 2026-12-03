"""Recommended input architecture: one Excel workbook per load test."""
from __future__ import annotations

from collections import defaultdict
from pathlib import Path
import math
from .inputs import Uncertainties, read_predictions, _number
from .uncertainty import Component
from .workbook import read_cells

_REQUIRED = ("scenario", "target", "source", "role", "distribution", "basis", "a", "b", "reference")


def _table(path, sheet, required):
    cells = read_cells(path, sheet)
    headers = [v.lower() for (r, c), v in cells.items() if r == 1]
    if len(set(headers)) != len(headers) or not set(required) <= set(headers):
        raise ValueError(f"{path}: {sheet} sheet needs unique headers: {', '.join(required)}")
    lookup = {v.lower(): c for (r, c), v in cells.items() if r == 1}
    rows = []
    for r in sorted({r for r, c in cells if r > 1}):
        record = {k: cells.get((r, col), "") for k, col in lookup.items()}
        record["row"] = r
        rows.append(record)
    return rows


def _choose_scenario(tables, requested):
    lists = [list(dict.fromkeys(v["scenario"] for v in t if v["scenario"] not in ("", "*"))) for t in tables]
    defined = [ls for ls in lists if ls]
    common = [v for v in defined[0] if all(v in x for x in defined)] if defined else ["default"]
    if not common:
        raise ValueError("Load-test workbooks have no common named uncertainty scenario")
    chosen = requested if requested not in (None, "", "auto") else ("normal" if "normal" in common else common[0])
    if chosen not in common:
        raise ValueError(f"Scenario {chosen!r} is not present in all load-test workbooks; choose {common}")
    return chosen


def _catalogue(path, pred):
    result = {}
    for v in _table(path, "Sensors", ("sensor", "sensor_type", "unit")):
        s = v["sensor"]
        if not s or not v["sensor_type"] or not v["unit"] or s in result:
            raise ValueError(f"{path}: Sensors row {v['row']} needs a unique sensor, type and unit")
        result[s] = (v["sensor_type"], v["unit"])
    if set(result) != set(pred.sensors):
        raise ValueError(f"{path}: Sensors sheet must list exactly the prediction sensor names")
    return result


def _rules(path, rows, catalog):
    types = {v[0] for v in catalog.values()}
    out = []
    for v in rows:
        where = f"{path}: Uncertainties row {v['row']}"
        target, source = v["target"], v["source"]
        if not source or not target:
            raise ValueError(f"{where}: target and source required")
        if target != "*" and target not in catalog and not (target.startswith("type:") and target[5:] in types):
            raise ValueError(f"{where}: unknown target {target}")
        role, dist, basis = v["role"].lower(), v["distribution"].lower(), v["basis"].lower()
        dist = "normal" if dist == "gaussian" else dist
        a, b = _number(v["a"], where+" a"), _number(v["b"], where+" b")
        Component(role, dist, a, b)
        if basis not in ("absolute", "percent"):
            raise ValueError(f"{where}: basis must be absolute or percent")
        ref = v["reference"] or "mean_abs"
        if basis == "percent" and ref not in ("mean_abs", "max_abs"):
            ref = _number(ref, where+" reference")
            if ref < 0:
                raise ValueError(f"{where}: reference magnitude must be nonnegative")
        if basis == "absolute" and v["reference"] not in ("", "none", "—"):
            raise ValueError(f"{where}: leave reference blank for absolute uncertainties")
        out.append(dict(row=v["row"], scenario=v["scenario"] or "*", target=target, source=source,
                        role=role, dist=dist, basis=basis, a=a, b=b, ref=ref))
    return out


def _components(sensor, typ, values, rules, chosen):
    by_source = defaultdict(list)
    for rule in rules:
        if rule["scenario"] not in ("*", chosen):
            continue
        target = rule["target"]
        level = 2 if target == sensor else 1 if target == "type:"+typ else 0 if target == "*" else -1
        if level >= 0:
            by_source[(rule["role"], rule["source"])].append((rule, (int(rule["scenario"] != "*"), level)))
    selected = []
    for choices in by_source.values():
        maximal = [(r, s) for r, s in choices if not any(
            all(a >= b for a, b in zip(t, s)) and any(a > b for a, b in zip(t, s)) for _, t in choices)]
        if len(maximal) != 1:
            raise ValueError(f"Ambiguous uncertainty source for {sensor} in scenario {chosen}; rows {[r['row'] for r, _ in maximal]}")
        selected.append(maximal[0][0])
    if not selected:
        raise ValueError(f"No uncertainty applies to {sensor} in scenario {chosen}")
    out = []
    for r in sorted(selected, key=lambda x:x["row"]):
        factor = 1.0
        if r["basis"] == "percent":
            ref = (math.fsum(abs(v) for v in values)/len(values) if r["ref"] == "mean_abs"
                   else max(abs(v) for v in values) if r["ref"] == "max_abs" else r["ref"])
            factor = ref/100
        out.append(Component(r["role"], r["dist"], r["a"]*factor, r["b"]*factor))
    return out


def read_study_workbooks(paths, case_names=None, scenario=None):
    """Read one three-sheet workbook for each LT; return cases and selected scenario."""
    paths = [Path(x) for x in paths]
    if not paths:
        raise ValueError("At least one load-test workbook is required")
    names = [p.stem for p in paths] if case_names is None else case_names
    if len(names) != len(paths) or len(set(names)) != len(names):
        raise ValueError("Use one unique case name per workbook")
    raw = []
    for p in paths:
        pred = read_predictions(p, sheet="Predictions", model_id_column="model_id")
        catalogue = _catalogue(p, pred)
        table = _table(p, "Uncertainties", _REQUIRED)
        raw.append((p, pred, catalogue, table))
    chosen = _choose_scenario([x[3] for x in raw], scenario)
    base_catalogue = raw[0][2]
    cases = []
    for name, (p, pred, catalogue, table) in zip(names, raw):
        if catalogue != base_catalogue:
            raise ValueError(f"{p}: sensor names, types and units must match across load tests")
        rules = _rules(p, table, catalogue)
        comp = {s: _components(s, catalogue[s][0], pred.values[i], rules, chosen)
                for i, s in enumerate(pred.sensors)}
        cases.append((name, pred, Uncertainties(comp, {}, {s: v[0] for s,v in catalogue.items()})))
    return cases, chosen
