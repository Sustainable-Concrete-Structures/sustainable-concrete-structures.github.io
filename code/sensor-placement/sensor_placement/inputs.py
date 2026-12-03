"""Legacy Excel and portable CSV input adapters."""
from __future__ import annotations

from dataclasses import dataclass
import math
from pathlib import Path
from .workbook import read_cells, row_numbers, columns
from .uncertainty import Component


def _number(value: str | None, where: str) -> float:
    if value is None:
        raise ValueError(f"{where}: missing numeric value")
    try:
        result = float(value)
    except ValueError as e:
        raise ValueError(f"{where}: expected number, got {value!r}") from e
    if not math.isfinite(result):
        raise ValueError(f"{where}: nonfinite number")
    return result


@dataclass
class Predictions:
    sensors: list[str]
    model_ids: list[str]
    values: list[list[float]]  # indexed [sensor][model]


def read_predictions(path: str | Path, *, sheet: str | None = None,
                     header_row: int = 1, model_id_column: str | None = None) -> Predictions:
    cells = read_cells(path, sheet)
    header = sorted((c, v) for (r, c), v in cells.items() if r == header_row)
    if not header:
        raise ValueError(f"{path}: no header on row {header_row}")
    names = [v for _, v in header]
    if len(set(names)) != len(names):
        raise ValueError(f"{path}: duplicate column names")
    if model_id_column:
        if model_id_column not in names:
            raise ValueError(f"{path}: missing model ID column {model_id_column!r}")
        id_name = model_id_column
    else:
        id_name = next((v for v in names if v.lower() in {"model", "model_id"}), None)
    id_col = next((c for c, v in header if v == id_name), None)
    value_cols = [(c, v) for c, v in header if c != id_col]
    if not value_cols:
        raise ValueError(f"{path}: no sensor prediction columns")
    relevant = {c for c, _ in header}
    rows = sorted({r for r, c in cells if r > header_row and c in relevant})
    if not rows:
        raise ValueError(f"{path}: no prediction rows")
    if rows != list(range(header_row + 1, rows[-1] + 1)):
        raise ValueError(f"{path}: blank prediction row inside the data table")
    if id_col and any((r, id_col) not in cells for r in rows):
        raise ValueError(f"{path}: missing model IDs")
    ids = [cells[r, id_col] if id_col else str(i + 1) for i, r in enumerate(rows)]
    if len(set(ids)) != len(ids):
        raise ValueError(f"{path}: duplicate model IDs")
    matrix = [[_number(cells.get((r, c)), f"{path}: row {r}, {name}") for r in rows]
              for c, name in value_cols]
    return Predictions([name for _, name in value_cols], ids, matrix)


def align_predictions(reference: Predictions, other: Predictions) -> Predictions:
    """Use sensor names and model IDs; order-only workbooks use implicit row IDs."""
    if len(set(reference.sensors)) != len(reference.sensors) or len(other.sensors) != len(reference.sensors) or set(reference.sensors) != set(other.sensors):
        raise ValueError("Prediction files must contain the same sensor names")
    if len(set(reference.model_ids)) != len(reference.model_ids) or len(other.model_ids) != len(reference.model_ids) or set(reference.model_ids) != set(other.model_ids):
        raise ValueError("Prediction files must contain the same model IDs")
    s_index = {v: i for i, v in enumerate(other.sensors)}
    m_index = {v: i for i, v in enumerate(other.model_ids)}
    return Predictions(reference.sensors, reference.model_ids,
                       [[other.values[s_index[s]][m_index[m]] for m in reference.model_ids]
                        for s in reference.sensors])


@dataclass
class Uncertainties:
    components: dict[str, list[Component]]
    widths: dict[str, float]
    types: dict[str, str]


