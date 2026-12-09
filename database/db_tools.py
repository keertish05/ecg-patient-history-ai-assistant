
import sqlite3
import json
from pathlib import Path
import numpy as np
from datetime import datetime

DB_PATH = Path(__file__).resolve().parent.parent / "data" / "patient_records.db"


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def get_patient_history(patient_id):
    """
    Retrieve patient details, previous ECG predictions,
    and clinical notes using the patient ID.
    """

    conn = get_connection()
    cursor = conn.cursor()

    try:
        # 1. Patient details
        cursor.execute(
            "SELECT * FROM patients WHERE patient_id = ?",
            (patient_id,)
        )
        patient = cursor.fetchone()

        if not patient:
            return {"error": f"No patient found with ID {patient_id}"}

        patient = dict(patient)

        # 2. ECG records
        cursor.execute("""
            SELECT ecg_id, recording_date, ecg_signal,
                   superclass_predictions,
                   subclass_predictions
            FROM ecg_records
            WHERE patient_id = ?
            ORDER BY recording_date DESC
        """, (patient_id,))

        ecg_records = []

        for row in cursor.fetchall():
            record = dict(row)

            # Decode stored ECG signal
            record["ecg_signal"] = (
                json.loads(record["ecg_signal"])
                if record["ecg_signal"] else None
            )

            record["superclass_predictions"] = (
                json.loads(record["superclass_predictions"])
                if record["superclass_predictions"] else []
            )

            record["subclass_predictions"] = (
                json.loads(record["subclass_predictions"])
                if record["subclass_predictions"] else []
            )

            ecg_records.append(record)

        # 3. Clinical notes
        cursor.execute("""
            SELECT note_id, note_date, note_type, note_text
            FROM clinical_notes
            WHERE patient_id = ?
            ORDER BY note_date DESC
        """, (patient_id,))

        clinical_notes = [
            dict(row) for row in cursor.fetchall()
        ]

        # 4. Return complete patient history
        return {
            "patient": patient,
            "ecg_records": ecg_records,
            "clinical_notes": clinical_notes
        }

    finally:
        conn.close()


def get_all_patient_ids():
    """Return IDs of all registered patients."""

    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("SELECT patient_id FROM patients")
        return [row["patient_id"] for row in cursor.fetchall()]

    finally:
        conn.close()

def save_ecg_record(patient_id, signal, predictions, recording_date=None):
    """
    Save an ECG signal and its model predictions for a patient.
    """

    signal = np.asarray(signal, dtype=np.float32)

# Convert to the model's expected lead-first format
    if signal.shape == (1000, 12):
        signal = signal.T

    if signal.shape != (12, 1000):
        raise ValueError(
            f"Expected ECG shape (12, 1000), got {signal.shape}"
        )

    if recording_date is None:
        recording_date = datetime.now().isoformat(timespec="seconds")

    ecg_signal_json = json.dumps(signal.tolist())
    superclass_json = json.dumps(predictions["superclass"])
    subclass_json = json.dumps(predictions["subclass"])

    conn = get_connection()

    try:
        cursor = conn.cursor()

        cursor.execute(
            """
            INSERT INTO ecg_records (
                patient_id,
                recording_date,
                ecg_signal,
                superclass_predictions,
                subclass_predictions
            )
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                patient_id,
                recording_date,
                ecg_signal_json,
                superclass_json,
                subclass_json
            )
        )

        ecg_id = cursor.lastrowid
        conn.commit()

        return ecg_id

    finally:
        conn.close()
def get_all_patients():
    """Return basic details of all registered patients."""

    conn = get_connection()

    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT patient_id, name, age, sex, created_at
            FROM patients
            ORDER BY name
        """)

        return [dict(row) for row in cursor.fetchall()]

    finally:
        conn.close()