"""Compose les 8 sonneries de Debout, 100 % par code (aucun son emprunté).

Lancer :  python3 app/scripts/make-sounds.py
Sortie :  app/assets/sounds/*.wav  (mono, 22 050 Hz, 16 bits, 15 s : iOS accepte jusqu'à 30 s)
"""

import math
import os
import random
import struct
import wave

RATE = 22050
SECONDS = 15
N = RATE * SECONDS
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "sounds")
random.seed(7)


def note(name: str) -> float:
    """'A4' -> 440 Hz."""
    names = {"C": -9, "D": -7, "E": -5, "F": -4, "G": -2, "A": 0, "B": 2}
    semis = names[name[0]] + (1 if "#" in name else 0)
    octave = int(name[-1])
    return 440.0 * 2 ** ((semis + (octave - 4) * 12) / 12)


def blank():
    return [0.0] * N


def add(buf, start_s, samples):
    i0 = int(start_s * RATE)
    for i, v in enumerate(samples):
        if i0 + i < N:
            buf[i0 + i] += v


def tone(freq, dur, partials=((1, 1.0),), attack=0.005, decay=None, amp=1.0, wave_fn=math.sin):
    """A note made of partials (ratio, gain), with an attack and an exponential (or flat) decay."""
    n = int(dur * RATE)
    out = []
    for i in range(n):
        t = i / RATE
        env = min(1.0, t / attack) if attack > 0 else 1.0
        if decay:
            env *= math.exp(-t / decay)
        else:
            env *= min(1.0, (dur - t) / 0.02)  # tiny release, no click
        s = sum(g * wave_fn(2 * math.pi * freq * r * t) for r, g in partials)
        out.append(amp * env * s)
    return out


def saw(x):
    # Soft saw (6 harmonics) so it doesn't sound harsh at 22 kHz.
    return sum(math.sin(k * x) / k for k in range(1, 7)) * 0.6


def square(x):
    return sum(math.sin(k * x) / k for k in range(1, 9, 2)) * 0.8


def crescendo(buf, start=0.35, full_at=8.0):
    """Starts soft and grows: the gentle sounds wake you up without a jolt."""
    for i in range(N):
        t = i / RATE
        buf[i] *= start + (1 - start) * min(1.0, t / full_at)


