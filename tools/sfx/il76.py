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
# after it: the dead engine winding down, surging (bang.. bang-bang), the fire fluttering in the slipstream
a=(t>HIT)&(t<IMP); u=np.clip((t-HIT)/(IMP-HIT),0,1)
fd=1500*np.exp(-u*1.9)*(1+.035*np.sin(2*np.pi*5.3*t)); o+=a*np.minimum(1,(t-HIT)*6)*(.13*tone(fd)+.08*tone(fd*2.02)+.06*tone(fd*.5))*(1-u*.55)
fl=.5+.5*np.sin(2*np.pi*np.cumsum(8+3*slow(2,.4))/SR); o+=a*fl*(band(90,600)*.34+band(700,2600)*.09)
p=HIT+.7
while p<IMP-.5:
    for k in range(rng.integers(1,4)): add(o,boom(.45,150,60,.08,1100,.5),p+k*.13,.5*rng.uniform(.6,1))
    p+=rng.uniform(.6,1.25)
# the dive: air screaming over the airframe, rising until it hits
hw=330*(1+1.15*u**1.7); w=a*u**1.5; o+=w*.24*(tone(hw*(1+.012*np.sin(2*np.pi*6.1*t)))+.7*tone(hw*1.33)+.4*tone(hw*2.01))*slow(9,.25)+w*(band(500,1500)*.32+band(1800,5000)*.16)
for g in (2.6,4.4,6.3):   # the airframe groaning
    n=int(1.1*SR); q=np.arange(n)/SR; f=(150+40*np.sin(q*5))*(1+.25*q); s=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)); S=np.fft.rfft(s); F=np.fft.rfftfreq(n,1/SR); S*=np.exp(-((F-620)/420)**2); s=np.fft.irfft(S,n); add(o,s/abs(s).max()*np.sin(np.pi*q/1.1)**2,HIT+g,.22)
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
M=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','src','media')
for n,x in out.items():
    x=np.tanh(x*.8); x=x/abs(x).max()*.89; p=os.path.join(tempfile.gettempdir(),'il-'+n+'.wav'); w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-b:a','96k',os.path.join(M,'il-'+n+'.mp3')],check=True); os.remove(p); print(n,'%.1f s'%(len(x)/SR),'rms %.2f'%np.sqrt((x**2).mean()))
