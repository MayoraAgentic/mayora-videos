#!/usr/bin/env python3
"""Mix the Taller Piñón demo against the exported GSAP picture cues."""
import argparse
import json
import math
from pathlib import Path
import subprocess

import numpy as np


RATE = 48_000
DURATION = 30
MUSIC_SEED = 517


def decode(path, filters=()):
    command = ['ffmpeg', '-v', 'error', '-i', str(path), '-map', '0:a:0']
    if filters:
        command += ['-af', ','.join(filters)]
    raw = subprocess.check_output(command + ['-ar', str(RATE), '-ac', '2', '-f', 'f32le', 'pipe:1'])
    return np.frombuffer(raw, dtype='<f4').reshape(-1, 2)


def prepare(source, leading, trailing, peak, fade_out=0.014):
    """Keep one attack and its decay, with a centered, mobile-friendly image."""
    start = round(leading * RATE)
    stop = round(trailing * RATE)
    fragment = source[start:stop].copy()
    if len(fragment) != stop - start:
        raise ValueError('Selected sound effect segment is incomplete')
    fragment = fragment * 0.65 + fragment.mean(axis=1, keepdims=True) * 0.35
    fade_in_samples = round(0.0015 * RATE)
    fade_out_samples = round(fade_out * RATE)
    fragment[:fade_in_samples] *= np.linspace(0, 1, fade_in_samples)[:, None]
    fragment[-fade_out_samples:] *= np.linspace(1, 0, fade_out_samples)[:, None]
    measured_peak = np.max(np.abs(fragment))
    if measured_peak <= 1e-5:
        raise ValueError('Selected sound effect segment has no measurable peak')
    return fragment * (peak / measured_peak)


def add(stem, clip, seconds, gain=1.0):
    start = round(seconds * RATE)
    stop = start + len(clip)
    if start < 0 or stop > len(stem):
        raise ValueError(f'Cue at {seconds:.3f}s falls outside the mix')
    stem[start:stop] += clip * gain


def write_wav(path, audio):
    subprocess.run(
        ['ffmpeg', '-v', 'error', '-n', '-f', 'f32le', '-ar', str(RATE), '-ac', '2',
         '-i', 'pipe:0', '-c:a', 'pcm_s24le', str(path)],
        input=audio.astype('<f4').tobytes(),
        check=True,
    )


def read_cues(path):
    return json.loads(path.read_text())


def seconds(cues, cue):
    value = cues[cue]
    if not isinstance(value, (int, float)) or not math.isfinite(value) or not 0 <= value < DURATION:
        raise ValueError(f'Invalid picture cue {cue}: {value!r}')
    return value


def mix(args):
    cues = read_cues(args.cues)
    # These are the first readable/recognizable frames, exported from the same picture timeline.
    opening = seconds(cues, 'question')
    title_start = seconds(cues, 'titleStart')
    title_end = seconds(cues, 'titleEnd')
    conversation = seconds(cues, 'chatOpen')
    reply = seconds(cues, 'reply')
    detail = seconds(cues, 'customerDetail')
    transfer = seconds(cues, 'transfer')
    confirmation = seconds(cues, 'confirmation')
    if not opening < title_start < title_end < conversation < reply < detail < transfer < confirmation:
        raise ValueError('Picture cues do not follow the approved shot order')

    args.output.mkdir(parents=True, exist_ok=True)
    music = decode(args.takes / f'music-{args.music_seed}.wav', ('highpass=f=24',))
    frames = RATE * DURATION
    if len(music) < frames - 2:
        raise ValueError('Music must cover the complete 30-second composition')
    music = np.pad(music[:frames], ((0, max(0, frames - len(music))), (0, 0)))
    time = np.arange(frames) / RATE
    effects = np.zeros_like(music)

    message = prepare(decode(args.takes / 'message-901.wav', ('highpass=f=125',)),
                      .013, .093, .21)
    for at, gain in ((opening, 1), (reply, .82), (detail, .88)):
        add(effects, message, at, gain)

    keys = decode(args.takes / 'typing-903.wav', ('highpass=f=160', 'lowpass=f=7200'))
    taps = (
        prepare(keys, .116, .186, .145),
        prepare(keys, .388, .467, .19),
        prepare(keys, 1.277, 1.371, .17),
    )
    keyboard_times = [seconds(cues, mark) for mark in ('titleStart', 'titleBeat2', 'titleBeat3', 'titleEnd')]
    for at, sample, gain in zip(keyboard_times, (0, 1, 2, 1), (1, .83, .81, .67)):
        add(effects, taps[sample], at, gain)

    mechanism = prepare(decode(args.takes / 'transfer-919.wav', ('highpass=f=140',)),
                        .113, .18, .13)
    add(effects, mechanism, transfer)

    chime = decode(args.takes / 'confirm-911.wav', ('highpass=f=120', 'lowpass=f=7500'))
    add(effects, prepare(chime, 0, .13, .25, fade_out=.022), confirmation)
    add(effects, prepare(chime, .833, 1.013, .188, fade_out=.028), confirmation + .075)

    # Bring the groove forward across the chat and preserve it into the logo.
    shape = np.interp(time, [0, .12, title_start, conversation - .15, conversation + .2, 29.62, 30],
                     [.1, .79, .79, .79, 1, 1, 0])
    title_dip = np.interp(time, [title_start - .18, title_start, title_end + .10, conversation - .15],
                         [1, .60, .60, 1])
    duck = np.ones_like(time)
    for at, level in ((opening, .83), (reply, .88), (detail, .88), (transfer, .90), (confirmation, .63)):
        envelope = np.interp(time, [at - .025, at, at + .10, at + .33],
                             [1, level, level, 1])
        duck = np.minimum(duck, envelope)

    music_stem = music * (.92 * shape * title_dip * duck)[:, None]
    joined = music_stem + effects
    output_gain = min(1, .84 / max(np.max(np.abs(joined)), 1e-9))
    write_wav(args.output / 'music-stem.wav', music_stem * output_gain)
    write_wav(args.output / 'effects-stem.wav', effects * output_gain)
    write_wav(args.output / 'mix.wav', joined * output_gain)
    (args.output / 'audio-cues.json').write_text(json.dumps({
        'source': str(args.cues),
        'musicSeed': args.music_seed,
        'outputGain': float(output_gain),
        'message': [opening, reply, detail],
        'typing': keyboard_times,
        'transfer': [transfer],
        'confirmation': [confirmation, confirmation + .075],
    }, indent=2) + '\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cues', type=Path, required=True)
    parser.add_argument('--takes', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--music-seed', type=int, default=MUSIC_SEED)
    mix(parser.parse_args())


if __name__ == '__main__':
    main()
