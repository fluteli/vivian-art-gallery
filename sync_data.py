#!/usr/bin/env python3
"""Regenerate data.js from artworks.json after adding/editing artworks."""
import json
from pathlib import Path

root = Path(__file__).resolve().parent
artworks = json.loads((root / "artworks.json").read_text(encoding="utf-8"))
artworks.sort(
    key=lambda a: (bool(a.get("pinned")), a.get("addedAt") or "", a.get("date") or "", a["id"]),
    reverse=True,
)
(root / "data.js").write_text(
    "window.ARTWORKS = " + json.dumps(artworks, ensure_ascii=False, indent=2) + ";\n",
    encoding="utf-8",
)
print(f"data.js updated: {len(artworks)} artworks")
