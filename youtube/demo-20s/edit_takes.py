"""Prepare cue-ready audio from selected Small-SFX model outputs."""
import argparse
import json
from pathlib import Path
import subprocess

import numpy as np

RATE = 48000


def load_take(path, highpass, lowpass):
    args = [
        'ffmpeg', '-v', 'error', '-i', str(path),
        '-af', f'highpass=f={highpass},lowpass=f={lowpass}',
        '-ar', str(RATE), '-ac', '2', '-f', 'f32le', '-',
    ]
    stereo = np.frombuffer(subprocess.check_output(args), '<f4').reshape(-1, 2)
    return 0.7 * stereo + 0.3 * stereo.mean(axis=1, keepdims=True)


def fade_to_peak(x, fade_in, fade_out, peak):
    clip = x.copy()
    in_samples, out_samples = round(RATE * fade_in), round(RATE * fade_out)
    clip[:in_samples] *= np.linspace(0, 1, in_samples)[:, None]
    clip[-out_samples:] *= np.linspace(1, 0, out_samples)[:, None]
    return clip * (peak / np.max(np.abs(clip)))


def write_wav(path, samples):
    subprocess.run([
        'ffmpeg', '-v', 'error', '-n', '-f', 'f32le', '-ar', str(RATE),
        '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', str(path),
    ], input=samples.astype('<f4').tobytes(), check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('timeline_cues', type=Path)
    parser.add_argument('output_dir', type=Path, help='Contains raw model outputs in takes/.')
    args = parser.parse_args()
    takes_dir = args.output_dir / 'takes'
    marks = json.loads(args.timeline_cues.read_text())
    typing_length = marks['titleEnd'] - marks['titleStart']
    typing = np.zeros((round((typing_length + .070) * RATE), 2), dtype=np.float32)
    takes = {seed: load_take(takes_dir / f'typing-{seed}.wav', 180, 6800) for seed in (713, 737)}
    # Start positions are just before the measured onset of each isolated tap.
    strokes = [
        (713, 0.134, 0.00, .157), (737, 0.750, 0.14, .106),
        (713, 1.055, 0.26, .134), (737, 1.408, 0.45, .146),
        (713, 1.782, 0.56, .112), (737, 1.996, 0.73, .123),
        (713, 1.409, 0.86, .139), (737, 2.679, 1.00, .146),
    ]
    for seed, source_start, fraction, peak in strokes:
        start = round(source_start * RATE)
        end = start + round(.065 * RATE)
        sample = fade_to_peak(takes[seed][start:end], .003, .014, peak)
        offset = round(fraction * typing_length * RATE)
        typing[offset:offset + len(sample)] += sample
    write_wav(args.output_dir / 'typing-small-sfx.wav', typing)

    confirmation = load_take(takes_dir / 'confirmation-859.wav', 140, 6200)
    confirmation = fade_to_peak(confirmation[:round(.310 * RATE)], .002, .055, .268)
    write_wav(args.output_dir / 'confirmation-small-sfx.wav', confirmation)


if __name__ == '__main__':
    main()
