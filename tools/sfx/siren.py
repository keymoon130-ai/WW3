# The base's alarm siren (src/media/base-siren.mp3) for 잠룡: two motor sirens some way off, wound up from nothing, wailing, run down.
# Usage: python tools/sfx/siren.py   (needs numpy and ffmpeg)
import numpy as np, wave, subprocess, os, tempfile
SR=44100; D=19.0; N=int(D*SR); t=np.arange(N)/SR; rng=np.random.default_rng(11)
def horn(t0,top,per,seed):
    # the rotor's speed: wound up over 3.4 s, up and down with the motor switched on and off, left to run down
    q=np.clip((t-t0)/3.4,0,1); up=1-(1-q)**2.2; w=np.clip((t-t0-3.4)/1.2,0,1); sp=up*(1-w*0.13*(1-np.cos(2*np.pi*(t-t0-3.4)/per)))
    d=np.maximum(t-13.2-t0*0.4,0); sp=sp*np.exp(-d/2.9); f=top*np.maximum(sp,0.02)
    r=np.random.default_rng(seed); k=int(D*3)+3; f=f*(1+0.0022*np.interp(t*3,np.arange(k),r.standard_normal(k)))
    o=np.zeros(N)
    for ratio,g in((1.0,1.0),(1.2,0.8)):          # two rows of ports, 10 and 12: a minor third
        p=2*np.pi*np.cumsum(f*ratio)/SR
        for n,a in((1,1.0),(2,0.34),(3,0.2),(4,0.09),(5,0.05)): o+=g*a*np.sin(n*p+n*0.7)
    # the loudness goes with the air it moves: nothing at all is heard of the first low growl
    o*=np.clip((sp-0.42)/0.45,0,1)**1.6
    return o*(1+0.10*np.sin(2*np.pi*0.42*t+seed))  # the horn turning on its mast
x=horn(0.0,455,4.6,1)+0.5*np.roll(horn(0.5,428,5.3,2),int(0.31*SR))
# the way over the apron: the highs go, the walls and hangars answer
F=np.fft.rfftfreq(2*N,1/SR)
def filt(y,lo,hi): return np.fft.irfft(np.fft.rfft(y,2*N)/np.sqrt(1+(lo/np.maximum(F,1))**4)/np.sqrt(1+(F/hi)**4),2*N)[:N]
x=filt(x,160,1900); ir=np.zeros(2*N); n=int(3.2*SR); ir[:n]=rng.standard_normal(n)*np.exp(-np.arange(n)/SR/0.85); ir[:int(.04*SR)]*=0.2
wet=np.fft.irfft(np.fft.rfft(x,2*N)*np.fft.rfft(ir),2*N)[:N]; wet=filt(wet,200,1300); wet*=x.std()/wet.std()
y=x*0.75+wet*0.6
for d,g in((0.42,.3),(0.97,.2),(1.6,.12)): y+=g*np.roll(filt(x,200,1100),int(d*SR))*(t>d)
y*=np.minimum(1,(D-t)/1.5); y=np.tanh(y/np.abs(y).max()*1.15)*0.8
w=os.path.join(tempfile.gettempdir(),'base-siren.wav'); h=wave.open(w,'wb'); h.setnchannels(1); h.setsampwidth(2); h.setframerate(SR); h.writeframes((y*32767).astype('<i2').tobytes()); h.close()
out=os.path.join(os.path.dirname(__file__),'..','..','src','media','base-siren.mp3'); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ac','1','-b:a','64k',out],check=True)
print(os.path.getsize(out),'bytes')
for a in range(0,19,2): s=y[a*SR:(a+1)*SR]; P=np.abs(np.fft.rfft(s*np.hanning(len(s)))); print(a,'rms %.3f'%s.std(),'peak Hz',int(P.argmax()))
