"""Deterministic 30fps Playwright -> FFmpeg Segment Renderer & QA Auditor for IF YOU WERE IN THE USA (1080x1920)."""
import argparse
import concurrent.futures
import gc
import json
import os
import shutil
import subprocess
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DATA_JSON = ROOT / "data" / "regions_en.json"
HTML_URI = (ROOT / "prototype" / "index.html").resolve().as_uri()
COVER_URI = (ROOT / "prototype" / "cover.html").resolve().as_uri()
SEG_DIR = ROOT / "build" / "segments_en"
COVER_OUT = ROOT / "output" / "USA_Livability_Guide_EN_Cover.png"
FPS = 30


def find_chrome() -> str | None:
    if os.name != "nt":
        return None
    for c in [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        shutil.which("chrome") or "",
        shutil.which("msedge") or "",
    ]:
        if c and Path(c).exists():
            return c
    return None


def launch_browser(p):
    chrome = find_chrome()
    kwargs = {"executable_path": chrome} if chrome else {}
    return p.chromium.launch(**kwargs)


def pick_h264_encoder() -> list[str]:
    out = subprocess.check_output(["ffmpeg", "-hide_banner", "-encoders"], text=True, stderr=subprocess.STDOUT)
    if "libx264" in out:
        return ["-c:v", "libx264", "-preset", "medium", "-b:v", "7200k", "-maxrate", "8500k", "-bufsize", "14000k"]
    return ["-c:v", "libopenh264", "-b:v", "7200k"]


def open_ffmpeg(out_mp4: Path, vcodec: list[str]) -> subprocess.Popen:
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-f", "image2pipe", "-vcodec", "png", "-r", str(FPS), "-i", "-",
        *vcodec, "-pix_fmt", "yuv420p", "-r", str(FPS), "-movflags", "+faststart", str(out_mp4),
    ]
    return subprocess.Popen(cmd, stdin=subprocess.PIPE)


def capture_frame(page, t_sec: float) -> bytes:
    page.evaluate("t => window.setAnimTime(t)", t_sec)
    return page.screenshot(type="png")


def render_worker(worker_jobs: list[tuple[str, object, float]], force: bool) -> None:
    vcodec = pick_h264_encoder()
    with sync_playwright() as p:
        browser = launch_browser(p)
        page = browser.new_page(viewport={"width": 1080, "height": 1920})
        page.goto(f"{HTML_URI}?render=1&frame=1")
        page.wait_for_load_state("networkidle")
        page.wait_for_timeout(350)

        for key, arg, dur in worker_jobs:
            out_mp4 = SEG_DIR / f"{key}.mp4"
            if out_mp4.exists() and not force:
                print(f"  [SKIP] {key:10s}", flush=True)
                continue
            t0 = time.perf_counter()
            total_frames = int(round(dur * FPS))
            page.evaluate("([a, d]) => window.prepareCard(a, d)", [arg, dur])
            page.wait_for_timeout(160)
            proc = open_ffmpeg(out_mp4, vcodec)
            assert proc.stdin is not None
            try:
                if arg == "intro":
                    for f in range(total_frames):
                        proc.stdin.write(capture_frame(page, f / FPS))
                elif arg == "summary":
                    anim_f = min(total_frames, 36)
                    last_png = b""
                    for f in range(anim_f):
                        last_png = capture_frame(page, f / FPS)
                        proc.stdin.write(last_png)
                    for _ in range(total_frames - anim_f):
                        proc.stdin.write(last_png)
                else:
                    intro_n = 54
                    fpv_start = 148
                    for f in range(intro_n):
                        proc.stdin.write(capture_frame(page, f / FPS))
                    mid_rem = fpv_start - intro_n
                    loop_buf = [capture_frame(page, (intro_n + f) / FPS) for f in range(min(mid_rem, 54))]
                    for f in range(mid_rem):
                        proc.stdin.write(loop_buf[f % len(loop_buf)])
                    del loop_buf
                    for f in range(fpv_start, total_frames):
                        proc.stdin.write(capture_frame(page, f / FPS))
            finally:
                proc.stdin.close()
                if proc.wait() != 0:
                    raise RuntimeError(f"FFmpeg failed on {key}")
            print(f"  [OK] {key:10s} ({total_frames}f / {dur:.1f}s in {time.perf_counter()-t0:.1f}s)", flush=True)
        page.close()
        browser.close()
        gc.collect()


