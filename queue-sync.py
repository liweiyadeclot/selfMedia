"""Turn the approved one-take speech into a 30fps edit list. No API calls."""
from dub import Path, json, np, cmd
from itertools import accumulate

p = Path("output/queue-v5/speech")
work = Path("work/queue-v5")
work.mkdir(exist_ok=True,parents=True)
lines = json.loads(Path('queue-bestie.json').read_text('utf8'))
tokens=json.loads((p/'captions.json').read_text('utf8'))
audio=np.frombuffer(cmd(['-i',str(p/'queue-preview.mp3'),'-ac','1','-ar','44100','-f','f32le','pipe:1']),'<f4').copy()
assert all(x['startMs']<=y['startMs'] for x,y in zip(tokens,tokens[1:]))
assert abs(len(audio)/44.1-tokens[-1]['endMs'])<700
lead=6
offset=lead*1000//30
# Subtitle breakpoints respect the narration and the two probability reveals.
edl=[]
pages=[]
idx=0
for i,line in enumerate(lines):
    line=line.replace('(chuckle)','')
    section=tokens[idx:idx+len(line)]
    assert ''.join(w['text'] for w in section)==line
    idx+=len(line)
    start=round((section[0]['startMs']+offset)*.03) if i else 0
    edl.append(dict(start=start,cues=[],role='Warm_Bestie'))
    group=[]
    for j,word in enumerate(section):
        unit=word['text']
        for k in ('startMs','endMs','timestampMs'):
            if word[k]!=None:word[k]+=offset
        group.append(word)
        if unit in '，。！？' and (len(group)>4 or j==len(section)-1):
            edl[-1]['cues'].append([''.join(x['text'] for x in group),group[0]['startMs']/1000-start/30,word['endMs']/1000-start/30])
            pages.append(dict(scene=i,words=group,at=group[0]['startMs']))
            group=[]
assert idx==len(tokens)
duration=int(np.ceil(len(audio)/1470))+lead+76
for e,n in zip(edl,edl[1:]+[{'start':duration}]):
    e['frames']=n['start']-e['start']
    assert e['frames']>12
audio*=min(.83/max(abs(audio)),.091/np.sqrt(np.mean(audio**2)))
voice=np.pad(audio,(1470*lead,1470*(duration-lead)-len(audio)))
np.save(work/'voice.npy',voice)
(work/'edit.json').write_text(json.dumps(edl,ensure_ascii=False),'utf8')
Path('remotion-queue/src/timing.json').write_text(json.dumps(dict(pages=pages,scenes=edl,frames=duration),ensure_ascii=False),'utf8')
print('frames',duration,'pages',len(pages),'longest line',max(len(p['words']) for p in pages))

