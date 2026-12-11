
import torch
import numpy as np
from pathlib import Path

from ecg_v2 import ECGNetV2

MODEL_DIR = Path(__file__).resolve().parent

bundle = torch.load(
    MODEL_DIR / "ecg_model_bundle_v2.pth",
    map_location="cpu",
    weights_only=False
)

SUPER_CLASSES = bundle["super_classes"]
SUB_CLASSES = bundle["sub_classes"]

SUB_PARENT = [
    2, 0, 0, 0, 2, 0, 4, 4, 4, 0, 0, 1,
    2, 1, 3, 4, 2, 1, 1, 1, 4, 0, 0
]

model = ECGNetV2(sub_parent=SUB_PARENT)

model.load_state_dict(bundle["model_state_dict"], strict=True)
model.eval()

LEAD_MEAN = np.asarray(bundle["lead_mean"]).reshape(12, 1)
LEAD_STD = np.asarray(bundle["lead_std"]).reshape(12, 1)

SUPER_THRESHOLD = np.asarray(bundle["super_threshold"])
SUB_THRESHOLD = np.asarray(bundle["sub_threshold"])



def predict_ecg(signal):
    """
    Accepts ECG signal in:
    (1000, 12), (12, 1000),
    (1, 1000, 12), or (1, 12, 1000).
    """

    signal = np.asarray(signal, dtype=np.float32)

    # Remove unnecessary singleton dimensions
    signal = np.squeeze(signal)

    if signal.shape == (1000, 12):
        signal = signal.T

    elif signal.shape == (12, 1000):
        pass

    else:
        raise ValueError(
            f"Unexpected ECG shape after squeeze: {signal.shape}"
        )

    # Apply training normalization
    signal = (signal - LEAD_MEAN) / (LEAD_STD + 1e-8)

    # Add exactly one batch dimension
    x = torch.tensor(signal, dtype=torch.float32).unsqueeze(0)

    print("Model input shape:", tuple(x.shape))

    with torch.no_grad():
        sup_logits, sub_logits = model(x)

        sup_probs = torch.sigmoid(sup_logits).numpy()[0]
        sub_probs = torch.sigmoid(sub_logits).numpy()[0]

    sup_predictions = [
        {
            "class": label,
            "probability": float(prob),
            "predicted": bool(prob >= threshold)
        }
        for label, prob, threshold in zip(
            SUPER_CLASSES, sup_probs, SUPER_THRESHOLD
        )
    ]

    sub_predictions = [
        {
            "class": label,
            "probability": float(prob),
            "predicted": bool(prob >= threshold)
        }
        for label, prob, threshold in zip(
            SUB_CLASSES, sub_probs, SUB_THRESHOLD
        )
    ]

    return {
        "superclass": sup_predictions,
        "subclass": sub_predictions
    }
