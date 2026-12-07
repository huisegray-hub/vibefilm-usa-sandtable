"""119.5s Americana Folk/Blues/Brass 5-Tier Soundtrack + Regional Foley Generator (48kHz Stereo WAV)."""
import argparse
import json
import wave
from pathlib import Path
import numpy as np

from usa_instruments import (
    SR,
    american_siren,
    americana_guitar,
    apply_reverb,
    blues_harmonica,
    cinematic_boom,
    dispatch_chirp,
    federal_brass,
    stomp_drum,
    storm_wind,
    sub_drone,
    thunder_and_arc,
)

ROOT = Path(__file__).resolve().parent.parent
DATA_JSON = ROOT / "data" / "regions_en.json"
TIER_RMS_DB = {"T1": -20.5, "T2": -17.5, "T3": -14.5, "T4": -11.5, "T5": -8.2}
# Authentic American Folk Major & Delta Blues Pentatonic Scales
FOLK_MAJ = [329.63, 369.99, 415.30, 493.88, 554.37, 659.25]
BLUES_MIN = [146.83, 174.61, 196.00, 207.65, 220.00, 261.63, 293.66]


def mix_stereo(buf: np.ndarray, sig: np.ndarray, start_s: float, pan: float = 0.0) -> None:
    i0 = int(round(start_s * SR))
    if i0 < 0 or i0 >= len(buf):
        return
    i1 = min(len(buf), i0 + len(sig))
    chunk = sig[: i1 - i0]
    ang = (pan + 1.0) * np.pi / 4.0
    buf[i0:i1, 0] += chunk * np.cos(ang)
    buf[i0:i1, 1] += chunk * np.sin(ang)


def normalize_rms(buf: np.ndarray, target_db: float) -> np.ndarray:
    rms = float(np.sqrt(np.mean(buf ** 2)) + 1e-12)
    gain = 10.0 ** ((target_db - 20.0 * np.log10(rms)) / 20.0)
    out = buf * gain
    peak = float(np.max(np.abs(out)) + 1e-12)
    if peak > 0.95:
        out = np.tanh(out / peak * 1.40) * 0.93
    return out


def render_intro(dur: float) -> np.ndarray:
    n = int(round(dur * SR))
    buf = np.zeros((n, 2), dtype=np.float64)
    mix_stereo(buf, storm_wind(dur, 0.20, seed=10), 0.0, 0.0)
    mix_stereo(buf, dispatch_chirp(0.32, seed=1), 0.08, -0.2)
    mix_stereo(buf, sub_drone(55.0, dur, 0.28, 1.2), 0.0, 0.0)
    mix_stereo(buf, federal_brass(146.83, 2.4, 0.34), 0.35, -0.20)
    mix_stereo(buf, federal_brass(220.00, 2.2, 0.30), 0.65, 0.20)
    for i, t0 in enumerate([0.22, 0.58, 0.92, 1.24, 1.55]):
        mix_stereo(buf, cinematic_boom(0.42, 0.25 + i * 0.08, 1.1 + i * 0.1), t0, 0.0)
    for i, f in enumerate([329.63, 415.30, 493.88, 554.37, 659.25, 493.88]):
        mix_stereo(buf, americana_guitar(f, 0.9, 0.28, 0.996, 20 + i), 0.50 + i * 0.32, -0.3 + (i % 3) * 0.3)
    buf = apply_reverb(buf, 0.34)
    fade = int(0.25 * SR)
    buf[-fade:] *= np.linspace(1.0, 0.0, fade)[:, None]
    return normalize_rms(buf, -13.5)


