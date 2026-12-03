import csv
from collections import Counter
from itertools import product
import math
from pathlib import Path
import random
import tempfile
import unittest
from statistics import NormalDist
from zipfile import ZipFile

from sensor_placement.core import bin_predictions, entropy, hierarchical, sensor_partition
from sensor_placement.uncertainty import Component, interval, tail_probability
from sensor_placement.inputs import read_predictions, read_uncertainties, align_predictions, read_legacy_parameters
from sensor_placement.study import read_study_workbooks
from sensor_placement.run import analyse, write_outputs

ROOT = Path(__file__).resolve().parents[1]


def oracle(channels, selected):
    """Independent definition: recreate every joint histogram from the original channel labels."""
    n = len(channels[0][0])
    hist = {}
    for m in range(n):
        signature = tuple(channels[s][lt][m] for s in selected for lt in range(len(channels[s])))
        hist[signature] = hist.get(signature, 0) + 1
    return -sum((c / n) * math.log2(c / n) for c in hist.values()), hist


def check_oracle(channels, budget):
    labels = [sensor_partition(x) for x in channels]
    result = hierarchical(labels, max_sensors=budget)
    selected = []
    for step, options in zip(result.selected, result.candidate_entropies):
        expected = {j: oracle(channels, selected + [j])[0] for j in range(len(labels)) if j not in selected}
        assert set(expected) == set(options)
        for j, h in expected.items():
            assert abs(h - options[j]) < 1e-10, (j, h, options[j])
        winner = max(j for j, h in expected.items() if max(expected.values()) - h <= 1e-12)
        assert winner == step.sensor_index
        selected.append(winner)
        h, hist = oracle(channels, selected)
        assert abs(h - step.joint_entropy_bits) < 1e-10
        assert sum(hist.values()) == len(channels[0][0])
        assert step.groups == len(hist)
        assert step.largest_group == max(hist.values())
        assert step.ambiguous_models == sum(c for c in hist.values() if c > 1)
    return result


class EntropyTests(unittest.TestCase):
    def test_bins_gaps_boundaries_negative_and_constant(self):
        self.assertEqual(bin_predictions([-2, -1, 1, 4], 1), [0, 1, 3, 6])
        self.assertEqual(bin_predictions([4, 4, 4], 0), [0, 0, 0])
        self.assertEqual(bin_predictions([4, 1, 4, -1], 0), [2, 1, 2, 0])
        self.assertEqual(entropy([2, 0, 2]), 1)
        self.assertEqual(entropy([1] * 8), 3)
        with self.assertRaises(ValueError):
            bin_predictions([1, float("nan")], 1)

    def test_invalid_ranking_options(self):
        for options in ({"max_sensors": 1.5}, {"tolerance": float("nan")}, {"tie_break": "invalid"}):
            with self.assertRaises(ValueError):
                hierarchical([[0, 1]], **options)

    def test_mutual_information_and_redundancy(self):
        # Three 1-bit channels: 1 and 2 are identical; 3 is independent.
        x = hierarchical([[0, 0, 1, 1], [0, 0, 1, 1], [0, 1, 0, 1]])
        self.assertEqual([e.sensor_index for e in x.selected], [2, 1, 0])
        self.assertEqual([e.joint_entropy_bits for e in x.selected], [1, 2, 2])
        self.assertEqual([e.ambiguous_models for e in x.selected], [4, 0, 0])
        first = hierarchical([[0, 0, 1, 1], [0, 0, 1, 1], [0, 1, 0, 1]],
                             tie_break="first", stop_no_gain=True)
        self.assertEqual([e.sensor_index for e in first.selected], [0, 2])
        self.assertEqual(len(hierarchical([[0]*4], stop_no_gain=True).selected), 0)

    def test_joint_load_information(self):
        # A physical sensor measures both independent bits in two excitations.
        channels = [[[0, 0, 1, 1], [0, 1, 0, 1]],
                    [[0, 0, 1, 1], [0, 0, 1, 1]],
                    [[0, 0, 0, 0], [0, 0, 0, 0]]]
        result = check_oracle(channels, 3)
        self.assertEqual(result.single_entropy, [2, 1, 0])
        self.assertEqual([e.joint_entropy_bits for e in result.selected], [2, 2, 2])

    def test_1000_models_upper_bound_for_published_ensemble_size(self):
        n = 1000
        self.assertAlmostEqual(entropy([1] * n), math.log2(n))
        self.assertAlmostEqual(hierarchical([list(range(n))]).selected[0].joint_entropy_bits,
                               9.965784284662087)

    def test_random_oracle_multiple_loads_and_sensor_types(self):
        rng = random.Random(42)
        for case_count in (1, 3, 5, 7):  # original code hard-limited five
            channels = [[[rng.randrange(1 + s % 4) for _ in range(101)]
                         for _ in range(case_count)] for s in range(9)]
            check_oracle(channels, 9)


