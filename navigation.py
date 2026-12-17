"""From code-human run python navigation.py, then render src/navigation.tsx."""
import dub
from dub import Path, json, np, cmd, samples, so
import sys, os, hashlib, re

public=Path('remotion-queue/public')
v2='--v2' in sys.argv
dest=Path('output/navigation-v2' if v2 else 'output/navigation')
dest.mkdir(exist_ok=True,parents=True)
work=Path('work/navigation-v2' if v2 else 'work/navigation')
work.mkdir(exist_ok=True,parents=True)
# Bar marks caption pages only. Each line is a complete spoken thought.
lines=[
 '导航说，|过桥能省十分钟。',
 '我一上桥，|怎么全城都在这儿？',
 '我写了段代码，|让一百辆车同时出发。',
 '去同一个地方，|就两条路。',
 '走外环，|咱们假设一直是二十分钟。',
 '过桥呢，|空着只要十分钟。',
 '可每多五辆车，|桥上所有人都得多花一分钟。',
 '要是大家同时看导航，|全选了这座桥呢？',
 '好嘛，|十分钟变成了三十分钟。',
 '那就对半分呗！|这下两边都是二十分钟。',
 '可我把所有分法都试了一遍，|发现还能更快。',
 '只让二十五辆车上桥，|他们十五分钟就到了。',
 '剩下的人走外环，|平均下来，|每辆车只要十八分四十五秒。',
 '可要是我在外环，|看着桥上这么空……',
 '你猜，|我还忍得住吗？'
]
if v2:
    approved=Path('output/navigation/导航篇-文案V2.md').read_text('utf8').split('## 旁白')[1].split('## 画面提示')[0]
    paragraphs=[p.strip() for p in approved.splitlines() if p.strip()]
    assert len(paragraphs)==15
    lines=[re.sub(r'(?<=[，。？])(?=.)','|',p) for p in paragraphs]
    lines[8]=lines[8].replace('车越多，|开得越慢。','车越多，开得越慢。')
    lines[9]=lines[9].replace('路堵成','路|堵成')
    lines[10]=lines[10].replace('倒回去，|再跑一次。','倒回去，再跑一次。').replace('这回，|','这回，')
    lines[14]=paragraphs[14]
    assert ''.join(lines).replace('|','')==''.join(paragraphs)
plain=[s.replace('|','') for s in lines]
table=[]
for n in range(101):
    bridge=600+12*n
    ring=1200
    table.append(dict(n=n,bridge=bridge,ring=ring,avg=(bridge*n+ring*(100-n))/100))
best=min(table,key=lambda r:r['avg'])
assert best['n']==25 and best['avg']==1125 and table[100]['avg']==1800 and table[50]['avg']==1200
print('Optimum',best,'solo change',table[26],flush=True)
(dest/'routes.csv').write_text('过桥车辆,外环车辆,过桥用时秒,外环用时秒,平均用时秒\n'+
    ''.join(f"{r['n']},{100-r['n']},{r['bridge']},1200,{r['avg']:.2f}\n" for r in table),'utf-8-sig')
sr=44100
def wav(mp3):
    return np.frombuffer(cmd(['-i',str(mp3),'-ar',str(sr),'-ac','1','-f','f32le','pipe:1']),'<f4').copy()
def normalize(v):
    return v*min(.84/max(abs(v)),.095/np.sqrt(np.mean(v*v)))
def extract_pages(text,token_starts):
    pages=[]
    j=0
    for part in text.split('|'):
        t=part.rstrip('。，')
        pages.append(dict(text=t,at=token_starts[j:j+len(t)]))
        j+=len(part)
    return pages
def online():
    from minimax_voice import narrate
    clip=narrate(''.join(plain),dest/'speech')
    if v2:
        import shutil
        shutil.copyfile(clip,dest/'navigation-voice.mp3')
    speech=normalize(wav(clip))
    tokens=json.loads((clip.parent/'captions.json').read_text('utf8'))
    assert ''.join(t['text'] for t in tokens)==''.join(plain)
    voice=np.pad(speech,(1470*6,1470*73))
    scenes=[]
    ix=0
    for i,s in enumerate(lines):
        starts=[round((w['startMs']+200)*.03) for w in tokens[ix:ix+len(plain[i])]]
        ix+=len(plain[i])
        scenes.append(dict(start=starts[0] if i else 0,pages=extract_pages(s,starts)))
    return scenes,voice
def offline():
    root=dub.root
    model=so.OfflineTtsKokoroModelConfig(model=str(root/'model.onnx'),voices=str(root/'voices.bin'),
         tokens=str(root/'tokens.txt'),lexicon=str(root/'lexicon-zh.txt'))
    conf=so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=model,num_threads=4,debug=False),max_num_sentences=1,silence_scale=.27)
    assert conf.validate()
    dub.engine=so.OfflineTts(conf)
    track=[];scenes=[];frame=0
    for i,s in enumerate(lines):
        rate=[1.04,1.04,1.10,1.06,1.09,1.04,1.1,1.07,1.02,1.09,1.09,1.07,1.05,1.01,.98][i]
        raw=dub.synth(47,plain[i],rate)
        v=np.frombuffer(cmd(['-f','f32le','-ar','24000','-ac','1','-i','pipe:0','-af','highpass=f=72,equalizer=f=3200:t=q:w=1:g=1.2','-ar','44100','-f','f32le','pipe:1'],samples(raw)),'<f4').copy()
        lead=6 if i==0 else 3 if i in [8,14] else 1
        tail=[5,8,3,4,3,4,4,12,7,6,6,3,9,12,74][i]
        # Weight character timing by activity and anchor caption breaks to speech valleys.
        blocks=v[:len(v)//441*441].reshape(-1,441)
        db=np.sqrt((blocks**2).mean(axis=1))
        mass=np.cumsum(.16+np.minimum(db/.035,1.0))
        weights=[.48 if ch in '，。？！…' else 1 for ch in plain[i]]
        times=[int(np.searchsorted(mass,mass[-1]*sum(weights[:k])/sum(weights))) for k in range(len(weights))]
        starts=[frame+lead+round(t*.3) for t in times]
        scenes.append(dict(start=frame,pages=extract_pages(s,starts)))
        size=int(np.ceil(len(v)/1470))+lead+tail
        track.append(np.pad(normalize(v),(lead*1470,(size-lead)*1470-len(v))))
        print(i,round(frame/30,2),round(len(v)/sr,2),s,flush=True)
        frame+=size
    return scenes,np.concatenate(track)
if __name__=='__main__':
    mode='local' if '--local' in sys.argv else 'bestie'
    scenes,voice=online() if mode=='bestie' else offline()
    voice=np.pad(voice,(0,(-len(voice))%1470))
    total=len(voice)//1470
    timing=dict(scenes=scenes,table=table,best=best,frames=total,mode=mode)
    print('Total',total,total/30)
    np.save(work/'voice.npy',voice)
    (work/'edit.json').write_text(json.dumps(timing,ensure_ascii=False),'utf8')
    (dest/'旁白.txt').write_text('\n'.join(plain),'utf8')
