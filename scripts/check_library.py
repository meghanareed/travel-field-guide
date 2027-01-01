#!/usr/bin/env python3
"""Check that trips/trips.js and the folders under trips/ agree."""
import json, pathlib, re, sys

trips = pathlib.Path(__file__).resolve().parent.parent / "trips"
text = (trips / "trips.js").read_text(encoding="utf-8")
entries = json.loads(re.search(r"window\.TRIPS\s*=\s*(\[.*\])\s*;", text, re.S).group(1))
ids = [e["id"] for e in entries]
folders = sorted(p.name for p in trips.iterdir() if p.is_dir())

errors = [f"duplicate id: {i}" for i in sorted(set(ids)) if ids.count(i) > 1]
errors += [f"listed but no trips/{i}/index.html" for i in ids if not (trips / i / "index.html").is_file()]
errors += [f"trips/{f} is not listed in trips.js" for f in folders if f not in ids]
errors += [f"{e['id']}: name and where are required" for e in entries if not (e.get("name") and e.get("where"))]
for e in errors:
    print("error:", e, file=sys.stderr)
if errors:
    sys.exit(1)
print(f"ok — {len(ids)} trips")
