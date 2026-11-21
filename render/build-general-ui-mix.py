"""Mix related UI sounds over the approved 55-second MLX take."""
import argparse
from pathlib import Path
import wave

import numpy as np

ROOT = Path(__file__).resolve().parent.parent

# Anchored to the first readable frame of each event in general-motion.jsx.
# A cluster such as the two connection nodes gets one shared landing.
CUES = {
    "card": [
        (.54, "inbox"), (4.13, "first repeated question"),
        (4.51, "second repeated question"), (4.89, "third repeated question"),
        (7.58, "open conversation"), (17.38, "catalog"),
        (17.83, "business tone"), (18.28, "business rules"),
        (20.20, "agent card"), (23.67, "connection nodes"),
        (28.29, "WhatsApp conversation"), (40.75, "quote request"),
    ],
    "message": [
        (.90, "incoming inquiry"), (28.88, "customer greeting"),
        (30.88, "agent options"), (33.28, "customer choice"),
        (35.43, "agent asks for email"), (37.28, "customer email"),
        (38.43, "agent reply"),
    ],
    "status": [
        (1.58, "pending reply"), (8.39, "missing next step"),
    ],
    "confirm": [
        (21.49, "approval"), (26.35, "connection verified"),
        (41.75, "request handed to team"),
    ],
}

LEVEL_DB = {"card": -7, "message": -8, "status": -13, "confirm": -6}


def resonator(rate, duration, frequencies, weights, decay, attack=.003):
    t = np.arange(round(rate * duration)) / rate
    envelope = np.minimum(t / attack, 1) * np.exp(-t / decay)
    envelope *= np.minimum((duration - t) / .014, 1)
    tone = sum(weight * np.sin(2*np.pi*frequency*t)
               for frequency, weight in zip(frequencies, weights))
    return tone * envelope


def make_sounds(rate):
    card = resonator(rate, .13, (168, 317, 911), (1, .34, .10), .023)
    message = resonator(rate, .12, (510, 769, 1230), (1, .26, .08), .024)
    status = resonator(rate, .085, (280, 614), (1, .18), .018)
    first = resonator(rate, .185, (440, 880), (1, .17), .044, .007)
    second = resonator(rate, .185, (659.25, 1318.5), (1, .13), .052, .007)
    delay = round(.071 * rate)
    confirm = np.pad(first, (0, delay)) + np.pad(second * .70, (delay, 0))
    return {"card": card, "message": message, "status": status, "confirm": confirm}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--music", type=Path, default=ROOT / "output/music/sa3-mlx/Mayora-MLX-55s-Seed170.wav")
    parser.add_argument("--out", type=Path, default=ROOT / "output/music/Mayora-MLX-UI-Mix-v3.wav")
    args = parser.parse_args()

    with wave.open(str(args.music), "rb") as source:
        rate = source.getframerate()
        if (source.getnchannels(), source.getsampwidth(), source.getnframes()) != (2, 2, 55*rate):
            parser.error("Music must be a 55-second, 16-bit stereo WAV")
        music = np.frombuffer(source.readframes(55*rate), "<i2").reshape(-1, 2) / 32768

    # Give the original bed headroom while preserving its timing and dynamics.
    mix = music * 10**(-2/20)
    sounds = make_sounds(rate)
    duck = np.ones(len(mix))
    for family, events in CUES.items():
        sound = sounds[family]
        for time, label in events:
            start = round(rate * time)
            end = min(len(mix), start + len(sound) + round(.07 * rate))
            begin = max(0, start - round(.025 * rate))
            envelope = np.interp(np.arange(begin, end),
                                 [begin, start, start + round(.065 * rate), end],
                                 [1, .65, .65, 1])
            duck[begin:end] = np.minimum(duck[begin:end], envelope)
            print(f"{time:5.2f}  {family:7s}  {label}")

    mix *= duck[:, None]
    for family, events in CUES.items():
        sound = sounds[family]
        sound = sound * 10**(LEVEL_DB[family]/20) / np.max(np.abs(sound))
        for time, _ in events:
            start = round(rate * time)
            mix[start:start + len(sound)] += sound[:, None]

    # A uniform safety trim only if transients would leave too little AAC headroom.
    peak = np.max(np.abs(mix))
    mix *= min(1, 10**(-1.5/20) / peak)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(args.out), "wb") as output:
        output.setparams((2, 2, rate, 0, "NONE", "not compressed"))
        output.writeframes(np.rint(mix * 32767).astype("<i2").tobytes())
    print(f"Wrote {args.out}")


if __name__ == "__main__":
    main()
