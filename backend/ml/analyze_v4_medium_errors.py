
import pandas as pd
import joblib

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.metrics import confusion_matrix, classification_report

BASE_DIR = Path(__file__).resolve().parent

DATASET_PATH = BASE_DIR / "datasets" / "priority_dataset_v4.csv"
MODEL_PATH = BASE_DIR / "models" / "priority_model_v4.pkl"

data = pd.read_csv(DATASET_PATH)

X = (
    data["title"].fillna("") + " " +
    data["description"].fillna("") + " " +
    data["category"].fillna("")
)

y = data["priority"]

_, X_test, _, y_test = train_test_split(
    X,
    y,
    test_size=0.25,
    random_state=42,
    stratify=y
)

model = joblib.load(MODEL_PATH)

predictions = model.predict(X_test)

results = pd.DataFrame({
    "title": data.loc[X_test.index, "title"].values,
    "category": data.loc[X_test.index, "category"].values,
    "expected": y_test.values,
    "predicted": predictions
})

medium_errors = results[
    (results["expected"] == "medium") &
    (results["predicted"] != "medium")
]

print("\nV4 - MEDIUM PRIORITY MISCLASSIFICATIONS")
print("=" * 65)

if medium_errors.empty:
    print("No Medium-priority errors found.")
else:
    print(medium_errors.to_string(index=False))

print("\nConfusion Matrix:")
print(confusion_matrix(
    y_test,
    predictions,
    labels=["critical", "high", "medium", "low"]
))

print("\nClassification Report:")
print(classification_report(
    y_test,
    predictions,
    zero_division=0
))
