"""Download z=6 pure satellite tiles of the Contiguous USA, color-grade into Federal Navy Twilight tone,
and align all 49 official Census ADM1 units (48 states + DC) into 12 strategic U.S. zones in Web Mercator."""
import concurrent.futures
import io
import json
import math
import subprocess
from pathlib import Path
from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
GEOJSON = ROOT / "data" / "us_adm1.geojson"
DATA_JSON = ROOT / "data" / "regions_en.json"
OUT_SAT = ROOT / "assets" / "usa_satellite_base.jpg"
OUT_GEOM_JS = ROOT / "prototype" / "map-geometry.js"
OUT_DATA_JS = ROOT / "prototype" / "data.js"

Z = 6
X0, X1 = 9, 21    # 13 tiles -> 3328 px (lon ~-129.38 .. -56.25)
Y0, Y1 = 18, 30   # 13 tiles -> 3328 px (lat ~61.61 .. 11.18)
W = (X1 - X0 + 1) * 256
H = (Y1 - Y0 + 1) * 256


def proj_mercator(lon: float, lat: float) -> tuple[float, float]:
    n = 2.0 ** Z
    tx = (lon + 180.0) / 360.0 * n
    rad = math.radians(lat)
    ty = (1.0 - math.log(math.tan(rad) + 1.0 / math.cos(rad)) / math.pi) / 2.0 * n
    return round((tx - X0) * 256.0, 1), round((ty - Y0) * 256.0, 1)


def fetch_tile(xy: tuple[int, int]) -> tuple[int, int, Image.Image]:
    x, y = xy
    for attempt in range(4):
        url = f"https://mt{(x + y + attempt) % 4}.google.com/vt/lyrs=s&x={x}&y={y}&z={Z}"
        r = subprocess.run(
            ["curl.exe", "-sSL", "--max-time", "12", "-A", "Mozilla/5.0", url],
            capture_output=True, timeout=16,
        )
        if len(r.stdout) > 500:
            try:
                return x, y, Image.open(io.BytesIO(r.stdout)).convert("RGB")
            except Exception:
                pass
    raise RuntimeError(f"Failed to fetch tile z={Z} x={x} y={y}")


def build_satellite_basemap() -> None:
    if OUT_SAT.exists():
        print(f"[SKIP] {OUT_SAT.name} already exists")
        return
    canvas = Image.new("RGB", (W, H))
    coords = [(x, y) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1)]
    with concurrent.futures.ThreadPoolExecutor(8) as ex:
        for x, y, tile in ex.map(fetch_tile, coords):
            canvas.paste(tile, ((x - X0) * 256, (y - Y0) * 256))

    # Federal Navy & Continental Twilight Tactical Grade
    im = ImageEnhance.Contrast(canvas).enhance(1.18)
    im = ImageEnhance.Brightness(im).enhance(0.74)
    im = ImageEnhance.Color(im).enhance(0.92)
    r, g, b = im.split()
    r = r.point(lambda v: min(255, int(v * 0.92)))
    g = g.point(lambda v: min(255, int(v * 0.98)))
    b = b.point(lambda v: min(255, int(v * 1.10)))
    graded = Image.merge("RGB", (r, g, b))
    OUT_SAT.parent.mkdir(parents=True, exist_ok=True)
    graded.save(OUT_SAT, quality=91, optimize=True)
    print(f"[OK] Saved real satellite basemap {OUT_SAT.name} ({W}x{H})")


ZONE_MAP = {
    "New York": "ny_metro", "New Jersey": "ny_metro", "Connecticut": "ny_metro",
    "California": "california",
    "Montana": "northern_rockies", "Wyoming": "northern_rockies", "Idaho": "northern_rockies",
    "Texas": "texas",
    "Illinois": "rust_belt", "Indiana": "rust_belt", "Ohio": "rust_belt", "Michigan": "rust_belt",
    "Minnesota": "northern_plains", "Wisconsin": "northern_plains", "Iowa": "northern_plains",
    "North Dakota": "northern_plains", "South Dakota": "northern_plains",
    "Nebraska": "northern_plains", "Kansas": "northern_plains",
    "District of Columbia": "capital_corridor", "Maryland": "capital_corridor",
    "Virginia": "capital_corridor", "Delaware": "capital_corridor", "Pennsylvania": "capital_corridor",
    "Arizona": "southwest_border", "New Mexico": "southwest_border", "Nevada": "southwest_border",
    "Florida": "florida",
    "Colorado": "colorado_utah", "Utah": "colorado_utah",
    "Washington": "pacific_nw", "Oregon": "pacific_nw",
    "West Virginia": "appalachia_tornado", "Kentucky": "appalachia_tornado", "Tennessee": "appalachia_tornado",
    "Arkansas": "appalachia_tornado", "Oklahoma": "appalachia_tornado", "Missouri": "appalachia_tornado",
    "Maine": "new_england", "Vermont": "new_england", "New Hampshire": "new_england",
    "Massachusetts": "new_england", "Rhode Island": "new_england",
    "Georgia": "carolinas_georgia", "North Carolina": "carolinas_georgia", "South Carolina": "carolinas_georgia",
    "Louisiana": "deep_south_delta", "Mississippi": "deep_south_delta", "Alabama": "deep_south_delta",
}

