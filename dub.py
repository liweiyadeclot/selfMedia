"""Kokoro Mandarin narration for the two original local cuts. Run from code-human."""
from pathlib import Path
import os
import sys
import subprocess as sp
import json
import hashlib

lab = Path('work/voice-lab')
sys.path.insert(0, str(lab/'lib'))
import numpy as np
import sherpa_onnx as so

root = lab/'kokoro-multi-lang-v1_0'
ff = os.getenv('FFMPEG') or str(next((Path(os.environ['TEMP'])/'code-human-render/imageio_ffmpeg/binaries').glob('ffmpeg*.exe')))
dest = Path('output/kokoro')
dest.mkdir(exist_ok=True)
SR = 24000
voices = {45:'xiaobei',46:'xiaoni',47:'xiaoxiao',48:'xiaoyi',49:'yunjian',50:'yunxi',51:'yunxia',52:'yunyang'}
timeline = [[101,108,128,121,129,139,130,95],[143,154,106,142,131,117,143,141,155]]
scripts = json.loads(sp.check_output(['node','-p',"JSON.stringify(require('./video.js'))"]).decode())

def cmd(args, data=None):
    return sp.run([ff,'-nostdin','-loglevel','error','-y',*args], input=data,stdout=sp.PIPE,check=True).stdout

def samples(x):
    return np.asarray(x,dtype='<f4').tobytes()

def encode(x, filename):
    cmd(['-f','f32le','-ar',str(SR),'-ac','1','-i','pipe:0','-af','highpass=f=68,loudnorm=I=-16:TP=-2:LRA=7','-ar','44100','-b:a','160k',str(filename)],samples(x))

def trim(x):
    active=np.flatnonzero(np.abs(x)>max(0.001,abs(x).max()*.009))
    if len(active)<200:
        raise ValueError('No usable speech')
    x=x[max(active[0]-960,0):active[-1]+2400].copy()
    x[:180]*=np.linspace(0,1,180)
    x[-240:]*=np.linspace(1,0,240)
    return x

def synth(sid,line,rate=1.0):
    key=hashlib.sha256(f'{sid}/{line}/{rate:.3f}'.encode()).hexdigest()[:20]
    cache=lab/(key+'.npy')
    if cache.exists():
        return np.load(cache)
    speech=engine.generate(line,sid=sid,speed=rate)
    assert speech.sample_rate==SR
    x=trim(np.asarray(speech.samples,dtype='float32'))
    np.save(cache,x)
    return x

def fit(sid,line,duration):
    x=synth(sid,line)
    goal=duration-.45
    ratio=len(x)/SR/goal
    if abs(ratio-1)>.075:
        x=synth(sid,line,float(np.clip(ratio,.91,1.23)))
    ratio=len(x)/SR/goal
    if ratio>1.01:
        x=np.frombuffer(cmd(['-f','f32le','-ar',str(SR),'-ac','1','-i','pipe:0','-af',f'atempo={ratio*1.012:.6f}','-f','f32le','pipe:1'],samples(x)),dtype='<f4')
    target=np.zeros(round(duration*SR),'f')
    start=min(round(.22*SR),(len(target)-len(x))//2)
    assert start>=0 and len(x)>SR, (line,start,len(x))
    rms=np.sqrt(np.mean(x*x))
    target[start:start+len(x)]=x*min(.10/max(rms,.0001),.94/abs(x).max())
    return target

def make(sid):
    name=voices[sid]
    for k,ss in enumerate(scripts):
        track=[]
        for i,s in enumerate(ss):
            buf=fit(sid,s[3],timeline[k][i]/20)
            track.append(buf)
        original=Path('output')/f'00{k+2}.mp4'
        sound=lab/f'{k}-{name}.m4a'
        encode(np.concatenate(track),sound)
        movie=dest/f'00{k+2}-{name}.mp4'
        cmd(['-i',str(original),'-i',str(sound),'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',str(movie)])
        hashes=[cmd(['-i',str(f),'-map','0:v:0','-c:v','copy','-f','hash','-']) for f in (original,movie)]
        assert hashes[0]==hashes[1]
        decoded=np.frombuffer(cmd(['-i',str(movie),'-map','0:a:0','-ac','1','-ar',str(SR),'-f','f32le','-']),dtype='<f4')
        assert abs(len(decoded)/SR-sum(timeline[k])/20)<.13
        ix=0
        for buf in track:
            assert np.mean(decoded[ix:ix+len(buf)]**2)>.0001
            ix+=len(buf)
        print(movie,round(len(decoded)/SR,3),'matched video, decoded non-silent audio per scene',flush=True)

if __name__=='__main__':
    model=so.OfflineTtsKokoroModelConfig(model=str(root/'model.onnx'),voices=str(root/'voices.bin'),
          tokens=str(root/'tokens.txt'),lexicon=str(root/'lexicon-zh.txt'))
    conf=so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=model,num_threads=4,debug=False),max_num_sentences=1,silence_scale=.35)
    assert conf.validate()
    engine=so.OfflineTts(conf)
    ids=list(map(int,sys.argv[1:])) or [47,50]
    for sid in ids:
        line1=synth(sid,scripts[0][0][3])
        line2=synth(sid,scripts[0][5][3])
        print(voices[sid],round(len(line1)/SR,2),round(len(line2)/SR,2),flush=True)
        encode(np.concatenate([line1,np.zeros(SR//2),line2]),dest/(voices[sid]+'.mp3'))
    for sid in ids: make(sid)
