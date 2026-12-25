# The fist fight on the pontoon (m11-duel.js): blows, falls, a head on a steel deck, cloth, and two men's breath.
# Usage: python tools/sfx/fight.py OUTDIR (every take as wav, and preview_fight.wav: the fight in order) | game (src/media/fight-hits.mp3: one strip, a take
# every SLOT seconds in the order of NAMES; the game finds each start itself: src/engine/08d-air-sfx.js fightHit). Needs numpy, and ffmpeg for the last
import numpy as np, wave, sys, os
SR=44100; rng=np.random.default_rng(7); SLOT=1.6
def T(s): return np.arange(int(s*SR))/SR
def band(lo,hi,n,o=6):
    f=np.fft.rfftfreq(n,1/SR); X=np.fft.rfft(rng.standard_normal(n)); H=1/np.sqrt(1+(lo/np.maximum(f,1))**o)/np.sqrt(1+(f/hi)**o); y=np.fft.irfft(X*H,n); return y/y.std()
def add(o,x,at=0.,g=1.):
    i=int(at*SR); n=min(len(x),len(o)-i)
    if n>0: o[i:i+n]+=x[:n]*g
def env(q,a,d): return np.minimum(1,q/max(a,1e-5))*np.exp(-np.maximum(0,q-a)/d)
def thump(f0,f1,sw,d,L=.6):
    q=T(L); return np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-q/sw))/SR)*env(q,.0015,d)
def room(x,g=.16):      # open deck over water: a few hard early returns, nothing long
    o=x.copy()
    for t,k in ((.011,.5),(.019,.38),(.031,.3),(.047,.2),(.071,.13)): add(o,np.convolve(x,np.ones(5)/5,'same'),t,g*k*rng.choice([-1,1]))
    return o
def crack(n,k,sp=.02):  # bone and cartilage: a few very short knocks, each with its own pitch
    o=np.zeros(n)
    for _ in range(k):
        q=T(.03); f=rng.uniform(900,3400); add(o,np.sin(2*np.pi*f*q)*np.exp(-q/rng.uniform(.002,.006))+band(1500,6000,len(q))*np.exp(-q/.0015)*.5,rng.uniform(0,sp),rng.uniform(.4,1))
    return o
def wet(n,d):           # split lip: the skin lets go again after the blow
    q=np.arange(n)/SR; am=np.interp(q*170,np.arange(int(n/SR*170)+3),np.clip(rng.standard_normal(int(n/SR*170)+3),0,3)); return band(500,2600,n)*am*env(q,.012,d)
def gear(n,d,at=.02):   # webbing, buckles, a coat
    o=np.zeros(n); q=np.arange(n)/SR; o+=band(1500,7000,n)*env(np.maximum(0,q-at),.02,d)*.5
    for _ in range(5): p=T(.04); add(o,np.sin(2*np.pi*rng.uniform(2400,5200)*p)*np.exp(-p/.007),at+rng.uniform(0,.12),rng.uniform(.1,.4))
    return o
def punch(w,L=.75):     # w 0..1: how much of him is behind it
    n=int(L*SR); q=T(L)[:n]; o=np.zeros(n)
    slap=band(1300,5200,n)*np.exp(-q/.0075)+sum(np.roll(band(1200,4800,n)*np.exp(-q/.005),int(t*SR))*(q>=t)*k for t,k in ((.0045,.6),(.011,.4)))
    flesh=np.tanh(band(260,1300,n)*env(q,.001,.032+.02*w)*1.6)
    whap=np.tanh(band(170,560,n)*env(q,.0015,.03+.022*w)*1.7)
    o+=slap*(.62+.3*w)+flesh*(.85+.25*w)+whap*(.8+.3*w); add(o,np.tanh(thump(300-40*w,104-16*w,.014,.036+.03*w,L)*2.2),.001,.42+.26*w); add(o,crack(n,int(3+7*w)),.002,.45+.7*w); o+=wet(n,.05+.05*w)*(.10+.24*w)+gear(n,.05)*(.14+.05*w)
    return room(np.tanh(o*(.85+.3*w)))
def kick(L=.8):
    n=int(L*SR); q=T(L)[:n]; o=np.tanh(band(170,800,n)*env(q,.002,.055)*1.8)*1.25+band(900,3600,n)*np.exp(-q/.011)*.6; add(o,np.tanh(thump(200,72,.025,.075,L)*2.5),0,.75); add(o,crack(n,5,.03),.006,.6); o+=gear(n,.1)*.3; return room(np.tanh(o*1.0))
