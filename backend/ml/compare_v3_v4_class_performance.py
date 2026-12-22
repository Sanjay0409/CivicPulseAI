
import pandas as pd

from pathlib import Path
from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import make_scorer, precision_recall_fscore_support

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
    return X, data["priority"]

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

priorities = ["critical", "high", "medium", "low"]

def class_metric(priority, metric_index):
    def calculate(y_true, y_pred):
        precision, recall, f1, _ = precision_recall_fscore_support(
            y_true,
            y_pred,
            labels=priorities,
            zero_division=0
        )
        return [precision, recall, f1][metric_index][priorities.index(priority)]
    return make_scorer(calculate)

cv = StratifiedKFold(
    n_splits=5,
    shuffle=True,
    random_state=42
)

results = {}

for name, data in [("V3", v3), ("V4", v4)]:
    X, y = prepare_data(data)
    results[name] = {}

    for priority in priorities:
        results[name][priority] = {}

        for metric_name, metric_index in [
            ("precision", 0),
            ("recall", 1),
            ("f1", 2)
        ]:
            scores = cross_validate(
                create_model(),
                X,
                y,
                cv=cv,
                scoring=class_metric(priority, metric_index),
                n_jobs=-1
            )

            values = scores["test_score"]
            results[name][priority][metric_name] = values.mean() * 100

print("\nCIVICPULSE AI - CLASS-WISE V3 vs V4")
print("=" * 65)

for priority in priorities:
    print(f"\n{priority.upper()}")
    print("-" * 45)

    for metric in ["precision", "recall", "f1"]:
        v3_score = results["V3"][priority][metric]
        v4_score = results["V4"][priority][metric]

        print(
            f"{metric.capitalize():12} "
            f"V3: {v3_score:.2f}% | "
            f"V4: {v4_score:.2f}% | "
            f"Difference: {v4_score - v3_score:+.2f} pp"
        )

print("\nClass-wise comparison completed successfully!")
