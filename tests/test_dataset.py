import unittest

from bipdeepai.dataset import dataset_frame, sample_dataset


class DatasetTests(unittest.TestCase):
    def test_sample_dataset_has_expected_shape(self):
        sample = sample_dataset()

        self.assertEqual(sample["target_column"], "species")
        self.assertEqual(len(sample["rows"]), 150)
        self.assertEqual(len(sample["feature_columns"]), 4)

    def test_rejects_missing_target_column(self):
        with self.assertRaisesRegex(ValueError, "target column"):
            dataset_frame([{"feature": 1, "label": "a"}] * 5, "missing")

    def test_rejects_target_class_with_only_one_row(self):
        rows = [{"feature": index, "label": "rare" if index == 0 else "common"} for index in range(5)]

        with self.assertRaisesRegex(ValueError, "at least two rows"):
            dataset_frame(rows, "label")

    def test_rejects_nested_values(self):
        rows = [
            {"feature": [index], "label": "A" if index < 3 else "B"}
            for index in range(6)
        ]

        with self.assertRaisesRegex(TypeError, "only text, numbers"):
            dataset_frame(rows, "label")