def render_card_audio(card: dict, dur: float, seed: int) -> np.ndarray:
    n = int(round(dur * SR))
    buf = np.zeros((n, 2), dtype=np.float64)
    tier = card["tier"]
    mode = card.get("fpv_mode", "mid_atlantic_nyc")
    beat = dur / 16.0
    mix_stereo(buf, storm_wind(dur, 0.14 if tier in ("T1", "T2") else 0.24, seed=seed), 0.0, 0.0)

    if tier == "T1":
        # Warm Americana Folk Guitar + Soulful Harmonica + Light Stomp
        notes = [329.63, 369.99, 415.30, 493.88, 554.37, 493.88, 415.30, 659.25]
        for b in range(16):
            mix_stereo(buf, stomp_drum("kick" if b % 4 == 0 else "snare", 0.20 if b % 2 == 0 else 0.11, seed + b), b * beat, -0.15 if b % 2 else 0.15)
            mix_stereo(buf, americana_guitar(notes[(b + seed) % len(notes)], 0.78, 0.28, 0.996, seed + 50 + b), b * beat, -0.25 if b % 2 else 0.25)
        mix_stereo(buf, blues_harmonica(659.25, 493.88, 2.1, 0.18, 0.10, seed), 1.35, 0.18)
        mix_stereo(buf, blues_harmonica(493.88, 659.25, 2.3, 0.18, 0.10, seed + 2), 5.20, -0.18)
    elif tier == "T2":
        mix_stereo(buf, sub_drone(73.42, dur, 0.18, 0.9), 0.0, 0.0)
        notes = [146.83, 174.61, 220.0, 261.63, 220.0, 196.0, 174.61, 146.83]
        for b in range(16):
            mix_stereo(buf, stomp_drum("kick" if b % 2 == 0 else "snare", 0.26, seed + b), b * beat, 0.0)
            mix_stereo(buf, americana_guitar(notes[(b + seed) % len(notes)], 0.65, 0.28, 0.994, seed + b), b * beat, -0.3 if b % 2 else 0.3)
        mix_stereo(buf, blues_harmonica(349.23, 293.66, 2.6, 0.24, 0.15, seed), 0.9, 0.22)
        mix_stereo(buf, blues_harmonica(392.00, 293.66, 2.4, 0.22, 0.15, seed + 3), 5.1, -0.20)
    elif tier == "T3":
        mix_stereo(buf, sub_drone(65.41, dur, 0.28, 1.8), 0.0, 0.0)
        ost = [146.83, 174.61, 196.0, 207.65, 196.0, 174.61, 146.83, 220.0]
        for b in range(32):
            t0 = b * (beat / 2.0)
            if b % 2 == 0:
                mix_stereo(buf, cinematic_boom(0.32, 0.34, 1.0), t0, 0.0)
            mix_stereo(buf, stomp_drum("kick" if b % 4 == 0 else "snare", 0.28, seed + b), t0, -0.22 if b % 2 else 0.22)
            mix_stereo(buf, americana_guitar(ost[(b + seed) % len(ost)], 0.36, 0.26, 0.992, seed + 80 + b), t0, 0.25 if b % 2 else -0.25)
    elif tier == "T4":
        mix_stereo(buf, sub_drone(55.0, dur, 0.42, 2.6), 0.0, 0.0)
        mix_stereo(buf, american_siren(3.0, 0.15, 520.0, 960.0, 0.65), 1.2, 0.15)
        for b in range(32):
            t0 = b * (beat / 2.0)
            mix_stereo(buf, cinematic_boom(0.36, 0.46 if b % 2 == 0 else 0.30, 1.25), t0, -0.15 if b % 2 else 0.15)
            mix_stereo(buf, americana_guitar(BLUES_MIN[(b * 2 + seed) % len(BLUES_MIN)], 0.28, 0.22, 0.990, seed + b), t0, 0.32 if b % 2 else -0.32)
    else:
        mix_stereo(buf, sub_drone(46.25, dur, 0.56, 3.8), 0.0, 0.0)
        mix_stereo(buf, american_siren(dur - 0.4, 0.28, 560.0, 1220.0, 0.85), 0.2, 0.0)
        for b in range(36):
            t0 = b * (dur / 36.0)
            mix_stereo(buf, cinematic_boom(0.34, 0.62 if b % 2 == 0 else 0.44, 1.55), t0, -0.2 if b % 2 else 0.2)
        mix_stereo(buf, thunder_and_arc(1.8, 0.58, seed + 1), 1.6, -0.35)
        mix_stereo(buf, thunder_and_arc(1.9, 0.68, seed + 2), 6.10, 0.25)

    # Monitor cut dispatch radio chirp + scene-synced American foley
    mix_stereo(buf, dispatch_chirp(0.36, seed + 90), 4.98, 0.0)
    if mode in ("deep_south_storm", "appalachia_tornado", "florida_hurricane"):
        mix_stereo(buf, thunder_and_arc(1.9, 0.56, seed + 33), 6.12, 0.22)
        mix_stereo(buf, american_siren(2.4, 0.16, 520.0, 1020.0, 0.78), 5.75, -0.18)
    elif mode in ("ny_metro_cab", "california_wildfire", "rust_belt_ltrain", "southwest_border_watch", "carolinas_georgia_gridlock"):
        mix_stereo(buf, american_siren(1.9, 0.15, 580.0, 1140.0, 0.82), 5.95, -0.22)
    elif mode in ("texas_highway", "pacific_nw_rain", "capital_corridor_mall"):
        mix_stereo(buf, dispatch_chirp(0.24, seed + 55), 6.20, 0.25)

    buf = apply_reverb(buf, 0.26)
    fade = int(0.14 * SR)
    buf[:fade] *= np.linspace(0.0, 1.0, fade)[:, None]
    buf[-fade:] *= np.linspace(1.0, 0.0, fade)[:, None]
    return normalize_rms(buf, TIER_RMS_DB[tier])


