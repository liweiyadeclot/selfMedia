"""Build an edit list from native speech, with separate voices for inner monologue and narration."""
from voice_test import engine, prep
from dub import Path, np, json, hashlib
base=Path('work/queue-v3')
base.mkdir(exist_ok=True)
story=json.loads(Path('queue-v3.json').read_text('utf8'))
sr=44100
voices={}
def say(s,rate,actor):
    key=(actor,s,rate)
    cache=base/(hashlib.sha256(str(key).encode()).hexdigest()[:20]+'.npy')
    if not cache.exists():
        if actor not in voices:
            voices[actor]=engine(actor)
        a=voices[actor].generate(s,speed=rate)
        x=prep(np.asarray(a.samples),a.sample_rate)
        np.save(cache,x)
    return np.load(cache)
mix=[]
edl=[]
for i,(words,speeds,tail) in enumerate(story):
    actor='melo' if i in (3,13) else 'matcha'
    lead={0:.12,3:.52,6:.28,12:.23,13:.28,14:.32}.get(i,.065)
    pause={0:.12,1:.26,4:.14,5:.28,8:.18,9:.13,10:.21,11:.37}.get(i,.12)
    track=[np.zeros(round(lead*sr),'f')]
    cues=[]
    for j,(s,speed) in enumerate(zip(words,speeds)):
        x=say(s,speed,actor).copy()
        if i==13:
            # A small pitch lift differentiates the shopper at the right.
            x=np.interp(np.arange(0,len(x),1.047), np.arange(len(x)),x)
        if j:track.append(np.zeros(round(pause*sr),'f'))
        start=sum(map(len,track))/sr
        cues.append([s,start,start+len(x)/sr])
        track.append(x*(1.06 if i in (3,8,10,11,13) else 1.0))
    track=np.concatenate(track)
    n=int(np.ceil((len(track)/sr+tail)*30))
    mix.append(np.pad(track,(0,n*1470-len(track))))
    edl.append(dict(frames=n,cues=cues,role=actor))
    print(i,actor,round(n/30,2),[round((e-a),2) for _,a,e in cues],flush=True)
(base/'edit.json').write_text(json.dumps(edl,ensure_ascii=False),'utf8')
np.save(base/'voice.npy',np.concatenate(mix).astype('f'))
print('Total seconds',sum(e['frames'] for e in edl)/30)

