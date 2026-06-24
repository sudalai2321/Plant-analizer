from __future__ import annotations

import io
import json
import os
from pathlib import Path

import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError

from analyzer import DISEASE_LABELS, analyze_leaf
from guidance import DISEASE_GUIDANCE, NUTRIENT_GUIDANCE

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "model"
MODEL_PATH = Path(os.getenv("MODEL_PATH", MODEL_DIR / "plant_disease.keras"))
LABELS_PATH = Path(os.getenv("LABELS_PATH", MODEL_DIR / "labels.json"))
MAX_IMAGE_BYTES = 8 * 1024 * 1024

app = FastAPI(title="KrishiMitra AI Service", version="3.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

model = None
labels = DISEASE_LABELS
model_error = None


def load_optional_model() -> None:
    global model, labels, model_error
    if not MODEL_PATH.exists():
        model_error = "Using computer-vision disease analyzer (train CNN for even higher accuracy)"
        return

    try:
        from tensorflow import keras

        model = keras.models.load_model(MODEL_PATH)
        if LABELS_PATH.exists():
            labels = json.loads(LABELS_PATH.read_text(encoding="utf-8"))
        model_error = None
    except Exception as exc:
        model = None
        model_error = f"Could not load CNN model: {exc}. Using CV analyzer."


load_optional_model()


@app.get("/health")
def health() -> dict:
    return {
        "status": "ok",
        "service": "krishimitra-ai",
        "modelMode": "trained" if model is not None else "cv-analyzer",
        "modelMessage": model_error,
        "features": ["spot_detection", "disease", "nutrient", "bilingual_guidance"],
        "diseases": DISEASE_LABELS,
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)) -> dict:
    if file.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=400, detail="Upload a JPG, PNG, or WebP image")

    content = await file.read(MAX_IMAGE_BYTES + 1)
    if len(content) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Image must be smaller than 8 MB")

    try:
        image = Image.open(io.BytesIO(content)).convert("RGB")
    except (UnidentifiedImageError, OSError) as exc:
        raise HTTPException(status_code=400, detail="The uploaded file is not a valid image") from exc

    if image.width < 64 or image.height < 64:
        raise HTTPException(status_code=400, detail="Image is too small; use at least 64 x 64 pixels")

    cv_result = analyze_leaf(image)

    if model is not None:
        cnn_probs = trained_predict(image)
        # Blend CNN with CV when CV finds strong spot evidence
        if cv_result["visualEvidence"].get("diseaseLikely"):
            prediction = cv_result["prediction"]
            confidence = max(cv_result["confidence"], float(np.max(cnn_probs)))
            probabilities = cv_result["probabilities"]
            mode = "trained+cv"
        else:
            best = int(np.argmax(cnn_probs))
            prediction = labels[best] if best < len(labels) else labels[0]
            confidence = round(float(cnn_probs[best]), 4)
            probabilities = {labels[i]: round(float(cnn_probs[i]), 4) for i in range(min(len(labels), len(cnn_probs)))}
            mode = "trained"
    else:
        prediction = cv_result["prediction"]
        confidence = cv_result["confidence"]
        probabilities = cv_result["probabilities"]
        mode = "cv-analyzer"

    nutrient = analyze_nutrients(image, cv_result["visualEvidence"])
    disease_guide = DISEASE_GUIDANCE.get(prediction, DISEASE_GUIDANCE.get("Uncertain", DISEASE_GUIDANCE["Healthy"]))
    nutrient_guide = NUTRIENT_GUIDANCE.get(nutrient["issue"], NUTRIENT_GUIDANCE["None detected"])

    return {
        "prediction": prediction,
        "confidence": confidence,
        "probabilities": probabilities,
        "modelMode": mode,
        "visualEvidence": cv_result["visualEvidence"],
        "nutrientIssue": nutrient["issue"],
        "nutrientConfidence": nutrient["confidence"],
        "nutrientSignals": nutrient["signals"],
        "guidance": {
            "summary": disease_guide["summary"],
            "summaryHi": disease_guide["summary_hi"],
            "actions": disease_guide["actions"],
            "actionsHi": disease_guide["actions_hi"],
            "prevention": disease_guide["prevention"],
            "preventionHi": disease_guide["prevention_hi"],
            "nutrient": {
                "title": nutrient_guide["title"],
                "titleHi": nutrient_guide["title_hi"],
                "message": nutrient_guide["message"],
                "messageHi": nutrient_guide["message_hi"],
                "fix": nutrient_guide["fix"],
                "fixHi": nutrient_guide["fix_hi"],
            },
        },
        "disclaimer": "Screening result only. Confirm pesticide and fertilizer decisions with your local Krishi Kendra.",
        "disclaimerHi": "यह जांच के लिए है। दवा/खाद से पहले कृषि केंद्र से सलाह लें।",
    }


def trained_predict(image: Image.Image) -> np.ndarray:
    resized = image.resize((224, 224))
    batch = np.expand_dims(np.asarray(resized, dtype=np.float32), axis=0)
    batch = (batch / 127.5) - 1.0
    result = np.asarray(model.predict(batch, verbose=0)[0], dtype=np.float64)
    if not np.isclose(result.sum(), 1.0, atol=0.01):
        shifted = result - np.max(result)
        exp = np.exp(shifted)
        result = exp / exp.sum()
    return result


def analyze_nutrients(image: Image.Image, visual: dict) -> dict:
    """Detect nutrient issues — only when yellowing is NOT from disease spots."""
    arr = np.asarray(image.resize((160, 160)), dtype=np.float32) / 255.0
    red, green, blue = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    yellow_score = float(np.mean((red + green) / 2 - blue))
    edge = np.concatenate([arr[0], arr[-1], arr[:, 0], arr[:, -1]])
    edge_brown = float(np.mean(edge[:, 0] - edge[:, 2]))
    low_green = float(np.mean(green < 0.35))

    spot_count = visual.get("spotCount", 0)
    yellow_pct = visual.get("yellowPercent", 0)

    signals = []
    issues = []

    # If many spots, yellowing is likely disease not nutrient
    if spot_count >= 4:
        return {
            "issue": "None detected",
            "confidence": 0.75,
            "signals": ["Yellowing likely caused by disease spots, not nutrient deficiency"],
        }

    if yellow_pct > 25 or yellow_score > 0.08 or low_green > 0.3:
        issues.append(("Nitrogen deficiency", 0.6 + yellow_score * 2 + low_green * 0.3))
        signals.append("Yellow or pale leaves detected")

    if edge_brown > 0.06:
        issues.append(("Potassium deficiency", 0.55 + edge_brown * 3))
        signals.append("Brown or burnt leaf edges")

    if len(issues) >= 2:
        return {
            "issue": "Multiple deficiencies",
            "confidence": round(min(0.85, sum(s for _, s in issues) / len(issues)), 3),
            "signals": signals,
        }

    if issues:
        name, score = max(issues, key=lambda x: x[1])
        return {"issue": name, "confidence": round(min(0.9, score), 3), "signals": signals}

    return {"issue": "None detected", "confidence": 0.72, "signals": ["No separate nutrient issue detected"]}


def softmax(values: np.ndarray) -> np.ndarray:
    shifted = values - np.max(values)
    exponentials = np.exp(shifted)
    return exponentials / exponentials.sum()
