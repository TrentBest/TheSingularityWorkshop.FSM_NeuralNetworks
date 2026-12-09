#!/usr/bin/env python3
"""Stamp and validate the StoryBuilder destination declaration for a Pages artifact."""
from __future__ import annotations
import argparse
import json
import re
from pathlib import Path

PLACEHOLDER = "__BUILD_SOURCE_SHA__"
REQUIRED = {
    "schema", "destinationId", "repository", "sourceRevision", "purpose",
    "ownership", "beats", "proof", "interactionMode", "controls",
    "audio", "accessibility", "handoffs",
}

def build_declaration(template_path: Path, output_path: Path, source_revision: str) -> dict:
    if not re.fullmatch(r"[0-9a-f]{40}", source_revision):
        raise ValueError("source revision must be a full lowercase 40-character Git SHA")
    data = json.loads(template_path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError("destination declaration root must be an object")
    missing = REQUIRED - data.keys()
    if missing:
        raise ValueError("destination declaration missing fields: " + ", ".join(sorted(missing)))
    if data["schema"] != "storybuilder.destination.v1":
        raise ValueError("unsupported StoryBuilder destination schema")
    if data["sourceRevision"] != PLACEHOLDER:
        raise ValueError("template sourceRevision must remain the build-time placeholder")
    if not isinstance(data["beats"], list) or not data["beats"]:
        raise ValueError("destination beats must be a non-empty ordered list")
    if not isinstance(data["proof"], list) or not data["proof"]:
        raise ValueError("destination proof must be a non-empty list")
    if not isinstance(data["handoffs"], list):
        raise ValueError("destination handoffs must be a list")
    data["sourceRevision"] = source_revision
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    return data

def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--template", type=Path, default=Path("storybuilder.destination.template.json"))
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--source-revision", required=True)
    args = parser.parse_args()
    build_declaration(args.template, args.output, args.source_revision)
    print(f"PASS: StoryBuilder destination declaration stamped for {args.source_revision}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
