import sys
from pathlib import Path

import numpy as np

PROJECT_ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(PROJECT_ROOT.parent / "model"))

from predict import predict_ecg
from database.db_tools import get_patient_history

history = get_patient_history("TEST001")

record = history["ecg_records"][0]

signal = np.asarray(record["ecg_signal"], dtype=np.float32)

print("Signal shape:", signal.shape)

result = predict_ecg(signal)

print("\nSUPERCLASS PREDICTIONS")
for item in result["superclass"]:
    print(item)

print("\nSUBCLASS PREDICTIONS")
for item in result["subclass"]:
    print(item)