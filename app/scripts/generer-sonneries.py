"""Compose les sonneries de Debout par code : des sons 100 % à nous, sans droits d'auteur.

Lancer :  python3 scripts/generer-sonneries.py   (depuis app/, il faut numpy et ffmpeg)
Sortie :  assets/sounds/debout-*.caf  (22 050 Hz, mono, IMA4 : ≈ 12 Ko par seconde)

Chaque son dure moins de 30 secondes : au-delà, iOS joue le son par défaut à la place.
"""

import os
import subprocess
import sys
import tempfile
import wave

import numpy as np

SR = 22050
DUR = 24.0
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "sounds")


def note(name):
    """'A4' → 440 Hz ; 'Bb5', 'F#3'…"""
    names = {"C": -9, "D": -7, "E": -5, "F": -4, "G": -2, "A": 0, "B": 2}
    semis = names[name[0]]
    rest = name[1:]
    if rest[0] in "#b":
        semis += 1 if rest[0] == "#" else -1
        rest = rest[1:]
    return 440.0 * 2 ** ((semis + (int(rest) - 4) * 12) / 12)


def blank(seconds=DUR):
    return np.zeros(int(SR * seconds))


def add(buf, sig, at):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]


def struck(freq, length, partials, attack=0.004):
    """A struck sound (bell, marimba…): each partial = (ratio, amplitude, decay in seconds)."""
    t = np.arange(int(SR * length)) / SR
    sig = np.zeros_like(t)
    for ratio, amp, decay in partials:
        f = freq * ratio
        if f < SR / 2:
            sig += amp * np.sin(2 * np.pi * f * t) * np.exp(-t / decay)
    sig *= np.minimum(1, t / attack)
    return sig


def brass(freq, length, harmonics=10, vibrato=5.5):
    """A brass-like held note: band-limited sawtooth, soft attack, light vibrato."""
    t = np.arange(int(SR * length)) / SR
    f = freq * (1 + 0.006 * np.sin(2 * np.pi * vibrato * t) * np.minimum(1, t / 0.25))
    phase = 2 * np.pi * np.cumsum(f) / SR
    sig = np.zeros_like(t)
    for k in range(1, harmonics + 1):
        if freq * k < SR / 2.2:
            sig += np.sin(k * phase) / k ** 1.15
    env = np.minimum(1, t / 0.035) * np.minimum(1, (length - t) / 0.06)
    return sig * env


def kick(length=0.32):
    t = np.arange(int(SR * length)) / SR
    f = 45 + 85 * np.exp(-t / 0.035)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11)


def snare(length=0.2, rng=np.random.default_rng(7)):
    t = np.arange(int(SR * length)) / SR
    noise = rng.standard_normal(len(t))
    noise = noise - np.convolve(noise, np.ones(3) / 3, mode="same")  # a little brighter
    return 0.55 * noise * np.exp(-t / 0.06) + 0.5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05)


def hat(length=0.05, rng=np.random.default_rng(11)):
    t = np.arange(int(SR * length)) / SR
    noise = rng.standard_normal(len(t))
    noise = noise - np.convolve(noise, np.ones(4) / 4, mode="same")
    return 0.25 * noise * np.exp(-t / 0.015)


def tom(freq, length=0.3):
    t = np.arange(int(SR * length)) / SR
    f = freq * (1 + 0.5 * np.exp(-t / 0.04))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.14)


def room(sig, wet=0.25):
    """Cheap room: a few decaying echoes."""
    out = sig.copy()
    for delay, gain in [(0.029, 0.5), (0.047, 0.4), (0.071, 0.32), (0.113, 0.24), (0.167, 0.16), (0.241, 0.1)]:
        d = int(delay * SR)
        out[d:] += wet * gain * sig[:-d]
    return out