class UncertaintyTests(unittest.TestCase):
    def test_extra_small_normal_tail(self):
        lo, hi, method = interval([Component("measurement", "normal", 0, 1)], 1e-20)
        self.assertEqual(method, "exact")
        self.assertTrue(math.isfinite(hi))
        self.assertEqual(lo, -hi)
        with self.assertRaises(ValueError):
            tail_probability(.95, 1.5)

    def test_uniform_sign_and_sidak(self):
        p = tail_probability(.95, 13)
        self.assertAlmostEqual((1 - 2*p)**13, .95)
        lo, hi, method = interval([Component("model", "uniform", 1, 5),
                                   Component("measurement", "uniform", 2, 2)], .025)
        self.assertAlmostEqual(lo, -2.9)
        self.assertAlmostEqual(hi, .9)
        self.assertEqual(method, "exact")

    def test_triangular_and_high_precision_uniform(self):
        p = .025
        lo, hi, _ = interval([Component("measurement", "uniform", 0, 1)]*2, p)
        self.assertAlmostEqual(lo, math.sqrt(2*p))
        self.assertAlmostEqual(hi, 2 - math.sqrt(2*p))
        xs = [Component("measurement", "uniform", -1, 1)] + [Component("measurement", "uniform", -.0001, .0001)]*5
        lo, hi, _ = interval(xs, p)
        self.assertAlmostEqual(lo, -.95, places=8)
        self.assertAlmostEqual(hi, .95, places=8)
        lo, hi, method = interval([Component('measurement','uniform',-1,1),
                                   Component('measurement','uniform',-1e-6,1e-6)], p)
        self.assertEqual(method, 'exact')
        self.assertAlmostEqual(lo, -.95, places=10)
        self.assertAlmostEqual(hi, .95, places=10)

    def test_normal_and_mixed_reproducibility(self):
        lo, hi, method = interval([Component("model", "normal", 2, 3),
                                   Component("measurement", "normal", 5, 4)], .025)
        self.assertAlmostEqual(lo, 3 - 5*NormalDist().inv_cdf(.975))
        self.assertAlmostEqual(hi, 3 + 5*NormalDist().inv_cdf(.975))
        mixed = [Component("model", "uniform", -1, 1), Component("measurement", "normal", 0, .2)]
        a = interval(mixed, .025, samples=30000, seed=21)
        self.assertEqual(a, interval(mixed, .025, samples=30000, seed=21))
        self.assertEqual(a[2], "mc")
        self.assertTrue(-1.1 < a[0] < -.9)
        self.assertTrue(.9 < a[1] < 1.1)
        with self.assertRaises(ValueError):
            interval(mixed, .025, method="exact")
        with self.assertRaises(ValueError):
            interval(mixed, 1e-7, samples=1000)

    def test_errors(self):
        with self.assertRaises(ValueError):
            Component("model", "uniform", 1, -1)
        with self.assertRaises(ValueError):
            Component("measurement", "normal", 0, -1)
        with self.assertRaises(ValueError):
            tail_probability(0, 5)


