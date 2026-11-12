import numpy as np, wave
sr=44100; dur=77.5
rng=np.random.default_rng(17); out=np.zeros((int(sr*dur),2))
def add(t, x, pan=0):
 i=int(t*sr); n=min(len(x),len(out)-i)
 if n>0:
  out[i:i+n,0]+=x[:n]*np.sqrt((1-pan)/2); out[i:i+n,1]+=x[:n]*np.sqrt((1+pan)/2)
def pop(t, received=True):
 d=.18 if received else .13; tt=np.arange(int(sr*d))/sr
 f=680 if received else 470
 phase=2*np.pi*(f*tt-220*tt*tt)
 x=(np.sin(phase)+.18*np.sin(phase*2))*np.exp(-tt*26)*.14
 add(t,x,-.15 if received else .15)
def swoosh(t,d=.65,pan=0):
 n=int(sr*d); noise=rng.normal(size=n); smooth=np.convolve(noise,np.ones(35)/35,mode='same'); env=np.sin(np.pi*np.arange(n)/n)**2
 add(t,smooth*env*.20,pan)
def chime(t):
 tt=np.arange(int(sr*.7))/sr
 x=(np.sin(2*np.pi*740*tt)*np.exp(-tt*7)+.5*np.sin(2*np.pi*1110*tt)*np.exp(-tt*11))*.08
 add(t,x)

# Original instrumental bed: warm seventh chords, rounded bass and light percussion.
beat=60/96
music=np.zeros_like(out)
def midi(n): return 440*2**((n-69)/12)
def tone(t,n,d,amp,pan=0):
 tt=np.arange(int(sr*d))/sr; f=midi(n)
 env=(1-np.exp(-tt*65))*np.exp(-tt/(d*.32))*np.minimum(1,(d-tt)/.06)
 x=(np.sin(2*np.pi*f*tt)+.24*np.sin(2*np.pi*f*2*tt)*np.exp(-tt*8)+.08*np.sin(2*np.pi*f*3*tt))*env*amp
 add(t,x,pan)
chords=[[53,57,60,64],[48,52,55,59],[55,59,62,65],[50,53,57,60]]
for bar in range(31):
 t=bar*4*beat; chord=chords[bar%4]
 for k,n in enumerate(chord): tone(t+k*.016,n,2.5,.032,(k-1.5)*.25)
 for b in [0,1.75,2.5]: tone(t+b*beat,chord[0]-12,.43,.10)
 for b in [0,2]:
  tt=np.arange(int(sr*.22))/sr
  add(t+b*beat,np.sin(2*np.pi*(48*tt+2.8*(1-np.exp(-tt*35))))*np.exp(-tt*24)*.10)
 for b in [1,3]:
  tt=np.arange(int(sr*.12))/sr; noise=rng.normal(size=len(tt)); noise=np.convolve(noise,np.ones(4)/4,mode='same')
  add(t+b*beat,noise*np.exp(-tt*55)*.045,.15)
 for b in np.arange(.5,4,.5):
  tt=np.arange(int(sr*.045))/sr; noise=rng.normal(size=len(tt)); noise=np.diff(noise,prepend=0)
  add(t+b*beat,noise*np.exp(-tt*130)*.009,-.3)
 if bar%2==0:
  for b,n in zip([.5,1.25,2.75],[chord[2]+12,chord[3]+12,chord[1]+12]): tone(t+b*beat,n,.55,.024,.25)
# Short room echoes give the instruments space.
dry=out.copy()
for delay,gain in [(.115,.12),(.235,.065),(.365,.035)]:
 shift=int(sr*delay); out[shift:]+=dry[:-shift,::-1]*gain
fade=np.minimum(np.arange(len(out))/sr/1.5,1)*np.minimum((dur-np.arange(len(out))/sr)/2.2,1)
out*=fade[:,None]
# Duck the bed gently underneath visible actions.
events=[26.2,27.6,31.8,37.9,41,44.2,48,51.4,55,58.2,60.4]
for t in events:
 i=int(t*sr); n=int(.35*sr); out[i:i+n]*=(1-.22*np.sin(np.linspace(0,np.pi,n)))[:,None]
for t,d in [(4.6,1.2),(20.4,.65),(24.4,.65),(47.15,.45),(50.55,.45),(54.15,.45),(72.4,.55)]: swoosh(t,d)
for t in [26.2,31.8,41.0,58.2]: pop(t,False)
for t in [27.6,37.9,44.2,48.0,51.4,55.0,60.4]: pop(t,True)
for t in [37.9,55,60.7,73.4]:
 tone(t,76,.5,.065,-.1); tone(t+.12,79,.65,.05,.1)
out=np.tanh(out*1.8)*.8
with wave.open('render/mayora-demo-mix.wav','wb') as w:
 w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out*32767).astype('<i2').tobytes())