def finish(sig, drive=1.0):
    sig = sig / (np.max(np.abs(sig)) + 1e-9)
    if drive > 1:
        sig = np.tanh(sig * drive) / np.tanh(drive)
    # Ends on the music, not on silence: the sound loops, so a long gap would feel like a pause.
    loud = np.nonzero(np.abs(sig) > 0.02)[0]
    sig = sig[: min(len(sig), loud[-1] + int(0.35 * SR))]
    fade = int(0.08 * SR)
    sig[-fade:] *= np.linspace(1, 0, fade)
    return 0.95 * sig / (np.max(np.abs(sig)) + 1e-9)


BELL = [(1, 1.0, 1.4), (2.0, 0.35, 0.8), (3.0, 0.12, 0.5), (4.2, 0.05, 0.3)]


def aube():
    """Doux : des cloches qui montent doucement, de plus en plus fort (I – vi – IV – V)."""
    buf = blank()
    chords = [["C5", "E5", "G5", "C6"], ["A4", "C5", "E5", "A5"], ["F4", "A4", "C5", "F5"], ["G4", "B4", "D5", "G5"]]
    step, t, i = 0.36, 0.0, 0
    while t < DUR - 1.5:
        chord = chords[(i // 8) % 4]
        order = [0, 1, 2, 3, 2, 1, 2, 3]
        n = chord[order[i % 8]]
        loud = 0.22 + 0.78 * min(1, t / (DUR * 0.7))
        add(buf, loud * struck(note(n), 1.8, BELL), t)
        if i % 8 == 0:
            add(buf, 0.5 * loud * struck(note(chord[0]) / 2, 2.6, BELL), t)
        t += step
        i += 1
    return finish(room(buf, 0.35))


MARIMBA = [(1, 1.0, 0.45), (3.93, 0.28, 0.12), (9.8, 0.06, 0.03)]


def marimba():
    """Doux : une petite mélodie de marimba, en boucle."""
    buf = blank()
    melody = (
        "F5 A5 C6 A5 G5 Bb5 D6 Bb5 A5 C6 F6 C6 E6 C6 G5 E5 "
        "D5 F5 A5 F5 E5 G5 C6 G5 F5 A5 C6 F6 E6 C6 G5 C6"
    ).split()
    bass = ["F3", "G3", "A3", "C4", "D3", "C3", "F3", "C3"]
    step, t, i = 0.2, 0.0, 0
    while t < DUR - 1:
        add(buf, 0.8 * struck(note(melody[i % len(melody)]), 1.0, MARIMBA), t)
        if i % 4 == 0:
            add(buf, 0.6 * struck(note(bass[(i // 4) % len(bass)]), 1.2, MARIMBA), t)
        t += step
        i += 1
    return finish(room(buf, 0.2))


def carillon():
    """Doux : un carillon à vent, de plus en plus dense."""
    rng = np.random.default_rng(2026)
    buf = blank()
    scale = ["D6", "E6", "G6", "A6", "B6", "D7", "E7"]
    chime = [(1, 1.0, 2.4), (2.76, 0.4, 1.1), (5.4, 0.18, 0.5), (8.9, 0.06, 0.2)]
    t = 0.0
    while t < DUR - 2:
        density = 0.55 - 0.4 * min(1, t / (DUR * 0.8))
        add(buf, (0.5 + 0.5 * rng.random()) * struck(note(scale[rng.integers(len(scale))]), 3.0, chime), t)
        t += density * (0.5 + rng.random())
    return finish(room(buf, 0.4))


def bip():
    """Classique : le bip-bip-bip-bip du réveil digital."""
    buf = blank()
    t = 0.0
    while t < DUR - 0.6:
        for k in range(4):
            length = 0.075
            tt = np.arange(int(SR * length)) / SR
            square = sum(np.sin(2 * np.pi * 2400 * h * tt) / h for h in (1, 3))
            add(buf, square * np.minimum(1, tt / 0.003) * np.minimum(1, (length - tt) / 0.003), t + k * 0.15)
        t += 1.0
    return finish(buf, drive=1.5)


def retro():
    """Classique : la sonnette mécanique du vieux réveil, avec ses deux cloches."""
    buf = blank()
    bell_a = [(1, 1.0, 0.25), (2.32, 0.55, 0.15), (4.25, 0.35, 0.09), (6.63, 0.2, 0.05)]
    bell_b = [(1, 1.0, 0.22), (2.4, 0.5, 0.13), (4.4, 0.3, 0.08), (6.9, 0.18, 0.05)]
    t, k = 0.0, 0
    while t < DUR - 0.5:
        ring_end = t + 2.2
        while t < ring_end:
            add(buf, struck(1750 if k % 2 == 0 else 1980, 0.4, bell_a if k % 2 == 0 else bell_b, attack=0.001), t)
            t += 1 / 22
            k += 1
        t += 0.7
    return finish(room(buf, 0.15), drive=1.8)


def fanfare():
    """Énergique : une fanfare de cuivres, avec tambours."""
    buf = blank()
    beat = 60 / 132
    phrase = [
        ("C5", 1 / 3), ("C5", 1 / 3), ("C5", 1 / 3), ("G5", 1), ("E5", 0.5), ("G5", 0.5), ("C6", 2),
        ("A5", 1 / 3), ("A5", 1 / 3), ("A5", 1 / 3), ("F5", 1), ("A5", 0.5), ("C6", 0.5), ("G5", 2),
    ]
    t = 0.0
    while t < DUR - 4:
        start = t
        for n, beats in phrase:
            length = beats * beat
            add(buf, 0.5 * brass(note(n), length * 0.92), t)
            add(buf, 0.3 * brass(note(n) * 0.75, length * 0.92), t)  # a fourth below, fuller
            t += length
        for b in range(int((t - start) / beat)):
            add(buf, 0.9 * kick(), start + b * beat)
            if b % 2 == 1:
                add(buf, 0.6 * snare(), start + b * beat)
    return finish(room(buf, 0.25), drive=1.4)


def tambours():
    """Énergique : un rythme de tambours qui monte."""
    buf = blank()
    beat = 60 / 128
    t, bar = 0.0, 0
    while t < DUR - 2:
        for b in range(4):
            at = t + b * beat
            add(buf, kick(), at)
            if b in (1, 3):
                add(buf, 0.8 * snare(), at)
            for h in range(2):
                add(buf, hat(), at + h * beat / 2)
        if bar % 4 == 3:
            for k, f in enumerate([220, 196, 165, 147, 131, 110]):
                add(buf, 0.8 * tom(f), t + 2 * beat + k * beat / 3)
        t += 4 * beat
        bar += 1
    return finish(room(buf, 0.15), drive=3.0)


def sirene():
    """Brutal : une sirène qui ne te laisse aucune chance."""
    sig = blank()
    t = np.arange(len(sig)) / SR
    # 8 s of slow wail, then a fast yelp, and again.
    slow = 0.5 - 0.5 * np.cos(2 * np.pi * t / 1.8)
    fast = 0.5 - 0.5 * np.cos(2 * np.pi * t / 0.28)
    section = (t % 12) < 7
    f = np.where(section, 650 + 750 * slow, 700 + 650 * fast)
    phase = 2 * np.pi * np.cumsum(f) / SR
    for h in (1, 3, 5, 7):
        sig += np.sin(h * phase) / h
    return finish(sig, drive=2.5)


SOUNDS = {
    "aube": aube,
    "marimba": marimba,
    "carillon": carillon,
    "bip": bip,
    "retro": retro,
    "fanfare": fanfare,
    "tambours": tambours,
    "sirene": sirene,
}


def write_caf(name, sig):
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        wav_path = os.path.join(tmp, f"{name}.wav")
        with wave.open(wav_path, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes((sig * 32767).astype(np.int16).tobytes())
        caf_path = os.path.join(OUT, f"debout-{name}.caf")
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", wav_path, "-c:a", "adpcm_ima_qt", "-f", "caf", caf_path],
            check=True,
        )
    return caf_path


if __name__ == "__main__":
    only = sys.argv[1:] or list(SOUNDS)
    for name in only:
        path = write_caf(name, SOUNDS[name]())
        print(f"{path}  {os.path.getsize(path) // 1024} Ko")
