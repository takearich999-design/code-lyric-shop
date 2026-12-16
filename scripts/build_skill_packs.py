#!/usr/bin/env python3
"""
Package the 5-theme, 5-language Code-Lyric 3D skill into 6 ready-to-sell
digital product ZIP files (Full Pack + 5 individual themes) in ./skill-packs/.
"""

import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "skill-source" / "code-lyric-3d"
OUT = ROOT / "skill-packs"

PACKS = [
    ("code-lyric-full-pack.zip", "Code-Lyric 3D — Full Pack (5 Themes · 5 Languages)", "spark / velvet / sunset / sakura / arctic"),
    ("code-lyric-spark.zip", "Code-Lyric 3D — Spark (5 Languages)", "spark"),
    ("code-lyric-velvet.zip", "Code-Lyric 3D — Velvet (5 Languages)", "velvet"),
    ("code-lyric-sunset.zip", "Code-Lyric 3D — Sunset (5 Languages)", "sunset"),
    ("code-lyric-sakura.zip", "Code-Lyric 3D — Sakura (5 Languages)", "sakura"),
    ("code-lyric-arctic.zip", "Code-Lyric 3D — Arctic (5 Languages)", "arctic"),
]

README_TEMPLATE = """==========================================================
{title}
==========================================================

ขอบคุณที่สั่งซื้อสกิล Code-Lyric 3D (รองรับ 5 ภาษา Polyglot)!
Preset หลักในแพ็กนี้: {preset}

วิธีติดตั้งลง Antigravity / Claude Code / Codex / Cursor:
1. แตกไฟล์ ZIP นี้
2. นำโฟลเดอร์ `code-lyric-3d` ไปวางในโฟลเดอร์ skills ของแอปที่คุณใช้:
   - Antigravity: `.agents/skills/code-lyric-3d/` หรือ `~/.gemini/config/skills/code-lyric-3d/`
   - Claude Code: `~/.claude/skills/code-lyric-3d/`
3. เปิดแชตใหม่ แนบไฟล์เพลง (.mp3/.wav) หรือพิมพ์เนื้อเพลง แล้วสั่งได้เลย:
   "ใช้สกิล code-lyric-3d ทำคลิปแนวตั้ง 9:16 60fps สไตล์ {preset} ผสม 5 ภาษา"

หมายเหตุ: ไม่มีลายน้ำ ใช้งานเชิงพาณิชย์ได้เต็มรูปแบบ
"""


def main():
    if not SRC.exists():
        raise SystemExit(f"Skill source not found at {SRC}")
    OUT.mkdir(parents=True, exist_ok=True)
    files = sorted(p for p in SRC.rglob("*") if p.is_file() and "__pycache__" not in p.parts)

    for zip_name, title, preset in PACKS:
        zip_path = OUT / zip_name
        with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
            zf.writestr("README_วิธีติดตั้ง.txt", README_TEMPLATE.format(title=title, preset=preset))
            for f in files:
                rel = f.relative_to(SRC)
                zf.write(f, arcname=f"code-lyric-3d/{rel.as_posix()}")
        print(f"Built {zip_path.relative_to(ROOT)} ({zip_path.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
