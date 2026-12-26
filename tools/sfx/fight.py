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
# Nothing here has a note in it. (The first set did: a thump sliding down from 300 Hz, knuckles like wood blocks, jingling buckles and two synthetic voices;
# it sounded like a cartoon, 2026-12-26 user.) A blow is weight, meat and cloth; a man is heard by the air going out of him, never by a sung vowel.
def crack(n,k,sp=.008): # knuckle on bone: a few dry grains of noise, too short to have a pitch
    o=np.zeros(n)
    for _ in range(k):
        m=int(.012*SR); q=T(.012)[:m]; lo=rng.uniform(900,1900); add(o,band(lo,lo*2.6,m)*np.exp(-q/rng.uniform(.0008,.0022)),rng.uniform(0,sp),rng.uniform(.4,1))
    return o
def weight(L,d,hi=190):  # the mass behind it: low noise, and a floor under it that hardly moves
    n=int(L*SR); q=T(L)[:n]; return np.tanh(band(38,hi,n,8)*env(q,.003,d)*1.5)+thump(74,52,.03,d*1.1,L)[:n]*.55
def meat(L,d,lo=170,hi=900): n=int(L*SR); q=T(L)[:n]; return np.tanh(band(lo,hi,n)*env(q,.0012,d)*1.7)
def cloth(n,d,at=.015,k=1.): # a wet coat and webbing taking it: rustle in two or three uneven pushes
    o=np.zeros(n); q=np.arange(n)/SR
    for t,g in ((at,1.),(at+rng.uniform(.03,.06),.6),(at+rng.uniform(.09,.15),.35)): o+=band(600,3600,n)*env(np.maximum(0,q-t),.012,d)*(q>=t)*g*k
    return o
def punch(w,L=.7):      # w 0..1: how much of him is behind it
    n=int(L*SR); q=T(L)[:n]; o=weight(L,.035+.04*w)*(.55+.6*w)+meat(L,.026+.022*w)*(.95+.15*w)+band(800,3000,n)*np.exp(-q/(.006+.003*w))*(.62+.16*w)
    o+=crack(n,int(2+5*w))*(.12+.5*w)+cloth(n,.05)*.10+band(300,1500,n)*env(q,.02,.06)*.10*w
    return room(np.tanh(o*(.8+.35*w)),.10)
def kick(L=.8):
    n=int(L*SR); q=T(L)[:n]; o=weight(L,.09,230)*1.15+meat(L,.05,120,700)*1.1+band(700,2400,n)*np.exp(-q/.010)*.32+cloth(n,.08)*.22; return room(np.tanh(o),.10)
def deck(L,k):          # the bay under them: steel full of air, choked by the men lying on it, so it booms and does not ring
    n=int(L*SR); q=T(L)[:n]; o=np.zeros(n)
    for f,d,g in ((71,.20,1.),(113,.15,.8),(187,.10,.6),(296,.07,.4),(455,.045,.25)): o+=band(f*.86,f*1.16,n,10)*np.exp(-q/(d*k))*g
    return o*np.minimum(1,q/.002)
def slam(w,L=1.3):      # the back of a helmetless head on it
    n=int(L*SR); q=T(L)[:n]; o=weight(L,.07+.04*w,240)*1.1+meat(L,.024,240,1300)*1.1+band(1200,4200,n)*np.exp(-q/.0045)*.45+crack(n,int(4+6*w),.010)*(.35+.5*w)+deck(L,.9+.5*w)*(.30+.12*w)+cloth(n,.07,.04)*.12
    return room(np.tanh(o),.12)
def fall(L=1.35):       # a man in full kit going down flat: hip, back, arm
    n=int(L*SR); o=np.zeros(n)
    for t,g in ((0,1.),(.07,.7),(.17,.4)): add(o,weight(.8,.08,230),t,.95*g); add(o,meat(.4,.05,130,900),t,.9*g); add(o,deck(1.0,1.),t,.32*g); add(o,cloth(int(.5*SR),.09),t,.3*g)
    return room(np.tanh(o*.95),.12)
