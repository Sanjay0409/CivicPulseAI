
import pandas as pd
import joblib

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

# Locate dataset and trained model
BASE_DIR = Path(__file__).resolve().parent

DATASET_PATH = BASE_DIR / "datasets" / "priority_dataset.csv"
MODEL_PATH = BASE_DIR / "models" / "priority_model.pkl"

# Load dataset and model
data = pd.read_csv(DATASET_PATH)
model = joblib.load(MODEL_PATH)

# Prepare input features
X = (
    data["title"].fillna("") + " " +
    data["description"].fillna("") + " " +
    data["category"].fillna("")
)

y = data["priority"]

# Reproduce the original test split
_, X_test, _, y_test = train_test_split(
    X,
    y,
    test_size=0.25,
    random_state=42,
    stratify=y
)

# Generate predictions
predictions = model.predict(X_test)

# Evaluate performance
print("\nCIVICPULSE AI - ML MODEL EVALUATION")
print("=" * 45)

print(f"\nTest samples: {len(y_test)}")
print(f"Accuracy: {accuracy_score(y_test, predictions) * 100:.2f}%")

print("\nClassification Report:")
print(
    classification_report(
        y_test,
        predictions,
        zero_division=0
    )
)

print("\nConfusion Matrix:")
print(
    confusion_matrix(
        y_test,
        predictions,
        labels=["critical", "high", "medium", "low"]
    )
)

print("\nEvaluation completed successfully!")
