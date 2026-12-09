
import sys
from pathlib import Path
import numpy as np
import sys
from pathlib import Path
import numpy as np

# Project root: ecg_patient_assistant
PROJECT_ROOT = Path(__file__).resolve().parent.parent

# Add project root for database imports
sys.path.insert(0, str(PROJECT_ROOT))

# Add sibling model folder for model imports
sys.path.insert(0, str(PROJECT_ROOT.parent / "model"))

from predict import predict_ecg
from database.db_tools import (
    get_patient_history,
    save_ecg_record
)


patient_id = "TEST001"

history = get_patient_history(patient_id)
record = history["ecg_records"][0]

signal = np.asarray(record["ecg_signal"], dtype=np.float32)

predictions = predict_ecg(signal)

ecg_id = save_ecg_record(
    patient_id=patient_id,
    signal=signal,
    predictions=predictions
)

print("Saved ECG record ID:", ecg_id)

updated_history = get_patient_history(patient_id)

print("Total ECG records:", len(updated_history["ecg_records"]))
print("Latest record ID:", updated_history["ecg_records"][0]["ecg_id"])
