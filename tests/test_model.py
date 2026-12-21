import unittest

from bipdeepai.dataset import sample_dataset
from bipdeepai.model import analyze_dataset


class ModelTests(unittest.TestCase):
    def test_trains_evaluates_and_predicts_sample(self):
        sample = sample_dataset()
        prediction_values = {
            column: sample["rows"][0][column]
            for column in sample["feature_columns"]
        }

        result = analyze_dataset(
            sample["rows"],
            sample["target_column"],
            prediction=prediction_values,
        )

        self.assertEqual(result["model"], "Random Forest")
        self.assertEqual(result["rows"], 150)
        self.assertEqual(len(result["confusion_matrix"]), 3)
        self.assertGreaterEqual(result["metrics"]["accuracy"], 0)
        self.assertLessEqual(result["metrics"]["accuracy"], 1)
        self.assertIn(result["prediction"]["label"], result["classes"])
        self.assertAlmostEqual(
            sum(result["prediction"]["probabilities"][i]["probability"] for i in range(3)),
            1.0,
        )
        self.assertEqual(
            {item["feature"] for item in result["feature_importance"]},
            set(sample["feature_columns"]),
        )

    def test_supports_categorical_features_and_missing_values(self):
        rows = [
            {
                "size": None if index == 0 else index / 10,
                "color": None if index == 1 else ("blue" if index % 2 else "green"),
                "label": "A" if index < 15 else "B",
            }
            for index in range(30)
        ]

        result = analyze_dataset(
            rows,
            "label",
            prediction={"size": 0.7, "color": "unseen"},
        )

        self.assertEqual(result["features"], 2)
        self.assertEqual(result["prediction"]["label"], "A")

    def test_rejects_invalid_test_split(self):
        sample = sample_dataset()

        with self.assertRaisesRegex(ValueError, "test split"):
            analyze_dataset(sample["rows"], sample["target_column"], test_size=0.8)
