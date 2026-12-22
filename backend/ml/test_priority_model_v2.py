
import joblib
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "models" / "priority_model_v2.pkl"

model = joblib.load(MODEL_PATH)

test_complaints = [
    {
        "title": "Exposed electrical wires near school",
        "description": "Several electrical wires are hanging loose from a damaged streetlight pole near a school entrance. Children and pedestrians are at serious risk of electrocution.",
        "category": "streetlight",
        "expected": "critical"
    },
    {
        "title": "Multiple streetlights not working",
        "description": "Several streetlights along the main road have stopped functioning, making the area poorly lit at night.",
        "category": "streetlight",
        "expected": "high"
    },
    {
        "title": "Single streetlight flickering",
        "description": "One streetlight near the residential park is flickering occasionally but still provides some illumination.",
        "category": "streetlight",
        "expected": "medium"
    },
    {
        "title": "Minor damage to lamp post paint",
        "description": "The paint on a streetlight pole is peeling. The light is functioning normally and there is no immediate safety concern.",
        "category": "streetlight",
        "expected": "low"
    },
    {
        "title": "Major water pipeline burst",
        "description": "A major underground water pipeline has burst, flooding the road and surrounding houses with a large volume of water.",
        "category": "water_leakage",
        "expected": "critical"
    },
    {
        "title": "Small water leak near roadside",
        "description": "A small amount of water is leaking from a roadside pipe joint. The leak is limited and has not affected nearby properties.",
        "category": "water_leakage",
        "expected": "medium"
    },
    {
        "title": "Garbage accumulation near market",
        "description": "Large quantities of garbage have accumulated near the public market, attracting stray animals and creating an unhygienic environment.",
        "category": "garbage",
        "expected": "high"
    },
    {
        "title": "One damaged waste bin",
        "description": "A small public waste bin has a broken lid but is still usable. There is no significant waste accumulation.",
        "category": "garbage",
        "expected": "low"
    },
    {
        "title": "Road completely blocked by sinkhole",
        "description": "A large sinkhole has developed in the middle of a busy road, making it unsafe for vehicles and pedestrians.",
        "category": "road_damage",
        "expected": "critical"
    },
    {
        "title": "Minor pavement crack",
        "description": "A small crack has appeared on the edge of a footpath. Pedestrians can still use the footpath safely.",
        "category": "road_damage",
        "expected": "low"
    },
    {
        "title": "Severe drainage overflow",
        "description": "A blocked drainage system is causing sewage water to overflow onto the street near residential buildings.",
        "category": "drainage",
        "expected": "high"
    },
    {
        "title": "Small amount of silt in drain",
        "description": "Some silt has accumulated inside a roadside drain, but water is still flowing and there is no overflow.",
        "category": "drainage",
        "expected": "low"
    }
]

correct = 0

print("\nCIVICPULSE AI - MODEL V2 UNSEEN COMPLAINT TEST")
print("=" * 65)

for index, complaint in enumerate(test_complaints, start=1):

    text = (
        f"{complaint['title']} "
        f"{complaint['description']} "
        f"{complaint['category']}"
    )

    predicted = str(model.predict([text])[0])
    expected = complaint["expected"]

    is_correct = predicted == expected

    if is_correct:
        correct += 1

    print(f"\nTest {index}: {complaint['title']}")
    print(f"Expected:  {expected}")
    print(f"Predicted: {predicted}")
    print(f"Result:    {'PASS' if is_correct else 'MISMATCH'}")

print("\n" + "=" * 65)
print(f"Correct predictions: {correct}/{len(test_complaints)}")
print(f"Accuracy: {correct / len(test_complaints) * 100:.2f}%")
