"""Command-line entry point: python -m sensor_placement --help."""
from __future__ import annotations

import argparse
from pathlib import Path
import sys
from time import perf_counter, process_time

from .inputs import read_predictions, read_uncertainties, read_legacy_parameters
from .run import analyse, write_outputs
from .study import read_study_workbooks


def parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="Uncertainty-aware hierarchical sensor placement (equal model weights).")
    group = p.add_mutually_exclusive_group(required=True)
    group.add_argument("--study", nargs="+", metavar="XLSX", help="One workbook per load test, containing Predictions, Sensors and Uncertainties.")
    group.add_argument("--prediction", nargs="+", metavar="FILE",
                   help="One prediction CSV/XLSX per load test, header = physical sensor names.")
    p.add_argument("--scenario", default="auto", help="Named uncertainty scenario for study workbooks (default normal if available).")
    p.add_argument("--uncertainty", nargs="+", metavar="FILE",
                   help="One uncertainty file per load test, or a shared file reused for all.")
    p.add_argument("--parameters", help="Optional original Para workbook (type IDs, sensor counts, load-test count).")
    p.add_argument("--case-names", nargs="+", help="Explicit unique case labels; defaults to prediction filenames.")
    p.add_argument("--prediction-sheet", help="Sheet name common to prediction workbooks (default first).")
    p.add_argument("--uncertainty-sheet", help="Sheet name common to uncertainty workbooks (default first).")
    p.add_argument("--header-row", default=1, type=int, help="Prediction header row (1-based).")
    p.add_argument("--model-id-column", help="Explicit model ID header; 'model'/'model_id' detected automatically.")
    p.add_argument("--uncertainty-format", choices=["auto", "legacy", "components", "widths"], default="auto")
    p.add_argument("--uncertainty-columns", nargs="+", metavar="A:M",
                   help="Legacy Excel column block per load test; can address several blocks in one file.")
    p.add_argument("--model-rows", default="6:13", help="Legacy modelling uniform row pairs (inclusive; 'none' disables).")
    p.add_argument("--measurement-rows", default="14:17", help="Legacy measurement uniform row pairs.")
    p.add_argument("--model-normal-rows", help="Optional legacy modelling mean/std row pairs.")
    p.add_argument("--measurement-normal-rows", help="Optional legacy measurement mean/std row pairs.")
    p.add_argument("--confidence", type=float, default=.95, help="Joint target confidence (default .95).")
    p.add_argument("--sidak-count", type=int, help="Override multiplicity, default candidates x load tests; 1 for no correction.")
    p.add_argument("--uncertainty-method", choices=["auto", "exact", "mc"], default="auto")
    p.add_argument("--samples", type=int, default=1_000_000, help="MC samples when needed (default 1 million).")
    p.add_argument("--seed", type=int, default=0, help="Reproducible Monte Carlo seed.")
    p.add_argument("--max-sensors", type=int, help="Maximum number of selected physical sensors; default all.")
    p.add_argument("--include-sensors", nargs="+", help="Optional candidate subset by name, e.g. accessible positions.")
    p.add_argument("--stop-no-gain", action="store_true", help="Stop before adding a zero-gain sensor.")
    p.add_argument("--tie-break", choices=["first", "last"], default="last", help="Input-order tie policy; last matches original MATLAB.")
    p.add_argument("--output", default="sensor-placement-results", help="Output directory (CSV tables and JSON).")
    return p


def main(argv: list[str] | None = None) -> int:
    p = parser()
    args = p.parse_args(argv)
    t0, cpu0 = perf_counter(), process_time()
    input_paths = args.study or args.prediction
    n = len(input_paths)
    if args.study and (args.uncertainty or args.parameters):
        p.error("--study workbooks already contain uncertainty and sensor metadata.")
    if args.prediction and (not args.uncertainty or len(args.uncertainty) not in (1, n)):
        p.error("Pass one shared uncertainty file or one file per prediction/load test.")
    if args.uncertainty_columns and len(args.uncertainty_columns) != n:
        p.error("Pass one uncertainty column block per load test.")
    case_names = args.case_names or [Path(f).stem for f in input_paths]
    if len(case_names) != n or len(set(case_names)) != n:
        p.error("Pass one unique case name per prediction.")
    try:
        chosen_scenario = None
        if args.study:
            cases, chosen_scenario = read_study_workbooks(args.study, case_names, args.scenario)
            types = None
        else:
            cases = []
            for i, pred_file in enumerate(args.prediction):
                pred = read_predictions(pred_file, sheet=args.prediction_sheet,
                                        header_row=args.header_row, model_id_column=args.model_id_column)
                unc_file = args.uncertainty[i if len(args.uncertainty) > 1 else 0]
                # A single reused legacy uncertainty block is ordered like the first prediction table.
                unc_order = (cases[0][1].sensors if i and len(args.uncertainty) == 1 and not args.uncertainty_columns
                             else pred.sensors)
                unc = read_uncertainties(unc_file, unc_order, sheet=args.uncertainty_sheet,
                                         format=args.uncertainty_format,
                                         column_block=args.uncertainty_columns[i] if args.uncertainty_columns else None,
                                         model_rows=args.model_rows, measurement_rows=args.measurement_rows,
                                         model_normal_rows=args.model_normal_rows,
                                         measurement_normal_rows=args.measurement_normal_rows)
                cases.append((case_names[i], pred, unc))
            types = (read_legacy_parameters(args.parameters, cases[0][1].sensors, n)
                     if args.parameters else None)
        in_wall, in_cpu = perf_counter() - t0, process_time() - cpu0
        result = analyse(cases, confidence=args.confidence, sidak_count=args.sidak_count,
                         method=args.uncertainty_method, samples=args.samples, seed=args.seed,
                         max_sensors=args.max_sensors, stop_no_gain=args.stop_no_gain,
                         tie_break=args.tie_break, include_sensors=args.include_sensors, sensor_types=types)
        if chosen_scenario is not None:
            result["metadata"]["uncertainty_scenario"] = chosen_scenario
        timing = write_outputs(result, args.output, input_wall=in_wall, input_cpu=in_cpu,
                               full_wall_start=t0, full_cpu_start=cpu0)
    except (ValueError, OSError, KeyError) as e:
        p.exit(2, f"Input/analysis error: {e}\n")
    print(f"{result['metadata']['model_count']} models · {result['metadata']['candidate_count']} candidate sensors · {n} load test(s)")
    for row in result["hierarchical_entropy"]:
        print(f"{row['step']:3d}  {row['sensor']:<24s} H={row['joint_entropy_bits']:.6f} bits  (+{row['gain_bits']:.6f})")
    print(f"Total: {timing['total_wall_seconds']:.3f} s wall / {timing['total_cpu_seconds']:.3f} s CPU")
    print(f"Outputs: {Path(args.output).resolve()}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
