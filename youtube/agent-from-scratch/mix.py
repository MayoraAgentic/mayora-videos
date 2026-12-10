"""Mix the approved score with the cue times exported by the demo renderer."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'reel'))
from mix import RATE, gesture

GAINS = {'message': 0.34, 'pending': 0.42, 'confirm': 0.58}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('score', type=Path)
    parser.add_argument('cues', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    raw = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-i', str(args.score), '-ar', str(RATE),
        '-ac', '2', '-f', 'f32le', '-',
    ])
    mix = np.frombuffer(raw, dtype='<f4').reshape(-1, 2).copy()
    # Keep the continuous music bed and reserve the strongest cue for state changes.
    for family, times in json.loads(args.cues.read_text()).items():
        sound = gesture(family) * GAINS[family]
        for seconds in times:
            start = round(seconds * RATE)
            end = start + len(sound)
            mix[start:end] += sound[:, None]
    subprocess.run([
        'ffmpeg', '-v', 'error', '-n', '-f', 'f32le', '-ar', str(RATE), '-ac', '2',
        '-i', '-', '-c:a', 'pcm_s24le', str(args.output),
    ], input=mix.tobytes(), check=True)


if __name__ == '__main__':
    main()
