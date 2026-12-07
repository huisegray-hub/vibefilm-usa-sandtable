"""One-click build pipeline for IF YOU WERE IN THE USA (1080x1920, 30fps, 119.5s)."""
import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_JSON = ROOT / "data" / "regions_en.json"
SEG_DIR = ROOT / "build" / "segments_en"
AUDIO_WAV = ROOT / "build" / "soundtrack_en.wav"
CONCAT_TXT = ROOT / "build" / "concat_en.txt"
OUT_MP4 = ROOT / "output" / "USA_Livability_Guide_EN.mp4"


def run_step(label: str, cmd: list[str]) -> None:
    print(f"\n=== {label} ===", flush=True)
    t0 = time.perf_counter()
    subprocess.run(cmd, cwd=str(ROOT), check=True)
    print(f"=== Done ({time.perf_counter() - t0:.1f}s) ===", flush=True)


def concat_and_mux(out_mp4: Path, total_cards: int) -> None:
    seg_files = (
        [SEG_DIR / "intro.mp4"]
        + [SEG_DIR / f"card_{i:02d}.mp4" for i in range(1, total_cards + 1)]
        + [SEG_DIR / "summary.mp4"]
    )
    missing = [f.name for f in seg_files if not f.exists()]
    if missing:
        raise FileNotFoundError(f"Missing rendered segments: {missing}")

    CONCAT_TXT.parent.mkdir(parents=True, exist_ok=True)
    CONCAT_TXT.write_text("\n".join(f"file 'segments_en/{f.name}'" for f in seg_files) + "\n", encoding="utf-8")
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "warning",
        "-f", "concat", "-safe", "0", "-i", str(CONCAT_TXT),
        "-i", str(AUDIO_WAV),
        "-c:v", "copy",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-shortest", "-movflags", "+faststart", str(out_mp4),
    ]
    run_step("Step 4/4: FFmpeg Concat & Audio Mux", cmd)


def probe_output(out_mp4: Path) -> None:
    raw = subprocess.check_output(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", str(out_mp4)],
        text=True,
    )
    info = json.loads(raw)
    fmt = info["format"]
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    a = next(s for s in info["streams"] if s["codec_type"] == "audio")
    print("\n=== Final Video Verification (ffprobe) ===")
    print(f"  File     : {out_mp4}")
    print(f"  Size     : {int(fmt['size']) / (1024*1024):.2f} MB")
    print(f"  Duration : {float(fmt['duration']):.2f} s")
    print(f"  Video    : {v['codec_name']} {v['width']}x{v['height']} {v['r_frame_rate']} fps ({v['pix_fmt']}) ~{int(v.get('bit_rate', 0))//1000} kbps")
    print(f"  Audio    : {a['codec_name']} {a['sample_rate']} Hz {a['channels']}ch ~{int(a.get('bit_rate', 0))//1000} kbps")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--intro-sec", type=float, default=3.5)
    ap.add_argument("--card-sec", type=float, default=9.0)
    ap.add_argument("--summary-sec", type=float, default=8.5)
    ap.add_argument("--workers", type=int, default=3)
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()

    total_cards = json.loads(DATA_JSON.read_text(encoding="utf-8"))["meta"]["total_cards"]
    py = sys.executable
    run_step("Step 1/4: Sync USA Data & Map Geometry", [py, "scripts/build_satellite_map.py"])
    rcmd = [py, "scripts/render_cards.py", "--intro-sec", str(args.intro_sec), "--card-sec", str(args.card_sec), "--summary-sec", str(args.summary_sec), "--workers", str(args.workers)]
    if args.force:
        rcmd.append("--force")
    run_step(f"Step 2/4: Render Intro + {total_cards} Zones + Summary (30fps)", rcmd)
    run_step("Step 3/4: Generate Americana Folk/Blues 5-Tier Soundtrack", [py, "scripts/generate_audio.py", "--intro-sec", str(args.intro_sec), "--card-sec", str(args.card_sec), "--summary-sec", str(args.summary_sec), "--out", str(AUDIO_WAV)])
    concat_and_mux(OUT_MP4, total_cards)
    probe_output(OUT_MP4)


if __name__ == "__main__":
    main()