ZONE_META = {
    "ny_metro":           {"name": "NY TRI-STATE",  "group": "caution",  "fs": 20, "lon": -75.20, "lat": 42.65},
    "california":         {"name": "CALIFORNIA",    "group": "danger",   "fs": 22, "lon": -119.50,"lat": 36.80},
    "northern_rockies":   {"name": "N. ROCKIES",    "group": "safe",     "fs": 21, "lon": -110.20,"lat": 45.40},
    "texas":              {"name": "TEXAS",         "group": "caution",  "fs": 24, "lon": -99.30, "lat": 31.30},
    "rust_belt":          {"name": "RUST BELT",     "group": "danger",   "fs": 20, "lon": -85.80, "lat": 40.90},
    "northern_plains":    {"name": "N. PLAINS",     "group": "safe",     "fs": 21, "lon": -97.60, "lat": 43.90},
    "capital_corridor":   {"name": "CAPITOL BELT",  "group": "caution",  "fs": 19, "lon": -77.60, "lat": 39.80},
    "southwest_border":   {"name": "SW BORDER",     "group": "critical", "fs": 20, "lon": -111.80,"lat": 35.60},
    "florida":            {"name": "FLORIDA",       "group": "danger",   "fs": 20, "lon": -81.70, "lat": 28.40},
    "colorado_utah":      {"name": "CO · UTAH",     "group": "safe",     "fs": 20, "lon": -108.50,"lat": 39.20},
    "pacific_nw":         {"name": "PACIFIC NW",    "group": "caution",  "fs": 20, "lon": -120.40,"lat": 45.60},
    "appalachia_tornado": {"name": "APPALACHIA",    "group": "critical", "fs": 19, "lon": -91.20, "lat": 36.60},
    "new_england":        {"name": "NEW ENGLAND",   "group": "safe",     "fs": 20, "lon": -70.30, "lat": 44.50},
    "carolinas_georgia":  {"name": "CAROLINAS · GA","group": "danger",   "fs": 19, "lon": -81.60, "lat": 34.10},
    "deep_south_delta":   {"name": "DEEP SOUTH",    "group": "hellfire", "fs": 19, "lon": -89.60, "lat": 32.10},
}


def ring_to_pts(ring: list[list[float]]) -> list[tuple[float, float]]:
    pts = [proj_mercator(p[0], p[1]) for p in ring]
    if len(pts) < 3:
        return []
    clean = [pts[0]]
    for pt in pts[1:]:
        if abs(pt[0] - clean[-1][0]) > 0.65 or abs(pt[1] - clean[-1][1]) > 0.65:
            clean.append(pt)
    return clean if len(clean) >= 3 else []


def pts_to_path(pts: list[tuple[float, float]]) -> str:
    return f"M {pts[0][0]} {pts[0][1]} " + " ".join(f"L {x} {y}" for x, y in pts[1:]) + " Z"


def poly_area(pts: list[tuple[float, float]]) -> float:
    return abs(sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))) * 0.5


def make_mini_path(poly_list: list[list[tuple[float, float]]], bbox: dict) -> str:
    bw, bh = max(1.0, bbox["w"]), max(1.0, bbox["h"])
    sc = 82.0 / max(bw, bh)
    ox = (100.0 - bw * sc) * 0.5
    oy = (100.0 - bh * sc) * 0.5
    parts = []
    for pts in poly_list:
        mpts = [(round(ox + (x - bbox["x"]) * sc, 1), round(oy + (y - bbox["y"]) * sc, 1)) for x, y in pts]
        parts.append(pts_to_path(mpts))
    return " ".join(parts)


