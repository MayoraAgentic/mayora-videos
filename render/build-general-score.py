"""Keep the accepted electro-funk bed; score the new story's visible events."""
from pathlib import Path
import ast
import numpy as np
import wave

root = Path(__file__).resolve().parent.parent
source = (root / 'render/build-sales-score.py').read_text()
scope = {}
exec(source.split('# Tactile UI accents')[0], scope)
sr = scope['sr']
out = scope['out'][:sr * 55].copy()
out[-int(sr * 1.4):] *= np.linspace(1, 0, int(sr * 1.4))[:, None]
scope.update(out=np.zeros_like(out), dur=55)
contact = next(node for node in ast.parse(source).body if isinstance(node, ast.FunctionDef) and node.name == 'contact')
exec(compile(ast.Module(body=[contact], type_ignores=[]), '<accepted tactile accent>', 'exec'), scope)
for t in [.8,4.05,4.43,4.81,7.45,8.4,11.45,13.5,17.3,17.75,18.2,20.1,21.1,21.75,26.25,28.8,30.8,33.2,35.35,37.2,38.7,40.65,41.65,44.65,45.25,50.25]:
    scope['contact'](t, .048 if t < 28 else .055, 360 if t < 28 else 460)
for t in [20.2,20.36,20.52]:
    scope['contact'](t, .022, 700)
for t in [21.85,26.35,41.75]:
    scope['tone'](t, 76, .3, .025)
    scope['tone'](t + .12, 79, .4, .02)
out = np.tanh((out + scope['out']) * 1.8) * .8
with wave.open(str(root / 'render/general-score.wav'), 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(sr)
    w.writeframes((out * 32767).astype('<i2').tobytes())
print('General score: accepted music, new synchronized accents, 55 seconds.')
