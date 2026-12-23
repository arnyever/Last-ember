import numpy as np,re
from scipy.signal import butter,sosfilt,lfilter
SR=44100; tau=2*np.pi; rng=np.random.default_rng(11)
NM={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def hz(n):
    if not isinstance(n,str): return 440*2**((n-69)/12)
    m=re.match(r'([A-G])([#b]?)(-?\d)',n); return 440*2**((NM[m[1]]+{'#':1,'b':-1,'':0}[m[2]]+12*(int(m[3])+1)-69)/12)
def midi(n): return n if not isinstance(n,str) else int(round(69+12*np.log2(hz(n)/440)))
def T(d): return np.arange(int(d*SR))/SR
def env(n,a,r,s=1.): e=np.ones(n)*s; A=min(n,int(a*SR)); Rn=min(n,int(r*SR)); e[:A]*=np.linspace(0,1,A)**1.3; e[n-Rn:]*=np.linspace(1,0,Rn)**1.5; return e
def filt(x,f,kind='low',o=2): f=np.clip(np.array(f,float),25,SR*.46); return sosfilt(butter(o,f,kind,fs=SR,output='sos'),x)
def saw(f,t,vib=0,vr=5.3,ph=None):
    fr=f*(1+vib*np.sin(tau*vr*t+rng.uniform(0,6))*np.clip((t-.18)*3,0,1)) if vib else np.full(t.size,f); dp=fr/SR; p=(np.cumsum(dp)+(rng.random() if ph is None else ph))%1; y=2*p-1
    a=p<dp; q=p[a]/dp[a]; y[a]-=q+q-q*q-1; b=p>1-dp; q=(p[b]-1)/dp[b]; y[b]-=q*q+q+q+1; return y
def strings(f,d,v=.7,a=.12,r=.35,br=1.): t=T(d+r); y=sum(saw(f*c,t,.0035,5+i*.35) for i,c in enumerate((.9955,.9985,1.0012,1.0048)))/4; return filt(filt(y,(900+2600*v)*br),max(60,f*.7),'high')*env(t.size,a,r)*v*.8
def stac(f,d,v=.7): t=T(min(d,.24)+.16); y=sum(saw(f*c,t) for c in (.996,1.,1.004))/3; return filt(y,1400+2800*v)*np.exp(-t*9)*env(t.size,.006,.06)*v*1.25
def brass(f,d,v=.8,r=.25): t=T(d+r); y=sum(saw(f*c,t,.002) for c in (.997,1.,1.0035))/3; b=np.clip(t/.09,0,1)*(.65+.35*np.exp(-t*2.2)); return np.tanh((filt(y,420+f)*(1-b)+filt(y,700+2600*v+f*2)*b)*1.5)*env(t.size,.035,r)*v*.75
FM={'a':((720,1.),(1150,.6),(2700,.25)),'o':((430,1.),(830,.45),(2500,.12)),'u':((330,1.),(720,.25),(2300,.06))}
def choir(f,d,v=.7,vow='a',a=.28,r=.6): t=T(d+r); y=sum(saw(f*c,t,.006,4.7+i*.5) for i,c in enumerate((.994,.998,1.003,1.007)))/4; y=y+rng.normal(size=t.size)*.03; o=sum(filt(y,(F*.86,F*1.16),'band',1)*g for F,g in FM[vow]); return (o*1.6+filt(y,f*1.6)*.25)*env(t.size,a,r)*v*1.1
def cello(f,d,v=.8,a=.07,r=.22): t=T(d+r); y=saw(f,t,.0065,5.4)*.7+saw(f*1.002,t,.005,5.1)*.3; y=filt(y,(180,3200),'band',1)+filt(y,(380,520),'band',1)*.8+filt(y,(1100,1500),'band',1)*.5; return y*env(t.size,a,r)*(.85+.15*np.sin(np.pi*np.clip(t/d,0,1)))*v
def flute(f,d,v=.7,r=.18): t=T(d+r); vb=1+.004*np.sin(tau*5.2*t)*np.clip(t*3-.4,0,1); p=np.cumsum(f*vb)*tau/SR; n=filt(rng.normal(size=t.size),(f*.9,f*3),'band',1); return (np.sin(p)+.28*np.sin(2*p)+.1*np.sin(3*p)+n*.12)*env(t.size,.05,r)*v*.6
def ks(f,d,v=.8,br=.5,damp=.996):
    n=int(min(d+1.2,3.2)*SR); P=SR/f; N=int(P); w=min(.9,max(.12,P-N)); x=np.zeros(n); b=rng.uniform(-1,1,N); b=lfilter([br],[1,br-1],b); x[:N]=b-b.mean()
    den=np.zeros(N+2); den[0]=1; den[N]=-damp*(1-w); den[N+1]=-damp*w; return filt(lfilter([1],den,x),min(9000,f*14))*env(n,.001,.25)*v
def harp(f,d,v=.7): return ks(f,d,v,.35,.9965)
def pizz(f,d,v=.8): return ks(f,.05,v,.3,.975)[:int(.55*SR)]*env(int(min(3.2,1.25)*SR),.001,.01)[:int(.55*SR)]
def harpsi(f,d,v=.7): a=ks(f,d,v,.95,.994); b=ks(f*2,d,v*.5,.98,.992); n=min(a.size,b.size); return filt(a[:n]+b[:n],120,'high')*.9
def bell(f,d,v=.7,dec=1.): t=T(5.5/dec**.5); y=sum(g*np.sin(tau*f*m*t+i)*np.exp(-t*k*dec) for i,(m,g,k) in enumerate(((.5,.5,.45),(1,.9,.8),(1.19,.55,1.),(1.5,.35,1.3),(2,.6,1.6),(2.74,.3,2.4),(3.76,.18,3.6),(5.4,.1,5.5)))); return y*env(t.size,.002,.3)*v*.45
def mbox(f,d,v=.7): t=T(1.8); return (np.sin(tau*f*t)*np.exp(-t*3)+.35*np.sin(tau*f*3.98*t)*np.exp(-t*9)+.15*np.sin(tau*f*8.9*t)*np.exp(-t*22))*env(t.size,.001,.1)*v*.7
def organ(f,d,v=.7,full=1): t=T(d+.12); return sum(g*np.sin(tau*f*m*t*(1+1e-3*(i%3-1))+i) for i,(m,g) in enumerate(((.5,.5),(1,1),(2,.7),(3,.35*full),(4,.45*full),(6,.2*full),(8,.22*full))) if f*m<9000)*env(t.size,.02,.12)*v*.3
def sub(f,d,v=.8): t=T(d+.1); return np.tanh((np.sin(tau*f*t)+.35*filt(saw(f,t),f*4))*1.3)*env(t.size,.012,.1)*v*.7
def growl(f,d,v=.8): t=T(d+.1); y=saw(f,t)+saw(f*1.007,t)+.7*np.sign(np.sin(tau*f*.5*t)); return np.tanh(filt(y,350+900*np.exp(-t*3).mean()+300*v)*1.6)*env(t.size,.01,.1)*v*.5
def taiko(v=1,f=58): t=T(.9); return (np.sin(tau*(f*t+f*.9*(1-np.exp(-t*24))/24))*np.exp(-t*5.5)+filt(rng.normal(size=t.size),900)*np.exp(-t*45)*.9)*v*1.05
def timp(f,v=1): t=T(1.6); return (np.sin(tau*f*t)+.45*np.sin(tau*f*1.5*t)+.3*np.sin(tau*f*1.99*t))*np.exp(-t*3)*v*.6+np.pad(filt(rng.normal(size=2000),700)*np.linspace(1,0,2000),(0,t.size-2000))*v*.4
def frame(v=1): t=T(.3); return (np.sin(tau*(150*t+30*(1-np.exp(-t*40))/8))*np.exp(-t*20)*.6+filt(rng.normal(size=t.size),(700,4200),'band')*np.exp(-t*30))*v*.8
def snare(v=1): t=T(.32); return (filt(rng.normal(size=t.size),(900,7500),'band')*np.exp(-t*16)+np.sin(tau*190*t)*np.exp(-t*28)*.6)*v*.6
def shak(v=1): t=T(.09); return filt(rng.normal(size=t.size),6000,'high')*np.exp(-t*45)*v*.35
def tick(v=1,f=2300): t=T(.06); return np.sin(tau*f*t)*np.exp(-t*120)*v*.5+filt(rng.normal(size=t.size),4000,'high')*np.exp(-t*260)*v*.4
def clank(v=1,f=410): t=T(.9); return sum(np.sin(tau*f*m*t+i*2)*np.exp(-t*k) for i,(m,k) in enumerate(((1,9),(1.47,7),(2.09,11),(2.56,8),(3.9,15),(5.3,22))))*v*.2+np.pad(filt(rng.normal(size=1500),(2000,9000),'band')*np.linspace(1,0,1500)**2,(0,t.size-1500))*v*.5
def swell(d,v=1): t=T(d); return filt(rng.normal(size=t.size),(500,5000),'band')*(t/d)**3*v*.5
def hall(sec=2.6,dark=4200,seed=1):
    r=np.random.default_rng(seed); t=T(sec); o=[]
    for _ in (0,1): x=r.normal(size=t.size)*np.exp(-t*6.9/sec); x=filt(x,dark)*.8+filt(x,900)*.7; x=filt(x,110,'high'); x[:int(.012*SR)]*=.15; o.append(x/np.sqrt((x*x).sum()))
    return np.array(o)
class Song:
    def __init__(s,bpm,beats): s.b=60/bpm; s.beats=beats; s.n=int(round(beats*s.b*SR)); s.dry={k:np.zeros((2,s.n)) for k in 'ab'}; s.wet={k:np.zeros((2,s.n)) for k in 'ab'}
    def put(s,y,beat,pan=0,g=1.,rev=.3,L='a',human=.006):
        i=int(round(beat*s.b*SR+rng.normal()*human*SR))%s.n; l,r=np.cos((pan+1)*np.pi/4)*g,np.sin((pan+1)*np.pi/4)*g; k=0
        while k<y.size: m=min(y.size-k,s.n-i); q=y[k:k+m]; s.dry[L][0,i:i+m]+=q*l; s.dry[L][1,i:i+m]+=q*r; s.wet[L][0,i:i+m]+=q*l*rev; s.wet[L][1,i:i+m]+=q*r*rev; k+=m; i=0
    def line(s,ins,seq,at=0,g=1.,pan=0,rev=.35,L='a',tr=0,leg=.96,**k):
        for n,d in seq:
            if n is not None:
                for q in (n if isinstance(n,(list,tuple)) else [n]): s.put(ins(hz(midi(q)+tr),d*s.b*leg,**k),at,pan,g,rev,L)
            at+=d
        return at
    def pad(s,ins,ch,g=1.,rev=.5,L='a',tr=0,at=0,spread=.6,**k):
        for notes,d in ch:
            for i,q in enumerate(notes): s.put(ins(hz(midi(q)+tr),d*s.b,**k),at,(i/(max(1,len(notes)-1))-.5)*2*spread,g,rev,L)
            at+=d
    def hits(s,fn,pat,every,g=1.,pan=0,rev=.25,L='a',start=0,end=None):
        """pat: string, one char per step; digits are loudness, '.' is rest."""
        n=len(pat); b=start; i=0; end=end or s.beats
        while b<end-1e-6:
            c=pat[i%n]
            if c!='.': s.put(fn(int(c)/9),b,pan,g,rev,L)
            b+=every; i+=1
    def out(s,ir,wet=1.):
        o={}
        for k in 'ab':
            H=np.fft.rfft(np.pad(ir,((0,0),(0,max(0,s.n-ir.shape[1]))))[:,:s.n],axis=1); o[k]=s.dry[k]+wet*np.fft.irfft(np.fft.rfft(s.wet[k],axis=1)*H,n=s.n,axis=1)
        return o
def seq(txt):
    """'D4:1 r:.5 [D3,F3]:2' -> [(note,beats)]"""
    o=[]
    for w in txt.split():
        if w=='|': continue
        n,d=w.split(':'); o.append((None if n=='r' else n[1:-1].split(',') if n[0]=='[' else n,float(eval(d))))
    return o
