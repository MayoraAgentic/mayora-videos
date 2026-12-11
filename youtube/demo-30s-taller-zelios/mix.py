#!/usr/bin/env python3
"""Retime the Taller Piñón sound palette for the second picture edit."""

import argparse
import json
from pathlib import Path
from runpy import run_path

import numpy as np


def mix(cue_path, take_dir, output_dir):
    previous_mix = run_path(str(Path(__file__).resolve().parent.parent / 'demo-30s-taller' / 'mix.py'))
    rate, duration, seed = (previous_mix[name] for name in ('RATE', 'DURATION', 'MUSIC_SEED'))
    decode, prepare, add, write_wav, seconds = (
        previous_mix[name] for name in ('decode', 'prepare', 'add', 'write_wav', 'seconds')
    )
    cues = json.loads(cue_path.read_text())
    marks = (
        'question', 'reply', 'customerDetail', 'titleStart', 'titleBeat2',
        'titleBeat3', 'titleEnd', 'extractStart', 'transfer', 'transferArrival',
        'confirmation', 'close',
    )
    times = {mark: seconds(cues, mark) for mark in marks}
    if any(times[earlier] >= times[later] for earlier, later in zip(marks, marks[1:])):
        raise ValueError('Picture cues must follow the second edit’s shot order')

    music = decode(take_dir / f'music-{seed}.wav', ('highpass=f=24',))
    frame_count = rate * duration
    if len(music) < frame_count - 2:
        raise ValueError('Music must cover the complete composition')
    music = np.pad(music[:frame_count], ((0, max(0, frame_count - len(music))), (0, 0)))
    time = np.arange(frame_count) / rate
    effects = np.zeros_like(music)
    placements = []

    def place(label, mark, clip, gain=1.0, delay=0.0):
        # The first attack above 20% of the peak is the sync anchor.
        amplitude = np.max(np.abs(clip), axis=1)
        attack = np.argmax(amplitude >= .20 * amplitude.max()) / rate
        target = times[mark] + delay
        start = target - attack
        add(effects, clip, start, gain)
        placements.append({
            'effect': label, 'pictureCue': mark, 'attack': target,
            'clipStart': round(start * rate) / rate, 'gain': gain,
        })

    message = prepare(decode(take_dir / 'message-901.wav', ('highpass=f=125',)),
                      .013, .093, .21)
    for mark, gain in (('question', 1), ('reply', .82), ('customerDetail', .94)):
        place('message', mark, message, gain)

    keys = decode(take_dir / 'typing-903.wav', ('highpass=f=160', 'lowpass=f=7200'))
    taps = (
        prepare(keys, .116, .186, .145),
        prepare(keys, .388, .467, .19),
        prepare(keys, 1.277, 1.371, .17),
    )
    for mark, sample, gain in zip(marks[3:7], (0, 1, 2, 1), (1.02, .96, .86, .75)):
        # Title labels start the masked rise. The first visible ink follows.
        place('typing', mark, taps[sample], gain, delay=.050)

    mechanism = prepare(decode(take_dir / 'transfer-919.wav', ('highpass=f=140',)),
                        .113, .18, .17)
    place('dispatch', 'transfer', mechanism)
    bell = decode(take_dir / 'confirm-911.wav', ('highpass=f=120', 'lowpass=f=7500'))
    place('receipt', 'confirmation', prepare(bell, 0, .13, .25, fade_out=.022))
    place('receiptTail', 'confirmation', prepare(bell, .833, 1.013, .188, fade_out=.028), delay=.080)

    # Keep the complete take. Shape gain to give the intertitle a contrast
    # and let the original groove return as the data transfers.
    shape = np.interp(time, [0, .12, times['reply'], times['customerDetail'],
                            times['titleStart'] - .35, times['extractStart'],
                            times['close'], duration - .31, duration],
                      [.10, .83, .91, .96, .96, 1, .89, .89, 0])
    title_dip = np.interp(time, [times['titleStart'] - .24, times['titleStart'],
                                 times['titleEnd'] + .10, times['titleEnd'] + .76],
                           [1, .63, .63, 1])
    duck = np.ones_like(time)
    for mark, floor in (('question', .81), ('reply', .91), ('customerDetail', .84),
                        ('transfer', .78), ('confirmation', .62)):
        at = times[mark]
        local = np.interp(time, [at - .025, at, at + .10, at + .34], [1, floor, floor, 1])
        duck = np.minimum(duck, local)

    bed = music * (.92 * shape * title_dip * duck)[:, None]
    joined = bed + effects
    output_gain = min(1, .80 / np.max(np.abs(joined)))
    output_dir.mkdir(parents=True, exist_ok=True)
    write_wav(output_dir / 'music-stem.wav', bed * output_gain)
    write_wav(output_dir / 'effects-stem.wav', effects * output_gain)
    write_wav(output_dir / 'mix.wav', joined * output_gain)
    (output_dir / 'audio-cues.json').write_text(json.dumps({
        'pictureCueFile': str(cue_path),
        'musicSeed': seed,
        'outputGain': float(output_gain),
        'placements': placements,
    }, indent=2) + '\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cues', type=Path, required=True)
    parser.add_argument('--takes', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    mix(args.cues, args.takes, args.output)
