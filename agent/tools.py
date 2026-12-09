from agent.rag import search_clinical_notes
from langchain.tools import tool
from database.db_tools import get_patient_history


@tool
def get_patient_details(patient_id: str) -> dict:
    """Retrieve demographic details for a patient using their patient ID."""

    history = get_patient_history(patient_id)

    if "error" in history:
        return history

    return history["patient"]


@tool
def get_ecg_history(patient_id: str) -> list:
    """Retrieve all stored ECG records and their superclass and subclass predictions for a patient."""

    history = get_patient_history(patient_id)

    if "error" in history:
        return history

    return history["ecg_records"]


@tool
def get_clinical_notes(patient_id: str) -> list:
    """Retrieve all clinical notes, dates and note types associated with a patient."""

    history = get_patient_history(patient_id)

    if "error" in history:
        return history

    return history["clinical_notes"]


@tool
def search_patient_clinical_notes(patient_id: str, query: str) -> list:
    """
    Search a specific patient's clinical notes using semantic similarity.
    Use this when the user asks questions about clinical notes, follow-up
    information, symptoms, medical history or other information recorded
    in the patient's notes.
    """

    try:
        results = search_clinical_notes(
            query=query,
            patient_id=patient_id,
            k=3
        )

        return [
            {
                "patient_id": doc.metadata["patient_id"],
                "note_id": doc.metadata["note_id"],
                "date": doc.metadata["note_date"],
                "note_type": doc.metadata["note_type"],
                "content": doc.page_content
            }
            for doc in results
        ]

    except Exception as e:
        return {"error": str(e)}

patient_tools = [
    get_patient_details,
    get_ecg_history,
    get_clinical_notes,
    search_patient_clinical_notes
]
