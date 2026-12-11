
import torch
from pathlib import Path

# Locate the model bundle relative to this script
MODEL_DIR = Path(__file__).resolve().parent
bundle_path = MODEL_DIR / "ecg_model_bundle_v2.pth"

print("Looking for:", bundle_path)
print("File exists:", bundle_path.exists())

if not bundle_path.exists():
    raise FileNotFoundError(f"Bundle not found: {bundle_path}")

bundle = torch.load(
    bundle_path,
    map_location="cpu",
    weights_only=False
)

print("\nBundle type:", type(bundle))

if isinstance(bundle, dict):
    print("\nBundle keys:")

    for key, value in bundle.items():
        print(f"\n{key}:")
        print("  Type:", type(value))

        if hasattr(value, "shape"):
            print("  Shape:", value.shape)

        elif isinstance(value, (list, tuple)):
            print("  Length:", len(value))
            print("  Sample:", value[:5])

        elif isinstance(value, dict):
            print("  Nested keys:", list(value.keys()))

        else:
            print("  Value:", str(value)[:200])
print(bundle.keys())
print(bundle["model_state_dict"].keys())

print("\nSuperclass order:")
print(bundle["super_classes"])

print("\nSubclass order:")
print(bundle["sub_classes"])

super_classes = bundle["super_classes"]
sub_classes = bundle["sub_classes"]

HIERARCHY = {
    "CD": ["CLBBB", "CRBBB", "ILBBB", "IRBBB",
           "IVCD", "LAFB/LPFB", "WPW", "_AVB"],
    "HYP": ["LAO/LAE", "LVH", "RAO/RAE", "RVH", "SEHYP"],
    "MI": ["AMI", "IMI", "LMI", "PMI"],
    "NORM": ["NORM"],
    "STTC": ["ISCA", "ISCI", "ISC_", "NST_", "STTC"]
}

sub_parent = []

for sub in sub_classes:
    parent = next(p for p, children in HIERARCHY.items() if sub in children)
    sub_parent.append(super_classes.index(parent))

print("sub_parent:", sub_parent)