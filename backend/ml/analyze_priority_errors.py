
import pandas as pd
import joblib

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "datasets" / "priority_dataset.csv"
MODEL_PATH = BASE_DIR / "models" / "priority_model.pkl"

data = pd.read_csv(DATASET_PATH)
model = joblib.load(MODEL_PATH)

X = (
    data["title"].fillna("") + " " +
    data["description"].fillna("") + " " +
    data["category"].fillna("")
)

y = data["priority"]

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.25,
    random_state=42,
    stratify=y
)

predictions = model.predict(X_test)

results = data.loc[X_test.index, [
    "title",
    "description",
    "category"
]].copy()

results["actual_priority"] = y_test
results["predicted_priority"] = predictions

errors = results[
    results["actual_priority"] != results["predicted_priority"]
]

print("\nCIVICPULSE AI - ML ERROR ANALYSIS")
print("=" * 55)

print(f"\nTest samples: {len(y_test)}")
print(f"Correct predictions: {len(y_test) - len(errors)}")
print(f"Incorrect predictions: {len(errors)}")
print(f"Accuracy: {accuracy_score(y_test, predictions) * 100:.2f}%")

print("\nMISCLASSIFIED COMPLAINTS")
print("-" * 55)

if errors.empty:
    print("No incorrect predictions found!")
else:
    for _, row in errors.iterrows():
        print(f"\nTitle: {row['title']}")
        print(f"Category: {row['category']}")
        print(f"Description: {row['description']}")
        print(f"Actual Priority: {row['actual_priority']}")
        print(f"Predicted Priority: {row['predicted_priority']}")

print("\nError analysis completed!")
