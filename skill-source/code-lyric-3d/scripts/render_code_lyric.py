#!/usr/bin/env python3
"""
Code-Lyric 3D Deterministic Video Renderer
Renders 9:16 or 16:9 60fps Code-Lyric 3D videos (Spark / Velvet / Sunset)
using Chromium (Playwright) + FFmpeg + synchronized mechanical keyboard SFX.
"""

import argparse
import base64
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import unicodedata
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))
from generate_sfx import generate_sfx_wav


def split_thai_graphemes_approx(text: str) -> int:
    """Count visual typing steps (combining marks attach to base consonant)."""
    count = 0
    for ch in text:
        cat = unicodedata.category(ch)
        if cat in ("Mn", "Mc") or ch in ("\u0e31", "\u0e34", "\u0e35", "\u0e36", "\u0e37", "\u0e38", "\u0e39", "\u0e47", "\u0e48", "\u0e49", "\u0e4a", "\u0e4b", "\u0e4c", "\u0e4d", "\u0e4e"):
            continue
        count += 1
    return max(1, count)


def parse_lrc(path: Path) -> list[dict]:
    """Parse standard .lrc lyrics into timed line dicts."""
    pattern = re.compile(r"\[(\d+):(\d+(?:\.\d+)?)\](.*)")
    entries = []
    for raw in path.read_text(encoding="utf-8").splitlines():
        m = pattern.match(raw.strip())
        if not m:
            continue
        mins, secs, text = int(m.group(1)), float(m.group(2)), m.group(3).strip()
        if not text:
            continue
        entries.append({"start": round(mins * 60 + secs, 3), "text": text})
    entries.sort(key=lambda x: x["start"])
    for i, item in enumerate(entries):
        if i + 1 < len(entries):
            item["end"] = max(item["start"] + 0.5, round(entries[i + 1]["start"] - 0.08, 3))
        else:
            item["end"] = round(item["start"] + max(2.0, len(item["text"]) * 0.08), 3)
    return entries


def parse_srt(path: Path) -> list[dict]:
    """Parse .srt subtitles into timed line dicts."""
    content = path.read_text(encoding="utf-8-sig")
    blocks = re.split(r"\r?\n\r?\n", content.strip())
    ts_re = re.compile(r"(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)")
    lines = []
    for b in blocks:
        parts = b.splitlines()
        for idx, line in enumerate(parts):
            m = ts_re.search(line)
            if m:
                h1, m1, s1, ms1, h2, m2, s2, ms2 = map(int, m.groups())
                start = h1 * 3600 + m1 * 60 + s1 + ms1 / 1000.0
                end = h2 * 3600 + m2 * 60 + s2 + ms2 / 1000.0
                text = " ".join(p.strip() for p in parts[idx + 1:] if p.strip())
                if text:
                    lines.append({"start": round(start, 3), "end": round(end, 3), "text": text})
                break
    return lines


def load_timeline(path: Path) -> tuple[list[dict], dict]:
    """Load timeline from .json, .lrc, or .srt."""
    ext = path.suffix.lower()
    meta = {}
    if ext == ".json":
        data = json.loads(path.read_text(encoding="utf-8"))
        if isinstance(data, list):
            return data, meta
        meta = {k: v for k, v in data.items() if k != "lines"}
        return data.get("lines", []), meta
    if ext == ".lrc":
        return parse_lrc(path), meta
    if ext == ".srt":
        return parse_srt(path), meta
    raise ValueError(f"Unsupported timeline format: {ext} (use .json, .lrc, or .srt)")


def probe_audio_duration(audio_path: str) -> float | None:
    try:
        out = subprocess.check_output(
            [
                "ffprobe", "-v", "error", "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1", audio_path,
            ],
            stderr=subprocess.DEVNULL,
            text=True,
        ).strip()
        return float(out)
    except Exception:
        return None


def compute_keystroke_events(lines: list[dict]) -> list[tuple[float, bool]]:
    """Build exact (time_sec, is_enter) keystroke events matching engine.html."""
    events: list[tuple[float, bool]] = []
    for line in lines:
        text = line.get("text", "")
        start = float(line.get("start", 0.0))
        n_steps = split_thai_graphemes_approx(text)
        end = float(line.get("end", start + max(0.8, n_steps * 0.065)))
        type_ratio = float(line.get("typeRatio", 0.86))
        type_dur = max(0.18, (end - start) * type_ratio)
        for k in range(n_steps):
            t_char = start + (k / max(1, n_steps)) * type_dur
            events.append((t_char, False))
        # Enter key thump at end of line typing
        events.append((start + type_dur + 0.04, True))
    events.sort(key=lambda x: x[0])
    return events


