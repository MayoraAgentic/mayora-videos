"""Render the three films from the repository root after running bash youtube/music.sh."""
import json
import os
from pathlib import Path
import subprocess

import numpy as np

stories = json.loads(Path('youtube/data.js').read_text().removeprefix('const stories='))
out = Path('output/youtube')
rate = 48000
for name, story in stories.items():
    samples = subprocess.check_output(['ffmpeg','-v','error','-i',str(out/f'{name}.wav'),'-ar',str(rate),'-ac','2','-f','f32le','-'])
    mix = np.frombuffer(samples, '<f4').reshape(-1,2) * 0.78
    mix = mix[:round(story['duration'] * rate)].copy()
    for time, kind, _ in story['events']:
        frequency = {'source':340,'result':784,'focus':659}.get(kind,540)
        t = np.arange(7200)/rate
        tone = .18*np.sin(2*np.pi*frequency*t)*np.exp(-t/.025)*np.minimum(t/.003,1)
        start = int((time+.08)*rate)
        mix[start:start+len(t)] += tone[:,None]
    mix[-rate:] *= np.linspace(1,0,rate)[:,None]
    audio = out/f'{name}-mix-v03.wav'
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(rate),'-ac','2','-i','-','-c:a','pcm_s24le',str(audio)],input=mix.clip(-.95,.95).astype('<f4').tobytes(),check=True)
    subprocess.run(['node','render/render-sales.cjs'],env={**os.environ,'FILM_ENTRY':f'youtube/{name}.html','DURATION':str(story['duration']),'SOURCE_AUDIO':str(audio),'OUTPUT':str(out/f'{name}-v04.mp4')},check=True)