def render_cover() -> None:
    with sync_playwright() as p:
        browser = launch_browser(p)
        cpage = browser.new_page(viewport={"width": 1080, "height": 1920})
        cpage.goto(COVER_URI)
        cpage.wait_for_load_state("networkidle")
        cpage.wait_for_timeout(200)
        COVER_OUT.parent.mkdir(parents=True, exist_ok=True)
        cpage.screenshot(path=str(COVER_OUT))
        browser.close()
    print(f"  [OK] cover      -> {COVER_OUT.name}", flush=True)


def render_qa_audit() -> None:
    """Capture 1 focus frame + 1 FPV monitor frame for every single card + intro + summary."""
    from PIL import Image
    qa_dir = ROOT / "build" / "qa_en"
    qa_dir.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = launch_browser(p)
        page = browser.new_page(viewport={"width": 1080, "height": 1920})
        page.on("pageerror", lambda err: print(f"[PAGEERROR] {err}", flush=True))
        page.goto(f"{HTML_URI}?render=1&frame=1")
        page.wait_for_load_state("networkidle")
        page.wait_for_timeout(300)

        for key, arg, ts in [("intro", "intro", 1.85), ("summary", "summary", 1.5)]:
            page.evaluate("([a, d]) => window.prepareCard(a, d)", [arg, 9.0])
            page.wait_for_timeout(120)
            page.evaluate("t => window.setAnimTime(t)", ts)
            page.screenshot(path=str(qa_dir / f"{key}.png"))

        total_cards = json.loads(DATA_JSON.read_text(encoding="utf-8"))["meta"]["total_cards"]
        focus_imgs, fpv_imgs = [], []
        for idx in range(total_cards):
            page.evaluate("([a, d]) => window.prepareCard(a, d)", [idx, 9.0])
            page.wait_for_timeout(160)
            page.evaluate("t => window.setAnimTime(t)", 2.60)
            fp = qa_dir / f"c{idx+1:02d}_focus.png"
            page.screenshot(path=str(fp))
            focus_imgs.append(Image.open(fp).convert("RGB").resize((270, 480)))
            page.evaluate("t => window.setAnimTime(t)", 6.50)
            vp = qa_dir / f"c{idx+1:02d}_fpv.png"
            page.screenshot(path=str(vp))
            fpv_imgs.append(Image.open(vp).convert("RGB").resize((270, 480)))

        cols = 5 if total_cards == 15 else 4
        rows = (total_cards + cols - 1) // cols
        for name, imgs in [(f"all{total_cards}_focus_sheet.jpg", focus_imgs), (f"all{total_cards}_fpv_sheet.jpg", fpv_imgs)]:
            sheet = Image.new("RGB", (270 * cols, 480 * rows), (8, 14, 26))
            for i, im in enumerate(imgs):
                r, c = divmod(i, cols)
                sheet.paste(im, (c * 270, r * 480))
            sheet.save(qa_dir / name, quality=91)
        browser.close()
    print(f"[OK] QA audit sheets saved to {qa_dir}", flush=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--intro-sec", type=float, default=3.5)
    ap.add_argument("--card-sec", type=float, default=9.0)
    ap.add_argument("--summary-sec", type=float, default=8.0)
    ap.add_argument("--workers", type=int, default=3)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--qa-only", action="store_true")
    args = ap.parse_args()

    render_cover()
    if args.qa_only:
        render_qa_audit()
        return

    total_cards = json.loads(DATA_JSON.read_text(encoding="utf-8"))["meta"]["total_cards"]
    jobs = [("intro", "intro", args.intro_sec)] + [(f"card_{i:02d}", i - 1, args.card_sec) for i in range(1, total_cards + 1)] + [("summary", "summary", args.summary_sec)]
    w = max(1, min(args.workers, len(jobs)))
    buckets = [jobs[i::w] for i in range(w)]
    with concurrent.futures.ProcessPoolExecutor(max_workers=w) as ex:
        futs = [ex.submit(render_worker, b, args.force) for b in buckets if b]
        for fut in futs:
            fut.result()


if __name__ == "__main__":
    main()
