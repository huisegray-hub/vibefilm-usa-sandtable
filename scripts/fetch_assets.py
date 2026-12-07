"""Fetch authentic modern color Wikimedia Commons photos for all 12 U.S. zones + contact sheet."""
import json
import subprocess
import urllib.parse
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SCENERY_DIR = ROOT / "assets" / "scenery"
QA_DIR = ROOT / "build" / "qa"

QUERIES = {
    "ny_metro":           ["Manhattan skyline dusk New York", "Brooklyn Bridge New York skyline"],
    "california":         ["Los Angeles downtown skyline palms", "Golden Gate Bridge San Francisco"],
    "northern_rockies":   ["Grand Teton National Park Wyoming", "Glacier National Park Montana"],
    "texas":              ["Austin Texas skyline dusk", "Dallas skyline Texas"],
    "rust_belt":          ["Chicago skyline Lake Michigan", "Willis Tower Chicago skyline"],
    "northern_plains":    ["Badlands National Park South Dakota", "Kansas wheat field barn"],
    "capital_corridor":   ["United States Capitol dusk Washington", "Washington Monument reflection pool dusk", "National Mall Washington DC"],
    "southwest_border":   ["Sonoran Desert saguaro sunset Arizona", "Grand Canyon Arizona sunset"],
    "florida":            ["Downtown Miami skyline Biscayne Bay", "Miami Beach oceanfront aerial"],
    "colorado_utah":      ["Maroon Bells Colorado reflection", "Denver skyline Rocky Mountains", "Salt Lake City skyline mountains"],
    "pacific_nw":         ["Seattle skyline Mount Rainier", "Space Needle Seattle dusk"],
    "appalachia_tornado": ["Great Smoky Mountains Tennessee", "Blue Ridge Mountains mist sunrise"],
    "new_england":        ["Portland Head Light Maine lighthouse", "Vermont autumn foliage"],
    "carolinas_georgia":  ["Atlanta skyline twilight Georgia", "Downtown Atlanta skyline sunset", "Savannah Georgia historic"],
    "deep_south_delta":   ["New Orleans French Quarter Bourbon", "New Orleans skyline Mississippi"],
}

BAD_WORDS = [
    "map", "flag", "coat", "1964", "195", "194", "193", "192", "188", "189", "190", "191",
    "stamp", "drawing", "plan", "diagram", "portrait", "logo", "locator", "svg", "chart",
    "modis", "iss", "nasa", "inscription", "museum", "satellite", "space", "newspaper",
    "vintage", "postcard", "black and white", "sepia", "grave", "memorial plaque",
]


def is_color_photo(path: Path) -> bool:
    try:
        im = Image.open(path).convert("RGB").resize((64, 64))
        r, g, b = im.split()
        diff = sum(abs(a - c) for a, c in zip(r.getdata(), b.getdata())) / (64 * 64)
        return diff >= 14.0
    except Exception:
        return False


def fetch_best(key: str, qlist: list[str], out_path: Path, used_titles: set[str]) -> bool:
    for q in qlist:
        params = urllib.parse.urlencode({
            "action": "query", "format": "json", "generator": "search",
            "gsrsearch": q + " filetype:bitmap", "gsrnamespace": 6, "gsrlimit": 16,
            "prop": "imageinfo", "iiprop": "url|size|mime", "iiurlwidth": 1024,
        })
        url = "https://commons.wikimedia.org/w/api.php?" + params
        res = subprocess.run(["curl.exe", "-sSL", "--max-time", "20", "-A", "VibeFilmUSA/1.0", url], capture_output=True, timeout=25)
        txt = res.stdout.decode("utf-8", errors="replace")
        if not txt.strip().startswith("{"):
            continue
        pages = list(json.loads(txt).get("query", {}).get("pages", {}).values())
        for p in pages:
            raw_title = p.get("title") or ""
            title = raw_title.lower()
            if raw_title in used_titles or any(bw in title for bw in BAD_WORDS):
                continue
            ii = (p.get("imageinfo") or [{}])[0]
            w, h, mime = ii.get("width", 0), ii.get("height", 0), ii.get("mime", "")
            u = ii.get("thumburl") or ii.get("url")
            if u and "jpeg" in mime and w >= 720 and w > h:
                r2 = subprocess.run(["curl.exe", "-sSL", "--max-time", "25", "-A", "VibeFilmUSA/1.0", "-o", str(out_path), u], capture_output=True, timeout=30)
                if r2.returncode == 0 and out_path.exists() and out_path.stat().st_size > 20000 and is_color_photo(out_path):
                    used_titles.add(raw_title)
                    print(f"[OK] {key:20s} -> {raw_title}", flush=True)
                    return True
    print(f"[MISS] {key}", flush=True)
    return False


def make_contact_sheet() -> None:
    QA_DIR.mkdir(parents=True, exist_ok=True)
    names = list(QUERIES.keys())
    cw, ch = 360, 240
    sheet = Image.new("RGB", (cw * 5, ch * 3), (12, 18, 32))
    draw = ImageDraw.Draw(sheet)
    for idx, nm in enumerate(names):
        p = SCENERY_DIR / f"{nm}.jpg"
        r, c = divmod(idx, 5)
        if p.exists():
            im = Image.open(p).convert("RGB").resize((cw - 8, ch - 28))
            sheet.paste(im, (c * cw + 4, r * ch + 4))
        draw.text((c * cw + 10, r * ch + ch - 22), f"{idx+1:02d} {nm}", fill=(243, 207, 122))
    out = QA_DIR / "scenery_15_contact_sheet.jpg"
    sheet.save(out, quality=88)
    print(f"[OK] Contact sheet -> {out}", flush=True)


if __name__ == "__main__":
    SCENERY_DIR.mkdir(parents=True, exist_ok=True)
    used: set[str] = set()
    for k, ql in QUERIES.items():
        out_p = SCENERY_DIR / f"{k}.jpg"
        if not out_p.exists():
            fetch_best(k, ql, out_p, used)
    make_contact_sheet()