def render_summary(dur: float) -> np.ndarray:
    n = int(round(dur * SR))
    buf = np.zeros((n, 2), dtype=np.float64)
    mix_stereo(buf, storm_wind(dur, 0.18, seed=99), 0.0, 0.0)
    mix_stereo(buf, sub_drone(73.42, dur, 0.28, 0.8), 0.0, 0.0)
    mix_stereo(buf, cinematic_boom(0.95, 0.58, 1.35), 0.08, 0.0)
    mix_stereo(buf, federal_brass(146.83, 5.2, 0.30), 0.40, -0.15)
    mix_stereo(buf, federal_brass(220.00, 4.8, 0.26), 0.80, 0.15)
    desc = [554.37, 493.88, 415.30, 369.99, 329.63, 246.94, 220.0, 164.81]
    for i, f in enumerate(desc):
        mix_stereo(buf, americana_guitar(f, 1.8, 0.28, 0.996, 300 + i), 0.25 + i * 0.42, -0.35 + i * 0.10)
    mix_stereo(buf, blues_harmonica(493.88, 329.63, 4.4, 0.22, 0.14, 77), 1.5, 0.0)
    buf = apply_reverb(buf, 0.36)
    fade = int(0.85 * SR)
    buf[-fade:] *= np.linspace(1.0, 0.0, fade)[:, None]
    return normalize_rms(buf, -14.0)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--intro-sec", type=float, default=3.5)
    ap.add_argument("--card-sec", type=float, default=9.0)
    ap.add_argument("--summary-sec", type=float, default=8.0)
    ap.add_argument("--out", type=Path, default=ROOT / "build" / "soundtrack_en.wav")
    args = ap.parse_args()

    cards = json.loads(DATA_JSON.read_text(encoding="utf-8"))["cards"]
    segs = [render_intro(args.intro_sec)]
    for i, c in enumerate(cards):
        segs.append(render_card_audio(c, args.card_sec, seed=100 + i * 17))
    segs.append(render_summary(args.summary_sec))

    full = np.concatenate(segs, axis=0)
    full = np.clip(full, -0.98, 0.98)
    pcm = (full * 32767.0).astype("<i2")
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(args.out), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"[OK] Soundtrack -> {args.out} ({len(full)/SR:.2f}s, 48kHz stereo)")


if __name__ == "__main__":
    main()
