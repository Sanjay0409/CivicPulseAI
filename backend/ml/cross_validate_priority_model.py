
import pandas as pd
from pathlib import Path

from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression

BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "datasets" / "priority_dataset.csv"

data = pd.read_csv(DATASET_PATH)

X = (
    data["title"].fillna("") + " " +
    data["description"].fillna("") + " " +
    data["category"].fillna("")
)

y = data["priority"]

model = Pipeline([
    ("tfidf", TfidfVectorizer(lowercase=True, ngram_range=(1, 2))),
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

scoring = ["accuracy", "precision_macro", "recall_macro", "f1_macro"]

results = cross_validate(
    model,
    X,
    y,
    cv=cv,
    scoring=scoring
)

print("\nCIVICPULSE AI - 5-FOLD CROSS-VALIDATION")
print("=" * 50)

for metric in scoring:
    scores = results[f"test_{metric}"]
    print(
        f"{metric}: "
        f"{scores.mean() * 100:.2f}% "
        f"(+/- {scores.std() * 100:.2f}%)"
    )

print("\nCross-validation completed successfully!")
