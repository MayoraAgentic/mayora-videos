#!/usr/bin/env python3
"""Flora, 40 s. Music, tactile interfaces and a paper tag, synced to picture."""
from argparse import ArgumentParser
import json
from pathlib import Path
from runpy import run_path

import numpy as np

# Share the exact sample preparation, stereo image and PCM format of the UI palette.
tools = run_path(str(Path(__file__).resolve().parents[1] / 'demo-30s-taller' / 'mix.py'))
decode, prepare, add, write_wav, rate = (
    tools[k] for k in ('decode', 'prepare', 'add', 'write_wav', 'RATE')
)
duration = 40
marks = ('typeStart typeEnd send titleStart titleBeat2 titleBeat3 titleEnd catalog '
         'filter match bloom reply answer highlight note tag inbox receipt pending end logo').split()


def mix(cues, takes, palette, output):
    t = json.loads(cues.read_text())
    if not all(0 <= t[a] < t[b] < duration for a, b in zip(marks, marks[1:])):
        raise ValueError('Unexpected Flora cut. Check duration and shot order.')
    frames = duration * rate
    clock = np.arange(frames) / rate
    effects = np.zeros((frames, 2), dtype=np.float32)
    placements = []

    def place(label, mark, clip, gain=1., offset=0.):
        loud = np.max(abs(clip), axis=1)
        attack = int(np.argmax(loud >= .20 * loud.max()))
        target = round((t[mark] + offset) * rate)
        start = (target - attack) / rate
        add(effects, clip, start, gain)
        placements.append(dict(effect=label, pictureCue=mark, attack=target/rate,
                               clipStart=start, gain=gain))

    # Tap clusters in 36 time divisions follow the linear text reveal. No keyboard loop.
    source = decode(palette / 'typing-903.wav', ('highpass=f=155', 'lowpass=f=7400'))
    taps = [prepare(source, a, b, .23) for a, b in
            ((.116, .186), (.388, .467), (1.277, 1.371))]
    for letter, variant, level in (
        (1, 1, .97), (3, 2, .68), (6, 0, .81), (8, 1, .77), (11, 2, .65),
        (13, 0, .82), (15, 1, .9), (18, 0, .67), (20, 2, .79), (23, 0, .72),
        (25, 1, .86), (28, 2, .8), (30, 1, .69), (33, 0, .79), (36, 1, .92)
    ):
        offset = (t['typeEnd'] - t['typeStart']) * (letter - .5) / 36
        place(f'key-{variant}', 'typeStart', taps[variant], level, offset)
    for mark, variant, gain in zip(marks[3:7], (1, 2, 0, 1), (.95, .84, .8, .97)):
        place(f'key-{variant}', mark, taps[variant], gain)

    click = prepare(decode(palette / 'transfer-919.wav', ('highpass=f=140',)), .113, .18, .39)
    place('click', 'send', click)
    place('click', 'filter', click, .86)
    message = prepare(decode(palette / 'message-901.wav', ('highpass=f=125',)), .013, .093, .30)
    place('message', 'reply', message, .73)
    place('message', 'answer', message)
    paper = decode(takes / 'paper-281.wav', ('highpass=f=165', 'lowpass=f=9500'))
    place('paper', 'note', prepare(paper, .728, 1.174, .26, fade_out=.036))
    bell = decode(palette / 'confirm-911.wav', ('highpass=f=120', 'lowpass=f=7500'))
    place('receipt', 'receipt', prepare(bell, 0, .13, .36, fade_out=.022))
    place('receiptTail', 'receipt', prepare(bell, .833, 1.013, .24, fade_out=.028), offset=.08)

    # One continuous take. Pull the top and middle back for type and paper.
    path = takes / 'music-738.wav'
    music = decode(path, ('highpass=f=24',))
    low = decode(path, ('highpass=f=24', 'lowpass=f=640:p=1'))
    if len(music) != frames or len(low) != frames:
        raise ValueError('Music must cover the complete cut')

    def shape(*points):
        return np.interp(clock, *zip(*points))

    title, bloom, note, inbox = (t[k] for k in ('titleStart', 'bloom', 'note', 'inbox'))
    soften = shape((0, .12), (t['typeStart'], .34), (t['typeEnd'], .34), (3.36, 0),
                   (title-.44, 0), (title-.16, .87), (t['titleEnd']+.10, .8),
                   (7.89, 0), (bloom-.89, 0), (bloom-.25, .72), (bloom-.023, 0),
                   (note-.72, 0), (note-.12, .69), (inbox-.73, .60), (inbox, 0))
    bed = music + (low-music)*soften[:, None]
    gain = shape((0, 0), (.009, .89), (t['typeStart'], .69), (t['typeEnd'], .69),
                 (3.36, .91), (title-.44, .91), (title-.16, .36),
                 (t['titleEnd']+.1, .4), (7.89, .92), (bloom-.95, .92),
                 (bloom-.24, .64), (bloom-.025, 1), (t['reply'], 1), (15.98, .89),
                 (note-.72, .89), (note-.12, .59), (inbox-.69, .62), (inbox, .94),
                 (t['end'], .94), (39.43, .94), (39.98, 0))
    for mark, depth in [('send', .55), ('filter', .64), ('answer', .62), ('receipt', .49)]:
        hit = t[mark]
        gain *= shape((hit-.049, 1), (hit-.008, depth), (hit+.078, depth), (hit+.32, 1))
    bed *= gain[:, None]
    joined = bed + effects
    master = min(1., .82 / np.max(abs(joined)))
    output.mkdir(parents=True, exist_ok=True)
    for name, data in [('music-stem', bed), ('effects-stem', effects), ('mix', joined)]:
        write_wav(output / f'{name}.wav', data * master)
    (output / 'audio-cues.json').write_text(json.dumps(dict(
        pictureCueFile=str(cues), pictureTimes=t, musicSeed=738, paperSeed=281,
        outputGain=float(master), placements=sorted(placements, key=lambda item: item['attack'])
    ), indent=2) + '\n')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    for option in ('cues', 'takes', 'palette', 'output'):
        parser.add_argument('--'+option, type=Path, required=True)
    mix(**vars(parser.parse_args()))
