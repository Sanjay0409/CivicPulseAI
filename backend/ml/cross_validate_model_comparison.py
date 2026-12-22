
import pandas as pd
import numpy as np

from pathlib import Path
from sklearn.model_selection import StratifiedKFold
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score

BASE_DIR = Path(__file__).resolve().parent

ORIGINAL_DATASET = BASE_DIR / "datasets" / "priority_dataset.csv"
IMPROVED_DATASET = BASE_DIR / "datasets" / "priority_dataset_v2.csv"


def build_model():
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


def prepare_text(data):
    return (
        data["title"].fillna("") + " " +
        data["description"].fillna("") + " " +
        data["category"].fillna("")
    )


original = pd.read_csv(ORIGINAL_DATASET)
improved = pd.read_csv(IMPROVED_DATASET)

X = prepare_text(improved)
y = improved["priority"]

cv = StratifiedKFold(
    n_splits=5,
    shuffle=True,
    random_state=42
)

baseline_accuracies = []
improved_accuracies = []
baseline_f1_scores = []
improved_f1_scores = []

for fold, (train_idx, test_idx) in enumerate(cv.split(X, y), start=1):

    train_data = improved.iloc[train_idx]
    test_data = improved.iloc[test_idx]

    # Baseline trains only on original examples in this fold.
    baseline_train = train_data.loc[
        train_data.index < len(original)
    ]

    X_baseline = prepare_text(baseline_train)
    y_baseline = baseline_train["priority"]

    X_improved = prepare_text(train_data)
    y_improved = train_data["priority"]

    X_test = prepare_text(test_data)
    y_test = test_data["priority"]

    baseline_model = build_model()
    improved_model = build_model()

    baseline_model.fit(X_baseline, y_baseline)
    improved_model.fit(X_improved, y_improved)

    baseline_predictions = baseline_model.predict(X_test)
    improved_predictions = improved_model.predict(X_test)

    baseline_accuracy = accuracy_score(y_test, baseline_predictions)
    improved_accuracy = accuracy_score(y_test, improved_predictions)

    baseline_f1 = f1_score(
        y_test, baseline_predictions,
        average="macro", zero_division=0
    )
    improved_f1 = f1_score(
        y_test, improved_predictions,
        average="macro", zero_division=0
    )

    baseline_accuracies.append(baseline_accuracy)
    improved_accuracies.append(improved_accuracy)

    baseline_f1_scores.append(baseline_f1)
    improved_f1_scores.append(improved_f1)

    print(f"\nFold {fold}")
    print(f"Baseline accuracy: {baseline_accuracy * 100:.2f}%")
    print(f"V2 accuracy:       {improved_accuracy * 100:.2f}%")
    print(f"Baseline macro F1: {baseline_f1:.4f}")
    print(f"V2 macro F1:       {improved_f1:.4f}")


print("\n" + "=" * 55)
print("5-FOLD CROSS-VALIDATION SUMMARY")
print("=" * 55)

print(
    f"Baseline accuracy: "
    f"{np.mean(baseline_accuracies) * 100:.2f}% "
    f"+/- {np.std(baseline_accuracies) * 100:.2f}%"
)

print(
    f"V2 accuracy:       "
    f"{np.mean(improved_accuracies) * 100:.2f}% "
    f"+/- {np.std(improved_accuracies) * 100:.2f}%"
)

print(
    f"Baseline macro F1: "
    f"{np.mean(baseline_f1_scores):.4f}"
)

print(
    f"V2 macro F1:       "
    f"{np.mean(improved_f1_scores):.4f}"
)

print(
    f"\nAverage accuracy improvement: "
    f"{(np.mean(improved_accuracies) - np.mean(baseline_accuracies)) * 100:+.2f} percentage points"
)
