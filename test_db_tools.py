

from database.db_tools import get_patient_history, get_all_patient_ids

print("REGISTERED PATIENTS:")
print(get_all_patient_ids())

print("\nPATIENT HISTORY:")
history = get_patient_history("TEST001")

print(history)
