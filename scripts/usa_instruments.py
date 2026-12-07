"""American Folk/Blues/Cinematic Brass Instrument & Regional Foley Synth Engine (48kHz)."""
import numpy as np

SR = 48000


def _env(n: int, attack_s: float, release_s: float) -> np.ndarray:
    e = np.ones(n, dtype=np.float64)
    a = max(1, min(n // 2, int(attack_s * SR)))
    r = max(1, min(n - a, int(release_s * SR)))
    e[:a] = np.linspace(0.0, 1.0, a)
    e[-r:] = np.linspace(1.0, 0.0, r)
    return e


def americana_guitar(freq: float, dur: float, amp: float = 0.34, damp: float = 0.996, seed: int = 1) -> np.ndarray:
    """Karplus-Strong bright steel-string acoustic guitar / Appalachian banjo pluck."""
    n = max(16, int(dur * SR))
    period = max(4, int(round(SR / max(50.0, freq))))
    rng = np.random.default_rng(seed)
    buf = rng.uniform(-1.0, 1.0, period)
    buf = np.convolve(buf, [0.15, 0.70, 0.15], mode="same")
    out = np.zeros(n, dtype=np.float64)
    for i in range(n):
        idx = i % period
        nxt = (idx + 1) % period
        val = damp * 0.5 * (buf[idx] + buf[nxt])
        buf[idx] = val
        out[i] = val
    t = np.arange(n) / SR
    body = 0.24 * np.sin(2 * np.pi * freq * t) * np.exp(-t * 4.2) + 0.14 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 7.8)
    out = (out + body) * _env(n, 0.002, min(0.09, dur * 0.35))
    mx = float(np.max(np.abs(out)) + 1e-12)
    return (out / mx) * amp


def blues_harmonica(f1: float, f2: float, dur: float, amp: float = 0.24, breath: float = 0.12, seed: int = 7) -> np.ndarray:
    """Soulful American Blues Harmonica with pitch-bend reed harmonics and breathy vibrato."""
    n = max(16, int(dur * SR))
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    bend = f1 + (f2 - f1) * np.clip(t / max(0.08, dur * 0.28), 0.0, 1.0)
    vib = 1.0 + 0.015 * np.sin(2 * np.pi * 5.6 * t) * np.clip(t * 2.6, 0.0, 1.0)
    phase = 2 * np.pi * np.cumsum(bend * vib) / SR
    tone = 0.62 * np.sin(phase) + 0.28 * np.sin(2 * phase) + 0.18 * np.sin(3 * phase) + 0.08 * np.sin(5 * phase)
    air = np.convolve(rng.normal(0.0, 1.0, n), np.hanning(17) / np.sum(np.hanning(17)), mode="same") * breath
    return np.tanh((tone + air) * 1.15) * _env(n, min(0.12, dur * 0.22), min(0.20, dur * 0.30)) * amp


def federal_brass(freq: float, dur: float, amp: float = 0.30) -> np.ndarray:
    """Cinematic American French horn / brass swell for Federal intro & summary."""
    n = max(16, int(dur * SR))
    t = np.arange(n) / SR
    swell = np.sin(np.pi * np.clip(t / dur, 0.0, 1.0)) ** 0.7
    sig = (0.55 * np.sin(2 * np.pi * freq * t) + 0.32 * np.sin(4 * np.pi * freq * t)
           + 0.18 * np.sin(6 * np.pi * freq * t) + 0.09 * np.sin(8 * np.pi * freq * t))
    return np.tanh(sig * 1.2) * swell * _env(n, 0.08, 0.25) * amp


def stomp_drum(kind: str = "kick", amp: float = 0.42, seed: int = 3) -> np.ndarray:
    """Americana stomp kick / crisp military snare rim."""
    rng = np.random.default_rng(seed)
    if kind == "kick":
        dur = 0.30
        n = int(dur * SR)
        t = np.arange(n) / SR
        f = 58.0 + 72.0 * np.exp(-t * 30.0)
        ph = 2 * np.pi * np.cumsum(f) / SR
        sig = np.sin(ph) * np.exp(-t * 9.5) + 0.18 * rng.normal(0, 1, n) * np.exp(-t * 52.0)
    else:
        dur = 0.13
        n = int(dur * SR)
        t = np.arange(n) / SR
        sig = (np.sin(2 * np.pi * 240 * t) * 0.32 + rng.normal(0, 1, n) * 0.68) * np.exp(-t * 28.0)
    return sig * amp


def cinematic_boom(dur: float = 0.48, amp: float = 0.55, punch: float = 1.0) -> np.ndarray:
    n = max(16, int(dur * SR))
    t = np.arange(n) / SR
    f = 44.0 + 76.0 * punch * np.exp(-t * 24.0)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sig = np.sin(ph) * np.exp(-t * 5.8) + 0.32 * np.sin(2 * ph) * np.exp(-t * 13.0)
    return np.tanh(sig * 1.35) * amp


def sub_drone(freq: float, dur: float, amp: float = 0.32, lfo_hz: float = 1.6) -> np.ndarray:
    n = max(16, int(dur * SR))
    t = np.arange(n) / SR
    mod = 0.72 + 0.28 * np.sin(2 * np.pi * lfo_hz * t)
    sig = 0.70 * np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 1.5 * t) + 0.14 * np.sin(2 * np.pi * freq * 2.01 * t)
    return sig * mod * _env(n, 0.12, 0.18) * amp


