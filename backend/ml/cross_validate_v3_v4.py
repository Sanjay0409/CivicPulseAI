
import pandas as pd

from pathlib import Path
from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression

BASE_DIR = Path(__file__).resolve().parent
DATASET_DIR = BASE_DIR / "datasets"

v3 = pd.read_csv(DATASET_DIR / "priority_dataset_v3.csv")
v4 = pd.read_csv(DATASET_DIR / "priority_dataset_v4.csv")

def prepare_data(data):
    X = (
        data["title"].fillna("") + " " +
        data["description"].fillna("") + " " +
        data["category"].fillna("")
    )
    y = data["priority"]
    return X, y

def create_model():
    return Pipeline([
        ("tfidf", TfidfVectorizer(
            lowercase=True,
            ngram_range=(1, 2)
        )),
        ("classifier", LogisticRegression(
            max_iter=1000,
            class_weight="balanced"
        ))
    ])

cv = StratifiedKFold(
    n_splits=5,
    shuffle=True,
    random_state=42
)

scoring = {
    "accuracy": "accuracy",
    "precision": "precision_macro",
    "recall": "recall_macro",
    "f1": "f1_macro"
}

results = {}

for name, data in [("V3", v3), ("V4", v4)]:
    X, y = prepare_data(data)

    scores = cross_validate(
        create_model(),
        X,
        y,
        cv=cv,
        scoring=scoring,
        n_jobs=-1
    )

    results[name] = scores

print("\nCIVICPULSE AI - V3 vs V4 CROSS-VALIDATION")
print("=" * 55)

for metric in scoring:
    print(f"\n{metric.upper()}")

    for name in ["V3", "V4"]:
        values = results[name][f"test_{metric}"]

        print(
            f"{name}: "
            f"{values.mean() * 100:.2f}% "
            f"+/- {values.std() * 100:.2f}%"
        )

    improvement = (
        results["V4"][f"test_{metric}"].mean()
        - results["V3"][f"test_{metric}"].mean()
    ) * 100

    print(f"V4 improvement: {improvement:+.2f} percentage points")

print("\nCross-validation completed successfully!")
