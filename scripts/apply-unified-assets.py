#!/usr/bin/env python3
"""Ensure every portal HTML page loads the unified AlFalah design system and favicons.

Safe, idempotent, and called by GitHub Actions after upstream Rased syncs
so newly added or synced pages stay visually and structurally consistent.
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
START = "<!-- alfalah-unified-assets:start -->"
END = "<!-- alfalah-unified-assets:end -->"
VERSION = "20261223"
SKIP_DIRS = {".git", ".github", "node_modules", "vendor", "dist", "build", "_rased_source"}
SKIP_EXACT = {"index.html", "admin-login.html", "rased/admin-login.html"}

SNIPPET = f"""{START}
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="apple-touch-icon" href="/favicon.png">
<link rel="stylesheet" href="/alfalah-unified.css?v={VERSION}">
<script src="/alfalah-unified.js?v={VERSION}" defer></script>
{END}"""


def inject(html: str) -> str:
    previous = re.compile(r"\n?" + re.escape(START) + r".*?" + re.escape(END) + r"\n?", re.S)
    cleaned = previous.sub("\n", html)
    match = re.search(r"</head\s*>", cleaned, re.I)
    if not match:
        return cleaned
    idx = match.start()
    return cleaned[:idx] + "\n" + SNIPPET + "\n" + cleaned[idx:]


def main():
    scanned = updated = 0
    for file in sorted(ROOT.rglob("*.html")):
        rel = file.relative_to(ROOT)
        if any(p in SKIP_DIRS for p in rel.parts):
            continue
        if rel.as_posix() in SKIP_EXACT:
            continue
        scanned += 1
        before = file.read_text(encoding="utf-8-sig")
        after = inject(before)
        if before != after:
            file.write_text(after, encoding="utf-8")
            updated += 1
    print(f"Unified assets: scanned {scanned} HTML pages, updated {updated}")


if __name__ == "__main__":
    main()