class InputTests(unittest.TestCase):
    def test_duplicate_headers_and_parameter_limits(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "uncertainties.csv"
            path.write_text("sensor,width,width\nS1,1,2\n", encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "duplicate"):
                read_uncertainties(path, ["S1"])
            path.write_text("type,count,load_tests\nstrain,2,1\n", encoding="utf-8")
            with self.assertRaises(ValueError):
                read_legacy_parameters(path, ["S1"], 1)
        with self.assertRaises(ValueError):
            read_study_workbooks([])

    def test_file_examples_and_outputs(self):
        p1, p2 = [read_predictions(ROOT / "examples" / f"lt{i}.csv") for i in (1, 2)]
        u = read_uncertainties(ROOT / "examples" / "uncertainties.csv", p1.sensors)
        result = analyse([("LT1", p1, u), ("LT2", p2, u)])
        self.assertEqual(result["sensor_entropy"][0]["entropy_bits"], 2)
        self.assertEqual(result["hierarchical_entropy"][0]["sensor"], "S1")
        self.assertEqual(result["hierarchical_entropy"][-1]["joint_entropy_bits"], 3)
        self.assertEqual(result["metadata"]["sidak_count"], 8)
        self.assertEqual(len(result["channel_entropy"]), 8)
        self.assertEqual(result["channel_entropy"][-1]["sensor_type"], "frequency")
        with tempfile.TemporaryDirectory() as d:
            timing = write_outputs(result, d)
            self.assertGreaterEqual(timing["total_wall_seconds"], 0)
            with (Path(d)/"hierarchical_entropy.csv").open() as f:
                self.assertEqual(len(list(csv.DictReader(f))), 4)
            self.assertTrue((Path(d)/"Entropy_it.csv").exists())

    def test_model_id_alignment_missing_data(self):
        with tempfile.TemporaryDirectory() as d:
            a, b = Path(d)/"a.csv", Path(d)/"b.csv"
            a.write_text("model_id,A,B\nM1,1,10\nM2,2,20\n")
            b.write_text("model_id,B,A\nM2,20,2\nM1,10,1\n")
            self.assertEqual(align_predictions(read_predictions(a), read_predictions(b)).values, [[1,2],[10,20]])
            b.write_text("model_id,B,A\nM3,20,2\nM1,10,1\n")
            with self.assertRaises(ValueError):
                align_predictions(read_predictions(a), read_predictions(b))
            b.write_text("model_id,A,B\nM1,1,\n")
            with self.assertRaises(ValueError):
                read_predictions(b)
            b.write_text("model_id,A,B\nM1,1,2\n\nM2,3,4\n")
            with self.assertRaises(ValueError):
                read_predictions(b)

    def test_legacy_uncertainty_block_rows_and_normal_opt_in(self):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d)/"u.csv"
            path.write_text("X,Y,,X,Y\n\n\n\n\n-1,-2,,-3,-4\n1,2,,3,4\n0,0,,0,0\n0,0,,0,0\n")
            u = read_uncertainties(path, ["X", "Y"], column_block="D:E",
                                   model_rows="6:7", measurement_rows="none",
                                   measurement_normal_rows="8:9")
            self.assertEqual(u.components["X"][0], Component("model", "uniform", -3, 3))
            self.assertEqual(u.components["Y"][1], Component("measurement", "normal", 0, 0))

    def test_xlsx_cached_values_and_shared_strings(self):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d)/"test.xlsx"
            ns = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
            office = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
            pkg = "http://schemas.openxmlformats.org/package/2006/relationships"
            with ZipFile(path, "w") as z:
                z.writestr("xl/workbook.xml", f'<workbook xmlns="{ns}" xmlns:r="{office}"><sheets><sheet name="Data" sheetId="1" r:id="rId1"/></sheets></workbook>')
                z.writestr("xl/_rels/workbook.xml.rels", f'<Relationships xmlns="{pkg}"><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>')
                z.writestr("xl/sharedStrings.xml", f'<sst xmlns="{ns}"><si><t>sensor1</t></si><si><t>sensor2</t></si></sst>')
                z.writestr("xl/worksheets/sheet1.xml", f'<worksheet xmlns="{ns}"><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row><row r="2"><c r="A2"><f>2+2</f><v>4</v></c><c r="B2"><v>-2</v></c></row></sheetData></worksheet>')
            p = read_predictions(path, sheet="Data")
            self.assertEqual(p.values, [[4.0], [-2.0]])
            self.assertEqual(p.sensors, ["sensor1", "sensor2"])


if __name__ == "__main__":
    unittest.main()
