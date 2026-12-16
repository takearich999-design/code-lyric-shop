#!/usr/bin/env python3
"""
Pure-Python mechanical keyboard SFX & ambience synthesizer for Code-Lyric 3D.
Generates realistic Thock / Creamy / Clicky keystroke sounds aligned to exact
character typing timestamps, plus optional subtle rainy ambience for Velvet.
Zero third-party dependencies (stdlib only).
"""

import array
import math
import random
import wave


def _one_key_sample(sr: int, profile: str, is_enter: bool, rng: random.Random) -> list[float]:
    """Synthesize a single mechanical switch strike with natural pitch/timbre jitter."""
    dur = 0.095 if is_enter else 0.065
    n = int(sr * dur)
    out = [0.0] * n

    pitch_jit = rng.uniform(0.90, 1.12)
    amp_jit = rng.uniform(0.78, 1.05)
    if is_enter:
        pitch_jit *= 0.72
        amp_jit *= 1.32

    if profile == "clicky":
        f_body = 260.0 * pitch_jit
        f_click = 3600.0 * pitch_jit
        decay_body = 58.0
        decay_click = 220.0
        click_gain = 0.65
    elif profile == "creamy":
        f_body = 195.0 * pitch_jit
        f_click = 1850.0 * pitch_jit
        decay_body = 46.0
        decay_click = 175.0
        click_gain = 0.36
    else:  # "thock" (deep PBT keycap resonance)
        f_body = 148.0 * pitch_jit
        f_click = 1350.0 * pitch_jit
        decay_body = 38.0
        decay_click = 155.0
        click_gain = 0.28

    # Simple 1-pole lowpass state for transient noise shaping
    lp = 0.0
    alpha = 0.35 if profile == "thock" else (0.48 if profile == "creamy" else 0.75)

    for i in range(n):
        t = i / sr
        # Key bottom-out thump (pitch-dropping sine)
        f_inst = f_body * (1.0 + 0.55 * math.exp(-t * 140.0))
        body = math.sin(2.0 * math.pi * f_inst * t) * math.exp(-t * decay_body)

        # Switch stem snap / click transient
        raw_noise = rng.uniform(-1.0, 1.0)
        lp = lp + alpha * (raw_noise - lp)
        click_env = math.exp(-t * decay_click)
        click = (lp * 0.7 + math.sin(2.0 * math.pi * f_click * t) * 0.3) * click_env * click_gain

        # Upstroke micro-rebound ~24ms later
        up = 0.0
        t_up = t - (0.030 if is_enter else 0.022)
        if t_up > 0.0:
            up = math.sin(2.0 * math.pi * (f_body * 1.45) * t_up) * math.exp(-t_up * 110.0) * 0.22

        out[i] = (body * 0.72 + click + up) * amp_jit
    return out


def generate_sfx_wav(
    out_wav_path: str,
    keystroke_events: list[tuple[float, bool]],
    duration: float,
    profile: str = "thock",
    add_rain: bool = False,
    sr: int = 44100,
    seed: int = 202604,
) -> str:
    """
    Render stereo 16-bit PCM WAV containing synchronized keystrokes and optional rain.
    keystroke_events: list of (time_sec, is_enter)
    """
    rng = random.Random(seed)
    total_samples = max(1, int(math.ceil(duration * sr)))
    buf_l = array.array("f", [0.0]) * total_samples
    buf_r = array.array("f", [0.0]) * total_samples

    # Optional gentle rainy window bed for Velvet preset
    if add_rain:
        lp1 = 0.0
        lp2 = 0.0
        for i in range(total_samples):
            w = rng.uniform(-1.0, 1.0)
            lp1 += 0.055 * (w - lp1)
            lp2 += 0.018 * (lp1 - lp2)
            # Soft filtered pink-ish rain hiss
            rain_sample = (lp1 * 0.55 + lp2 * 0.45) * 0.095
            buf_l[i] = rain_sample
            buf_r[i] = rain_sample * 0.94 + (rng.uniform(-1.0, 1.0) * 0.004)

    # Mix each keystroke with subtle stereo pan drift across keyboard width
    for idx, (t_sec, is_enter) in enumerate(keystroke_events):
        if t_sec < 0 or t_sec >= duration:
            continue
        start_idx = int(t_sec * sr)
        grain = _one_key_sample(sr, profile, is_enter, rng)
        pan = 0.5 + (0.28 if is_enter else rng.uniform(-0.24, 0.24))
        gain_l = math.cos(pan * math.pi * 0.5) * 0.85
        gain_r = math.sin(pan * math.pi * 0.5) * 0.85

        end_idx = min(total_samples, start_idx + len(grain))
        for j in range(start_idx, end_idx):
            s = grain[j - start_idx]
            buf_l[j] += s * gain_l
            buf_r[j] += s * gain_r

    # Soft limiter & 16-bit stereo interleaving
    pcm = array.array("h")
    for i in range(total_samples):
        l = max(-0.98, min(0.98, math.tanh(buf_l[i] * 1.15)))
        r = max(-0.98, min(0.98, math.tanh(buf_r[i] * 1.15)))
        pcm.append(int(l * 32767))
        pcm.append(int(r * 32767))

    with wave.open(out_wav_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())

    return out_wav_path
