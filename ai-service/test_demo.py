import unittest

from PIL import Image

from analyzer import analyze_leaf


class AnalyzerIntegrationTest(unittest.TestCase):
    def test_probabilities_sum_to_one(self):
        result = analyze_leaf(Image.new("RGB", (200, 200), "green"))
        total = sum(result["probabilities"].values())
        self.assertAlmostEqual(total, 1.0, places=3)


if __name__ == "__main__":
    unittest.main()
