import sys
import types
from pathlib import Path

pkg = types.ModuleType("planner")
pkg.__path__ = [str(Path("custom_components/fodmap_planner").resolve())]
sys.modules["planner"] = pkg
from planner.validation import validate

data = dict(schema=1, profile=dict(name="Test", phase="elimination", start="2026-01-01",
            target=None, mealCount=3, excluded=[]), diary={}, plans={}, checked={}, challenges=[])
validate(data)
data["profile"].update(phase="personal", kitchen=True)
data["observations"] = [dict(day="2026-01-01", food="Test", time="10:30", amount="1", prep="", delay="", status="Nejem", score=3)]
validate(data)
data["observations"][0]["score"] = 11
try:
    validate(data)
except ValueError:
    print("Schema OK")
else:
    raise AssertionError("Invalid score accepted")
