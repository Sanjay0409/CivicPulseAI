import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATASET_DIR = BASE_DIR / "datasets"

v3_path = DATASET_DIR / "priority_dataset_v3.csv"
new_path = DATASET_DIR / "drainage_boundary_examples.csv"
v4_path = DATASET_DIR / "priority_dataset_v4.csv"

v3 = pd.read_csv(v3_path)
new_examples = pd.read_csv(new_path)

v4 = pd.concat([v3, new_examples], ignore_index=True)

v4.to_csv(v4_path, index=False)

print("CIVICPULSE AI - DATASET V4")
print("=" * 40)
print("V3 samples:", len(v3))
print("New examples:", len(new_examples))
print("V4 samples:", len(v4))

print("\nPriority distribution:")
print(v4["priority"].value_counts())

print("\nCategory distribution:")
print(v4["category"].value_counts())

print("\nMissing values:")
print(v4.isnull().sum())

print("\nDuplicate rows:", v4.duplicated().sum())
print("\nV4 dataset saved successfully!")