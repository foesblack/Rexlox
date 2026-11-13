"""Standalone plan validator. No Blender, npm, ZIP extraction or rendering."""
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent
REGISTRY = REPO / "shared/characters.json"

# Video format per CLAUDE.md / src/Root.tsx: 1080x1920 (9:16), 30 fps.
FORMAT = {"fps": 30, "width": 1080, "height": 1920}
MAX_FRAMES = 900
PLAN_KEYS = {"schemaVersion", "id", "fps", "width", "height", "durationFrames", "shots"}
SHOT_KEYS = {"id", "startFrame", "endFrame", "character", "camera", "action"}
TEXT_SUFFIXES = {".md", ".svg", ".ts", ".tsx", ".json"}


def integer(value, name, low, high):
    # type() check rejects bool (True is an int subclass).
    if type(value) is not int or not low <= value <= high:
        raise ValueError(f"{name} must be integer {low}..{high}")
    return value


def nonempty_str(value, name):
    if not isinstance(value, str) or not value:
        raise ValueError(f"{name} must be a nonempty string")
    return value


def exact_keys(obj, allowed, name):
    if not isinstance(obj, dict):
        raise ValueError(f"{name} must be an object")
    missing, extra = allowed - obj.keys(), obj.keys() - allowed
    if missing or extra:
        raise ValueError(f"{name} keys: missing {sorted(missing)}, unknown {sorted(extra)}")


def validate(plan, registry):
    exact_keys(plan, PLAN_KEYS, "plan")
    if type(plan["schemaVersion"]) is not int or plan["schemaVersion"] != 1:
        raise ValueError("unsupported schemaVersion")
    nonempty_str(plan["id"], "plan id")
    for key, expected in FORMAT.items():
        if type(plan[key]) is not int or plan[key] != expected:
            raise ValueError(f"{key} must be {expected} (1080x1920 @ 30 fps)")
    duration = integer(plan["durationFrames"], "durationFrames", 1, MAX_FRAMES)
    known = {c["id"] for c in registry["characters"]}
    shots = plan["shots"]
    if not isinstance(shots, list) or not shots:
        raise ValueError("shots must be a nonempty list")
    cursor, ids = 0, set()
    for i, shot in enumerate(shots):
        exact_keys(shot, SHOT_KEYS, f"shots[{i}]")
        sid = nonempty_str(shot["id"], f"shots[{i}].id")
        if sid in ids:
            raise ValueError(f"duplicate shot id {sid!r}")
        ids.add(sid)
        start = integer(shot["startFrame"], "startFrame", 0, duration - 1)
        end = integer(shot["endFrame"], "endFrame", 1, duration)
        if start != cursor or end <= start:
            raise ValueError(f"shot {sid!r}: shots must be contiguous, ordered, half-open intervals")
        if shot["character"] not in known:
            raise ValueError(f"shot {sid!r}: unknown character {shot['character']!r}")
        # Bible §5: no side/3/4/back views until a turnaround is approved.
        if shot["camera"] != "front" or shot["action"] != "idle":
            raise ValueError("initial pipeline supports front/idle only")
        cursor = end
    if cursor != duration:
        raise ValueError("shots must cover duration")
    return plan


def file_sha256(path):
    """sha256 of a file; text files are hashed after CRLF->LF (Windows autocrlf checkouts)."""
    path = Path(path)
    data = path.read_bytes()
    if path.suffix in TEXT_SUFFIXES:
        data = data.replace(b"\r\n", b"\n")
    return hashlib.sha256(data).hexdigest()


def verify_registry(registry, repo=REPO):
    """Raise ValueError when a registered master source is missing or changed."""
    if registry.get("schemaVersion") != 2:
        raise ValueError("unsupported registry schemaVersion")
    entries = []
    for c in registry["characters"]:
        for key in ("bible", "reference"):
            entries.append((c[key], c["sha256"][key]))
        entries.append((c["preset2d"], None))
    entries += [(s["path"], s["sha256"]) for s in registry["supporting"]]
    entries += [(registry["palette"], None), (registry["proportions"], None)]
    for rel, expected in entries:
        path = Path(repo) / rel
        if not path.is_file():
            raise ValueError(f"registry path missing: {rel}")
        if expected is not None and file_sha256(path) != expected:
            raise ValueError(f"master source changed: {rel} (review it, then update sha256)")
    return registry


def load_registry():
    return verify_registry(json.loads(REGISTRY.read_text(encoding="utf-8")))


def load_plan(path):
    registry = load_registry()
    return validate(json.loads(Path(path).read_text(encoding="utf-8")), registry)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("plan", type=Path)
    args = parser.parse_args()
    try:
        plan = load_plan(args.plan)
    except (ValueError, OSError) as exc:  # json.JSONDecodeError is a ValueError
        parser.exit(2, f"Invalid plan: {exc}\n")
    print(json.dumps({"valid": True, "shots": len(plan["shots"]),
                      "durationFrames": plan["durationFrames"], "rendered": False}))


if __name__ == "__main__":
    main()
