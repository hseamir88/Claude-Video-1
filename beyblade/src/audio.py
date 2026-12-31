"""Original music + sound effects + narration mix. Usage: audio.py <voice workdir> <out.wav>"""
import json, os, sys, wave
import numpy as np
SR=44100; H=os.path.dirname(os.path.abspath(__file__)); rng=np.random.default_rng(7)
TL=json.loads(open(H+'/timeline.js').read()[len('window.TL='):].rstrip().rstrip(';'))
N=int(TL['total']*SR); mus=np.zeros(N+SR*4); fx=np.zeros(N+SR*4); vo=np.zeros(N+SR*4); kick=np.zeros(N+SR*4)
sc={s['id']:s for s in TL['scenes']}
def add(b,t,x,g=1):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,len(b)-i)]; b[i:i+len(x)]+=x*g
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def lp(x,k): return np.convolve(x,np.ones(k)/k,'same')
# ---- music: 140 bpm, E minor, driving bass ----
B=60/140; prog=[40,40,36,38]; mel=[64,67,71,69, 67,64,62,67]
def bdrum(): t=T(.3); return np.sin(2*np.pi*np.cumsum(46+120*np.exp(-t*38))/SR)*np.exp(-t*11)
def snare(): t=T(.2); return (rng.standard_normal(len(t))*np.exp(-t*24)*.6+np.sin(2*np.pi*190*t)*np.exp(-t*30)*.5)
def hat(): t=T(.05); return np.diff(rng.standard_normal(len(t)),prepend=0)*np.exp(-t*90)
def saw(f,d,k):
    t=T(d); y=sum(np.sin(2*np.pi*f*n*t)/n*np.exp(-t*n*k) for n in range(1,9) if f*n<9000); return y*np.exp(-t*3)*np.minimum(1,t*400)*np.minimum(1,(d-t)*150)
go=sc['outro']['lines'][4]['t']; brk=sc['outro']['start']
for b in range(int(TL['total']/B/4)+1):
    t0=b*4*B; root=prog[b//2%4]; full=t0>=sc['parts']['start']-B
    if t0>=brk-B: break
    for k in range(8):
        add(mus,t0+k*B/2,saw(hz(root+(12 if k%4==3 else 0)),B/2*.92,2.2),.26)
        add(mus,t0+(k+.5)*B/2,hat(),.05); 
        if b%2 and full: add(mus,t0+k*B/2,saw(hz(mel[k]+(0 if root!=38 else -2)),B/2*.8,5),.055)
    for k in range(4): add(kick,t0+k*B,bdrum(),.62)
    if full:
        for k in (1,3): add(mus,t0+k*B,snare(),.2)
# final chord on GO
for m in (28,40,52,59,64,67,76): add(mus,go,saw(hz(m),3.4,1.2),.17)
add(kick,go,bdrum(),1)
# ---- effects ----
def whoosh(d=.5):
    t=T(d); x=rng.standard_normal(len(t)); return (lp(x,6)*(t/d)+lp(x,24)*(1-t/d)*2)*np.sin(np.pi*t/d)**2
def clash():
    t=T(.9); y=sum(np.sin(2*np.pi*f*t+p)*np.exp(-t*d) for f,p,d in [(1870,0,9),(2790,1,11),(3510,2,14),(4630,.5,18),(6100,1,24)])
    return y*.2+rng.standard_normal(len(t))*np.exp(-t*60)*.8+np.sin(2*np.pi*70*t)*np.exp(-t*14)*.8
def rip():
    t=T(.32); r=(np.sin(2*np.pi*np.cumsum(60+260*t/.32)/SR)>.3)*1.0; return lp(rng.standard_normal(len(t))*r,3)*np.sin(np.pi*t/.32)**.5
def pop(): t=T(.14); return np.sin(2*np.pi*np.cumsum(420+900*np.exp(-t*50))/SR)*np.exp(-t*28)
def beep(f,d=.16): t=T(d); return np.sin(2*np.pi*f*t)*np.minimum(1,(d-t)*60)
L=lambda i,k: sc[i]['lines'][k]['t']
for s in TL['scenes'][1:]: add(fx,s['start']-.34,whoosh(),.5); 
add(fx,L('hook',1),clash(),.9)
for k in (1,2,3): add(fx,L('parts',k)-.1,pop(),.35)
for k in (1,2,3,4): add(fx,L('types',k)-.1,pop(),.35)
add(fx,L('arena',1),pop(),.35); add(fx,L('arena',2)+1.3,whoosh(.9),.8)
for k,o in ((1,1.7),(2,1.7),(3,.8)): add(fx,L('launch',k)+o-.05,rip(),.7)
for o in (.55,2.15): add(fx,L('launch',4)+o-.05,rip(),.6)
add(fx,L('score',1)+.5,pop(),.4)
for k,g in ((2,.6),(3,.7),(4,1)): add(fx,L('score',k)+.75,clash(),g)
for i in range(3): add(fx,L('deck',1)+1.9,pop(),.12)
for i in range(20): add(fx,L('drill',1)+(1.05 if i>9 else 0)+(i%10)*.09,pop(),.16)
for k in (1,2,3): add(fx,L('outro',k)-.03,beep(660),.25)
add(fx,go-.28,rip(),.8); add(fx,go,clash(),1)
# ---- narration ----
k=0
for s in TL['scenes']:
    for l in s['lines']:
        w=wave.open(f'{sys.argv[1]}/{k:02d}.wav'); x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; k+=1
        add(vo,l['t'],x*(.16/np.sqrt(np.mean(x**2)+1e-9)))
env=np.convolve(np.abs(vo),np.ones(9000)/9000,'same'); duck=1-.68*np.clip(env/.05,0,1); duck=np.convolve(duck,np.ones(4000)/4000,'same')
bed=mus*.62+kick*.55
mix=bed*duck+fx*.42*(.55+.45*duck)+vo*1.15
wd=int(.011*SR); side=np.concatenate([np.zeros(wd),(mus*.62*duck)[:-wd]])*.35
st=np.stack([mix+side,mix-side],1)[:N]; f=int(1.2*SR); st[-f:]*=np.linspace(1,0,f)[:,None]
st=np.tanh(st*.95); st=st/np.abs(st).max()*.89
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes())
