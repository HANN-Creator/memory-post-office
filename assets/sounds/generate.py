"""Generate original UI sounds with Python 3; no external packages."""
from pathlib import Path
import math
import random
import struct
import sys
import wave

RATE = 44100
ROOT = Path(__file__).resolve().parent
SOUNDS = {
    'correct': [(0.00, 523.25, 0.28), (0.14, 659.25, 0.34)],
    'complete': [(0.00, 392.00, 0.34), (0.16, 523.25, 0.36), (0.32, 659.25, 0.50)],
    'saved': [(0.00, 587.33, 0.27), (0.13, 783.99, 0.33)],
    'tap': [(0.00, 760.00, 0.065)],
}


def synthesize_celebration():
    randomizer = random.Random(32006)
    samples = [0.0] * round(2.38 * RATE)

    def transient(start, duration, level, decay, brightness, resonance=0):
        offset = round(start * RATE)
        low = 0.0
        for index in range(min(round(duration * RATE), len(samples) - offset)):
            t = index / RATE
            noise = randomizer.uniform(-1, 1)
            low += 0.18 * (noise - low)
            sound = brightness * (noise - low) + (1 - brightness) * 2 * low
            if resonance:
                phase = 2 * math.pi * resonance * t * (1 - 0.25 * t / duration)
                sound += 0.45 * math.sin(phase)
            attack = min(1.0, t / 0.0035)
            release = min(1.0, (duration - t) / 0.015)
            samples[offset + index] += level * sound * attack * release * math.exp(-decay * t)

    # Offset the individual claps so they sound like a small group.
    for _ in range(9):
        clap_time = randomizer.uniform(0.09, 0.28)
        strength = randomizer.uniform(0.29, 0.48)
        while clap_time < 2.2:
            fade = min(1.0, (2.23 - clap_time) / 0.52)
            level = strength * fade * randomizer.uniform(0.76, 1.15)
            transient(clap_time, 0.059, level, 53, 0.68, resonance=540)
            transient(clap_time + 0.021, 0.07, level * 0.24, 38, 0.48)
            transient(clap_time + 0.046, 0.1, level * 0.12, 28, 0.36)
            clap_time += randomizer.uniform(0.145, 0.295)

    # A rounded pop followed by scattered, brighter crackles.
    for start, volume in [(0.0, 1.0), (0.63, 0.64)]:
        transient(start, 0.22, 0.85 * volume, 22, 0.27, resonance=135)
        transient(start + 0.009, 0.08, 0.45 * volume, 39, 0.87)
        for _ in range(17):
            delay = randomizer.uniform(0.035, 0.46)
            level = volume * randomizer.uniform(0.1, 0.31) * (1 - delay)
            transient(start + delay, randomizer.uniform(0.022, 0.05), level, 64, 0.88)

    return [math.tanh(sample) for sample in samples]


def synthesize_chime(notes):
    length = max(start + duration for start, _, duration in notes) + 0.04
    samples = [0.0] * math.ceil(length * RATE)
    for start, frequency, duration in notes:
        offset = round(start * RATE)
        for i in range(round(duration * RATE)):
            t = i / RATE
            attack = min(1.0, t / 0.018)
            release = min(1.0, (duration - t) / 0.10)
            envelope = math.sin(attack * math.pi / 2) ** 2 * release ** 2 * math.exp(-3.2 * t / duration)
            tone = math.sin(2 * math.pi * frequency * t) + 0.12 * math.sin(4 * math.pi * frequency * t)
            samples[offset + i] += tone * envelope
    return samples


for name in sys.argv[1:] or [*SOUNDS, 'celebration']:
    samples = synthesize_celebration() if name == 'celebration' else synthesize_chime(SOUNDS[name])
    length = len(samples) / RATE
    peak = max(abs(sample) for sample in samples)
    level = {'tap': 0.14, 'celebration': 0.36}.get(name, 0.28)
    pcm = b''.join(struct.pack('<h', round(sample / peak * level * 32767)) for sample in samples)
    with wave.open(str(ROOT / f'{name}.wav'), 'wb') as output:
        output.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        output.writeframes(pcm)
    print(f'{name}.wav: {length:.2f}s, peak {20 * math.log10(level):.1f} dBFS')
