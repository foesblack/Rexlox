"""Standalone plan validator. No Blender, npm, ZIP extraction or rendering."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent

def integer(value, name, low, high):
    if type(value) is not int or not low <= value <= high:
        raise ValueError(f"{name} must be integer {low}..{high}")
    return value

def validate(plan, registry):
    if plan.get("schemaVersion") != 1:
        raise ValueError("unsupported schemaVersion")
    integer(plan.get("fps"), "fps", 1, 120)
    for key in ("width", "height"):
        integer(plan.get(key), key, 1, 8192)
    duration = integer(plan.get("durationFrames"), "durationFrames", 1, 900)
    known = {c["id"] for c in registry["characters"]}
    shots = plan.get("shots")
    if not isinstance(shots, list) or not shots:
        raise ValueError("shots must be nonempty")
    cursor, ids = 0, set()
    for shot in shots:
        sid = shot.get("id")
        if not isinstance(sid, str) or not sid or sid in ids:
            raise ValueError("shot id must be unique nonempty string")
        ids.add(sid)
        start = integer(shot.get("startFrame"), "startFrame", 0, duration)
        end = integer(shot.get("endFrame"), "endFrame", 1, duration)
        if start != cursor or end <= start:
            raise ValueError("shots must be contiguous, ordered, half-open intervals")
        if shot.get("character") not in known:
            raise ValueError("unknown character")
        if shot.get("camera") != "front" or shot.get("action") != "idle":
            raise ValueError("initial pipeline supports front/idle only")
        cursor = end
    if cursor != duration:
        raise ValueError("shots must cover duration")
    return plan

def load_plan(path):
    registry = json.loads((REPO / "shared/characters.json").read_text(encoding="utf-8"))
    return validate(json.loads(Path(path).read_text(encoding="utf-8")), registry)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("plan", type=Path)
    args = parser.parse_args()
    try:
        plan = load_plan(args.plan)
    except (ValueError, KeyError, TypeError, OSError) as exc:
        parser.exit(2, f"Invalid plan: {exc}\n")
    print(json.dumps({"valid": True, "shots": len(plan["shots"]),
                      "durationFrames": plan["durationFrames"], "rendered": False}))

if __name__ == "__main__":
    main()
