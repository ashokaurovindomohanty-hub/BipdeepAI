"""Model training, evaluation, and prediction."""

from collections import defaultdict
from math import ceil
from typing import Any

import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

from .dataset import dataset_frame


def analyze_dataset(
    rows: list[dict[str, Any]],
    target_column: str,
    prediction: dict[str, Any] | None = None,
    test_size: float = 0.2,
) -> dict[str, Any]:
    """Train a deterministic classifier and return metrics and optional prediction."""
    if isinstance(test_size, bool) or not isinstance(test_size, (int, float)):
        raise TypeError("The test split must be a number between 0.1 and 0.4.")
    if not 0.1 <= test_size <= 0.4:
        raise ValueError("The test split must be between 0.1 and 0.4.")

    frame = dataset_frame(rows, target_column)
    feature_columns = [column for column in frame.columns if column != target_column]
    features = frame[feature_columns]
    labels = frame[target_column]
    class_labels = sorted(labels.unique().tolist())

    test_rows = max(ceil(len(frame) * test_size), len(class_labels))
    if len(frame) - test_rows < len(class_labels):
        raise ValueError("There are too few rows to split every target class.")

    numeric_columns = features.select_dtypes(include="number").columns.tolist()
    categorical_columns = [
        column for column in feature_columns if column not in numeric_columns
    ]

    transformers = []
    if numeric_columns:
        transformers.append(
            (
                "numeric",
                Pipeline([("imputer", SimpleImputer(strategy="median"))]),
                numeric_columns,
            )
        )
    if categorical_columns:
        transformers.append(
            (
                "categorical",
                Pipeline(
                    [
                        ("imputer", SimpleImputer(strategy="most_frequent")),
                        (
                            "encoder",
                            OneHotEncoder(handle_unknown="ignore"),
                        ),
                    ]
                ),
                categorical_columns,
            )
        )

    classifier = Pipeline(
        [
            ("preprocessor", ColumnTransformer(transformers=transformers)),
            (
                "classifier",
                RandomForestClassifier(
                    n_estimators=120,
                    class_weight="balanced_subsample",
                    random_state=42,
                    n_jobs=1,
                ),
            ),
        ]
    )

    try:
        x_train, x_test, y_train, y_test = train_test_split(
            features,
            labels,
            test_size=test_rows,
            random_state=42,
            stratify=labels,
        )
    except ValueError as error:
        raise ValueError(
            "The dataset is too small to create a stratified train/test split."
        ) from error
    classifier.fit(x_train, y_train)
    test_predictions = classifier.predict(x_test)

    matrix = confusion_matrix(y_test, test_predictions, labels=class_labels)
    result: dict[str, Any] = {
        "model": "Random Forest",
        "rows": len(frame),
        "features": len(feature_columns),
        "target_column": target_column,
        "classes": class_labels,
        "metrics": {
            "accuracy": float(accuracy_score(y_test, test_predictions)),
            "weighted_f1": float(
                f1_score(y_test, test_predictions, average="weighted", zero_division=0)
            ),
            "train_rows": len(x_train),
            "test_rows": len(x_test),
        },
        "confusion_matrix": matrix.tolist(),
        "feature_importance": _feature_importance(classifier, feature_columns),
    }

    if prediction is not None:
        result["prediction"] = _predict(
            classifier, prediction, feature_columns
        )
    return result


def _feature_importance(
    classifier: Pipeline, feature_columns: list[str]
) -> list[dict[str, Any]]:
    transformed_names = classifier.named_steps[
        "preprocessor"
    ].get_feature_names_out()
    importances = classifier.named_steps["classifier"].feature_importances_
    totals: defaultdict[str, float] = defaultdict(float)
    for name, importance in zip(transformed_names, importances):
        transformed_name = str(name)
        feature_name = transformed_name.split("__", 1)[-1]
        for column in sorted(feature_columns, key=len, reverse=True):
            if feature_name == column or feature_name.startswith(f"{column}_"):
                totals[column] += float(importance)
                break

    return [
        {"feature": feature, "importance": totals[feature]}
        for feature in sorted(feature_columns, key=lambda item: totals[item], reverse=True)
    ]


def _predict(
    classifier: Pipeline,
    values: dict[str, Any],
    feature_columns: list[str],
) -> dict[str, Any]:
    if not isinstance(values, dict):
        raise TypeError("Prediction input must be an object of feature values.")
    missing = [column for column in feature_columns if column not in values]
    if missing:
        raise ValueError(f"Provide a value for every feature; missing: {', '.join(missing)}.")

    sample = pd.DataFrame([{column: values[column] for column in feature_columns}])
    prediction = str(classifier.predict(sample)[0])
    probabilities = classifier.predict_proba(sample)[0]
    classes = classifier.named_steps["classifier"].classes_
    return {
        "label": prediction,
        "confidence": float(max(probabilities)),
        "probabilities": [
            {"label": str(label), "probability": float(probability)}
            for label, probability in zip(classes, probabilities)
        ],
    }
