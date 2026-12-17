"""Mix both Kokoro voices with a 100 BPM instrumental bed, keeping the video streams intact."""
from dub import np, cmd, dest, Path

RATE = 44100
BEAT = 0.6
OUT = dest / 'beat'
OUT.mkdir(exist_ok=True)


def rms(x):
    return np.sqrt(np.mean(x*x))


def music(n):
    bed = np.zeros(n)
    rng = np.random.default_rng(26)
    notes = [261.63,329.63,392,493.88,523.25,392,329.63,293.66]
    tau = 2*np.pi
    for i in range(int(n/(RATE*BEAT))+1):
        start = round(i*RATE*BEAT)
        part = bed[start:start+round(RATE*BEAT)]
        t = np.arange(len(part))/RATE
        fade = np.clip((BEAT-t)*60,0,1)
        f = notes[i%8]
        # The original eight-note pattern, with a soft attack and alternating accents.
        part += (.28 if i%2==0 else .21)*np.minimum(1,t*85)*np.exp(-7*t)*fade*(
            np.sin(tau*f*t)+.19*np.sin(2*tau*f*t))
        if i%2==0 or i%8==7:
            part += .84*np.minimum(1,500*t)*np.exp(-20*t)*np.sin(tau*(59*t+2.3*(1-np.exp(-43*t))))
        else:
            noise = rng.standard_normal(len(t))
            part += (.105*noise+.12*np.sin(tau*190*t))*np.minimum(1,700*t)*np.exp(-39*t)
        if i%2==0:
            bass=[65.41,98,110,87.31][(i//2)%4]
            part += .245*np.minimum(1,15*t)*np.exp(-4*t)*fade*(
                np.sin(tau*bass*t)+.37*np.sin(tau*2*bass*t))
        off = t-.305
        hat = np.diff(rng.standard_normal(len(t)+1))
        part += .044*hat*np.exp(-65*np.maximum(off,0))*(off>0)
    bed *= np.minimum(1,np.arange(n)/(.02*RATE))*np.minimum(1,np.arange(n)[::-1]/(.75*RATE))
    return bed/rms(bed)


def mix(voice,bed):
    # Average speech in 10 ms blocks, then look ahead before each phrase.
    hop=RATE//100
    blocks=np.pad(voice,(0,-len(voice)%hop)).reshape(-1,hop)
    active=(np.sqrt(np.mean(blocks**2,axis=1))>.012).astype(float)
    hold=np.lib.stride_tricks.sliding_window_view(np.pad(active,(18,6)),25).max(axis=1)
    smooth=np.convolve(hold,np.ones(13)/13,mode='same')
    gain=np.interp(np.arange(len(voice)),np.arange(len(smooth))*hop,smooth)
    backing=bed*rms(voice)*10**((-10.5-5*gain)/20)
    return (voice+backing).astype('<f4'),20*np.log10(rms(backing)/rms(voice))


def decode(f):
    return np.frombuffer(cmd(['-i',str(f),'-map','0:a:0','-ac','1','-ar',str(RATE),'-f','f32le','-']),dtype='<f4')


def vhash(f):
    return cmd(['-i',str(f),'-map','0:v:0','-c:v','copy','-f','hash','-'])


for name in ('xiaoxiao','yunxi'):
    for prefix in ('','002-','003-'):
        source=dest/(prefix+name+('.mp4' if prefix else '.mp3'))
        target=OUT/source.name
        dry=decode(source)
        mixed,relative=mix(dry,music(len(dry)))
        args=['-f','f32le','-ar',str(RATE),'-ac','1','-i','pipe:0']
        if prefix:
            args += ['-i',str(source),'-map','1:v:0','-map','0:a:0','-c:v','copy','-c:a','aac','-movflags','+faststart']
        cmd(args+['-af','alimiter=limit=0.86:attack=5:release=70:level=false:latency=true','-b:a','160k',str(target)],mixed.tobytes())
        if prefix:
            assert vhash(source)==vhash(target)
        wet=decode(target)
        assert abs(len(wet)-len(dry))<RATE*.06
        assert .02<rms(wet)<.32 and abs(wet).max()<1.0
        m=min(len(wet),len(dry))
        corr=np.dot(dry[:m],wet[:m])/(m*rms(dry[:m])*rms(wet[:m]))
        assert .85<corr<.9999, corr
        print(target.name,round(len(wet)/RATE,2),'sec, music relative dB',round(relative,1),'peak',round(abs(wet).max(),3),'aligned',round(float(corr),3),flush=True)
