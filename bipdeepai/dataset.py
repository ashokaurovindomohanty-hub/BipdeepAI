"""Bundled example data and dataset validation."""

import math
from typing import Any

import pandas as pd
from sklearn.datasets import load_iris

MAX_ROWS = 5_000
MAX_FEATURES = 25
MAX_CLASSES = 12


def sample_dataset() -> dict[str, Any]:
    """Return the Iris dataset in the same record format used by the API."""
    iris = load_iris(as_frame=True)
    frame = iris.data.copy()
    frame["species"] = iris.target.map(dict(enumerate(iris.target_names)))

    return {
        "target_column": "species",
        "feature_columns": iris.feature_names,
        "rows": frame.to_dict(orient="records"),
    }


def dataset_frame(rows: list[dict[str, Any]], target_column: str) -> pd.DataFrame:
    """Validate incoming tabular data and return a normalized dataframe."""
    if not isinstance(rows, list) or not 5 <= len(rows) <= MAX_ROWS:
        raise ValueError(f"Upload between 5 and {MAX_ROWS:,} rows.")
    if not all(isinstance(row, dict) for row in rows):
        raise ValueError("Each dataset row must be an object.")
    if not isinstance(target_column, str) or not target_column.strip():
        raise ValueError("Choose a target column.")

    frame = pd.DataFrame.from_records(rows)
    if not all(isinstance(column, str) for column in frame.columns):
        raise ValueError("Dataset column names must be text.")
    if target_column not in frame.columns:
        raise ValueError("The target column is not present in the dataset.")

    for row in rows:
        for column, value in row.items():
            if value is None:
                continue
            if not isinstance(value, (str, int, float, bool)):
                raise TypeError(
                    f"Column '{column}' must contain only text, numbers, or empty values."
                )
            if isinstance(value, float) and not math.isfinite(value):
                raise ValueError(f"Column '{column}' contains a non-finite number.")

    features = [column for column in frame.columns if column != target_column]
    if not features:
        raise ValueError("The dataset must contain at least one feature column.")
    if len(features) > MAX_FEATURES:
        raise ValueError(f"Use no more than {MAX_FEATURES} feature columns.")
    if frame[target_column].isna().any():
        raise ValueError("The target column cannot contain empty values.")
    if frame[features].isna().all(axis=0).any():
        raise ValueError("Remove feature columns that are completely empty.")

    frame[target_column] = frame[target_column].astype(str)
    classes = frame[target_column].unique()
    if len(classes) < 2:
        raise ValueError("The target column must contain at least two classes.")
    if len(classes) > MAX_CLASSES:
        raise ValueError(f"Use no more than {MAX_CLASSES} target classes.")
    if frame[target_column].value_counts().min() < 2:
        raise ValueError("Each target class needs at least two rows.")

    return frame
