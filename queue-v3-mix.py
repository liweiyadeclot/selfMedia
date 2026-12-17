"""Original bossa/funk cue and checkout foley. Durations follow the Mandarin edit."""
from dub import Path, json, np, cmd, samples

import sys
v7='--v7' in sys.argv
root=Path('work/queue-v5' if v7 or '--v5' in sys.argv else 'work/queue-v4' if '--v4' in sys.argv else 'work/queue-v3')
edl=json.loads((root/'edit.json').read_text('utf8'))
sr=44100
voice=np.load(root/'voice.npy')
if v7:
    root=Path('work/queue-v7')
    root.mkdir(exist_ok=True,parents=True)
    insert=json.loads(Path('remotion-queue/src/simulation.json').read_text())
    at=insert['start']/30
    assert insert['start']==edl[6]['start']
    edl[5]['frames']+=insert['frames']
    voice=np.frombuffer(cmd(['-i','remotion-queue/public/bestie-v7.wav','-f','f32le','pipe:1']),'<f4')
size=len(voice)
starts=np.cumsum([0]+[e['frames'] for e in edl])/30
end=starts[-1]
fx=np.zeros((size,2))
band=np.zeros_like(fx)
rng=np.random.default_rng(256)
pi=np.pi

def rms(x):
    return (np.mean(x*x)+1e-14)**.5

def add(buf,t,x,pan=0):
    a=max(0,round(t*sr))
    n=min(len(x),size-a)
    if n>0:
        buf[a:a+n]+=x[:n,None]*np.array([(1-pan)**.5,(1+pan)**.5])

def ramp(d):return np.arange(int(d*sr))/sr
def env(x,a,s):return np.minimum(x/a,1)*np.minimum(1,(x[-1]-x)/s)
def note(at,key,dur,amp,pan=0,kind='keys'):
    x=ramp(dur)
    p=2*pi*440*2**((key-69)/12)*x
    if kind=='bass':
        y=np.sin(p)+.46*np.sin(2*p)+.19*np.sin(3*p)
        y*=np.exp(-2.1*x)*env(x,.009,.065)
    else:
        y=np.sin(p+.52*np.sin(2*p)*np.exp(-6*x))+.13*np.sin(2*p+.35)+.08*np.sin(3*p)
        y*=np.exp(-2.45*x)*env(x,.035,.12)
    add(band,at,amp*y,pan)

def noise(t,smooth):
    y=np.convolve(rng.standard_normal(len(t)),np.hanning(smooth),mode='same')
    return y/rms(y)

def drum(at,kind,g):
    t=ramp(.2)
    if kind=='kick':
        s=np.sin(2*pi*(56*t+2.1*(1-np.exp(-39*t))))*np.exp(-19*t)
    elif kind=='brush':
        s=(noise(t,10)-.55*noise(t,28))*np.exp(-34*t)*.32
    else:
        s=(noise(t,5)-.3*noise(t,15))*np.exp(-75*t)*.15
    add(band,at,g*s*env(t,.005,.03),-.2 if kind=='hat' else .1)

# Four bars of syncopated seventh chords, bass pickups, and a short countermelody.
chords=[(38,[53,57,60,64]),(43,[53,57,59,64]),(36,[52,55,59,62]),(41,[52,55,57,60])]
beat=60/102
for bar in range(24):
    pos=.02+bar*beat*4
    if pos>=starts[12]:break
    base,keys=chords[bar%4]
    for off,vol in [(0,.56),(1.61,.37),(2.57,.46)]:
        t=pos+off*beat
        if t>=starts[12]:continue
        for i,key in enumerate(keys):
            note(t+i*.012,key,.85 if off==0 else .53,vol*.35,(-1)**i*.33)
    for off,k,amp in [(0,base,.54),(1.58,base+7,.26),(2.04,base+12,.31),(3.54,chords[(bar+1)%4][0]-1,.18)]:
        if pos+off*beat<starts[12]:
            note(pos+off*beat,k,.59 if off==0 else .33,amp,0,'bass')
    for j in range(4):
        t=pos+beat*j
        if t>=starts[12]:break
        drum(t,'kick' if j%2==0 else 'brush',.78 if j%2==0 else .41)
        drum(t+beat*.57,'hat',.34 if j%2==0 else .24)
    if bar in [0,3,7,11,14]:
        for j,key in enumerate([keys[1]+12,keys[2]+12,keys[0]+12]):
            note(pos+(1.6+j*.53)*beat,key,.44,.16,.18)
# Break for the second customer's punchline, resolve to a C major ninth.
for off,key in [(0,57),(.34,60),(.68,62)]:
    note(starts[14]+off,key,.78,.22,.12)
