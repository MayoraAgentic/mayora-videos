"""Original 55-second score for the optional sound and motion cut."""
from pathlib import Path
import wave

import numpy as np

RATE = 48000
DURATION = 55
rng = np.random.default_rng(123)
music = np.zeros((RATE * DURATION, 2))
beat = 60 / 124
chords = [(57, 60, 64, 67), (53, 57, 60, 64), (60, 64, 67, 71), (55, 59, 62, 69)]


def seconds(length):
    return np.arange(round(length * RATE)) / RATE


def add(bus, start, signal, gain, pan=0):
    offset = round(start * RATE)
    end = min(offset + len(signal), len(bus))
    if end > offset:
        bus[offset:end] += signal[:end - offset, None] * gain * np.sqrt([(1-pan)/2, (1+pan)/2])


def pitch(note):
    return 440 * 2 ** ((note - 69) / 12)


def pluck(note, length, warmth=.4):
    t = seconds(length)
    phase = 2 * np.pi * pitch(note) * t
    env = (1 - np.exp(-t * 440)) * np.exp(-t * 8) * np.minimum(1, (length - t) * 55)
    return (np.sin(phase) + warmth * np.sin(2 * phase) + .17 * np.sin(3 * phase)) * env


def bass(note, length):
    t = seconds(length)
    phase = 2 * np.pi * pitch(note) * t
    env = np.minimum(t * 105, 1) * np.minimum((length - t) * 35, 1) * np.exp(-t * 1.5)
    return np.tanh(1.4 * (np.sin(phase) + .28 * np.sin(2 * phase) + .15 * np.sin(3 * phase))) * env


def pad(note, length):
    t = seconds(length)
    f = pitch(note)
    env = np.minimum(t * 10, 1) * np.minimum((length - t) * 5, 1)
    return (.6 * np.sin(2*np.pi*f*t) + .4 * np.sin(2*np.pi*f*1.003*t)) * env


def percussion(kind):
    t = seconds(.32)
    noise = rng.standard_normal(len(t))
    bright = np.diff(noise, prepend=0) / 3
    if kind == 'kick':
        return np.sin(2*np.pi*(48*t + 3.5*(1-np.exp(-t*35)))) * np.exp(-t*15) * np.minimum(t*900, 1)
    if kind == 'clap':
        return np.tanh(bright) * (.48*np.exp(-t*65) + .23*np.exp(-abs(t-.023)*120)) + .12*np.sin(2*np.pi*184*t)*np.exp(-t*45)
    return np.tanh(bright) * np.exp(-t*58) * np.minimum(t*1300, 1)


def arrange(start, end, *, drive, layers, pattern, pulse=beat, harmony=0):
    for index in range(int(np.ceil((end - start) / (4 * pulse)))):
        bar = start + index * 4 * pulse
        chord = chords[(index + harmony) % len(chords)]

        def play(at, signal, gain, pan=0):
            when = bar + at * pulse
            remaining = max(0, round((end - when)*RATE))
            data = signal[:remaining].copy()
            if len(data) and len(data) < len(signal):
                tail = min(round(.035*RATE), len(data))
                data[-tail:] *= np.linspace(1, 0, tail)
            add(music, when, data, gain, pan)

        for step in pattern:
            play(step, percussion('kick'), .22 * drive)
        if 'backbeat' in layers:
            for step in [1, 3]:
                play(step, percussion('clap'), .13 * drive, -.08)
        if 'hats' in layers:
            for i, step in enumerate([.5, 1.55, 2.5, 3.55]):
                play(step, percussion('hat'), (.039 if i % 2 else .060) * drive, (-1)**i * .36)
        if 'bass' in layers:
            steps = [(0, 0, .65), (1.5, 0, .37), (2.25, 2, .42), (3.5, 1, .31)] if 'hats' in layers else [(0, 0, 1.2), (2.5, 2, .65)]
            for step, note, duration in steps:
                play(step, bass(chord[note] - 24, duration*pulse), .20 * drive)
        if 'keys' in layers:
            for i, step in enumerate([.52, 1.6, 2.54, 3.33]):
                for j, note in enumerate(chord):
                    play(step + j*.022, pluck(note + 12, .40), .022 * drive * (1 if i%2 else .77), (j-1.5)*.28)
        if 'pad' in layers:
            for j, note in enumerate(chord):
                play(0, pad(note, 4*pulse), .022 * drive, (j-1.5)*.37)
        if 'hook' in layers:
            for step, degree in [(0.18, 2), (.83, 3), (2.05, 1), (3.12, 2)]:
                hook = pluck(chord[degree]+12, .54, .23)
                play(step, hook, .093 * drive, .10)
                play(step+.74, hook, .019*drive, -.40)


# Each chapter has its own instrumentation and rhythmic density.
arrange(0, 3.45, drive=.75, layers={'bass'}, pattern=[0, 2.5], pulse=.53)
arrange(3.45, 7.05, drive=.80, layers={'bass', 'keys', 'hats'}, pattern=[0, 2.5], pulse=.49, harmony=1)
arrange(7.05, 10.52, drive=.62, layers={'bass', 'pad'}, pattern=[0], pulse=.57, harmony=3)
arrange(10.95, 16.72, drive=.83, layers={'pad', 'hook'}, pattern=[0, 3.5], harmony=0)
arrange(16.95, 23.25, drive=1.17, layers={'bass', 'backbeat', 'hats', 'keys', 'hook', 'pad'}, pattern=[0, 1.5, 2, 3.5])
arrange(23.25, 28.05, drive=.93, layers={'bass', 'backbeat', 'hats', 'keys'}, pattern=[0, 2, 3.5], harmony=1)
arrange(28.05, 39.95, drive=.68, layers={'bass', 'keys', 'pad'}, pattern=[0, 2.5], harmony=2)
arrange(39.95, 48.90, drive=1.06, layers={'bass', 'backbeat', 'hats', 'keys', 'hook'}, pattern=[0, 1.5, 2, 3.5], harmony=1)
arrange(48.90, 53.52, drive=.87, layers={'bass', 'backbeat', 'hook', 'pad'}, pattern=[0, 2], harmony=3)
for i, note in enumerate([45, 57, 60, 64, 69]):
    add(music, 53.48 + i*.035, pad(note, 1.34), .048, (i-2)*.24)


mix = np.tanh(music * 1.18)
mix[-round(.38*RATE):] *= np.linspace(1, 0, round(.38*RATE))[:, None]
output = Path(__file__).with_name('sound-motion-score.wav')
with wave.open(str(output), 'wb') as wav:
    wav.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
    wav.writeframes((mix*32767).astype('<i2').tobytes())
print(f'Wrote {output}')
