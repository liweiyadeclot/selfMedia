from voice_test import engine, prep
from dub import Path, np, cmd, samples, json, hashlib
import sys

def soundtrack(name):
    data=json.loads(Path('queue-story.json').read_text('utf8'))
    path=Path('work/queue-v2')
    path.mkdir(exist_ok=True)
    speaker=engine(name)
    mix=[]
    timing=[]
    for i,(line,_,__,gap) in enumerate(data):
        cache=path/(name+'-'+hashlib.sha256(line.encode()).hexdigest()[:14]+'.npy')
        if not cache.exists():
            a=speaker.generate(line,speed=1.0)
            np.save(cache,prep(np.asarray(a.samples),a.sample_rate))
        arr=np.load(cache)
        count=int(np.ceil((.09+len(arr)/44100+gap)*30))
        block=np.zeros(count*1470,'f')
        block[3969:3969+len(arr)]=arr
        timing.append(count)
        mix.append(block)
    (path/'frames.json').write_text(json.dumps(timing))
    x=np.concatenate(mix)
    starts=np.cumsum([0]+timing)*1470
    # A brief paper shuffle when the three queues become a printed receipt.
    rng=np.random.default_rng(5)
    for i in [0,3,4,6,8,9,10,11]:
        t=np.arange(7000)/44100
        pos=starts[i]
        noise=np.convolve(rng.normal(size=len(t)),np.hanning(20)/10,mode='same')
        x[pos:pos+len(t)]+=(.02*noise+.032*np.sin(6.28*(85*t+1.5*(1-np.exp(-44*t)))))*np.exp(-31*t)*np.minimum(t*180,1)
    assert abs(x).max()<.99
    cmd(['-f','f32le','-ar','44100','-ac','1','-i','pipe:0','-af','loudnorm=I=-16:TP=-2:LRA=6','-ar','44100','-c:a','pcm_s16le',str(path/'story.wav')],samples(x))
    print(timing,sum(timing)/30)
if __name__=='__main__':
    soundtrack(sys.argv[1] if len(sys.argv)>1 else 'melo')

