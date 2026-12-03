"""Regression tests for numerical boundaries, IDs and seeded sampling."""
import unittest
from unittest.mock import patch

from sensor_placement.core import bin_predictions
from sensor_placement.inputs import Predictions, Uncertainties, read_predictions
from sensor_placement.run import analyse
from sensor_placement.study import read_study_workbooks
from sensor_placement.uncertainty import Component, interval, interval_key


class PlatformReviewTests(unittest.TestCase):
    def test_half_open_decimal_boundaries(self):
        self.assertEqual(bin_predictions([.1, .3, .5], .2), [0, 1, 2])
        self.assertEqual(bin_predictions([.1, .3 - 1e-12, .3, .3 + 1e-12, .5], .2),
                         [0, 0, 1, 1, 2])
        self.assertEqual(bin_predictions([-.5, -.3, -.1], .2), [0, 1, 2])
        self.assertEqual(bin_predictions([0, 1.4e-12, 2e-12], 1e-12), [0, 1, 2])
        self.assertEqual(bin_predictions([0, 2**50 + .25, 2**50 + .75], 1),
                         [0, 2**50, 2**50])

    def test_seeded_mc_component_reordering(self):
        components = [Component("model", "uniform", -1, 1),
                      Component("measurement", "normal", 0, .2)]
        settings = dict(samples=10000, seed=2026)
        self.assertEqual(interval(components, .025, **settings),
                         interval(components[::-1], .025, **settings))
        self.assertEqual(interval_key(components), interval_key(components[::-1]))
        pred = Predictions(["A"], ["M1", "M2", "M3"], [[0., 1., 2.]])
        a = analyse([("LT", pred, Uncertainties({"A": components}, {}, {}))], **settings)
        b = analyse([("LT", pred, Uncertainties({"A": components[::-1]}, {}, {}))], **settings)
        self.assertEqual(a["channel_entropy"], b["channel_entropy"])
        uniforms = [Component("model", "uniform", -1, 1),
                    Component("measurement", "uniform", -.2, .5)]
        self.assertEqual(interval(uniforms, .025, method="mc", **settings),
                         interval(uniforms[::-1], .025, method="mc", **settings))
        self.assertNotEqual(interval_key(uniforms, "exact"), interval_key(uniforms[::-1], "exact"))

    def test_combined_requires_model_id_legacy_does_not(self):
        # Simulate the missing-ID Predictions sheet with actual input
        # parsing; no need to generate an otherwise-valid multi-sheet XLSX.
        cells = {(1, 1): "A", (2, 1): "1", (3, 1): "2"}
        with patch("sensor_placement.inputs.read_cells", return_value=cells):
            self.assertEqual(read_predictions("legacy.xlsx").model_ids, ["1", "2"])
            with self.assertRaisesRegex(ValueError, "missing model ID column"):
                read_study_workbooks(["combined.xlsx"])


if __name__ == "__main__":
    unittest.main()