def storm_wind(dur: float, amp: float = 0.18, seed: int = 11) -> np.ndarray:
    n = max(16, int(dur * SR))
    rng = np.random.default_rng(seed)
    noise = rng.normal(0.0, 1.0, n)
    k = np.hanning(91)
    k /= np.sum(k)
    smooth = np.convolve(noise, k, mode="same")
    t = np.arange(n) / SR
    gust = 0.52 + 0.48 * np.sin(2 * np.pi * 0.46 * t + seed)
    return smooth * gust * _env(n, 0.20, 0.25) * (amp * 3.2)


def dispatch_chirp(amp: float = 0.34, seed: int = 42) -> np.ndarray:
    """American Police/NOAA Tactical Dispatch Radio Beep + Static."""
    dur = 0.24
    n = int(dur * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    f = np.where(t < 0.09, 1280.0, 1680.0)
    beep = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 24.0) * 0.58
    static = rng.normal(0, 1, n) * np.exp(-t * 16.0) * 0.42
    return (beep + static) * amp


def american_siren(dur: float, amp: float = 0.24, f_lo: float = 520.0, f_hi: float = 1180.0, rate: float = 0.72) -> np.ndarray:
    """Classic U.S. Emergency Wail / Yelp Siren."""
    n = max(16, int(dur * SR))
    t = np.arange(n) / SR
    sweep = f_lo + (f_hi - f_lo) * (0.5 - 0.5 * np.cos(2 * np.pi * rate * t))
    ph = 2 * np.pi * np.cumsum(sweep) / SR
    sig = 0.65 * np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    return np.tanh(sig * 1.2) * _env(n, 0.12, 0.22) * amp


def thunder_and_arc(dur: float = 1.8, amp: float = 0.62, seed: int = 9) -> np.ndarray:
    """Lightning crack / transformer arc flash + rolling sub-bass thunder."""
    n = max(16, int(dur * SR))
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    crack = rng.normal(0, 1, n) * np.exp(-((t - 0.16) / 0.04) ** 2) * 0.78
    roll_t = np.maximum(0.0, t - 0.18)
    mask = (t >= 0.18).astype(np.float64)
    sub = np.sin(2 * np.pi * np.cumsum(38.0 + 74.0 * np.exp(-roll_t * 14.0)) / SR) * np.exp(-roll_t * 2.8)
    roar = np.convolve(rng.normal(0, 1, n), np.hanning(45) / np.sum(np.hanning(45)), mode="same") * np.exp(-roll_t * 2.4) * 1.9
    return np.tanh((crack + (sub + roar) * mask) * 1.3) * amp


def apply_reverb(stereo: np.ndarray, wet: float = 0.24) -> np.ndarray:
    out = stereo.copy()
    for d_ms, gain in [(43, 0.36), (89, 0.24), (151, 0.15), (223, 0.09)]:
        d = int(d_ms * SR / 1000)
        if d < len(out):
            out[d:, 0] += stereo[:-d, 1] * (gain * wet)
            out[d:, 1] += stereo[:-d, 0] * (gain * wet)
    return out