def swish(d,L=.30):     # a wet sleeve: felt more than heard
    n=int(L*SR); q=T(L)[:n]; e=np.exp(-((q-.6*L)/(.17*L))**2); return band(180,1100,n,4)*e*d
def grab(L=.45):
    n=int(L*SR); return np.tanh(meat(L,.028,150,700)*.6+weight(L,.03)*.5+cloth(n,.06,.004)*.55+cloth(n,.05,.16)*.22)
# air through a throat, the cords never closing: noise in wide, blurred hollows, rasping unevenly
def air(L,F0,F1,a,d,rasp=.3,teeth=.0,size=1.):
    n=int(L*SR); q=np.arange(n)/SR; u=q/L; m=int(L*70)+4; am=1-rasp*np.clip(np.interp(q*62,np.arange(m),rng.standard_normal(m)),0,1.4)/1.4; x=band(160,6000,n,3)*am; o=x*.10
    for k in range(4):
        f=(F0[k]+(F1[k]-F0[k])*u)*size; bw=(260,340,480,700)[k]; r=np.exp(-np.pi*bw/SR); c=2*r*np.cos(2*np.pi*f/SR); y1=y2=0.; y=np.zeros(n)
        for i in range(n): v=x[i]+c[i]*y1-r*r*y2; y2=y1; y1=v; y[i]=v
        o+=y/(y.std()+1e-9)*(1,.62,.3,.16)[k]
    if teeth: o+=band(2600,6500,n)*teeth
    return o/o.std()*np.minimum(1,q/a)**1.2*np.where(q<a,1,np.exp(-(q-a)/d))*np.clip((L-q)/.03,0,1)
OP=(640,1150,2450,3400); SH=(430,1250,2350,3300); NO=(300,1050,2200,3100)
def breath(L,inn): return air(L,SH if inn else OP,OP if inn else SH,L*.42 if inn else L*.16,L*.34,.12,.12 if inn else .04)
def pain(k):            # the wind knocked out of him, and him getting some back
    L,F,d,r,back=((.30,OP,.07,.45,.0),(.36,OP,.10,.5,.55),(.24,SH,.055,.4,.0),(.46,OP,.14,.6,.6),(.55,SH,.17,.75,.0))[k]; o=np.zeros(int(1.3*SR)); add(o,meat(.1,.012,180,700),0,.28); add(o,air(L,F,NO,.010,d,r,0,.92),.004,1.)
    if back: add(o,breath(.42,True),L+.12,.26)
    return o
def effort(k):          # ours: forced out through the teeth with the arm
    L,d,t=((.20,.05,.35),(.26,.07,.3),(.22,.055,.4),(.40,.12,.3),(.70,.24,.22))[k]; o=np.zeros(int(1.2*SR)); add(o,breath(.16,True),0,.14); add(o,air(L,SH,OP if k>2 else SH,.022,d,.35 if k<3 else .6,t,1.04),.12 if k>2 else .05,1.); return o
def choke():            # nothing going in: short dry catches
    o=np.zeros(int(1.3*SR))
    for t,L,g in ((0,.10,1.),(.21,.08,.7),(.40,.12,.8),(.78,.34,.4)): add(o,air(L,NO,SH,.012,L*.4,.85,.1),t,g)
    return o
def norm(x,g=.9): return x/np.abs(x).max()*g
TAKES=[]
def tk(name,x,g): TAKES.append((name,norm(x,g)))
for i,w in enumerate((.1,.3,.5,.7,.85,1.)): tk('punch%d'%i,punch(w),.86+.1*w)
for i in range(2): tk('kick%d'%i,kick(),.95)
for i,w in enumerate((.2,.6,1.)): tk('slam%d'%i,slam(w),.97)
for i in range(2): tk('fall%d'%i,fall(),.95)
for i in range(3): tk('swish%d'%i,swish(1),.35)
for i in range(2): tk('grab%d'%i,grab(),.7)
for i in range(5): tk('pain%d'%i,pain(i),.6)
for i in range(5): tk('effort%d'%i,effort(i),.55)
tk('choke0',choke(),.5)
for i in range(2): tk('in%d'%i,breath(.62+.1*i,True),.4); tk('out%d'%i,breath(.78+.12*i,False),.4)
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