def find_chromium_executable() -> str | None:
    for candidate in ("/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"):
        if os.path.exists(candidate):
            return candidate
    return None


def main():
    parser = argparse.ArgumentParser(description="Render 3D Code-Lyric videos (Spark / Velvet / Sunset).")
    parser.add_argument("--timeline", required=True, help="Path to .json, .lrc, or .srt timeline file")
    parser.add_argument("--out", required=True, help="Output .mp4 path")
    parser.add_argument("--preset", default="spark", choices=["spark", "velvet", "sunset", "sakura", "arctic"], help="Visual preset")
    parser.add_argument("--aspect", default="9:16", choices=["9:16", "16:9"], help="Aspect ratio")
    parser.add_argument("--resolution", default="1080p", choices=["1080p", "720p"], help="Video resolution")
    parser.add_argument("--fps", type=int, default=60, help="Frames per second (30 for fast draft, 60 for final)")
    parser.add_argument("--audio", default=None, help="Optional song audio file (.mp3/.wav/.m4a)")
    parser.add_argument("--audio-offset", type=float, default=0.0, help="Start offset in seconds into audio file")
    parser.add_argument("--duration", type=float, default=None, help="Override total duration in seconds")
    parser.add_argument("--sfx", default="thock", choices=["thock", "creamy", "clicky", "none"], help="Mechanical keyboard SFX profile")
    parser.add_argument("--sfx-volume", type=float, default=0.38, help="Keyboard SFX volume relative to music (0.0-1.0)")
    parser.add_argument("--title", default="", help="Optional subtle top-bar title")
    parser.add_argument("--subtitle", default="", help="Optional subtle top-bar subtitle")
    parser.add_argument("--font-size", type=int, default=0, help="Optional base font size override")
    parser.add_argument("--jpeg-quality", type=int, default=92, help="Frame capture JPEG quality (85-98)")
    parser.add_argument("--preview-frames", default=None, help="Optional directory to save 3 PNG QA frames (25%%, 55%%, 85%%)")
    args = parser.parse_args()

    if not shutil.which("ffmpeg"):
        sys.exit("ERROR: ffmpeg not found. Install with: sudo apt-get update && sudo apt-get install -y ffmpeg")

    timeline_path = Path(args.timeline).resolve()
    lines, meta = load_timeline(timeline_path)
    if not lines:
        sys.exit("ERROR: Timeline contains no lyric lines.")

    preset = meta.get("preset", args.preset) if args.preset == "spark" and "preset" in meta else args.preset
    title = args.title or meta.get("title", "")
    subtitle = args.subtitle or meta.get("subtitle", "")

    # Determine resolution
    if args.aspect == "9:16":
        width, height = (1080, 1920) if args.resolution == "1080p" else (720, 1280)
    else:
        width, height = (1920, 1080) if args.resolution == "1080p" else (1280, 720)

    # Determine duration
    last_line_end = max(float(l.get("end", float(l.get("start", 0)) + 2.0)) for l in lines)
    default_tail = 3.0 if preset == "velvet" else 2.2
    duration = args.duration or meta.get("duration") or round(last_line_end + default_tail, 2)
    if args.audio and not args.duration and "duration" not in meta:
        audio_dur = probe_audio_duration(args.audio)
        if audio_dur:
            avail = max(1.0, audio_dur - args.audio_offset)
            duration = min(duration, avail) if avail < duration else duration

    total_frames = max(1, int(round(duration * args.fps)))
    out_path = Path(args.out).resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)

    preview_dir = Path(args.preview_frames).resolve() if args.preview_frames else None
    if preview_dir:
        preview_dir.mkdir(parents=True, exist_ok=True)
    preview_indices = {
        int(total_frames * 0.25): "frame_25pct.png",
        int(total_frames * 0.55): "frame_55pct.png",
        int(total_frames * 0.88): "frame_88pct.png",
    }

    # Prepare SFX track
    tmp_dir = Path(tempfile.mkdtemp(prefix="code_lyric_"))
    sfx_wav = None
    if args.sfx != "none":
        sfx_wav = str(tmp_dir / "keyboard_sfx.wav")
        events = compute_keystroke_events(lines)
        generate_sfx_wav(
            sfx_wav,
            events,
            duration=duration,
            profile=args.sfx,
            add_rain=(preset == "velvet"),
        )

    raw_video = str(tmp_dir / "video_only.mp4")
    ffmpeg_cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-f", "image2pipe",
        "-vcodec", "mjpeg",
        "-framerate", str(args.fps),
        "-i", "-",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "17",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        raw_video,
    ]

    print(f"[Code-Lyric 3D] Preset={preset} | {width}x{height} @ {args.fps}fps | {duration:.2f}s ({total_frames} frames)")
    t0 = time.time()

    from playwright.sync_api import sync_playwright

    engine_url = (SCRIPT_DIR / "engine.html").as_uri()
    exe_path = find_chromium_executable()
    launch_kwargs = {
        "headless": True,
        "args": [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
            "--font-render-hinting=none",
            "--enable-font-antialiasing",
        ],
    }
    if exe_path:
        launch_kwargs["executable_path"] = exe_path

    ff_proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE)
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(**launch_kwargs)
            context = browser.new_context(
                viewport={"width": width, "height": height},
                device_scale_factor=1,
            )
            page = context.new_page()
            page.goto(engine_url, wait_until="load")
            page.evaluate("() => document.fonts.ready")

            cfg = {
                "preset": preset,
                "width": width,
                "height": height,
                "fps": args.fps,
                "duration": duration,
                "title": title,
                "subtitle": subtitle,
                "lines": lines,
            }
            if args.font_size > 0:
                cfg["fontSize"] = args.font_size

            page.evaluate("(cfg) => window.initCodeLyric(cfg)", cfg)

            cdp = context.new_cdp_session(page)
            for frame_idx in range(total_frames):
                page.evaluate("(i) => window.renderFrame(i)", frame_idx)
                shot = cdp.send(
                    "Page.captureScreenshot",
                    {"format": "jpeg", "quality": args.jpeg_quality},
                )
                jpg_bytes = base64.b64decode(shot["data"])
                ff_proc.stdin.write(jpg_bytes)

                if preview_dir and frame_idx in preview_indices:
                    png_shot = cdp.send("Page.captureScreenshot", {"format": "png"})
                    (preview_dir / preview_indices[frame_idx]).write_bytes(base64.b64decode(png_shot["data"]))

                if (frame_idx + 1) % max(1, args.fps * 2) == 0 or frame_idx == total_frames - 1:
                    elapsed = time.time() - t0
                    pct = (frame_idx + 1) / total_frames * 100.0
                    print(f"  Rendered {frame_idx + 1}/{total_frames} frames ({pct:5.1f}%) in {elapsed:.1f}s", flush=True)

            browser.close()
    finally:
        if ff_proc.stdin:
            ff_proc.stdin.close()
        ret = ff_proc.wait()
        if ret != 0:
            shutil.rmtree(tmp_dir, ignore_errors=True)
            sys.exit(f"ERROR: ffmpeg video encoding failed with exit code {ret}")

    # Mux audio + keyboard SFX into final MP4
    mux_cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", raw_video]
    if args.audio and sfx_wav:
        mux_cmd += [
            "-ss", str(args.audio_offset), "-t", str(duration), "-i", args.audio,
            "-i", sfx_wav,
            "-filter_complex",
            f"[1:a]volume=1.0[music];[2:a]volume={args.sfx_volume:.2f}[sfx];"
            f"[music][sfx]amix=inputs=2:duration=first:dropout_transition=2,alimiter=limit=0.96[aout]",
            "-map", "0:v:0", "-map", "[aout]",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest",
            str(out_path),
        ]
    elif args.audio:
        mux_cmd += [
            "-ss", str(args.audio_offset), "-t", str(duration), "-i", args.audio,
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest",
            str(out_path),
        ]
    elif sfx_wav:
        mux_cmd += [
            "-i", sfx_wav,
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest",
            str(out_path),
        ]
    else:
        shutil.copy2(raw_video, out_path)
        mux_cmd = None

    if mux_cmd:
        subprocess.run(mux_cmd, check=True)

    shutil.rmtree(tmp_dir, ignore_errors=True)
    total_time = time.time() - t0
    size_mb = out_path.stat().st_size / (1024 * 1024)
    print(f"[Code-Lyric 3D] Done! Saved {out_path} ({size_mb:.2f} MB) in {total_time:.1f}s")


if __name__ == "__main__":
    main()
