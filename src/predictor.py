import json
import joblib
import pandas as pd

from src.feature_extraction import extract_url_features


from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = BASE_DIR / "models" / "phishguard_v2_xgboost.joblib"
FEATURE_PATH = BASE_DIR / "models" / "feature_names.joblib"
CONFIG_PATH = BASE_DIR / "models" / "model_config.json"

model = joblib.load(MODEL_PATH)
feature_names = joblib.load(FEATURE_PATH)

with open(CONFIG_PATH, "r") as f:
    config = json.load(f)


THRESHOLD = config["threshold"]


def predict_url(url):

    features = extract_url_features(url)

    input_df = pd.DataFrame(
        [features]
    )

    input_df = input_df[feature_names]

    probability_legitimate = model.predict_proba(
        input_df
    )[0][1]

    probability_phishing = 1 - probability_legitimate

    prediction = (
        0
        if probability_legitimate < THRESHOLD
        else 1
    )

    result = {
        "url": url,
        "prediction": (
            "phishing"
            if prediction == 0
            else "legitimate"
        ),
        "phishing_probability":
            round(float(probability_phishing), 4),
        "legitimate_probability":
            round(float(probability_legitimate), 4),
        "threshold": THRESHOLD
    }

    return result