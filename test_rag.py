
from agent.rag import search_clinical_notes

query = "What follow-up information is available for this patient?"

results = search_clinical_notes(
    query=query,
    patient_id="TEST001",
    k=3
)

print("\nRetrieved Clinical Notes:\n")

for doc in results:
    print("Patient ID:", doc.metadata["patient_id"])
    print("Note ID:", doc.metadata["note_id"])
    print("Date:", doc.metadata["note_date"])
    print("Note Type:", doc.metadata["note_type"])
    print("Content:", doc.page_content)
    print("-" * 50)