def build_geometry() -> None:
    geo = json.loads(GEOJSON.read_text(encoding="utf-8-sig"))
    zone_polys: dict[str, list[list[tuple[float, float]]]] = {k: [] for k in ZONE_META}
    for feat in geo["features"]:
        sname = feat["properties"].get("NAME") or feat["properties"].get("name")
        if sname not in ZONE_MAP:
            continue
        zid = ZONE_MAP[sname]
        geom = feat["geometry"]
        polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
        for poly in polys:
            pts = ring_to_pts(poly[0])
            if pts and poly_area(pts) >= 4.0:
                zone_polys[zid].append(pts)

    regions, all_xs, all_ys = [], [], []
    for zid, meta in ZONE_META.items():
        plist = zone_polys[zid]
        flat = [pt for p in plist for pt in p]
        xs, ys = [p[0] for p in flat], [p[1] for p in flat]
        all_xs.extend(xs); all_ys.extend(ys)
        bbox = {"x": round(min(xs), 1), "y": round(min(ys), 1), "w": round(max(xs) - min(xs), 1), "h": round(max(ys) - min(ys), 1)}
        lx, ly = proj_mercator(meta["lon"], meta["lat"])
        regions.append({
            "id": zid, "name": meta["name"], "group": meta["group"],
            "d": " ".join(pts_to_path(p) for p in plist),
            "mini_d": make_mini_path(plist, bbox),
            "bbox": bbox, "lx": lx, "ly": ly, "fs": meta["fs"],
        })

    usa_bbox = {
        "x": round(min(all_xs), 1), "y": round(min(all_ys), 1),
        "w": round(max(all_xs) - min(all_xs), 1), "h": round(max(all_ys) - min(all_ys), 1),
    }

    landmarks_raw = [
        ("Manhattan", -74.00, 40.71, "city", "start", "ny_metro"),
        ("Newark", -74.17, 40.73, "city", "end", "ny_metro"),
        ("SF · Silicon Valley", -122.42, 37.77, "sect", "start", "california"),
        ("Los Angeles", -118.24, 34.05, "danger", "start", "california"),
        ("Yellowstone", -110.58, 44.42, "sect", "start", "northern_rockies"),
        ("Boise", -116.20, 43.61, "city", "start", "northern_rockies"),
        ("Austin", -97.74, 30.27, "sect", "start", "texas"),
        ("Dallas", -96.80, 32.78, "city", "start", "texas"),
        ("Houston", -95.37, 29.76, "danger", "start", "texas"),
        ("Chicago", -87.63, 41.88, "danger", "end", "rust_belt"),
        ("Detroit", -83.05, 42.33, "danger", "start", "rust_belt"),
        ("Minneapolis", -93.26, 44.98, "sect", "start", "northern_plains"),
        ("Mt. Rushmore", -103.46, 43.88, "sect", "end", "northern_plains"),
        ("Washington D.C.", -77.04, 38.90, "sect", "end", "capital_corridor"),
        ("Philadelphia", -75.16, 39.95, "city", "start", "capital_corridor"),
        ("Baltimore", -76.61, 39.29, "danger", "start", "capital_corridor"),
        ("Phoenix", -112.07, 33.45, "danger", "start", "southwest_border"),
        ("Las Vegas", -115.14, 36.17, "city", "end", "southwest_border"),
        ("El Paso Border", -106.48, 31.76, "danger", "start", "southwest_border"),
        ("Miami", -80.19, 25.76, "danger", "end", "florida"),
        ("Orlando", -81.38, 28.54, "city", "end", "florida"),
        ("Denver", -104.99, 39.74, "sect", "start", "colorado_utah"),
        ("Salt Lake City", -111.89, 40.76, "sect", "end", "colorado_utah"),
        ("Seattle", -122.33, 47.61, "sect", "start", "pacific_nw"),
        ("Portland", -122.68, 45.52, "danger", "start", "pacific_nw"),
        ("Nashville", -86.78, 36.16, "city", "start", "appalachia_tornado"),
        ("Oklahoma City", -97.52, 35.47, "danger", "end", "appalachia_tornado"),
        ("St. Louis", -90.20, 38.63, "danger", "start", "appalachia_tornado"),
        ("Boston", -71.06, 42.36, "sect", "start", "new_england"),
        ("Portland ME", -70.25, 43.66, "sect", "start", "new_england"),
        ("Atlanta", -84.39, 33.75, "danger", "end", "carolinas_georgia"),
        ("Charlotte", -80.84, 35.23, "city", "start", "carolinas_georgia"),
        ("New Orleans", -90.07, 29.95, "danger", "start", "deep_south_delta"),
        ("Jackson", -90.18, 32.30, "danger", "end", "deep_south_delta"),
        ("Birmingham", -86.80, 33.52, "danger", "start", "deep_south_delta"),
    ]
    landmarks = [{"name": n, "x": proj_mercator(lo, la)[0], "y": proj_mercator(lo, la)[1], "kind": k, "anc": a, "zone": z} for n, lo, la, k, a, z in landmarks_raw]


    # Iconic Mississippi + Missouri River System
    mississippi = [proj_mercator(lo, la) for lo, la in [
        (-95.20, 47.24), (-93.26, 44.98), (-91.24, 43.81), (-90.57, 41.52),
        (-90.19, 38.62), (-89.18, 37.00), (-90.05, 35.15), (-90.88, 32.35),
        (-91.19, 30.45), (-90.07, 29.95), (-89.25, 29.15),
    ]]
    missouri = [proj_mercator(lo, la) for lo, la in [
        (-111.50, 45.93), (-106.40, 48.02), (-100.78, 46.81), (-96.40, 42.50),
        (-95.93, 41.25), (-94.58, 39.10), (-90.19, 38.62),
    ]]
    river_path = (
        "M " + " L ".join(f"{x} {y}" for x, y in mississippi)
        + " M " + " L ".join(f"{x} {y}" for x, y in missouri)
    )

    # Historic Route 66 (Chicago -> LA) & East Coast I-95 Corridor (Maine -> Miami)
    route66 = [proj_mercator(lo, la) for lo, la in [
        (-87.63, 41.88), (-90.19, 38.62), (-94.51, 37.08), (-97.52, 35.47),
        (-101.83, 35.22), (-106.65, 35.08), (-111.65, 35.20), (-118.49, 34.01),
    ]]
    i95 = [proj_mercator(lo, la) for lo, la in [
        (-70.25, 43.66), (-71.06, 42.36), (-74.00, 40.71), (-77.04, 38.90),
        (-78.64, 35.78), (-81.09, 32.08), (-81.65, 30.33), (-80.19, 25.76),
    ]]
    highway_lane = (
        "M " + " L ".join(f"{x} {y}" for x, y in route66)
        + " M " + " L ".join(f"{x} {y}" for x, y in i95)
    )

    # U.S.-Mexico Southern Border Tension Belt
    border_pts = [proj_mercator(lo, la) for lo, la in [
        (-117.12, 32.53), (-114.72, 32.72), (-111.06, 31.33), (-108.21, 31.33),
        (-106.48, 31.76), (-104.37, 29.56), (-101.40, 29.75), (-99.50, 27.50), (-97.15, 25.95),
    ]]
    border_line = "M " + " L ".join(f"{x} {y}" for x, y in border_pts)

    geo_labels = [
        {"text": t, "x": proj_mercator(lo, la)[0], "y": proj_mercator(lo, la)[1], "kind": k}
        for t, lo, la, k in [
            ("PACIFIC OCEAN", -122.40, 31.60, "sea"),
            ("ATLANTIC OCEAN", -69.50, 34.80, "sea"),
            ("GULF OF MEXICO", -90.20, 25.80, "sea"),
            ("MISSISSIPPI R.", -91.50, 37.80, "sea"),
            ("U.S.-MEXICO BORDER", -107.20, 29.30, "alert"),
            ("CANADA", -99.00, 52.20, "neighbor"),
            ("MEXICO", -103.50, 24.50, "neighbor"),
        ]
    ]

    geom_out = {
        "width": W, "height": H, "usa_bbox": usa_bbox,
        "basemap": "../assets/usa_satellite_base.jpg",
        "regions": regions, "landmarks": landmarks,
        "river_path": river_path, "highway_lane": highway_lane,
        "border_line": border_line, "geo_labels": geo_labels,
    }
    OUT_GEOM_JS.parent.mkdir(parents=True, exist_ok=True)
    OUT_GEOM_JS.write_text(f"window.USA_MAP_GEOM = {json.dumps(geom_out, ensure_ascii=False)};\n", encoding="utf-8")
    if DATA_JSON.exists():
        data = json.loads(DATA_JSON.read_text(encoding="utf-8"))
        OUT_DATA_JS.write_text(f"window.USA_DATA = {json.dumps(data, ensure_ascii=False, indent=2)};\n", encoding="utf-8")
    print(f"[OK] Aligned {len(regions)} USA Web Mercator zones + Rivers + Route66 + Border -> {OUT_GEOM_JS.name}")


if __name__ == "__main__":
    build_satellite_basemap()
    build_geometry()