def write(name, buf, peak=0.89):
    m = max(abs(v) for v in buf) or 1.0
    # Short fade in/out so the loop never clicks.
    fade = int(0.01 * RATE)
    for i in range(fade):
        buf[i] *= i / fade
        buf[-1 - i] *= i / fade
    os.makedirs(OUT, exist_ok=True)
    with wave.open(os.path.join(OUT, f"{name}.wav"), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes(b"".join(struct.pack("<h", int(v / m * peak * 32767)) for v in buf))
    print("ok", name)


# --- Doux ----------------------------------------------------------------------------------


def aube():
    """Soft rising arpeggio, like the sky getting lighter. Grows louder."""
    buf = blank()
    chords = [["C4", "E4", "G4", "B4"], ["A3", "C4", "E4", "G4"], ["F3", "A3", "C4", "E4"], ["G3", "B3", "D4", "G4"]]
    t = 0.0
    while t < SECONDS:
        for chord in chords:
            for k, n in enumerate(chord + [chord[1][0] + "5"]):
                add(buf, t, tone(note(n), 1.6, ((1, 1), (2, 0.25), (3, 0.08)), attack=0.03, decay=0.55, amp=0.5))
                t += 0.24
            t += 0.12
    crescendo(buf, 0.25, 9)
    write("aube", buf)


def marimba():
    buf = blank()
    melody = ["E5", "G5", "C6", "G5", "A5", "G5", "E5", "D5", "E5", "G5", "C6", "D6", "C6", "A5", "G5", "-"]
    t = 0.0
    while t < SECONDS:
        for n in melody:
            if n != "-":
                add(buf, t, tone(note(n), 0.5, ((1, 1), (4, 0.35), (10, 0.06)), attack=0.002, decay=0.12, amp=0.8))
            t += 0.18
        t += 0.2
    crescendo(buf, 0.4, 6)
    write("marimba", buf)


def carillon():
    """Bells: inharmonic partials give the metallic ring."""
    buf = blank()
    peal = ["E5", "C5", "D5", "G4", "-", "G4", "D5", "E5", "C5", "-"]
    t = 0.0
    while t < SECONDS:
        for n in peal:
            if n != "-":
                bell = ((0.5, 0.4), (1, 1), (1.19, 0.5), (1.56, 0.35), (2.0, 0.3), (2.74, 0.2), (3.76, 0.1))
                add(buf, t, tone(note(n), 2.5, bell, attack=0.002, decay=0.7, amp=0.55))
            t += 0.55
    crescendo(buf, 0.35, 7)
    write("carillon", buf)


# --- Classiques ----------------------------------------------------------------------------


def bip():
    """The classic digital alarm clock: four beeps, a silence, again."""
    buf = blank()
    t = 0.0
    while t < SECONDS:
        for _ in range(4):
            add(buf, t, tone(1000, 0.09, ((1, 1),), attack=0.002, amp=0.7, wave_fn=square))
            t += 0.15
        t += 0.45
    write("bip", buf, peak=0.7)


def retro():
    """Old bell alarm clock: a hammer between two bells, very fast."""
    buf = blank()
    t = 0.0
    while t < SECONDS:
        ring = []
        dur = 1.6
        for i in range(int(dur * RATE)):
            x = i / RATE
            hammer = 1 if int(x * 26) % 2 == 0 else 0.35  # 13 strikes per second
            s = math.sin(2 * math.pi * 2350 * x) + 0.7 * math.sin(2 * math.pi * 2630 * x) + 0.3 * math.sin(2 * math.pi * 4100 * x)
            ring.append(0.5 * hammer * s * min(1, (dur - x) / 0.03))
        add(buf, t, ring)
        t += 2.1
    write("retro", buf, peak=0.75)


# --- Énergiques ----------------------------------------------------------------------------


def fanfare():
    buf = blank()
    phrase = [("C4", 0.18), ("C4", 0.18), ("C4", 0.18), ("E4", 0.36), ("G4", 0.36), ("C5", 0.72), ("G4", 0.18), ("C5", 1.0)]
    t = 0.0
    while t < SECONDS:
        for n, d in phrase:
            f = note(n)
            # Two slightly detuned saws: a brass section rather than one trumpet.
            add(buf, t, tone(f, d * 0.92, ((1, 1),), attack=0.03, amp=0.5, wave_fn=saw))
            add(buf, t, tone(f * 1.004, d * 0.92, ((1, 1),), attack=0.04, amp=0.4, wave_fn=saw))
            add(buf, t, tone(f / 2, d * 0.92, ((1, 1),), attack=0.03, amp=0.35, wave_fn=saw))
            t += d
        t += 0.6
    write("fanfare", buf)


def kick():
    out = []
    for i in range(int(0.35 * RATE)):
        x = i / RATE
        f = 50 + 110 * math.exp(-x / 0.04)
        out.append(math.sin(2 * math.pi * f * x) * math.exp(-x / 0.12))
    # Phase-accurate pitch drop is overkill here: the short decay hides it.
    return out


def snare():
    return [(random.uniform(-1, 1) * 0.8 + 0.3 * math.sin(2 * math.pi * 190 * i / RATE)) * math.exp(-i / RATE / 0.09)
            for i in range(int(0.25 * RATE))]


def tom(freq):
    return [math.sin(2 * math.pi * freq * i / RATE) * math.exp(-i / RATE / 0.18) for i in range(int(0.4 * RATE))]


def tambours():
    buf = blank()
    step = 60 / 128 / 2  # 128 BPM, eighth notes
    bar = ["K", "-", "S", "-", "K", "K", "S", "-", "K", "-", "S", "-", "K", "T", "S", "t"]
    t = 0.0
    while t < SECONDS:
        for hit in bar:
            if hit == "K":
                add(buf, t, kick())
            elif hit == "S":
                add(buf, t, snare())
            elif hit == "T":
                add(buf, t, tom(140))
            elif hit == "t":
                add(buf, t, tom(105))
            t += step
    write("tambours", buf)


# --- Brutal --------------------------------------------------------------------------------


def sirene():
    """Rising and falling siren, impossible to sleep through."""
    buf = blank()
    phase = 0.0
    for i in range(N):
        x = i / RATE
        f = 950 + 450 * math.sin(2 * math.pi * x / 1.4)
        phase += 2 * math.pi * f / RATE
        buf[i] = square(phase) * 0.6
    write("sirene", buf, peak=0.8)


if __name__ == "__main__":
    for make in (aube, marimba, carillon, bip, retro, fanfare, tambours, sirene):
        make()
