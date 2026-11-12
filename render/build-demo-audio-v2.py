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

# Keep the approved music bed intact; effects are rendered as a separate stem.
background=out.copy()
out=np.zeros_like(background)
sfx_rng=np.random.default_rng(2026)
cues=[]
def tactile(t, kind='message', gain=1, pan=0):
 d={'message':.105,'send':.075,'tick':.035,'title':.16,'move':.13,'success':.23}[kind]
 tt=np.arange(int(sr*d))/sr
 f={'message':390,'send':290,'tick':840,'title':220,'move':175,'success':520}[kind]
 env=(1-np.exp(-tt*900))*np.exp(-tt/(d/6))
 # Damped body and a very short, softened surface contact; no air sweep.
 noise=sfx_rng.normal(size=len(tt)); noise=np.convolve(noise,np.ones(9)/9,mode='same')
 x=(np.sin(2*np.pi*f*tt)+.20*np.sin(2*np.pi*f*1.49*tt))*env*.11
 x+=noise*np.exp(-tt*180)*.026
 add(t,x*gain,pan); cues.append({'time':round(t,3),'type':kind,'gain':gain})
# Titles enter with staggered lines, matched to the actual animation offsets.
for start,count in [(9.2,2),(14.5,3),(20.4,2),(33.6,2),(68.4,2)]:
 for i in range(count): tactile(start+.065+i*.12,'title',.65 if i==0 else .35)
for t in [21.61,21.79]: tactile(t,'tick',.32)
tactile(.12,'title',.7)
for t in [2.15,2.65,3.12,3.52,3.88,4.18,4.4]: tactile(t,'tick',.12+(t-2)*.055)
# Character changes get a restrained contact accent rather than flight noise.
for t in [4.62,20.45,24.48,47.2,50.6,54.2,72.51]: tactile(t,'move',.6)
tactile(25.9,'message',.35)
# Read source timing directly to avoid a second, drifting copy of chat timing.
import re,json
source=open('scenes.jsx').read().split('// apply the global intro delay')[0]
for m in re.finditer(r"\{ id: '([^']+)'.*?appear: ([0-9.]+)(.*?)(?=\n  \{|\n\];)",source,re.S):
 ident,raw,body=m.groups(); at=float(raw)+6.6
 if ident.startswith('d_'): tactile(at+.06,'title',.55); continue
 user=ident.startswith('u_'); tactile(at+.055,'send' if user else 'message',.85,.10 if user else -.10)
 typing=re.search(r'typing: \[([0-9.]+), ([0-9.]+)\]',body)
 if typing:
  a,b=[float(v)+6.6 for v in typing.groups()]
  for offset in [.08,.28,.48]:
   if a+offset<b-.08: tactile(a+offset,'tick',.19,-.1)
# Staggered feature list: one low-level contact per revealed row.
for i in range(5): tactile(51.4+.25+i*.18+.04,'tick',.31)
for t in [38.15,55.25,60.72]: tactile(t,'success',.55)
for t,kind in [(72.13,'title'),(73.4,'message'),(73.92,'success')]: tactile(t,kind,.65)
# Short shared room tail ties the effect family together.
dry=out.copy()
for delay,gain in [(.032,.10),(.061,.045)]:
 shift=int(sr*delay); out[shift:]+=dry[:-shift,::-1]*gain
with wave.open('render/mayora-component-effects.wav','wb') as w:
 w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes())
with open('render/sound-cues.json','w') as f: json.dump(sorted(cues,key=lambda c:c['time']),f,indent=2)
out=np.tanh((background+out)*1.8)*.8
with wave.open('render/mayora-demo-mix-v2.wav','wb') as w:
 w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out*32767).astype('<i2').tobytes())
