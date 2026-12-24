# The destroyer's sounds. Chosen by the user on 2026-12-24 out of three each: the gun C, the launch C, the flight C2 ("hwaaaaa").
# Usage: python tools/sfx/navy.py OUTDIR (every candidate as wav) | OUTDIR c (the three flights) | game (src/media/navy-*.mp3; the game places
# them: src/engine/08d-air-sfx.js). Needs numpy, and ffmpeg for the last
import numpy as np, wave, sys, os
SR=44100; rng=np.random.default_rng(11)
def T(s): return np.arange(int(s*SR))/SR
def band(lo,hi,n):
    f=np.fft.rfftfreq(n,1/SR); X=np.fft.rfft(rng.standard_normal(n)); H=1/np.sqrt(1+(lo/np.maximum(f,1))**6)/np.sqrt(1+(f/hi)**6); y=np.fft.irfft(X*H,n); return y/y.std()
def slow(n,rate,d):
    k=int(n/SR*rate)+3; return np.clip(1+d*np.interp(np.arange(n)/SR*rate,np.arange(k),rng.standard_normal(k)),.05,3)
def tone(fr): return np.sin(2*np.pi*np.cumsum(fr)/SR)
def add(o,x,at,g=1.):
    i=int(at*SR); n=min(len(x),len(o)-i)
    if n>0: o[i:i+n]+=x[:n]*g
def blast(L,f0,f1,tau,cut,crack,ctau=.02,drive=2.):
    q=T(L); n=len(q); b=np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-q/.05))/SR)*np.exp(-q/tau)*1.3+band(20,cut,n)*np.exp(-q/(tau*.8))*.8
    b=np.tanh(b*drive); c=band(1200,11000,n)*np.exp(-q/ctau)*crack; c[:4]*=np.linspace(0,1,4); return b*np.minimum(1,np.arange(n)/60)+c
def ring(L,fs,tau): q=T(L); return sum(np.sin(2*np.pi*f*q+i)*np.exp(-q/(tau/(1+.3*i)))/(1+.5*i) for i,f in enumerate(fs))
def crackle(n,rate,a,b,w=.003):   # hard steps in the pressure: what makes a rocket sound torn, not hissed
    o=np.zeros(n); q=np.arange(int(w*6*SR)); x=np.exp(-q/SR/w)*np.minimum(1,q/10); x-=x.mean()
    for i in rng.integers(0,max(1,n-len(x)),int(rate*n/SR)): o[i:i+len(x)]+=x*rng.uniform(a,b)
    return o
def sea(x,wet,tau,cut):   # the space: open water, a dark roll coming back late
    n=int(tau*4*SR); L=[]
    for _ in range(2):
        h=band(40,cut,n)*np.exp(-T(tau*4)[:n]/tau)*np.minimum(1,np.arange(n)/(.05*SR)); h/=np.sqrt((h**2).sum()); m=len(x)+n; L.append(x+wet*np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(h,m),m)[:len(x)])
    return np.stack(L,1)
