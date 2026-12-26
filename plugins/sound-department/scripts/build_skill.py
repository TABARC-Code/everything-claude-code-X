#!/usr/bin/env python3
"""Bundle the plugin into one .skill file for Claude. Usage: build_skill.py [OUTFILE]"""
import pathlib, sys, zipfile

root = pathlib.Path(__file__).resolve().parents[1]
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / "dist" / "sound-department.skill"
out.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    z.write(root / "claude-skill" / "SKILL.md", "sound-department/SKILL.md")
    for f in sorted((root / "skills").rglob("*")):
        if not f.is_file() or "__pycache__" in f.parts:
            continue
        rel = f.relative_to(root / "skills")
        if rel.name == "SKILL.md":  # Claude wants exactly one SKILL.md
            rel = rel.with_name("GUIDE.md")
        z.write(f, f"sound-department/parts/{rel.as_posix()}")
print(out)