def deck(L,k,f=1.):     # the bay under them: a steel box full of air
    q=T(L); m=((88,.42,1),(131,.3,.7),(212,.26,.55),(347,.2,.42),(518,.15,.3),(803,.1,.2),(1290,.06,.14),(2110,.035,.1)); return sum(np.sin(2*np.pi*a*f*q+i*1.7)*np.exp(-q/(d*k))*g for i,(a,d,g) in enumerate(m))*np.minimum(1,q/.0012)
def slam(w,L=1.45):     # the back of a head on it
    n=int(L*SR); q=T(L)[:n]; o=np.zeros(n); add(o,np.tanh(thump(240,78,.018,.07+.03*w,L)*2.6),0,.8); o+=np.tanh(band(280,1500,n)*np.exp(-q/.026)*1.8)*1.15+band(1500,6000,n)*np.exp(-q/.006)*.85; add(o,crack(n,int(6+9*w),.012+.014*w),0,1.15+.7*w); o+=wet(n,.08)*(.12+.3*w); add(o,deck(L,.8+.5*w,1.35-.05*w)[:n],.0015,.4+.12*w); o+=gear(n,.08,.04)*.2
    return room(np.tanh(o*1.0))
def fall(L=1.4):        # a man in full kit going down flat
    n=int(L*SR); o=np.zeros(n)
    for t,g in ((0,1.),(.055,.6),(.13,.4)): add(o,np.tanh(thump(170,68,.03,.085,.7)*2.4),t,.7*g); add(o,np.tanh(band(170,1100,int(.4*SR))*env(T(.4),.002,.055)*1.7),t,1.1*g); add(o,deck(1.1,.9,1.3),t,.36*g); add(o,gear(int(.4*SR),.14),t,.45*g)
    return room(np.tanh(o*.95))
def swish(d,L=.34):     # a sleeve through the air
    n=int(L*SR); q=T(L)[:n]; c=.62*L; e=np.exp(-((q-c)/(.15*L))**2); f=np.fft.rfftfreq(n,1/SR); lo=band(300,1100,n); hi=band(1000,3600,n); return (lo*(1-e)*.5+hi*e*.6)*e*d+band(2500,8000,n)*e*.08
def grab(L=.4):
    n=int(L*SR); o=np.zeros(n); q=T(L)[:n]; o+=np.tanh(band(200,900,n)*env(q,.004,.03))*.7+band(1400,6000,n)*env(q,.01,.05)*.35; add(o,band(1800,7000,int(.2*SR))*env(T(.2),.05,.04),.09,.25); add(o,thump(120,60,.02,.06,.3),0,.6); return np.tanh(o*1.2)
# a voice: pulses of the cords through the hollows of the throat and mouth, the vowel moving; rough = the cords rattling, br = air let past them
def voice(L,f0,vow,rough,br,a=.012,d=.09,drive=2.2,size=1.):
    n=int(L*SR); q=np.arange(n)/SR; u=q/L; f=np.interp(u,np.linspace(0,1,len(f0)),f0)*(1+.02*np.interp(q*55,np.arange(int(L*55)+3),rng.standard_normal(int(L*55)+3))); ph=np.cumsum(f)/SR; fr=ph%1; cyc=np.floor(ph).astype(int); jit=1+rough*rng.uniform(-1,1,cyc.max()+2)[cyc]-rough*.7*(cyc%2)
    src=np.where(fr<.6,.5-.5*np.cos(np.pi*fr/.45*np.minimum(1,1)),0)*np.where(fr<.45,1,np.maximum(0,1-(fr-.45)/.06)); src=np.diff(src,prepend=0)*jit*(1+0*q); src/=np.abs(src).max()+1e-9; air=band(400,7000,n)*br*(.35+.65*src.clip(0)); x=src*3+air
    F=[np.interp(u,np.linspace(0,1,len(vow)),[v[k]*size for v in vow]) for k in range(4)]; B=(95,120,170,260); G=(1,.72,.42,.26); o=np.zeros(n)
    for k in range(4):   # one resonance after another, side by side
        y1=y2=0.; r=np.exp(-np.pi*B[k]*1.25/SR); c=2*r*np.cos(2*np.pi*F[k]/SR); s=(1-r*r)*np.sin(2*np.pi*F[k]/SR); y=np.zeros(n)
        for i in range(n): v=s[i]*x[i]+c[i]*y1-r*r*y2; y2=y1; y1=v; y[i]=v
        o+=y/(np.abs(y).max()+1e-9)*G[k]
    e=np.minimum(1,q/a)*np.where(q<L-d,1,np.maximum(0,(L-q)/d))**1.4; o=np.tanh(o*drive)*e; return o-np.convolve(o,np.ones(400)/400,'same')
