
import joblib
from pathlib import Path


# Locate the trained ML model
BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "priority_model.pkl"

# Check whether the trained model exists
if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"Trained priority model not found at: {MODEL_PATH}. "
        "Please train the model first."
    )

# Load the trained model
model = joblib.load(MODEL_PATH)


def predict_priority(title: str, description: str, category: str) -> str:
    """
    Predict civic complaint priority using the trained ML model.
    """

    # Combine complaint information in the same format
    # used during model training
    combined_text = f"{title} {description} {category}"

    # Generate prediction
    prediction = model.predict([combined_text])[0]

    return str(prediction)
