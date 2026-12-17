"""Generate one continuous utterance per thought; cues no longer trigger new speech."""
from voice_test import engine, prep
from dub import Path, np, json, hashlib
import parselmouth as pm
from parselmouth.praat import call

base=Path('work/queue-v4')
base.mkdir(exist_ok=True)
sr=44100
# Display lines, native speed, lead, tail, intonation in semitones relative to the original contour.
takes=[
 ('我在超市排队，|又选错了？',1.09,.12,.20,(-.6,.2,-.4,1.4,.8)),
 ('三条队一样长，|我就站中间。',1.13,.03,.16,(.4,.5,-.5,.4,-.9)),
 ('前面都是三个人，|一起开始结账。',1.1,.06,.09,(.3,.5,-.2,.4,-.8)),
 ('哎？|怎么又是隔壁快！',1.03,.36,.26,(1.4,.8,2.2,.1,-1.2)),
 ('可往右一瞧，|人家还等着呢。',1.06,.07,.1,(-.7,1,.2,-.1,-1.2)),
 ('我明明排第二，|怎么就觉得自己亏了？',1.1,.08,.27,(.3,1.1,-.4,.5,-.6)),
 ('你看这张小票。',1.12,.12,.06,(-.5,0,.4,-.3,-1)),
 ('三队条件一样，互不影响。|没有并列，六种顺序的机会就一样。',1.14,.07,.09,(.2,.1,-.5,.6,-.8)),
 ('想比左右两边都快，|我得排第一。',1.08,.07,.16,(.3,.6,-.6,1,-.7)),
 ('剩下这四种，|总有一边先轮到。',1.12,.04,.12,(-.3,.7,-.4,.5,-1.2)),
 ('平均每三次，|就有两次是隔壁先到。',1.07,.08,.16,(-.6,-.1,.8,.3,-.9)),
 ('可我真排在最后的概率，|只有三分之一。',1.08,.05,.31,(-.1,.5,-.2,.8,-1.1)),
 ('等会儿，|右边那位在说什么？',1.08,.15,.34,(1.4,.2,-.5,.3,1.1)),
 ('怎么又是隔壁快呀？',.96,.24,.46,(.5,1.6,.8,-.2,1.1)),
 ('哦，|原来我也是别人的隔壁。',.99,.1,2.35,(1.,-.4,.6,-.2,-1.6)),
]
# Pipe is only a subtitle boundary.
voices={}
def read(i,line,speed):
    role='matcha' if i==13 else 'melo'
    key=hashlib.sha256(str((line,role,speed)).encode()).hexdigest()[:18]
    cache=base/(key+'.npy')
    if not cache.exists():
        if role not in voices: voices[role]=engine(role)
        a=voices[role].generate(line,speed=speed)
        np.save(cache,prep(np.asarray(a.samples),a.sample_rate))
    return np.load(cache)
def color(x,profile,i):
    snd=pm.Sound(x,sampling_frequency=sr)
    m=call(snd,'To Manipulation',.01,98,475)
    pitch=call(m,'Extract pitch tier')
    n=call(pitch,'Get number of points')
    shift=-1.4 if i!=13 else -.3
    pts=[]
    for j in range(1,n+1):
        t=call(pitch,'Get time from index',j)
        f=call(pitch,'Get value at index',j)
        a=t/snd.duration
        delta=np.interp(a,[0,.23,.52,.78,1],profile)
        # Preserve lexical tones while shaping the slower phrase contour.
        hz=f*2**((shift+delta)/12)
        pts.append((t,hz))
    call(pitch,'Remove points between',0,snd.duration)
    for t,hz in pts:call(pitch,'Add point',t,hz)
    call([pitch,m],'Replace pitch tier')
    y=call(m,'Get resynthesis (overlap-add)').values[0].copy()
    tt=np.linspace(0,1,len(y))
    gain=np.interp(tt,[0,.26,.48,.76,.93,1],[.98,1.04,.95,1.1,1,.86])
    y*=gain
    return y*min(.096/np.sqrt(np.mean(y*y)),.79/max(abs(y)))
def boundary(x,frac):
    hop=441
    env=(x[:len(x)//hop*hop].reshape(-1,hop)**2).mean(axis=1)
    p=np.arange(len(env))/len(env)
    score=np.convolve(env,np.ones(5)/5,'same')/np.mean(env)+6*(p-frac)**2
    score[abs(p-frac)>.12]=1e3
    return np.argmin(score)*.01
blocks=[]
edl=[]
for i,(line,speed,lead,tail,profile) in enumerate(takes):
    raw=read(i,line.replace('|',''),speed)
    y=color(raw,profile,i)
    parts=line.split('|')
    boundaries=[0]
    if len(parts)>1:
        boundaries.append(boundary(y,len(parts[0])/(len(line)-1)))
    boundaries.append(len(y)/sr)
    n=int(np.ceil((lead+len(y)/sr+tail)*30))
    buf=np.zeros(n*1470,'f')
    start=round(sr*lead)
    buf[start:start+len(y)]=y
    blocks.append(buf)
    edl.append(dict(frames=n,cues=[[s,lead+boundaries[j],lead+boundaries[j+1]] for j,s in enumerate(parts)]))
    print(i,n,round(len(y)/sr,2),flush=True)
(base/'edit.json').write_text(json.dumps(edl,ensure_ascii=False),'utf8')
np.save(base/'voice.npy',np.concatenate(blocks))
print(sum(i['frames'] for i in edl)/30)

