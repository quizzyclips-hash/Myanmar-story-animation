"""Generate 3 copyright-free, seamlessly loopable ambient BGM WAV files.

Outputs (22050 Hz, 16-bit mono PCM — lightweight for GitHub & 8% video bed):
  - public/bgm/emotional_lofi.wav
  - public/bgm/calm_rain.wav
  - public/bgm/upbeat_comedy.wav
"""

import math
import os
import random
import struct
import wave

SAMPLE_RATE = 22050
TWO_PI = 2.0 * math.pi
OUT_DIR = os.path.join(os.getcwd(), "public", "bgm")


def clamp16(sample: float) -> int:
    s = max(-0.98, min(0.98, sample))
    return int(s * 32767.0)


def apply_loop_crossfade(samples: list[float], fade_sec: float = 0.6) -> list[float]:
    """Crossfade end tail into start head for a click-free seamless loop."""
    fade_len = min(int(fade_sec * SAMPLE_RATE), len(samples) // 6)
    if fade_len <= 0:
        return samples
    out = samples[:-fade_len]
    for i in range(fade_len):
        t = i / fade_len
        # Equal-power crossfade
        head_gain = math.sin(t * math.pi * 0.5)
        tail_gain = math.cos(t * math.pi * 0.5)
        out[i] = out[i] * head_gain + samples[len(samples) - fade_len + i] * tail_gain
    return out


def normalize(samples: list[float], target_peak: float = 0.72) -> list[float]:
    peak = max((abs(s) for s in samples), default=1.0)
    if peak < 1e-6:
        return samples
    gain = target_peak / peak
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
    print(f"Created {path} ({dur:.1f}s, {size_kb:.0f} KB)")


def generate_emotional_lofi() -> list[float]:
    """Warm Rhodes-style chord progression (Fmaj7 -> Em7 -> Dm7 -> Cmaj7) + soft vinyl crackle."""
    rng = random.Random(42)
    chord_dur = 4.0
    chords = [
        [174.61, 220.00, 261.63, 329.63],  # Fmaj7
        [164.81, 196.00, 246.94, 293.66],  # Em7
        [146.83, 174.61, 220.00, 261.63],  # Dm7
        [130.81, 164.81, 196.00, 246.94],  # Cmaj7
    ]
    total_sec = chord_dur * len(chords) + 0.6
    n = int(total_sec * SAMPLE_RATE)
    samples = [0.0] * n

    for idx, chord in enumerate(chords):
        start = int(idx * chord_dur * SAMPLE_RATE)
        end = min(n, int((idx + 1) * chord_dur * SAMPLE_RATE + 0.8 * SAMPLE_RATE))
        for i in range(start, end):
            t = (i - start) / SAMPLE_RATE
            attack = min(1.0, t / 0.18)
            release = math.exp(-t * 0.42)
            env = attack * release
            val = 0.0
            for j, freq in enumerate(chord):
                detune = 1.0 + (j - 1.5) * 0.0016
                # Warm electric piano tone (fundamental + gentle 2nd harmonic)
                tone = math.sin(TWO_PI * freq * detune * t) + 0.18 * math.sin(TWO_PI * freq * 2.0 * t)
                val += tone * env * 0.22
            # Soft sub-bass root note
            root = chord[0] * 0.5
            val += math.sin(TWO_PI * root * t) * attack * math.exp(-t * 0.35) * 0.28
            # Gentle bell arpeggio note midway
            if t > 1.8:
                mt = t - 1.8
                mel_freq = chord[2] * 2.0
                val += math.sin(TWO_PI * mel_freq * mt) * math.exp(-mt * 2.4) * 0.10
            samples[i] += val

    # Subtle warm vinyl dust & hiss
    lp = 0.0
    for i in range(n):
        white = rng.uniform(-1.0, 1.0)
        lp = lp * 0.92 + white * 0.08
        crackle = rng.uniform(-0.08, 0.08) if rng.random() < 0.0012 else 0.0
        samples[i] += lp * 0.025 + crackle

    samples = apply_loop_crossfade(samples, fade_sec=0.6)
    return normalize(samples, 0.72)


def generate_calm_rain() -> list[float]:
    """Soothing filtered rain ambience with gentle warm low-mid pad drone."""
    rng = random.Random(108)
    total_sec = 16.6
    n = int(total_sec * SAMPLE_RATE)
    samples = [0.0] * n

    # Pink-ish rain noise via stacked one-pole filters
    b0 = b1 = b2 = lp_prev = 0.0
    pad_freqs = [146.83, 220.00, 293.66]  # Soft D5 warm atmospheric pad

    for i in range(n):
        t = i / SAMPLE_RATE
        white = rng.uniform(-1.0, 1.0)
        b0 = 0.997 * b0 + white * 0.029
        b1 = 0.985 * b1 + white * 0.032
        b2 = 0.950 * b2 + white * 0.048
        rain = (b0 + b1 + b2 + white * 0.05) * 0.55

        # Gentle rain swell modulation
        swell = 0.85 + 0.15 * math.sin(TWO_PI * t / 16.0)
        # Soft lowpass smoothing so rain sounds cozy, not harsh
        lp_prev = lp_prev * 0.68 + (rain * swell) * 0.32

        # Occasional soft distant raindrop blip
        drop = 0.0
        if rng.random() < 0.002:
            drop = rng.uniform(-0.14, 0.14)

        # Ultra-gentle warm drone chord
        pad = 0.0
        for pf in pad_freqs:
            pad += math.sin(TWO_PI * pf * t) * 0.022
        pad *= 0.75 + 0.25 * math.sin(TWO_PI * t / 8.0)

        samples[i] = lp_prev + drop * 0.22 + pad

    samples = apply_loop_crossfade(samples, fade_sec=0.6)
    return normalize(samples, 0.68)


def generate_upbeat_comedy() -> list[float]:
    """Playful bouncy pizzicato/marimba satire groove in C major pentatonic."""
    rng = random.Random(77)
    bpm = 112.0
    beat_sec = 60.0 / bpm
    beats = 32  # 8 bars of 4/4
    total_sec = beats * beat_sec + 0.6
    n = int(total_sec * SAMPLE_RATE)
    samples = [0.0] * n

    # Catchy quirky marimba melody (Hz, beat_offset)
    melody = [
        (523.25, 0.0), (659.25, 0.5), (587.33, 1.0), (523.25, 1.5),
        (783.99, 2.0), (659.25, 3.0),
        (587.33, 4.0), (659.25, 4.5), (523.25, 5.0), (440.00, 5.5),
        (392.00, 6.0), (523.25, 7.0),
        (523.25, 8.0), (587.33, 8.5), (659.25, 9.0), (783.99, 9.5),
        (880.00, 10.0), (783.99, 10.5), (659.25, 11.0),
        (587.33, 12.0), (523.25, 12.5), (440.00, 13.0), (523.25, 14.0),
        (392.00, 15.0),
        # Second phrase playful turnaround
        (659.25, 16.0), (783.99, 16.5), (659.25, 17.0), (523.25, 17.5),
        (880.00, 18.0), (783.99, 19.0),
        (587.33, 20.0), (659.25, 20.5), (587.33, 21.0), (440.00, 21.5),
        (523.25, 22.0), (392.00, 23.0),
        (523.25, 24.0), (659.25, 24.5), (783.99, 25.0), (1046.50, 26.0),
        (880.00, 27.0), (783.99, 28.0), (659.25, 29.0), (587.33, 30.0),
        (523.25, 31.0),
    ]

    # Plucky bass walking line on downbeats
    bass_notes = [130.81, 196.00, 146.83, 196.00, 164.81, 196.00, 130.81, 146.83]

    for freq, beat_pos in melody:
        start = int(beat_pos * beat_sec * SAMPLE_RATE)
        dur = int(0.38 * SAMPLE_RATE)
        for j in range(dur):
            idx = start + j
            if idx >= n:
                break
            t = j / SAMPLE_RATE
            env = min(1.0, t / 0.006) * math.exp(-t * 9.5)
            tone = math.sin(TWO_PI * freq * t) + 0.25 * math.sin(TWO_PI * freq * 2.0 * t)
            samples[idx] += tone * env * 0.38

    for b in range(beats):
        start = int(b * beat_sec * SAMPLE_RATE)
        # Bass pluck on beats 0, 2
        if b % 2 == 0:
            bfreq = bass_notes[(b // 2) % len(bass_notes)]
            bdur = int(0.35 * SAMPLE_RATE)
            for j in range(bdur):
                idx = start + j
                if idx >= n:
                    break
                t = j / SAMPLE_RATE
                env = min(1.0, t / 0.01) * math.exp(-t * 6.5)
                samples[idx] += math.sin(TWO_PI * bfreq * t) * env * 0.42
        # Soft upbeat shaker/tick on off-beats
        off_start = int((b + 0.5) * beat_sec * SAMPLE_RATE)
        hdur = int(0.045 * SAMPLE_RATE)
        for j in range(hdur):
            idx = off_start + j
            if idx >= n:
                break
            t = j / SAMPLE_RATE
            samples[idx] += rng.uniform(-1.0, 1.0) * math.exp(-t * 85.0) * 0.14

    samples = apply_loop_crossfade(samples, fade_sec=0.6)
    return normalize(samples, 0.72)


def main() -> None:
    write_wav("emotional_lofi.wav", generate_emotional_lofi())
    write_wav("calm_rain.wav", generate_calm_rain())
    write_wav("upbeat_comedy.wav", generate_upbeat_comedy())


if __name__ == "__main__":
    main()
