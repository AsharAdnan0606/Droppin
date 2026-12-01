import json
from pathlib import Path

DATA_FILE = Path(__file__).resolve().parent.parent / "data" / "tracked.json"


def load_tracked():
    if not DATA_FILE.exists():
        return []
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def save_tracked(items):
    DATA_FILE.parent.mkdir(exist_ok=True)
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(items, f, indent=2)