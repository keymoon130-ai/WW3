# The transport's sounds, one file per part (src/media/il-*.mp3), from the take the user approved on 2026-12-24.
# Usage: python tools/sfx/il76.py   (needs numpy and ffmpeg; the game places, pans and times the parts: src/engine/08d-air-sfx.js)
import numpy as np, wave, subprocess, os, tempfile
SR=44100; rng=np.random.default_rng(7); D=24.0; N=int(D*SR); t=np.arange(N)/SR
HIT,IMP=7.0,15.5
def band(lo,hi,n=N,s=None):
    f=np.fft.rfftfreq(n,1/SR); X=np.fft.rfft(rng.standard_normal(n)); H=1/np.sqrt(1+(lo/np.maximum(f,1))**6)/np.sqrt(1+(f/hi)**6)
    y=np.fft.irfft(X*H,n); return y/y.std()
def env(pts): return np.interp(t,[p[0] for p in pts],[p[1] for p in pts])
def slow(rate,depth): 
    k=int(D*rate)+3; y=np.interp(t*rate,np.arange(k),rng.standard_normal(k)); return np.clip(1+depth*y,0.1,3)
def tone(fr): return np.sin(2*np.pi*np.cumsum(fr)/SR)
def add(o,x,at,g=1):
    i=int(at*SR); n=min(len(x),N-i); o[i:i+n]+=x[:n]*g
def boom(L,f0,f1,T,cut,crack):
    n=int(L*SR); q=np.arange(n)/SR; b=np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-q/0.06))/SR)*np.exp(-q/T)*1.3
    b+=band(20,cut,n)*np.exp(-q/(T*0.8))*0.8+band(1500,9000,n)*np.exp(-q/0.025)*crack; b[:40]*=np.linspace(0,1,40); return np.tanh(b*1.8)
