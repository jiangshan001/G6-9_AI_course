#!/usr/bin/env python3
"""Fail when any frontend source file exceeds the Marine AI Lab 350-line limit."""

from __future__ import annotations

import sys
from pathlib import Path


MAX_LINES = 350
SOURCE_SUFFIXES = {".ts", ".tsx", ".css"}
PROJECT_ROOT = Path(__file__).resolve().parents[1]
SOURCE_ROOT = PROJECT_ROOT / "frontend" / "src"


def main() -> int:
    if not SOURCE_ROOT.exists():
        print(f"Frontend source directory not found: {SOURCE_ROOT}")
        return 1
    offenders: list[tuple[Path, int]] = []
    checked = 0
    for path in sorted(SOURCE_ROOT.rglob("*")):
        if not path.is_file() or path.suffix not in SOURCE_SUFFIXES:
            continue
        count = line_count(path)
        checked += 1
        if count > MAX_LINES:
            offenders.append((path, count))
    if offenders:
        print(f"Frontend file-length check failed: maximum is {MAX_LINES} lines.")
        for path, count in offenders:
            print(f"  {path.relative_to(PROJECT_ROOT)}: {count} lines")
        return 1
    print(f"Frontend file-length check passed: {checked} source files, each at most {MAX_LINES} lines.")
    return 0


def line_count(path: Path) -> int:
    with path.open("r", encoding="utf-8") as file:
        return sum(1 for _ in file)


if __name__ == "__main__":
    raise SystemExit(main())