def save(name,x,g=.93):
    n=len(x); x=x*np.minimum(1,(n-np.arange(n))/(.8*SR))[:,None]; x=np.tanh(x/np.abs(x).max()*1.7); x=x/np.abs(x).max()*g
    w=wave.open(os.path.join(sys.argv[1],name+'.wav'),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close(); print(name,'%.1f s rms %.2f'%(n/SR,np.sqrt((x**2).mean())))
# ---- the 127 mm gun: three rounds each
def gun(k):
    o=np.zeros(int(8.5*SR))
    for i in range(3):
        a=.15+i*2.1; g=rng.uniform(.92,1)
        if k=='A': add(o,blast(1.2,170,46,.16,1500,1.5,.018,3),a,g); add(o,blast(.5,260,90,.05,2500,.5,.01),a+.012,.6*g); add(o,blast(1.,110,42,.2,700,.1),a+.31,.22)
        if k=='B': add(o,blast(3.2,95,25,.75,420,.8,.03,3),a,1.1*g); add(o,blast(2.4,60,22,.6,220,.0),a+.05,.8); add(o,blast(2.5,70,28,.6,260,.02),a+.7,.3); add(o,blast(2.5,64,26,.7,200,.0),a+1.2,.2)
        if k=='C': add(o,blast(1.8,130,36,.34,900,1.9,.026,3.2),a,g); add(o,ring(1.6,(214,347,563,911),.4),a+.004,.22); add(o,blast(.09,500,220,.02,3500,.5,.008),a+.62,.18); add(o,ring(.5,(420,690,1130),.09),a+.62,.16); add(o,blast(.09,380,160,.025,3000,.5,.008),a+.92,.2); add(o,ring(.5,(330,540,870),.1),a+.92,.16)
    return sea(o,{'A':.5,'B':.9,'C':.65}[k],{'A':.5,'B':1.2,'C':.8}[k],{'A':1500,'B':500,'C':1100}[k])
# ---- a ripple of four out of the vertical cells
def vls(k,times=4):
    o=np.zeros(int(9.5*SR)); gap={'A':.75,'B':.95,'C':.6}[k]
    for i in range(times):
        a=.2+i*gap; L=4.2; q=T(L); n=len(q); fade=np.exp(-np.maximum(q-.35,0)/{'A':.9,'B':1.3,'C':.75}[k])*np.minimum(1,q/.02)
        add(o,ring(.5,(280,470,760),.07),a-.13,.25); add(o,blast(.1,300,120,.02,2500,.3,.006),a-.13,.25)   # the hatch thrown open
        if k=='A': add(o,blast(1.2,120,38,.25,900,1.1,.05,2.4),a,.9); add(o,(band(60,350,n)*.5+band(400,2600,n)*.42*slow(n,25,.3)+crackle(n,130,.2,.7)*.8)*fade,a,.75)
        if k=='B': add(o,blast(2.6,80,24,.7,380,.7,.06,3),a,1.1); add(o,(band(28,190,n)*.8*slow(n,8,.3)+band(200,900,n)*.4*slow(n,14,.3)+crackle(n,220,.3,1.,.0045)*.9)*fade,a,.8)
        if k=='C': add(o,blast(.8,180,60,.12,1800,1.5,.05,2.4),a,.8); w=2600*np.exp(-q*.45)+500; add(o,(band(900,6500,n)*.5*slow(n,40,.35)+.10*tone(w)+.07*tone(w*1.37)+band(80,400,n)*.35+crackle(n,260,.2,.7,.0018)*.7)*fade,a,.8)
    return sea(o,{'A':.4,'B':.7,'C':.4}[k],{'A':.6,'B':1.1,'C':.5}[k],{'A':1400,'B':500,'C':2200}[k])
# ---- four of them going over our heads, one after another, far, near, gone
def fly(k):
    D=11.; o=np.zeros((int(D*SR),2)); n=len(o); t=T(D)
    for i in range(4):
        tc=2.4+i*{'A':1.5,'B':1.35,'C':1.7}[k]; v={'A':230,'B':300,'C':240}[k]; h=rng.uniform(38,60); s=v*(t-tc); d=np.hypot(s,h); amp=(h/d)**{'A':1.05,'B':1.3,'C':1.1}[k]*np.minimum(1,np.maximum(0,(t-(tc-2.2))/.8)); dop=1/(1+np.clip(s/d,-1,1)*v/340*.85)
        near=(h/d)**.7
        if k=='A': x=band(40,260,n)*.55*slow(n,9,.25)+band(260,1300,n)*.45*slow(n,18,.3)*(.3+.7*near)+band(1300,6000,n)*.3*near**2+crackle(n,150,.3,1.,.004)*.9*(s>-40)
        if k=='B': x=band(500,2400,n)*.5*slow(n,30,.4)*(.4+.6*near)+band(2400,9000,n)*.5*near**1.6*slow(n,45,.4)+band(50,300,n)*.3+crackle(n,300,.2,.8,.0016)*.8*near
        if k=='C': f=980*dop; x=.34*tone(f)+.24*tone(f*1.013)+.2*tone(f*2.02)+.12*tone(f*3.1)+band(120,900,n)*.4*slow(n,12,.2)+band(1500,6000,n)*.28*near**1.5
        p=np.clip(s/90,-1,1)*(1 if i%2 else -1)*.8; o[:,0]+=x*amp*np.sqrt((1-p)/2); o[:,1]+=x*amp*np.sqrt((1+p)/2)
    return o+.35*sea(o.mean(1),.8,.6,900)-.35*o.mean(1)[:,None]
# the one chosen (C), breathier: "hwaaaaaa". Far off the breath is shut (the hoo: 250-520 Hz), it opens as it comes over (the aah: humps of noise
# at 800, 1250 and 2700 Hz), and closes again going away; whine = how much of the turbine is left in it
def hwa(n,op,rough,deep):
    hoo=band(190,520,n); aah=band(640,980,n)*1.0+band(1080,1450,n)*.75+band(2300,3100,n)*.34; air=band(3500,9000,n)*.16
    return (hoo*(1-op)*.8+(aah+air*op)*op)*slow(n,7,.12)*slow(n,34,rough)+band(45,230,n)*deep*(.4+.6*op)
def fly2(whine,rough,deep,wide=1.,times=4,gap=1.8,D=11.):
    o=np.zeros((int(D*SR),2)); n=len(o); t=T(D)
    for i in range(times):
        tc=2.6+i*gap; v=205; h=rng.uniform(46,62)*wide; s=v*(t-tc); d=np.hypot(s,h); near=h/d; amp=near**.95*np.minimum(1,np.maximum(0,(t-(tc-2.5))/1.1)); dop=1/(1+np.clip(s/d,-1,1)*v/340*.85); op=np.clip(near**.55*1.12-.12,0,1)
        f=720*dop; x=hwa(n,op,rough,deep)+whine*(tone(f)+.6*tone(f*1.013)+.35*tone(f*2.02)); p=np.clip(s/110,-1,1)*(1 if i%2 else -1)*.8; o[:,0]+=x*amp*np.sqrt((1-p)/2); o[:,1]+=x*amp*np.sqrt((1+p)/2)
    return o+.4*sea(o.mean(1),.8,.8,1000)-.4*o.mean(1)[:,None]
if sys.argv[1]=='game':
    import subprocess, tempfile
    def part(name,x,tail=.6):
        n=len(x); x=x*np.minimum(1,(n-np.arange(n))/(tail*SR)) if tail else x; x=np.tanh(x/np.abs(x).max()*1.7); x=x/np.abs(x).max()*.9; p=os.path.join(tempfile.gettempdir(),name+'.wav'); w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-b:a','80k',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','src','media',name+'.mp3')],check=True); os.remove(p); print(name,'%.1f s'%(n/SR))
    G1=gun('C').mean(1); part('navy-gun',G1[int(.13*SR):int(2.2*SR)],.5); L1=vls('C',1).mean(1); part('navy-launch',L1[int(.04*SR):int(5.2*SR)],1.4)
    def loop(op):   # 8 s, the end folded into the start, half a second more past the loop point
        n=int(9*SR); x=hwa(n,np.full(n,op),.16,.4)+.05*op*(tone(np.full(n,720.))+.6*tone(np.full(n,729.))+.35*tone(np.full(n,1454.))); L8=8*SR; k=np.linspace(0,1,SR); x[:SR]=x[:SR]*np.sqrt(k)+x[L8:]*np.sqrt(1-k); x=x[:L8]; return np.concatenate([x,x[:SR//2]])
    part('navy-hwa',loop(1.),0); part('navy-hoo',loop(.12),0); sys.exit()
if len(sys.argv)>2:
    save('flight_C1',fly2(.16,.10,.3)); save('flight_C2',fly2(.05,.16,.4)); save('flight_C3',fly2(.03,.3,.75,1.2)); sys.exit()
for k in 'ABC':
    save('gun_'+k,gun(k)); save('launch_'+k,vls(k)); save('flight_'+k,fly(k))
