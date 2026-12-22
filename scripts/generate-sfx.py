"""Generate 4 copyright-free SFX WAV files for TikTok/Reels storytelling videos.

Outputs (22050 Hz, 16-bit mono PCM — crisp, compact, copyright-free):
  - public/sfx/pop.wav     (Pop-up card appearance)
  - public/sfx/whoosh.wav  (Scene transition swoosh)
  - public/sfx/ding.wav    (Key highlight / insight bell chime)
  - public/sfx/twist.wav   (Punchline / plot-twist comic stinger)
"""

import math
import os
import random
import struct
import wave

SAMPLE_RATE = 22050
TWO_PI = 2.0 * math.pi
OUT_DIR = os.path.join(os.getcwd(), "public", "sfx")


def clamp16(sample: float) -> int:
    s = max(-0.98, min(0.98, sample))
    return int(s * 32767.0)


def normalize(samples: list[float], peak_target: float = 0.85) -> list[float]:
    peak = max((abs(s) for s in samples), default=1.0)
    if peak < 1e-6:
        return samples
    gain = peak_target / peak
    return [s * gain for s in samples]


def write_wav(filename: str, samples: list[float]) -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    path = os.path.join(OUT_DIR, filename)
    packed = struct.pack(f"<{len(samples)}h", *(clamp16(s) for s in samples))
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(packed)
    size_kb = os.path.getsize(path) / 1024.0
    dur = len(samples) / SAMPLE_RATE
    print(f"Created {path} ({dur:.2f}s, {size_kb:.1f} KB)")


def generate_pop() -> list[float]:
    """Crisp upward pitch-bent UI bubble pop (~0.15s)."""
    dur = 0.15
    n = int(dur * SAMPLE_RATE)
    samples: list[float] = []
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        freq = 280.0 + 760.0 * (1.0 - math.exp(-t * 36.0))
        phase += TWO_PI * freq / SAMPLE_RATE
        env = min(1.0, t / 0.005) * math.exp(-t * 28.0)
        val = (math.sin(phase) + 0.22 * math.sin(phase * 2.0)) * env
        samples.append(val)
    return normalize(samples, 0.86)


def generate_whoosh() -> list[float]:
    """Smooth airy swept bandpass-like swoosh for scene transitions (~0.28s)."""
    rng = random.Random(21)
    dur = 0.28
    n = int(dur * SAMPLE_RATE)
    samples = [0.0] * n
    lp1 = 0.0
    lp2 = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        u = t / dur
        # Bell-shaped amplitude envelope peaking slightly before midpoint
        env = math.sin(u * math.pi) ** 1.6
        # Sweep filter cutoff up then down for authentic swoosh
        alpha = 0.04 + 0.34 * math.sin(u * math.pi)
        white = rng.uniform(-1.0, 1.0)
        lp1 = lp1 + alpha * (white - lp1)
        lp2 = lp2 + (alpha * 0.55) * (lp1 - lp2)
        band = lp1 - lp2 * 0.72
        samples[i] = band * env * 2.2
    return normalize(samples, 0.82)


def generate_ding() -> list[float]:
    """Bright warm bell chime for insight / highlight moments (~0.50s)."""
    dur = 0.50
    n = int(dur * SAMPLE_RATE)
    samples: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env1 = min(1.0, t / 0.004) * math.exp(-t * 6.2)
        env2 = min(1.0, t / 0.004) * math.exp(-t * 9.5)
        env3 = min(1.0, t / 0.004) * math.exp(-t * 14.0)
        # Sparkling bell partials (E6 + overtone shimmer)
        val = (
            math.sin(TWO_PI * 1318.51 * t) * env1 * 0.65
            + math.sin(TWO_PI * 2637.02 * t) * env2 * 0.25
            + math.sin(TWO_PI * 3951.07 * t) * env3 * 0.14
        )
        samples.append(val)
    return normalize(samples, 0.82)


def generate_twist() -> list[float]:
    """Classic comic/dramatic plot-twist stinger (quick rising slide + punchy chord hit, ~0.58s)."""
    dur = 0.58
    n = int(dur * SAMPLE_RATE)
    samples = [0.0] * n
    # Quick dramatic slide up into punchline hit (0.00s - 0.14s)
    slide_n = int(0.14 * SAMPLE_RATE)
    phase = 0.0
    for i in range(slide_n):
        t = i / SAMPLE_RATE
        u = i / slide_n
        freq = 196.0 + 392.0 * (u ** 1.5)
        phase += TWO_PI * freq / SAMPLE_RATE
        env = min(1.0, t / 0.01) * (0.4 + 0.6 * u)
        samples[i] += math.sin(phase) * env * 0.48
    # Punchy playful dim7/minor-ish comic stinger chord at 0.13s
    hit_start = int(0.13 * SAMPLE_RATE)
    chord = [220.00, 261.63, 311.13, 440.00]  # A diminished feel punchline hit
    for i in range(hit_start, n):
        t = (i - hit_start) / SAMPLE_RATE
        env = min(1.0, t / 0.008) * math.exp(-t * 5.8)
        chord_val = 0.0
        for idx, freq in enumerate(chord):
            # Tiny comic pitch wobble
            wob = 1.0 + 0.008 * math.sin(TWO_PI * 18.0 * t) * math.exp(-t * 6.0)
            chord_val += (
                math.sin(TWO_PI * freq * wob * t)
                + 0.28 * math.sin(TWO_PI * freq * 2.0 * t)
            ) * (0.28 - idx * 0.03)
        samples[i] += chord_val * env
    return normalize(samples, 0.86)


def main() -> None:
    write_wav("pop.wav", generate_pop())
    write_wav("whoosh.wav", generate_whoosh())
    write_wav("ding.wav", generate_ding())
    write_wav("twist.wav", generate_twist())


if __name__ == "__main__":
    main()
