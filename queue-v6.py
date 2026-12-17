"""Tighten the first queue complaint without retiming later scenes."""
import array
import math
from pathlib import Path
import wave

public = Path(__file__).parent / 'remotion-queue' / 'public'
with wave.open(str(public / 'bestie.wav')) as source:
    params = source.getparams()
    assert (params.nchannels, params.sampwidth, params.framerate) == (1, 2, 44100)
    voice = array.array('h', source.readframes(params.nframes))

def sample(ms):
    return round(ms * params.framerate / 1000)

edited = voice[:]
shift = sample(80)
fade = sample(10)
for center_ms, before, after in [(8010, 0, -shift), (9037, -shift, shift), (9470, shift, 0)]:
    center = sample(center_ms)
    start, end = center - fade, center + fade
    # Crossfade only the low-level room tone, clear of the consonant attacks.
    for offset in (before, after):
        assert max(map(abs, voice[start+offset:end+offset])) < 360
    for j in range(start, end):
        mix = (1 - math.cos(math.pi * (j - start) / (end - start - 1))) / 2
        edited[j] = round(voice[j+before] * (1-mix) + voice[j+after] * mix)
    if after:
        stop = sample(9037 if after < 0 else 9470) - fade
        edited[end:stop] = voice[end+after:stop+after]

assert len(edited) == len(voice)
assert edited[sample(8220):sample(9010)] == voice[sample(8140):sample(8930)]
assert edited[sample(9050):sample(9270)] == voice[sample(9130):sample(9350)]
with wave.open(str(public / 'bestie-v6.wav'), 'wb') as target:
    target.setparams(params)
    target.writeframes(edited.tobytes())
