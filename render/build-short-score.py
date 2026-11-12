"""Re-edit the accepted music bed and tactile accents for the 55-second story."""
from pathlib import Path
import ast
import sys
import numpy as np
import wave

root=Path(__file__).resolve().parent.parent
source=(root/'render/build-sales-score.py').read_text()
scope={}
# Reuse the existing music arrangement, stopping before its old 90-second UI cues.
exec(source.split('# Tactile UI accents')[0],scope)
sr=scope['sr'];duration=55
out=scope['out'][:sr*duration].copy()
# New ending on the same bed; no new music source or style.
out[-int(sr*1.4):]*=np.linspace(1,0,int(sr*1.4))[:,None]
scope.update(out=np.zeros_like(out),dur=duration)
module=ast.parse(source)
contact=next(node for node in module.body if isinstance(node,ast.FunctionDef) and node.name=='contact')
exec(compile(ast.Module(body=[contact],type_ignores=[]),'<existing UI accent>','exec'),scope)
for t in [1.35,4.75,6.75,9.25,9.75,12.65,13.25,13.85,18.25,20.35,25.85,28.75,30.6,33.4,36.5,40.4,41.05,44.55,45.1,49.4]:
    scope['contact'](t,.055,360 if t<28 else 460)
for t in [17,17.18,17.36]:scope['contact'](t,.025,700)
for t in [20.45,25.95,41.15]:
    scope['tone'](t,76,.3,.025);scope['tone'](t+.12,79,.4,.02)
out+=scope['out']
out=np.tanh(out*1.8)*.8
output=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'render/short-score.wav'
with wave.open(str(output),'wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr)
    w.writeframes((out*32767).astype('<i2').tobytes())
print(f'55-second score: {output}')
