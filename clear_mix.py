"""Rebuild the original Kokoro cuts from lossless speech with a quiet, unpitched rhythm."""
from dub import SR, cmd, dest, np, samples, scripts, synth, timeline, voices

OUT = dest / 'clear'
OUT.mkdir(exist_ok=True)
RAW = ['-f','f32le','-ar',str(SR),'-ac','1']
EQ = ('highpass=f=80,equalizer=f=340:t=q:w=0.85:g=-2.3,'
      'equalizer=f=2900:t=q:w=0.8:g=3.2,'
      'alimiter=limit=0.83:attack=5:release=60:level=false:latency=true')


def rms(x):
    return np.sqrt(np.mean(x*x))


def speech(sid,k):
    parts=[]
    for i,(_,_,_,line) in enumerate(scripts[k]):
        x=synth(sid,line)
        block=np.zeros(round(timeline[k][i]*SR/20),np.float32)
        offset=int(.22*SR)
        assert len(x)+offset<len(block)
        block[offset:offset+len(x)]=x*min(.132/rms(x),.96/np.max(abs(x)))
        parts.append(block)
    filtered=cmd([*RAW,'-i','pipe:0','-af',EQ,*RAW,'pipe:1'],samples(np.concatenate(parts)))
    voice=np.frombuffer(filtered,dtype='<f4')
    assert len(voice)==sum(map(len,parts))
    return voice


def pulse(n):
    # No pitched melody, resonant bells or speech-driven gain changes.
    beat=np.zeros(n)
    rng=np.random.default_rng(43)
    for i,start in enumerate(range(0,n,round(.6*SR))):
        if start>n-.23*SR:
            break
        t=np.arange(round(.18*SR))/SR
        if i%2==0:
            shape=np.sin(2*np.pi*(62*t+1.4*(1-np.exp(-42*t))))
            sound=shape*(1-np.exp(-220*t))*np.exp(-27*t)
        else:
            noise=np.convolve(rng.normal(size=len(t)),np.hanning(23)/14,mode='same')
            sound=.78*noise*(1-np.exp(-180*t))*np.exp(-34*t)
        beat[start:start+len(t)]=sound*np.minimum(1,(.18-t)*90)
    beat*=np.minimum(1,np.arange(n)[::-1]/(.6*SR))
    return beat/rms(beat)


def identity(path):
    return cmd(['-i',str(path),'-map','0:v:0','-c','copy','-f','hash','-'])


def render(sid,k):
    name=voices[sid]
    orig=dest/f'00{k+2}-{name}.mp4'
    output=OUT/orig.name
    voice=speech(sid,k)
    bg=pulse(len(voice))*rms(voice)*10**(-22/20)
    mixed=voice+bg
    assert max(abs(mixed))<.97
    cmd([*RAW,'-i','pipe:0','-i',str(orig),'-map','1:v:0','-map','0:a:0',
         '-c:v','copy','-c:a','aac','-ar','48000','-b:a','160k','-movflags','+faststart',str(output)],samples(mixed))
    assert identity(orig)==identity(output)
    dec=np.frombuffer(cmd(['-i',str(output),'-map','0:a:0',*RAW,'pipe:1']),dtype='<f4')
    n=min(len(dec),len(voice))
    assert abs(len(dec)-len(voice))<.05*SR
    assert abs(dec).max()<1 and np.corrcoef(dec[:n],voice[:n])[0,1]>.98
    for start,end in zip(np.cumsum([0]+timeline[k][:-1]),np.cumsum(timeline[k])):
        assert rms(dec[start*SR//20:end*SR//20])>.02
    print(output,'peak',round(float(abs(dec).max()),3),'duration',round(n/SR,2),'bed dB',round(20*np.log10(rms(bg)/rms(voice)),2))
    if k==0:
        for suffix,x in [('dry',voice),('pulse',mixed)]:
            cmd([*RAW,'-i','pipe:0','-c:a','pcm_s16le',str(OUT/f'{name}-{suffix}.wav')],samples(x[:sum(timeline[k][:2])*SR//20]))


if __name__=='__main__':
    for sid in (47,50):
        for k in range(2):
            render(sid,k)