last=starts[14]+edl[14]['cues'][-1][-1]+.04
for j,key in enumerate([48,55,59,62,64,67]):
    note(last+.075*j,key,1.95,.33,j/10-.25)
note(last,36,1.64,.65,0,'bass')
drum(last,'kick',.7)
for ch in range(2):
    for delay,g in [(.118,.08),(.196,.06)]:
        shift=int((delay+ch*.016)*sr)
        band[shift:,ch]+=band[:-shift,1-ch]*g

def foot(t,pan,g=1):
    x=ramp(.098)
    v=(.25*noise(x,42)+.47*np.sin(2*pi*(128*x+.83*(1-np.exp(-56*x)))))*env(x,.003,.03)*np.exp(-39*x)
    add(fx,t,v*g,pan)
def whoosh(at,dur,pan=0):
    x=ramp(dur)
    add(fx,at,.17*noise(x,49)*np.sin(pi*x/dur)**2,pan)
def printout(at):
    x=ramp(.47)
    s=(noise(x,13)*.14+.08*np.sin(2*pi*168*x))*(.68+.32*np.cos(2*pi*27*x))*env(x,.04,.07)
    add(fx,at,s,.14)
    whoosh(at+.34,.24)
    foot(at+.49,.18,.83)
def slide(i):return starts[i+1]-starts[i]
for j in range(3):foot(starts[1]+slide(1)*(.065+.07*j),.33*(j-1),.7)
for k,v in enumerate([.63,.98,1.1,1.32,1.97,2.25]):
    foot(starts[2]+slide(2)*v/2.3,[-.6,0,.6][k%3],.75)
for i,frac,pan in [(3,.24,-.56),(4,.39,0),(5,.76,.56)]:
    length=at-starts[i] if v7 and i==5 else slide(i)
    foot(starts[i]+frac*length,pan,1.2)
    foot(starts[i]+frac*length+.138,pan,.63)
whoosh(starts[5],.23)
printout(starts[6]-.05)
for i in [8,9]:
    for j in ([0,1] if i==8 else [2,3,4,5]):
        foot(starts[i]+(.45+j*.28)*slide(i)/6,(j-2.5)/6,.79)
whoosh(starts[11]-.08,.28)
whoosh(starts[12]-.075,.42,.35)
foot(starts[13]+.19,.5)
for j in range(4):foot(last+.12+j*.23,-.14+j*.1,.97-j*.12)
if v7:
    foot(9.32,-.25,.67)
    whoosh(9.71,.32,-.2)
    whoosh(at-.07,.32)
    for j in range(6):
        foot(at+.16+j*.53,(-1)**j*.48,.7)
        foot(at+.27+j*.53,(-1)**j*.48,.4)
    printout(at+3.28)
    for j,key in enumerate([65,69,72,76,74,71,69,65]):
        note(at+.45+j*beat,key,.37,.15,.18*(-1)**j)
# Music is reduced by scene, never gated from the end of individual syllables.
t=np.arange(size)/sr
gain=np.interp(t,[0,.36,starts[6]-.2,starts[6]+.25,starts[11],starts[12]-.2,starts[12]+.45,starts[14],last-.23,last+.27,end-1.4,end-.13],[1.1,1,1,.78,.85,.91,.06,.61,.66,1.65,1.48,0])
band*=gain[:,None]
if v7:
    band*=np.interp(t,[at-.1,at+.45,starts[6]-.55,starts[6]+.05],[1,1.78,1.78,1])[:,None]
band*=rms(voice)*10**(-13.8/20)/rms(band)
if v7:
    band*=1.17
fx*=.137/max(abs(fx).max(),1e-6)
master=voice[:,None]+band+fx
master[-sr//4:]*=np.linspace(1,0,sr//4)[:,None]
if v7:
    for name,stem in [('music-v7',band),('foley-v7',fx)]:
        cmd(['-f','f32le','-ar','44100','-ac','2','-i','pipe:0','-c:a','pcm_s16le',str(Path('remotion-queue/public')/(name+'.wav'))],samples(stem))
elif '--v5' in sys.argv:
    for name,stem in [('bestie',voice[:,None]),('music',band),('foley',fx)]:
        cmd(['-f','f32le','-ar','44100','-ac',str(stem.shape[1]),'-i','pipe:0','-c:a','pcm_s16le',str(Path('remotion-queue/public')/(name+'.wav'))],samples(stem))
print('duration',end,'tail',end-last,'levels',*[round(20*np.log10(rms(x)),1) for x in (voice,band,fx)],'peak',abs(master).max())
cmd(['-f','f32le','-ar',str(sr),'-ac','2','-i','pipe:0','-af','loudnorm=I=-15:TP=-1.7:LRA=7','-ar','44100','-ac','2','-c:a','pcm_s24le',str(root/'story.wav')],samples(master))

