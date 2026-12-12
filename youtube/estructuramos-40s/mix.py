#!/usr/bin/env python3
"""Mix the 40-second Estructuramos Colombia demo from exported GSAP cues."""
import argparse
import json
from pathlib import Path
from runpy import run_path

import numpy as np

helpers = run_path(str(Path(__file__).resolve().parents[1] / 'demo-30s-taller' / 'mix.py'))
decode, prepare, add, write_wav, RATE = (
    helpers[key] for key in ('decode', 'prepare', 'add', 'write_wav', 'RATE')
)
DURATION = 40
MUSIC_SEED = 628
SLIDE_SEED = 652
FIT_SEED = 707
PICTURE_CUES = (
    'type_start', 'type_end', 'send_request', 'details_title', 'details_prompt',
    'details_reply', 'photo_attach', 'terrace_reveal', 'frame_build', 'roof_land',
    'chat_return', 'handoff_message', 'tile_depart', 'inbox_land', 'mayora_close',
)


def mix(args):
    cues = json.loads(args.cues.read_text())
    times = [cues[name] for name in PICTURE_CUES]
    if not all(0 <= a < b < DURATION for a, b in zip(times, times[1:])):
        raise ValueError('The shot order or cue duration does not match this edit')

    prepared = args.output / 'fx-ready'
    prepared.mkdir(parents=True, exist_ok=True)
    frames = DURATION * RATE
    seconds = np.arange(frames) / RATE
    effects = np.zeros((frames, 2), dtype=np.float32)
    clips = {}
    placements = []

    def shape(*points):
        return np.interp(seconds, *zip(*points)).astype(np.float32)

    def trim(name, source, start, stop, peak, fade_out=.014):
        clip = prepare(source, start, stop, peak, fade_out=fade_out)
        envelope = np.max(np.abs(clip), axis=1)
        attack = int(np.argmax(envelope >= .20 * envelope.max()))
        clips[name] = clip, attack
        write_wav(prepared / f'{name}.wav', clip)

    def place(name, mark, gain=1., offset=0.):
        clip, attack = clips[name]
        target = round((cues[mark] + offset) * RATE)
        start = (target - attack) / RATE
        add(effects, clip, start, gain)
        placements.append(dict(effect=name, pictureCue=mark, attack=target / RATE,
                               clipStart=start, gain=gain))

    keys = decode(args.palette / 'typing-903.wav', ('highpass=f=155', 'lowpass=f=7400'))
    for index, (start, stop) in enumerate(((.116, .186), (.388, .467), (1.277, 1.371))):
        trim(f'key-{index}', keys, start, stop, .21)

    spacing = cues['type_end'] - cues['type_start']
    # The text animation reveals 48 characters at regular intervals.
    for letter, variant, gain in (
        (1, 1, .98), (3, 0, .68), (7, 2, .78), (9, 1, .93),
        (12, 0, .79), (16, 1, .88), (19, 2, .74), (21, 0, .79),
        (25, 1, .94), (28, 2, .69), (32, 0, .79), (35, 1, .88),
        (38, 2, .73), (41, 1, .86), (44, 0, .73), (48, 1, .92),
    ):
        place(f'key-{variant}', 'type_start', gain, offset=spacing * (letter - .5) / 48)

    send = decode(args.palette / 'transfer-919.wav', ('highpass=f=140',))
    trim('send', send, .113, .18, .36)
    place('send', 'send_request')

    message = decode(args.palette / 'message-901.wav', ('highpass=f=125',))
    trim('message', message, .013, .093, .26)
    for mark, gain in (('details_prompt', .84), ('details_reply', .92),
                       ('photo_attach', .85), ('handoff_message', 1.)):
        place('message', mark, gain)

    fit = decode(args.takes / f'fit-{FIT_SEED}.wav', ('highpass=f=210', 'lowpass=f=8400'))
    trim('bracket', fit, 1.674, 1.835, .22, fade_out=.032)
    place('bracket', 'roof_land')

    slide = decode(args.takes / f'reveal-{SLIDE_SEED}.wav', ('highpass=f=155', 'lowpass=f=7700'))
    trim('slide', slide, .742, .956, .13, fade_out=.035)
    place('slide', 'tile_depart', offset=.12)

    chime = decode(args.palette / 'confirm-911.wav', ('highpass=f=120', 'lowpass=f=7500'))
    trim('receipt', chime, 0, .13, .34, fade_out=.022)
    trim('receipt-tail', chime, .833, 1.013, .24, fade_out=.028)
    place('receipt', 'inbox_land')
    place('receipt-tail', 'inbox_land', offset=.082)

    path = args.takes / f'music-{args.music_seed}.wav'
    music = decode(path, ('highpass=f=26',))
    low = decode(path, ('highpass=f=26', 'lowpass=f=680:p=1',))
    if music.shape != (frames, 2) or low.shape != music.shape:
        raise ValueError('The music and its filtered copy must cover exactly 40 seconds.')

    type_start, type_end, title, hero, depart, inbox = (
        cues[name] for name in ('type_start', 'type_end', 'details_title', 'terrace_reveal',
                                'tile_depart', 'inbox_land')
    )
    soften = shape(
        (0, .25), (type_start, .49), (type_end, .49), (type_end+.30, 0),
        (title-.38, 0), (title, .28), (title+1.65, .28), (title+2.18, 0),
        (depart-.32, 0), (depart+.25, .32), (inbox-.18, .32), (inbox, 0),
    )
    gain = shape(
        (0, 0), (.027, .76), (type_start, .62), (type_end, .62), (type_end+.30, .90),
        (title-.38, .90), (title, .68), (title+1.65, .68), (title+2.18, .91),
        (hero-.26, .91), (hero-.07, .65), (hero, 1.), (hero+.48, .95),
        (depart-.32, .95), (depart+.25, .75), (inbox-.18, .75), (inbox, .94),
        (39.50, .94), (39.98, 0),
    )
    for mark, depth in (('send_request', .64), ('details_prompt', .70),
                        ('details_reply', .73), ('photo_attach', .75),
                        ('roof_land', .89), ('handoff_message', .73), ('inbox_land', .76)):
        hit = cues[mark]
        gain *= shape((hit-.034, 1), (hit-.005, depth), (hit+.073, depth), (hit+.245, 1))
    bed = (music + (low-music) * soften[:, None]) * gain[:, None]
    joined = bed + effects
    output_gain = min(1., .79 / float(np.max(np.abs(joined))))
    for name, data in [('music-stem', bed), ('effects-stem', effects), ('mix', joined)]:
        write_wav(args.output / f'{name}.wav', data * output_gain)

    (args.output / 'audio-cues.json').write_text(json.dumps(dict(
        pictureCueFile=str(args.cues), pictureTimes=cues, musicSeed=args.music_seed,
        slideSeed=SLIDE_SEED, bracketSeed=FIT_SEED, outputGain=output_gain,
        placements=sorted(placements, key=lambda item: item['attack'])
    ), indent=2) + '\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for argument in ('cues', 'takes', 'palette', 'output'):
        parser.add_argument('--'+argument, type=Path, required=True)
    parser.add_argument('--music-seed', type=int, default=MUSIC_SEED)
    mix(parser.parse_args())
