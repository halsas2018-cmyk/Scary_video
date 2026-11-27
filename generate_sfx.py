import math
import struct
import wave
import random
import os
import subprocess

os.makedirs("public/sfx", exist_ok=True)
SAMPLE_RATE = 44100

def write_wav(filename, samples):
    with wave.open(filename, 'w') as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(SAMPLE_RATE)
        raw = bytearray()
        for s in samples:
            # Clamp to -1.0 to 1.0
            s = max(-1.0, min(1.0, s))
            val = int(s * 32767)
            raw.extend(struct.pack('<h', val))
        wav.writeframes(raw)

# 1. Glass Window Knock (Triple sharp tap on glass with high resonance)
def create_glass_knocks():
    duration = 2.5
    num_samples = int(SAMPLE_RATE * duration)
    samples = [0.0] * num_samples
    tap_times = [0.1, 0.7, 1.3]
    for t_tap in tap_times:
        start_idx = int(t_tap * SAMPLE_RATE)
        for i in range(int(SAMPLE_RATE * 0.35)):
            if start_idx + i >= num_samples:
                break
            t = i / SAMPLE_RATE
            # Sharp transient click + resonant glass frequencies (1200Hz, 2400Hz, 3200Hz)
            decay = math.exp(-t * 22.0)
            noise = (random.random() * 2 - 1) * math.exp(-t * 60.0)
            tone = (
                0.5 * math.sin(2 * math.pi * 1150 * t) +
                0.3 * math.sin(2 * math.pi * 2300 * t) +
                0.2 * math.sin(2 * math.pi * 3450 * t)
            ) * decay
            samples[start_idx + i] += (noise * 0.6 + tone * 0.7) * 0.8
    write_wav("public/sfx/glass_knocks.wav", samples)

# 2. Wardrobe Heavy Thuds (Triple low wooden muffled thud with deep bass rumble)
def create_wardrobe_knocks():
    duration = 3.0
    num_samples = int(SAMPLE_RATE * duration)
    samples = [0.0] * num_samples
    tap_times = [0.15, 0.85, 1.55]
    for t_tap in tap_times:
        start_idx = int(t_tap * SAMPLE_RATE)
        for i in range(int(SAMPLE_RATE * 0.5)):
            if start_idx + i >= num_samples:
                break
            t = i / SAMPLE_RATE
            # Deep wooden impact (90Hz, 140Hz, 280Hz) + heavy bass punch
            decay = math.exp(-t * 12.0)
            pitch_drop = 1.0 - t * 0.5
            noise = (random.random() * 2 - 1) * math.exp(-t * 35.0) * 0.4
            sub = math.sin(2 * math.pi * 75 * pitch_drop * t) * math.exp(-t * 8.0) * 0.8
            body = (
                0.5 * math.sin(2 * math.pi * 135 * t) +
                0.3 * math.sin(2 * math.pi * 260 * t)
            ) * decay
            samples[start_idx + i] += (noise + sub + body) * 0.85
    write_wav("public/sfx/wardrobe_knocks.wav", samples)

# 3. Phone Haptic Vibration Buzz (2 short pulses)
def create_phone_vibrate():
    duration = 1.2
    num_samples = int(SAMPLE_RATE * duration)
    samples = [0.0] * num_samples
    pulses = [(0.05, 0.35), (0.45, 0.8)]
    for p_start, p_end in pulses:
        s_idx = int(p_start * SAMPLE_RATE)
        e_idx = int(p_end * SAMPLE_RATE)
        for idx in range(s_idx, min(e_idx, num_samples)):
            t = (idx - s_idx) / SAMPLE_RATE
            # Buzz at 150Hz with rich square-like harmonics
            buzz = (
                0.6 * math.sin(2 * math.pi * 165 * t) +
                0.3 * math.sin(2 * math.pi * 330 * t) +
                0.2 * math.sin(2 * math.pi * 495 * t)
            )
            env = math.sin(math.pi * (t / (p_end - p_start)))
            samples[idx] += buzz * env * 0.45
    write_wav("public/sfx/phone_vibrate.wav", samples)

# 4. Creaking Door (Slow, friction groans)
def create_door_creak():
    duration = 2.4
    num_samples = int(SAMPLE_RATE * duration)
    samples = [0.0] * num_samples
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        env = math.sin(math.pi * (t / duration)) ** 1.5
        # Modulated friction frequency
        freq = 380 + 120 * math.sin(2 * math.pi * 3.5 * t) + 80 * math.sin(2 * math.pi * 11.2 * t)
        chatter = 1.0 if (int(t * 45) % 2 == 0) else 0.4
        wood = math.sin(2 * math.pi * freq * t) * chatter
        noise = (random.random() * 2 - 1) * 0.15
        samples[i] = (wood * 0.5 + noise) * env * 0.4
    write_wav("public/sfx/door_creak.wav", samples)

# 5. Heartbeat Racing
def create_heartbeat():
    duration = 5.0
    num_samples = int(SAMPLE_RATE * duration)
    samples = [0.0] * num_samples
    # 6 accelerated beats
    beats = [0.2, 0.4, 1.0, 1.2, 1.75, 1.95, 2.45, 2.63, 3.1, 3.27, 3.7, 3.86, 4.25, 4.40]
    for b in beats:
        s_idx = int(b * SAMPLE_RATE)
        for i in range(int(SAMPLE_RATE * 0.18)):
            if s_idx + i >= num_samples:
                break
            t = i / SAMPLE_RATE
            env = math.exp(-t * 24.0)
            thump = math.sin(2 * math.pi * 55 * (1.0 - t * 2.0) * t) * env
            samples[s_idx + i] += thump * 0.7
    write_wav("public/sfx/heartbeat.wav", samples)

# 6. Candle Extinguish / Whoosh
def create_candle_blow():
    duration = 1.0
    num_samples = int(SAMPLE_RATE * duration)
    samples = [0.0] * num_samples
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 5.0) * (t / 0.1 if t < 0.1 else 1.0)
        noise = (random.random() * 2 - 1) * env * 0.5
        # Low whoosh
        whoosh = math.sin(2 * math.pi * (140 - t * 80) * t) * env * 0.3
        samples[i] = (noise + whoosh) * 0.6
    write_wav("public/sfx/candle_blow.wav", samples)

# 7. Horror Ambient Pad / Drone (Loopable continuous dark drone, 88 seconds)
def create_horror_ambience():
    duration = 88.0
    num_samples = int(SAMPLE_RATE * duration)
    samples = [0.0] * num_samples
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        # Deep low rumble (45Hz, 55Hz detuned, 90Hz) + subtle binaural tension
        drone = (
            0.4 * math.sin(2 * math.pi * 48.0 * t) +
            0.35 * math.sin(2 * math.pi * 49.2 * t) +
            0.15 * math.sin(2 * math.pi * 96.0 * t) +
            0.08 * math.sin(2 * math.pi * (144.0 + 4.0 * math.sin(2 * math.pi * 0.05 * t)) * t)
        )
        # Soft rain white noise texture
        rain = (random.random() * 2 - 1) * 0.04
        samples[i] = (drone * 0.4 + rain) * 0.5
    write_wav("public/sfx/horror_ambience.wav", samples)

create_glass_knocks()
create_wardrobe_knocks()
create_phone_vibrate()
create_door_creak()
create_heartbeat()
create_candle_blow()
create_horror_ambience()

print("All sound effects generated in public/sfx/!")
