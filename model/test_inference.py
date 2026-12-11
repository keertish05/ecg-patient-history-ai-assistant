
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

sub_parent = [2, 0, 0, 0, 2, 0, 4, 4, 4, 0, 0, 1,
              2, 1, 3, 4, 2, 1, 1, 1, 4, 0, 0]

model = ECGNetV2(sub_parent=sub_parent)

model.load_state_dict(bundle["model_state_dict"], strict=True)
model.eval()

print("Model loaded successfully!")

print("Parameters:", sum(p.numel() for p in model.parameters()))
print("Superclass thresholds:", bundle["super_threshold"].shape)
print("Subclass thresholds:", bundle["sub_threshold"].shape)