out={}
def cut(name,x,a,b): out[name]=x[int(a*SR):int(b*SR)].copy()
o=np.zeros(N)
# four turbofans at take-off thrust: rumble, torn mid roar, hiss, fan whine
th=np.ones(N)
o+=th*(band(35,170)*.34*slow(5,.25)+band(180,900)*.30*slow(11,.3)+band(900,3200)*.10*slow(17,.35))
wh=np.full(N,1200.); o+=th*.035*(tone(wh)+.6*tone(wh*1.51))
# an 8 s loop: the end folded into the start, a little more after it so the loop points sit clear of the mp3's padding
L8=int(8*SR); x8=int(1.0*SR); q=o[SR:SR+L8+x8].copy(); k8=np.linspace(0,1,x8); q[:x8]=q[:x8]*np.sqrt(k8)+q[L8:]*np.sqrt(1-k8); q=q[:L8]; out['roar']=np.concatenate([q,q[:SR//2]]); o[:]=0
# the missile coming in: a rising tear
m=np.clip((t-(HIT-1.7))/1.7,0,1)**2.2*(t<HIT); o+=m*(band(1200,5200)*.42+band(300,900)*.3)
cut('inbound',o,HIT-1.7,HIT); o[:]=0
add(o,boom(2.6,120,34,.45,900,.9),HIT,1.0); cut('hit',o,HIT,HIT+2.6); o[:]=0
# after it: no wind, no scream (2026-12-24 user). The dead engine grinding down, surging hard (bang.. bang-bang), a steady fire, metal tearing,
# and the engines still turning dragging it down, heavier and heavier
a=(t>HIT)&(t<IMP); u=np.clip((t-HIT)/(IMP-HIT),0,1)
fd=1300*np.exp(-u*2.4); o+=a*np.minimum(1,(t-HIT)*6)*(.06*tone(fd)+.05*tone(fd*1.018)+.05*tone(fd*.5))*(1-u)**.7
o+=a*(band(70,420)*.24+band(420,1300)*.07)*slow(7,.18)
o+=a*u**1.3*(band(40,260)*.5+band(260,1100)*.34)*slow(12,.25)
p=HIT+.55
while p<IMP-.4:
    for k in range(rng.integers(1,4)): add(o,boom(.6,140,48,.11,1300,.7),p+k*.14,.8*rng.uniform(.65,1))
    p+=rng.uniform(.55,1.05)
for g in (1.9,3.6,5.2,6.7):
    n=int(.9*SR); q=np.arange(n)/SR; f=(120+30*np.sin(q*7))*(1-.2*q); x=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))+.5*band(300,1200,n); S=np.fft.rfft(x); F=np.fft.rfftfreq(n,1/SR); S*=np.exp(-((F-520)/380)**2); x=np.fft.irfft(S,n); add(o,x/abs(x).max()*np.sin(np.pi*q/.9)**2,HIT+g,.24)
cut('fall',o,HIT,IMP); o[:]=0
# into the building: a crack, the great boom, the ripple through the floors, rubble, the echo off the town
add(o,boom(5,85,24,1.0,600,1.3),IMP,1.5)
for d,g in((.22,.8),(.47,.9),(.7,.6),(.95,.7)): add(o,boom(2.5,100,32,.4,900,.7),IMP+d,g)
for d,g in((1.7,.4),(2.5,.28),(3.5,.18)): add(o,boom(3,70,28,.7,300,.05),IMP+d,g)
r=np.clip((t-IMP)/.8,0,1)*np.exp(-np.maximum(t-IMP,0)/2.6)*(t>IMP); o+=r*(band(30,260)*.5+band(300,2200)*.12*slow(20,.6))
for _ in range(90): add(o,boom(.12,rng.uniform(200,600),120,.02,2500,.6),IMP+.8+rng.gamma(2,1.0),rng.uniform(.03,.14))
cut('crash',o,IMP,D); out['crash']*=np.minimum(1,(len(out['crash'])-np.arange(len(out['crash'])))/(1.5*SR)); o[:]=0
# the second one, blown up in the air: the same weight without the rubble, rolling away over the water
add(o,boom(5,95,26,1.0,800,1.4),0,1.5)
for d,g in((.18,.8),(.33,.7),(.52,.8),(.8,.5)): add(o,boom(2.5,110,34,.4,1000,.8),d,g)
for d,g in((1.5,.45),(2.3,.34),(3.4,.24),(4.6,.15)): add(o,boom(3,70,28,.8,280,.03),d,g)
cut('blast',o,0,7.5); out['blast']*=np.minimum(1,(len(out['blast'])-np.arange(len(out['blast'])))/(1.5*SR))
# the take-off (from brakes off): the fans spooling up from a low moan to a howl, the roar opening behind them, the wheels over the slabs,
# then the crackle of full thrust as it leaves the ground (at about 6.4 s in the game) and climbs
o[:]=0; q=np.clip(t/4.6,0,1); q=q*q*(3-2*q); air=np.clip((t-6.2)/1.2,0,1); fan=330+1050*q+130*air
for d,g in((1,.11),(1.011,.08),(1.52,.06),(2.03,.05),(.5,.09)): o+=tone(fan*d)*g*(.35+.65*q)*(1-.35*air)
o+=(.12+.88*q**1.5)*(band(30,150)*.42*slow(5,.25)+band(150,800)*.38*slow(9,.28))+q**2*band(800,3000)*.13*slow(15,.35)
for _ in range(620):   # the crackle of four big jets: short hard steps in the pressure
    at=rng.uniform(3.2,12.4); n=int(.016*SR); x=np.exp(-np.arange(n)/SR/.0032)*np.minimum(1,np.arange(n)/12); add(o,x-.35*np.roll(x,n//2),at,rng.uniform(.12,.42)*min(1,(at-3.2)/3))
p=1.2
while p<6.3: add(o,boom(.16,95,45,.035,500,.1),p,.34); add(o,boom(.16,95,45,.035,500,.1),p+.09,.24); p+=max(.16,1.1-.16*p)
cut('takeoff',o,0,12.6); n=len(out['takeoff']); out['takeoff']*=np.minimum(1,np.arange(n)/(.3*SR))*np.minimum(1,(n-np.arange(n))/(1.2*SR))
M=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','src','media')
for n,x in out.items():
    x=np.tanh(x*.8); x=x/abs(x).max()*.89; p=os.path.join(tempfile.gettempdir(),'il-'+n+'.wav'); w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-b:a','96k',os.path.join(M,'il-'+n+'.mp3')],check=True); os.remove(p); print(n,'%.1f s'%(len(x)/SR),'rms %.2f'%np.sqrt((x**2).mean()))
