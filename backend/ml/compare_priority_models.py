
import pandas as pd

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report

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


original = pd.read_csv(ORIGINAL_DATASET)
improved = pd.read_csv(IMPROVED_DATASET)

# Split the improved dataset once, preserving row indices.
train_indices, test_indices = train_test_split(
    improved.index,
    test_size=0.25,
    random_state=42,
    stratify=improved["priority"]
)

train_data = improved.loc[train_indices]
test_data = improved.loc[test_indices]

# Baseline gets only original examples present in the training split.
baseline_train = train_data.loc[
    train_data.index < len(original)
]

def prepare_text(data):
    return (
        data["title"].fillna("") + " " +
        data["description"].fillna("") + " " +
        data["category"].fillna("")
    )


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

print("\nCIVICPULSE AI - FAIR MODEL COMPARISON")
print("=" * 55)

print("Original-only training samples:", len(baseline_train))
print("Improved training samples:", len(train_data))
print("Common testing samples:", len(test_data))

print("\nBASELINE MODEL")
print("-" * 55)
print(f"Accuracy: {baseline_accuracy * 100:.2f}%")
print(classification_report(
    y_test, baseline_predictions, zero_division=0
))

print("\nIMPROVED MODEL V2")
print("-" * 55)
print(f"Accuracy: {improved_accuracy * 100:.2f}%")
print(classification_report(
    y_test, improved_predictions, zero_division=0
))

print("\nCOMPARISON")
print("-" * 55)
print(
    f"Accuracy difference: "
    f"{(improved_accuracy - baseline_accuracy) * 100:+.2f} percentage points"
)
