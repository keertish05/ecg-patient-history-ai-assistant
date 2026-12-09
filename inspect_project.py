
from pathlib import Path

PROJECT_DIR = Path(__file__).resolve().parent

# Folders/files we don't need to inspect
IGNORE = {
    "__pycache__", ".git", ".venv", "venv",
    "node_modules", ".pytest_cache"
}

print("\n" + "=" * 65)
print("       ECG PATIENT AI ASSISTANT - PROJECT INSPECTION")
print("=" * 65)

def show_tree(folder, prefix=""):
    items = sorted(
        [p for p in folder.iterdir() if p.name not in IGNORE],
        key=lambda p: (p.is_file(), p.name.lower())
    )

    for index, item in enumerate(items):
        last = index == len(items) - 1
        connector = "└── " if last else "├── "
        print(prefix + connector + item.name)

        if item.is_dir():
            extension = "    " if last else "│   "
            show_tree(item, prefix + extension)

print(f"\nPROJECT LOCATION: {PROJECT_DIR}\n")
show_tree(PROJECT_DIR)

print("\n" + "=" * 65)
print("       IMPORTANT FILES")
print("=" * 65)

keywords = [
    "agent", "rag", "gemini", "llm",
    "retriev", "embedd", "vector", "api",
    "prompt", "memory", "chat"
]

for path in PROJECT_DIR.rglob("*"):
    if not path.is_file():
        continue
    if any(part in IGNORE for part in path.parts):
        continue

    if path.suffix.lower() in {".py", ".json", ".yaml", ".yml"}:
        if any(word in path.name.lower() for word in keywords):
            print(path.relative_to(PROJECT_DIR))

print("\nINSPECTION COMPLETE")
