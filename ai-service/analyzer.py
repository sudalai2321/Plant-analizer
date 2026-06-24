"""Computer-vision leaf disease analyzer — detects spots, discoloration, and lesions."""

from __future__ import annotations

import numpy as np
from PIL import Image

DISEASE_LABELS = [
    "Early Blight",
    "Healthy",
    "Late Blight",
    "Leaf Mold",
    "Septoria Leaf Spot",
    "Bacterial Spot",
]


def analyze_leaf(image: Image.Image) -> dict:
    """Analyze a leaf photo and return disease prediction with visual evidence."""
    rgb = np.asarray(image.convert("RGB"), dtype=np.float32) / 255.0
    h, w = rgb.shape[:2]
    if max(h, w) > 640:
        scale = 640 / max(h, w)
        rgb = np.asarray(
            image.convert("RGB").resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS),
            dtype=np.float32,
        ) / 255.0
        h, w = rgb.shape[:2]

    red, green, blue = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    brightness = rgb.mean(axis=2)

    # Mask out non-leaf background (blue sky/cloth, white, dark)
    is_blue_bg = (blue > 0.42) & (blue > red + 0.08) & (blue > green + 0.04)
    is_white_bg = brightness > 0.88
    is_dark_bg = brightness < 0.12

    # Leaf tissue: green, yellow-green, or chlorotic yellow on leaf
    is_green_leaf = (green > red * 0.85) & (green > blue * 0.9) & (brightness > 0.15)
    is_yellow_leaf = (
        (red + green) / 2 > blue + 0.06
    ) & (brightness > 0.2) & (green > 0.25) & (red > 0.3)
    is_brown_tissue = (red > 0.28) & (green < red * 0.85) & (blue < green * 0.95) & (brightness < 0.65)

    leaf_mask = (is_green_leaf | is_yellow_leaf | is_brown_tissue) & ~is_blue_bg & ~is_white_bg & ~is_dark_bg

    # If mask is too small, use center crop (user likely framed leaf in center)
    if leaf_mask.sum() < h * w * 0.05:
        margin_y, margin_x = int(h * 0.1), int(w * 0.1)
        leaf_mask = np.zeros((h, w), dtype=bool)
        leaf_mask[margin_y : h - margin_y, margin_x : w - margin_x] = True

    leaf_pixels = int(leaf_mask.sum())
    if leaf_pixels < 100:
        return _fallback_uncertain("Could not isolate leaf in photo")

    # --- Spot / lesion detection (within leaf only) ---
    # Dark brown/black spots: low brightness, reddish-brown
    spot_mask = (
        leaf_mask
        & (brightness < 0.42)
        & (red > 0.18)
        & (red > blue + 0.05)
        & (green < red * 0.95)
    )

    # Yellow chlorosis (discoloration)
    yellow_mask = leaf_mask & is_yellow_leaf & ~spot_mask & (green < red * 1.05)

    spot_ratio = float(spot_mask.sum()) / leaf_pixels
    yellow_ratio = float(yellow_mask.sum()) / leaf_pixels
    green_ratio = float((leaf_mask & is_green_leaf & ~spot_mask).sum()) / leaf_pixels

    # Count connected spot clusters using simple grid labeling
    spot_count, avg_spot_size = _count_spots(spot_mask)

    # Large dark patches (late blight style)
    large_dark_ratio = float(_large_patch_ratio(spot_mask)) 

    # Water-soaked look: dark + low saturation variance in patches
    dark_watery = float(
        np.mean((leaf_mask & (brightness < 0.35) & (green > 0.15) & (blue > 0.1)).sum()) / leaf_pixels
    )

    # Fuzzy mold signal: yellow-green mottling with moderate uniformity
    mold_signal = float(yellow_ratio * (1 - spot_ratio) * (1.2 if green_ratio < 0.5 else 0.8))

    signals = []
    if spot_count >= 3 or spot_ratio > 0.02:
        signals.append(f"{spot_count} dark spots detected on leaf ({spot_ratio * 100:.1f}% area)")
    if yellow_ratio > 0.15:
        signals.append(f"Yellow discoloration on {yellow_ratio * 100:.0f}% of leaf")
    if green_ratio > 0.55 and spot_ratio < 0.01:
        signals.append("Leaf is mostly green with no significant spots")

    # --- Rule-based classification (tuned for tomato diseases) ---
    scores = np.zeros(len(DISEASE_LABELS), dtype=np.float64)

    # Septoria: many small spots, yellow halos
    if spot_count >= 12 or (spot_count >= 6 and spot_ratio > 0.04):
        scores[4] += 3.5 + spot_count * 0.15 + spot_ratio * 20
    if spot_count >= 8 and yellow_ratio > 0.1 and avg_spot_size < 80:
        scores[4] += 2.0

    # Early blight: moderate spots, brown, concentric tendency (medium spots)
    if 4 <= spot_count <= 30 and spot_ratio > 0.025:
        scores[0] += 2.5 + spot_ratio * 15
    if spot_ratio > 0.05 and yellow_ratio > 0.12:
        scores[0] += 1.8

    # Late blight: large dark water-soaked patches
    if large_dark_ratio > 0.08 or dark_watery > 0.12:
        scores[2] += 3.0 + large_dark_ratio * 20
    if spot_ratio > 0.15 and dark_watery > 0.08:
        scores[2] += 2.0

    # Leaf mold: yellow patches, fewer distinct spots, humid look
    if yellow_ratio > 0.25 and spot_ratio < 0.06 and mold_signal > 0.12:
        scores[3] += 2.5 + mold_signal * 8
    if yellow_ratio > 0.35 and spot_count < 8:
        scores[3] += 1.5

    # Bacterial spot: small dark spots, sometimes with yellow edge, angular
    if 5 <= spot_count <= 20 and 0.02 < spot_ratio < 0.08 and yellow_ratio > 0.08:
        scores[5] += 2.0 + spot_count * 0.08

    # Healthy: mostly green, very few spots
    if green_ratio > 0.5 and spot_ratio < 0.008 and spot_count <= 2 and yellow_ratio < 0.12:
        scores[1] += 4.0 + green_ratio * 2
    elif green_ratio > 0.65 and spot_count <= 1:
        scores[1] += 3.0

    # Strong override: visible disease → never classify as healthy
    disease_evidence = spot_count >= 4 or spot_ratio > 0.015 or yellow_ratio > 0.2
    if disease_evidence:
        scores[1] *= 0.05  # suppress Healthy

    if scores.max() < 0.5:
        # Default to most likely disease if spots visible
        if spot_count >= 4:
            scores[4] += 2.0  # Septoria default for spotted leaves
        elif yellow_ratio > 0.2:
            scores[3] += 1.5
        else:
            return _fallback_uncertain("Leaf visible but pattern unclear — retake closer photo")

    probabilities = _softmax(scores)
    best_idx = int(np.argmax(probabilities))
    prediction = DISEASE_LABELS[best_idx]
    confidence = float(probabilities[best_idx])

    # Boost confidence when multiple visual signals agree
    if disease_evidence and prediction != "Healthy":
        visual_boost = min(0.25, spot_ratio * 2 + spot_count * 0.01 + yellow_ratio * 0.3)
        confidence = min(0.96, confidence + visual_boost)

    # Minimum confidence floor when clear spots found
    if spot_count >= 8 and prediction != "Healthy":
        confidence = max(confidence, 0.78)
    elif spot_count >= 4 and prediction != "Healthy":
        confidence = max(confidence, 0.68)

    return {
        "prediction": prediction,
        "confidence": round(confidence, 4),
        "probabilities": {label: round(float(probabilities[i]), 4) for i, label in enumerate(DISEASE_LABELS)},
        "visualEvidence": {
            "spotCount": spot_count,
            "spotAreaPercent": round(spot_ratio * 100, 1),
            "yellowPercent": round(yellow_ratio * 100, 1),
            "greenPercent": round(green_ratio * 100, 1),
            "signals": signals,
            "diseaseLikely": disease_evidence,
        },
    }


