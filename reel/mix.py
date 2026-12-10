"""Mix the original Stable Audio take with reusable timeline-aligned UI cues."""
import argparse
import json
from pathlib import Path
import subprocess

import numpy as np

OUTPUT = Path(__file__).resolve().parents[1] / 'output/reel'
RATE = 48000
DURATION = 30


def tone(time, frequency, decay):
    return np.sin(2 * np.pi * frequency * time) * np.exp(-time / decay)


def gesture(name):
    t = np.arange(round(0.27 * RATE)) / RATE
    if name == 'confirm':
        offset = np.maximum(t - 0.075, 0)
        sound = 0.18 * tone(t, 523.25, 0.045)
        sound += 0.15 * tone(offset, 783.99, 0.041) * np.minimum(offset / 0.005, 1)
    elif name == 'pending':
        sound = 0.1 * tone(t, 340, 0.022)
    elif name == 'message':
        sound = 0.21 * tone(t, 610, 0.023) + 0.07 * tone(t, 945, 0.016)
    else:
        raise ValueError(f'Unknown gesture: {name}')
    return sound * np.minimum(t / 0.005, 1) * np.clip((0.27 - t) / 0.025, 0, 1)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output-dir', type=Path, default=OUTPUT)
    parser.add_argument('--duration', type=float, default=DURATION)
    args = parser.parse_args()
    music_path = args.output_dir / 'music.wav'
    if not music_path.is_file():
        raise SystemExit(f'Falta {music_path}. Consulta reel/README.md para preparar la pista.')
    cues = json.loads((args.output_dir / 'cues.json').read_text())
    raw = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-i', str(music_path),
        '-af', 'apad', '-t', str(args.duration), '-ar', str(RATE), '-ac', '2', '-f', 'f32le', '-',
    ])
    music = np.frombuffer(raw, dtype='<f4').reshape(-1, 2)
    time = np.arange(len(music)) / RATE
    duck = np.ones(len(music))
    effects = np.zeros(len(music))
    for family, times in cues.items():
        sound = gesture(family)
        for seconds in times:
            start = round(seconds * RATE)
            effects[start:start + len(sound)] += sound
            duck = np.minimum(duck, np.interp(
                time, [seconds - 0.025, seconds, seconds + 0.065, seconds + 0.22],
                [1, 0.68, 0.68, 1],
            ))
    tail = np.clip((args.duration - time) / 0.45, 0, 1)
    mix = music * (0.75 * duck * tail)[:, None] + effects[:, None]
    mix *= min(1, 0.9 / np.max(np.abs(mix)))
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '2',
        '-i', '-', '-c:a', 'pcm_s24le', str(args.output_dir / 'mix.wav'),
    ], input=mix.astype('<f4').tobytes(), check=True)


if __name__ == '__main__':
    main()
