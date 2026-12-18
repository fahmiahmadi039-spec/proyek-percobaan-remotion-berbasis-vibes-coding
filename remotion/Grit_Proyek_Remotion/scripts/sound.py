import numpy as np, wave
SR=44100; TOT=248
N=SR*TOT
L=np.zeros(N); R=np.zeros(N)
rng=np.random.default_rng(7)
def add(sig,t0,pan=0.0,g=1.0):
    i=int(t0*SR)
    if i>=N: return
    s=sig[:N-i]*g
    L[i:i+len(s)]+=s*(1-max(0,pan)); R[i:i+len(s)]+=s*(1+min(0,pan))
def env(n,a,r):
    e=np.ones(n); na=int(a*SR); nr=int(r*SR)
    if na>0: e[:na]=np.linspace(0,1,na)
    if nr>0: e[-nr:]*=np.linspace(1,0,nr)
    return e
def note(f): return 440*2**((f-69)/12)
def tone(f,d,harm=(1,.4,.2),det=0.0):
    t=np.arange(int(d*SR))/SR
    s=sum(h*np.sin(2*np.pi*f*(k+1)*t+det*k) for k,h in enumerate(harm))
    return s
# pad: Am F C G Dm, 8s each, slow
chords=[[57,60,64],[53,57,60],[48,55,64],[55,59,62],[50,57,62]]
vol=np.ones(TOT)
def musvol(t):
    if t<2: return t/2
    if t>236: return max(0.12,1-(t-236)/3)*1
    return 1
for k in range(0,TOT-2,8):
    ch=chords[(k//8)%5]
    d=9.5
    for m in ch:
        for det,pan in ((0.0,-0.3),(0.6,0.3)):
            s=tone(note(m)*(1+0.002*(1 if pan>0 else -1)),d,(1,.3,.12))*env(int(d*SR),2.5,3.5)
            add(s,k,pan,0.035*musvol(k))
    add(tone(note(ch[0]-12),d,(1,.2))*env(int(d*SR),2.0,3.0),k,0,0.06*musvol(k))
# pluck melody (A minor pentatonic), sparse, deterministic
sc=[69,72,74,76,79,76,74,72]
t=3.0; i=0
while t<236:
    f=note(sc[(i*3+i//4)%8]+(0 if i%5 else -12))
    d=1.6; tt=np.arange(int(d*SR))/SR
    s=(np.sin(2*np.pi*f*tt)+.35*np.sin(4*np.pi*f*tt))*np.exp(-tt*3.2)
    add(s,t,0.2*(1 if i%2 else -1),0.05)
    t+=[2.0,2.5,3.0,2.0][i%4]+ (1 if (i%7==0) else 0); i+=1
def boom(t0,g=0.5,f0=70,d=1.2):
    tt=np.arange(int(d*SR))/SR
    s=np.sin(2*np.pi*(f0*np.exp(-tt*1.5)+30)*tt)*np.exp(-tt*3)
    add(s,t0,0,g)
def whoosh(t0,d=0.7,g=0.12):
    n=int(d*SR); x=rng.standard_normal(n)
    # crude band pass sweep
    e=np.sin(np.pi*np.arange(n)/n)**2
    k=np.convolve(x,np.ones(30)/30,'same')
    add(k*e,t0,0,g*3)
def ping(t0,f=1320,g=0.12):
    tt=np.arange(int(1.2*SR))/SR
    add(np.sin(2*np.pi*f*tt)*np.exp(-tt*5)+.4*np.sin(2*np.pi*f*2*tt)*np.exp(-tt*7),t0,0,g)
def click(t0,g=0.08):
    n=int(0.03*SR); add(rng.standard_normal(n)*np.exp(-np.arange(n)/(0.004*SR)),t0,0,g)
def scratch(t0,d,g=0.04):
    n=int(d*SR); x=rng.standard_normal(n); k=np.convolve(x,np.ones(6)/6,'same')
    m=(np.sin(2*np.pi*7*np.arange(n)/SR)>-.2)*1.0
    add(k*m*env(n,.05,.05),t0,0,g)
def drop(t0,g=0.08):
    tt=np.arange(int(0.25*SR))/SR
    add(np.sin(2*np.pi*(900+500*np.exp(-tt*30))*tt)*np.exp(-tt*18),t0,rng.uniform(-.4,.4),g)
starts=[0,16,34,54,74,94,116,138,160,180,200,228,240]
for s in starts[1:]: boom(s-0.35,0.4); whoosh(s-0.8,0.9)
ping(2.2,1320,0.14)
for i in range(14): drop(24+i*0.8+rng.uniform(0,.3)) if False else None
for i in range(10): drop(16+8+i*0.9)
for i in range(30): click(16+1+i*0.1,0.03)   # calendar flips
boom(34+12.4,0.8,60,1.8)
for a,b in ((55.6,60),(60.6,65.6),(66.2,70.8)): scratch(a,b-a)
whoosh(79.2,0.6,0.2); whoosh(85.2,0.6,0.2)
for i in range(40): click(94+1.4+i*0.065+rng.uniform(0,.03),0.05)
ping(94+13.2,1760,0.12)
ping(116+11.5,1568,0.12); ping(116+13.6,1760,0.12)
for i in range(4): ping(200+21.2+0.9*i+0.0,1046+i*130,0.1)
boom(138+13,0.3,55,2.5)
for i in range(6): boom(180+12.4+i*0.0,0,0)  # noop
# mix, fade, write
M=np.stack([L,R],1)
for i in range(int(TOT*SR)-SR*2,N): pass
fade=np.ones(N); fade[-SR*3:]=np.linspace(1,0.0,SR*3)
M*=fade[:,None]
M/=max(1e-6,np.abs(M).max())*1.1
w=wave.open('out/audio_raw.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((M*32767).astype('<i2').tobytes()); w.close()
print('ok')
