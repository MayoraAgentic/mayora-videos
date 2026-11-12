import numpy as np, wave
sr=44100; dur=90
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

# Original playful electro-funk bed, 120 BPM. Syncopated bass, muted plucks,
# tight percussion and a repeating motif, with space around the dialogue.
beat=.5
def midi(n): return 440*2**((n-69)/12)
def tone(t,n,d,amp,pan=0):
 tt=np.arange(int(sr*d))/sr; f=midi(n)
 env=(1-np.exp(-tt*65))*np.exp(-tt/(d*.32))*np.minimum(1,(d-tt)/.06)
 add(t,(np.sin(2*np.pi*f*tt)+.24*np.sin(2*np.pi*f*2*tt)*np.exp(-tt*8)+.08*np.sin(2*np.pi*f*3*tt))*env*amp,pan)
def pluck(t,n,d=.24,amp=.035,pan=0):
 tt=np.arange(int(sr*d))/sr; f=midi(n)
 env=(1-np.exp(-tt*450))*np.exp(-tt*18)*np.minimum(1,(d-tt)/.025)
 x=sum(np.sin(2*np.pi*f*k*tt)*np.exp(-tt*k*3)/k**1.6 for k in range(1,7))
 add(t,x*env*amp,pan)
def bass(t,n,d=.20):
 tt=np.arange(int(sr*d))/sr;f=midi(n)
 env=(1-np.exp(-tt*200))*np.exp(-tt*8)*np.minimum(1,(d-tt)/.04)
 add(t,(np.sin(2*np.pi*f*tt)+.28*np.sin(4*np.pi*f*tt)+.12*np.sin(6*np.pi*f*tt))*env*.15)
progression=[[50,57,60,64],[55,59,62,69],[48,55,59,62],[53,57,60,67]]
for bar in range(44):
 t=bar*2; c=progression[bar%4]; section=min(1,max(.45,(t-8)/5))
 # A little space before the customer conversation and price reveal.
 energy=.65 if 56<=t<60 or 76<=t<80 else 1
 for step in [.5,1.75,2.5,3.25]:
  for k,n in enumerate(c): pluck(t+step*beat+k*.007,n+12,.24,.032*section*energy,(k-1.5)*.25)
 for step,n in zip([0,.75,1.5,2,2.75,3.5],[c[0]-12,c[0]-12,c[0],c[0]-12,c[1]-12,c[0]-12]):bass(t+step*beat,n)
 if bar%4 in [0,2]:
  for step,n in zip([.25,1.25,1.75,2.75,3.25],[c[1]+12,c[2]+12,c[3]+12,c[2]+12,c[1]+12]):
   pluck(t+step*beat,n,.36,.042*section,.28)
 for step in [0,1.5,2,3.25]:
  tt=np.arange(int(sr*.21))/sr
  x=np.sin(2*np.pi*(49*tt+2*(1-np.exp(-tt*45))))*np.exp(-tt*23)
  add(t+step*beat,x*.14*energy)
 if t>3:
  for step in [1,3]:
   tt=np.arange(int(sr*.14))/sr;noise=rng.normal(size=len(tt));noise=np.convolve(noise,np.ones(3)/3,mode='same')
   env=np.exp(-tt*45)*(1+.35*np.sin(2*np.pi*95*tt))
   add(t+step*beat,noise*env*.075*energy,.12)
 for j in range(8):
  tt=np.arange(int(sr*.05))/sr;noise=rng.normal(size=len(tt));noise=np.diff(noise,prepend=0)
  swing=.022 if j%2 else 0
  add(t+j*.25+swing,noise*np.exp(-tt*120)*(.011 if j%2 else .007)*energy,-.25 if j%2 else .25)
 # Small woodblock accents add an organic, playful feel.
 for step in [1.25,3.75]:
  tt=np.arange(int(sr*.07))/sr
  add(t+step*beat,(np.sin(2*np.pi*1250*tt)+.4*np.sin(2*np.pi*1830*tt))*np.exp(-tt*100)*.018,-.35)
dry=out.copy()
for delay,gain in [(.125,.11),(.25,.06)]:
 shift=int(sr*delay);out[shift:]+=dry[:-shift,::-1]*gain
# Resolve the final phrase before fading the end card.
for n in [50,57,60,64,74]:tone(88,n,1.9,.025)
fade=np.minimum(np.arange(len(out))/sr/.65,1)*np.minimum((dur-np.arange(len(out))/sr)/1.5,1)
out*=fade[:,None]

# Tactile UI accents on actual message and artifact entries; no flight sweeps.
def contact(t,amp=.07,f=360):
 tt=np.arange(int(sr*.11))/sr
 x=np.sin(2*np.pi*f*tt)*(1-np.exp(-tt*800))*np.exp(-tt*65)*amp
 add(t,x)
for t in [14.5,18,22,27,31.5,36.5,43,50,54,59.5,62.2,67.5,70.5]:contact(t+.05)
for t in [36.9,37.5,38.1,43.3,43.5,43.7]:contact(t,.045,600)
for t in [4,7,10,35.5,58,78,83.7]:contact(t+.06,.08,220)
for t in [17.2,26.3,61.5,69.8]:
 for i in range(3):contact(t+i*.17,.018,760)
for t in [54.2,75,85.7]:
 tone(t,76,.35,.035);tone(t+.12,79,.5,.025)
out=np.tanh(out*1.8)*.8
with wave.open('render/sales-score.wav','wb') as w:
 w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((out*32767).astype('<i2').tobytes())
