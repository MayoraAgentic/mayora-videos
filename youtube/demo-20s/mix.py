"""Mix a continuous Stable Audio score and picture-led UI foley."""
import argparse
import json
from pathlib import Path
import subprocess

import numpy as np

RATE = 48000
DURATION = 20
EVENTS = ('notification', 'waiting', 'titleStart', 'titleEnd',
          'chatOpen', 'answer', 'email', 'handoff', 'request')


def resonance(time, frequency, decay):
    return np.sin(2 * np.pi * frequency * time) * np.exp(-time / decay)


def pressure_click(time, rng, decay):
    # Low-pass a short texture while keeping the harder initial contact.
    grain = rng.standard_normal(len(time))
    smooth = np.convolve(grain, np.hanning(25) / 12, mode='same')
    return (0.65 * smooth + 0.22 * grain) * np.exp(-time / decay)


def gesture(name, rng):
    time = np.arange(round(0.32 * RATE)) / RATE
    if name == 'message':
        sound = (0.19 * resonance(time, 485, 0.023)
                 + 0.075 * resonance(time, 920, 0.014)
                 + 0.10 * pressure_click(time, rng, 0.013))
    elif name == 'waiting':
        sound = (0.064 * resonance(time, 335, 0.022)
                 + 0.048 * pressure_click(time, rng, 0.011))
    elif name == 'key':
        sound = (0.122 * resonance(time, rng.uniform(320, 470), 0.011)
                 + 0.13 * pressure_click(time, rng, 0.011))
    elif name == 'request':
        reply = np.maximum(0, time - 0.064)
        sound = (0.21 * resonance(time, 392, 0.066)
                 + 0.10 * pressure_click(time, rng, 0.016)
                 + 0.135 * resonance(reply, 587.33, 0.072)
                 * np.clip(reply / 0.006, 0, 1))
    else:
        raise ValueError(f'Unknown sound: {name}')
    return sound * np.minimum(time / 0.003, 1) * np.clip((0.32 - time) / 0.028, 0, 1)


def add_sound(effects, sound, seconds, level=1.0, pan=0.0):
    if sound.ndim == 1:
        sound = sound[:, None]
    start = round(seconds * RATE)
    end = min(start + len(sound), len(effects))
    effects[start:end] += level * sound[:end - start] * np.array([1 - pan, 1 + pan])


def read_stereo(path, *options):
    raw = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-i', str(path), *options,
        '-ar', str(RATE), '-ac', '2', '-f', 'f32le', '-',
    ])
    return np.frombuffer(raw, dtype='<f4').reshape(-1, 2)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('timeline_cues', type=Path)
    parser.add_argument('output_dir', type=Path)
    parser.add_argument('--music', type=Path, help='Defaults to music.wav in the output directory.')
    parser.add_argument('--typing-sfx', type=Path, help='Prepared typing WAV, mixed at its existing gain.')
    parser.add_argument('--confirmation-sfx', type=Path, help='Prepared confirmation WAV, mixed at its existing gain.')
    args = parser.parse_args()
    if (args.typing_sfx is None) != (args.confirmation_sfx is None):
        parser.error('Indica --typing-sfx y --confirmation-sfx juntos.')
    music_path = args.music or args.output_dir / 'music.wav'
    times = json.loads(args.timeline_cues.read_text())
    if any(event not in times for event in EVENTS):
        parser.error('Faltan marcas de GSAP de la revisión v02: ' + ', '.join(
            event for event in EVENTS if event not in times))
    if not all(0 <= times[earlier] < times[later] < DURATION
               for earlier, later in zip(EVENTS, EVENTS[1:])):
        parser.error('Las marcas de GSAP deben estar ordenadas dentro de los 20 segundos.')

    music = read_stereo(music_path, '-af', 'apad', '-t', str(DURATION))
    time = np.arange(len(music)) / RATE
    effects = np.zeros_like(music)
    rng = np.random.default_rng(330)

    message = gesture('message', rng)
    for event in ('notification', 'answer', 'email'):
        add_sound(effects, message, times[event])
    add_sound(effects, gesture('waiting', rng), times['waiting'])

    title_start, title_end = times['titleStart'], times['titleEnd']
    request = times['request']
    if args.typing_sfx is not None:
        key_times = [title_start]
        add_sound(effects, read_stereo(args.typing_sfx), title_start)
        add_sound(effects, read_stereo(args.confirmation_sfx), request)
    else:
        # A few soft strokes follow the reveal's rhythm without reading as a metronome.
        key_times = [title_start + fraction * (title_end - title_start)
                     for fraction in (0.0, 0.14, 0.26, 0.45, 0.56, 0.73, 0.86, 1.0)]
        for index, seconds in enumerate(key_times):
            add_sound(effects, gesture('key', rng), seconds,
                      level=(1.0, 0.58, 0.79, 0.94)[index % 4], pan=0.10 * (-1) ** index)
        add_sound(effects, gesture('request', rng), request)

    # Give the title one short pocket and reopen the bed as the conversation arrives.
    title_gain = np.interp(
        time,
        [title_start - 0.15, title_start, title_end + 0.14, times['chatOpen'] + 0.12],
        [1, 0.56, 0.56, 1],
    )
    request_gain = np.interp(time, [request - 0.08, request, request + 0.10, request + 0.34],
                             [1, 0.76, 0.76, 1])
    tail = np.clip((DURATION - time) / 0.35, 0, 1)
    mix = music * (0.84 * title_gain * request_gain * tail)[:, None] + effects
    peak = np.max(np.abs(mix))
    mix *= min(1.0, 0.88 / max(peak, 1e-9))

    args.output_dir.mkdir(parents=True, exist_ok=True)
    cue_sheet = {'message': [times[event] for event in ('notification', 'answer', 'email')],
                 'waiting': [times['waiting']], 'key': key_times, 'request': [request],
                 'picture': {event: times[event] for event in EVENTS}}
    (args.output_dir / 'cues.json').write_text(json.dumps(cue_sheet, indent=2) + '\n')
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '2',
        '-i', '-', '-c:a', 'pcm_s24le', str(args.output_dir / 'mix.wav'),
    ], input=mix.astype('<f4').tobytes(), check=True)


if __name__ == '__main__':
    main()