AH=(760,1240,2550,3500); EO=(600,980,2450,3400); EU=(400,1350,2350,3350); UH=(520,1150,2400,3300); I=(420,1900,2600,3500)
def breath(L,lo,hi): n=int(L*SR); q=T(L)[:n]; return band(lo,hi,n)*np.sin(np.pi*np.minimum(1,q/L))**1.5
def pain(k):            # him: low, knocked out of him
    P=[(.26,(128,150,96),(EO,EU),.22,.5),(.34,(118,138,104,82),(AH,EO,EU),.3,.6),(.22,(140,112),(EU,EU),.35,.8),(.42,(122,158,120,84),(AH,AH,EO),.35,.7),(.5,(104,92,74),(EO,UH,EU),.5,1.3)][k]; o=np.zeros(int(1.1*SR)); add(o,voice(P[0],P[1],P[2],P[3],P[4],.006,.1,2.4,.95),.0); add(o,breath(.32,350,1900),P[0]*.8,.10+.05*k); return o
def effort(k):          # us: higher, pushed out with the arm
    P=[(.24,(176,212,168),(UH,AH),.14,.6),(.3,(188,236,190),(AH,AH,EO),.22,.6),(.22,(168,198,150),(EU,UH),.2,.8),(.46,(182,262,248,186),(EU,AH,AH,EO),.3,.7),(.62,(190,278,270,222),(UH,AH,AH,AH),.38,.7)][k]; o=np.zeros(int(1.1*SR)); add(o,breath(.07,700,4000),0,.12); add(o,voice(P[0],P[1],P[2],P[3],P[4],.02,.09,2.6,1.05),.045); return o
def choke(): o=np.zeros(int(1.2*SR)); add(o,voice(.3,(150,165,140),(EU,EU),.6,1.6,.01,.05),0,.7); add(o,voice(.34,(138,150,120),(UH,EU),.7,1.8,.03,.1),.42,.6); add(o,breath(.35,900,3600),.8,.12); return o
def norm(x,g=.9): return x/np.abs(x).max()*g
TAKES=[]
def tk(name,x,g): TAKES.append((name,norm(x,g)))
for i,w in enumerate((.1,.3,.5,.7,.85,1.)): tk('punch%d'%i,punch(w),.86+.1*w)
for i in range(2): tk('kick%d'%i,kick(),.95)
for i,w in enumerate((.2,.6,1.)): tk('slam%d'%i,slam(w),.97)
for i in range(2): tk('fall%d'%i,fall(),.95)
for i in range(3): tk('swish%d'%i,swish(1),.5)
for i in range(2): tk('grab%d'%i,grab(),.7)
for i in range(5): tk('pain%d'%i,pain(i),.6)
for i in range(5): tk('effort%d'%i,effort(i),.55)
tk('choke0',choke(),.5)
def write(p,x): w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes()); w.close()
if sys.argv[1]=='game':
    import subprocess, tempfile
    o=np.zeros(int(SLOT*len(TAKES)*SR)+SR//4)
    for i,(k,x) in enumerate(TAKES): x=x[:int((SLOT-.15)*SR)].copy(); m=min(len(x),int(.03*SR)); x[-m:]*=np.linspace(1,0,m); add(o,x,i*SLOT+.05)
    p=os.path.join(tempfile.gettempdir(),'fight-hits.wav'); write(p,o); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-b:a','96k',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','src','media','fight-hits.mp3')],check=True); os.remove(p); print(' '.join(k for k,_ in TAKES)); sys.exit()
D=dict(TAKES); os.makedirs(sys.argv[1],exist_ok=True)
for k,x in TAKES: write(os.path.join(sys.argv[1],k+'.wav'),x)
o=np.zeros(int(24*SR)); P=lambda k,t,g=1.: add(o,D[k],t,g)
P('kick0',.5); P('pain1',9e9) if 0 else None; P('grab0',1.6); P('swish0',2.3); P('swish1',3.3); P('punch4',3.5); P('effort2',3.52,.5); P('grab1',4.4); P('fall0',5.1)
t=7.
for i in range(9): s=min(5,i*5//8); P('swish%d'%(i%3),t-.16,.8); P('punch%d'%s,t); (P('pain%d'%(i%3),t+.05,.75) if i%2==0 else P('effort%d'%(i%3),t-.08,.8)); t+=.36+.05*(i%3)
P('choke0',t+.3); P('grab0',t+1.3); t+=2.2
for i in range(3): P('effort%d'%(2+i),t-.3,.9); P('slam%d'%i,t); P('pain%d'%(3+(i>0)),t+.06,.6) if i<2 else None; t+=1.35
write(os.path.join(sys.argv[1],'preview_fight.wav'),np.tanh(o[:int((t+1)*SR)]*.95)); print('preview %.1f s'%(t+1))
