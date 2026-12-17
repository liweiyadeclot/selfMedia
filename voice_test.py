"""Render two independent Mandarin voices, keeping the original video and timing."""
from dub import so, lab, np, cmd, samples, scripts, timeline, Path, synth
import wave

out = Path("output/voice-test")
out.mkdir(exist_ok=True)
rate = 44100


def engine(name):
    p = lab / name
    common = dict(lexicon=str(p / 'lexicon.txt'), tokens=str(p / 'tokens.txt'))
    if name == 'melo':
        acoustic = so.OfflineTtsVitsModelConfig(model=str(p / 'model.onnx'),
                                               noise_scale=.55, noise_scale_w=.55, **common)
        model = so.OfflineTtsModelConfig(vits=acoustic, num_threads=4)
    else:
        acoustic = so.OfflineTtsMatchaModelConfig(acoustic_model=str(p / 'model-steps-3.onnx'),
                                                   vocoder=str(p / 'vocos-22khz-univ.onnx'), **common)
        model = so.OfflineTtsModelConfig(matcha=acoustic, num_threads=4)
    config = so.OfflineTtsConfig(model=model, max_num_sentences=1, silence_scale=.4)
    assert config.validate()
    return so.OfflineTts(config)


def prep(x, sr):
    if sr != rate:
        x = np.frombuffer(cmd(['-f','f32le','-ar',str(sr),'-i','pipe:0','-ar',str(rate),
                               '-f','f32le','pipe:1'],samples(x)), '<f4')
    x = np.array(x, dtype=np.float32)
    assert np.all(np.isfinite(x)) and abs(x).max() > .01
    ids = np.flatnonzero(abs(x) > .006*abs(x).max())
    x = x[max(0, ids[0]-1700):ids[-1]+4300]
    x[:250] *= np.linspace(0,1,250)
    x[-400:] *= np.linspace(1,0,400)
    return x * min(.091/np.mean(x*x)**.5, .85/abs(x).max())


def wav(name, data):
    with wave.open(str(out / (name+'.wav')), 'wb') as f:
        f.setparams((1,2,rate,0,'NONE','not compressed'))
        f.writeframes((data*32767).astype('<i2').tobytes())


def vhash(path):
    return cmd(['-i',str(path),'-map','0:v:0','-c','copy','-f','hash','-'])


def produce(name):
    tts = engine(name)
    takes = []
    for k, scenes in enumerate(scripts):
        track = []
        for i, line in enumerate(scenes):
            span = round(timeline[k][i]*rate/20)
            def speak(speed):
                a = tts.generate(line[3], speed=speed)
                return prep(np.asarray(a.samples), a.sample_rate)
            x = speak(1.)
            if k == 0 and i in (0,5):
                takes.append(x)
                print(name,i,round(len(x)/rate,2),flush=True)
            if len(x)>span-.2*rate:
                x=speak(len(x)/(span-.4*rate))
            assert rate<len(x)<span, (name,k,i,len(x),span)
            buf=np.zeros(span,'f')
            offset=min(round(.2*rate),(span-len(x))//2)
            buf[offset:offset+len(x)]=x
            track.append(buf)
        audio=np.concatenate(track)
        orig=Path('output')/f'00{k+2}.mp4'
        target=out/f'00{k+2}-{name}.mp4'
        cmd(['-i',str(orig),'-f','f32le','-ar',str(rate),'-ac','1','-i','pipe:0',
             '-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k',
             '-movflags','+faststart',str(target)],samples(audio))
        assert vhash(orig)==vhash(target)
        decoded=np.frombuffer(cmd(['-i',str(target),'-map','0:a:0','-ar',str(rate),'-f','f32le','pipe:1']),'<f4')
        assert abs(len(decoded)-len(audio))<rate*.06
        assert abs(decoded).max()<1.
        pos=0
        for block in track:
            part=decoded[pos:pos+len(block)]
            assert np.sqrt(np.mean(part*part))>.008
            pos+=len(block)
        print(target,len(audio)/rate,'peak',abs(decoded).max(),flush=True)
    clip=np.concatenate([takes[0],np.zeros(rate//2),takes[1]])
    wav(name,clip)
    return clip


if __name__=='__main__':
    former=np.concatenate([prep(synth(47,scripts[0][0][3]),24000),np.zeros(rate//2),
                           prep(synth(47,scripts[0][5][3]),24000)])
    a=produce('melo')
    b=produce('matcha')
    gap=np.zeros(rate)
    comparison=np.concatenate([former,gap,a,gap,b])
    print('starts',0,1+len(former)/rate,2+(len(former)+len(a))/rate)
    wav('compare',comparison)

