"""Generate original, soft UI chimes with Python 3; no external packages."""
from pathlib import Path
import math
import struct
import wave

RATE = 44100
ROOT = Path(__file__).resolve().parent
SOUNDS = {
    'correct': [(0.00, 523.25, 0.28), (0.14, 659.25, 0.34)],
    'complete': [(0.00, 392.00, 0.34), (0.16, 523.25, 0.36), (0.32, 659.25, 0.50)],
    'saved': [(0.00, 587.33, 0.27), (0.13, 783.99, 0.33)],
}
for name, notes in SOUNDS.items():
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
    peak = max(abs(sample) for sample in samples)
    pcm = b''.join(struct.pack('<h', round(sample / peak * 0.28 * 32767)) for sample in samples)
    with wave.open(str(ROOT / f'{name}.wav'), 'wb') as output:
        output.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        output.writeframes(pcm)
    print(f'{name}.wav: {length:.2f}s, peak -11.1 dBFS')