def read_uncertainties(path: str | Path, sensors: list[str], *, sheet: str | None = None,
                       format: str = "auto", column_block: str | None = None,
                       model_rows: str = "6:13", measurement_rows: str = "14:17",
                       model_normal_rows: str | None = None,
                       measurement_normal_rows: str | None = None) -> Uncertainties:
    cells = read_cells(path, sheet)
    headings = [(v.lower(), c) for (r, c), v in cells.items() if r == 1]
    header = dict(headings)
    if format == "auto":
        format = ("components" if {"sensor", "role", "distribution", "a", "b"} <= header.keys()
                  else "widths" if {"sensor", "width"} <= header.keys() else "legacy")
    comp: dict[str, list[Component]] = {s: [] for s in sensors}
    widths: dict[str, float] = {}
    types: dict[str, str] = {}
    if format in ("components", "widths"):
        if len(header) != len(headings):
            raise ValueError(f"{path}: duplicate uncertainty header")
        needed = {"sensor", "role", "distribution", "a", "b"} if format == "components" else {"sensor", "width"}
        if not needed <= header.keys():
            raise ValueError(f"{path}: missing uncertainty headers {sorted(needed - header.keys())}")
        for row in sorted({r for r, c in cells if r > 1}):
            def get(name: str) -> str:
                return cells.get((row, header.get(name, 0)), "")
            sensor = get("sensor")
            if sensor not in comp:
                raise ValueError(f"{path}: row {row}: unknown or missing sensor {sensor!r}")
            if get("sensor_type"):
                if sensor in types and types[sensor] != get("sensor_type"):
                    raise ValueError(f"{path}: inconsistent sensor type for {sensor}")
                types[sensor] = get("sensor_type")
            if format == "widths":
                if sensor in widths:
                    raise ValueError(f"{path}: duplicate uncertainty width for {sensor}")
                widths[sensor] = _number(get("width"), f"{path} row {row}")
                if widths[sensor] < 0:
                    raise ValueError("Interval width must be nonnegative")
            else:
                dist = get("distribution").lower()
                dist = "normal" if dist == "gaussian" else dist
                comp[sensor].append(Component(get("role").lower(), dist,
                                              _number(get("a"), f"{path} row {row}"),
                                              _number(get("b"), f"{path} row {row}")))
        missing = [s for s in sensors if s not in widths] if format == "widths" else [s for s in sensors if not comp[s]]
        if missing:
            raise ValueError(f"{path}: missing uncertainty for sensors: {missing}")
    elif format == "legacy":
        indexes = columns(column_block) if column_block else list(range(1, len(sensors) + 1))
        if len(indexes) != len(sensors):
            raise ValueError("Uncertainty column block width must equal number of sensor columns")
        regimes = [("model", "uniform", model_rows), ("measurement", "uniform", measurement_rows),
                   ("model", "normal", model_normal_rows), ("measurement", "normal", measurement_normal_rows)]
        for s, col in zip(sensors, indexes):
            for role, dist, rows in regimes:
                seq = row_numbers(rows)
                for lo, hi in zip(seq[::2], seq[1::2]):
                    # Legacy workbook may have blank pairs for nonapplicable terms.
                    a, b = cells.get((lo, col)), cells.get((hi, col))
                    if a is None and b is None:
                        continue
                    comp[s].append(Component(role, dist,
                              _number(a, f"{path} R{lo}C{col}"),
                              _number(b, f"{path} R{hi}C{col}")))
            if not comp[s]:
                raise ValueError(f"{path}: no uncertainty components for {s}; check chosen rows/columns")
    else:
        raise ValueError(f"Unknown uncertainty format {format}")
    return Uncertainties(comp, widths, types)


def read_legacy_parameters(path: str | Path, sensors: list[str], n_cases: int) -> dict[str, str]:
    cells = read_cells(path)
    rows = sorted({r for (r, c), v in cells.items() if r > 1 and c == 1})
    if not rows:
        raise ValueError("Parameter workbook contains no sensor type rows")
    types = []
    cases = []
    for row in rows:
        name = cells[row, 1]
        count = _number(cells.get((row, 2)), f"Parameter row {row}")
        if not count.is_integer() or count < 0 or count > len(sensors) - len(types):
            raise ValueError("Sensor type count must be a nonnegative integer within the sensor total")
        types.extend([name] * int(count))
        if (row, 3) in cells:
            n = _number(cells[row, 3], f"Parameter row {row} load count")
            if n < 1 or not n.is_integer():
                raise ValueError("Load test count must be a positive integer")
            cases.append(int(n))
    if len(types) != len(sensors) or (cases and max(cases) != n_cases):
        raise ValueError("Parameter workbook sensor totals or load-test count do not match inputs")
    return dict(zip(sensors, types))
