import unittest

from PIL import Image

from analyzer import analyze_leaf, DISEASE_LABELS


class AnalyzerTest(unittest.TestCase):
    def test_probabilities_sum_to_one(self):
        result = analyze_leaf(Image.new("RGB", (200, 200), "green"))
        total = sum(result["probabilities"].values())
        self.assertAlmostEqual(total, 1.0, places=3)

    def test_spotted_leaf_not_healthy(self):
        """Simulate spotted yellow leaf — must NOT classify as Healthy."""
        img = Image.new("RGB", (300, 300), (30, 80, 180))  # blue bg
        pixels = img.load()
        for y in range(40, 260):
            for x in range(40, 260):
                # green/yellow leaf base
                pixels[x, y] = (120, 160, 60)
        # add many dark spots
        for sy in range(50, 250, 18):
            for sx in range(50, 250, 22):
                for dy in range(-3, 4):
                    for dx in range(-3, 4):
                        if 0 <= sx + dx < 300 and 0 <= sy + dy < 300:
                            pixels[sx + dx, sy + dy] = (80, 50, 30)

        result = analyze_leaf(img)
        self.assertNotEqual(result["prediction"], "Healthy")
        self.assertGreater(result["confidence"], 0.6)
        self.assertGreater(result["visualEvidence"]["spotCount"], 3)

    def test_green_leaf_can_be_healthy(self):
        img = Image.new("RGB", (200, 200), (40, 120, 50))
        result = analyze_leaf(img)
        self.assertIn(result["prediction"], DISEASE_LABELS)


if __name__ == "__main__":
    unittest.main()