def _count_spots(spot_mask: np.ndarray) -> tuple[int, float]:
    """Count spot clusters via flood-fill on downsampled mask."""
    if not spot_mask.any():
        return 0, 0.0

    # Downsample for faster labeling
    step = max(1, spot_mask.shape[0] // 128)
    small = spot_mask[::step, ::step]
    visited = np.zeros_like(small, dtype=bool)
    count = 0
    sizes = []

    for y in range(small.shape[0]):
        for x in range(small.shape[1]):
            if small[y, x] and not visited[y, x]:
                size = _flood_fill(small, visited, y, x)
                if size >= 2:  # ignore single-pixel noise
                    count += 1
                    sizes.append(size)

    avg_size = float(np.mean(sizes)) if sizes else 0.0
    return count, avg_size


def _flood_fill(mask: np.ndarray, visited: np.ndarray, start_y: int, start_x: int) -> int:
    h, w = mask.shape
    stack = [(start_y, start_x)]
    visited[start_y, start_x] = True
    size = 0

    while stack:
        y, x = stack.pop()
        size += 1
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not visited[ny, nx]:
                visited[ny, nx] = True
                stack.append((ny, nx))
    return size


def _large_patch_ratio(spot_mask: np.ndarray) -> float:
    """Fraction of leaf covered by large connected dark regions."""
    if not spot_mask.any():
        return 0.0
    step = max(1, spot_mask.shape[0] // 128)
    small = spot_mask[::step, ::step]
    visited = np.zeros_like(small, dtype=bool)
    total = small.shape[0] * small.shape[1]
    large_area = 0

    for y in range(small.shape[0]):
        for x in range(small.shape[1]):
            if small[y, x] and not visited[y, x]:
                size = _flood_fill(small, visited, y, x)
                if size > 40:
                    large_area += size
    return large_area / total if total else 0.0


def _softmax(values: np.ndarray) -> np.ndarray:
    shifted = values - np.max(values)
    exp = np.exp(shifted)
    return exp / exp.sum()


def _fallback_uncertain(message: str) -> dict:
    probs = _softmax(np.array([1.0, 1.0, 1.0, 1.0, 1.0, 1.0]))
    return {
        "prediction": "Uncertain",
        "confidence": round(float(probs.max()), 4),
        "probabilities": {label: round(float(probs[i]), 4) for i, label in enumerate(DISEASE_LABELS)},
        "visualEvidence": {"spotCount": 0, "spotAreaPercent": 0, "yellowPercent": 0, "greenPercent": 0, "signals": [message], "diseaseLikely": False},
        "uncertain": True,
        "uncertainMessage": message,
    }
