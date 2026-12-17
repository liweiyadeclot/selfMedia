"""Shape the first complaint as one phrase, using V7's Mandarin stem.

Install praat-parselmouth in work/queue-v8/lib before running this script.
"""
from dub import np, Path
import sys
import wave
sys.path.insert(0, "work/queue-v8/lib")
import parselmouth as pm
from parselmouth.praat import call

assets = Path("remotion-queue/public")
with wave.open(str(assets/"bestie-v7.wav")) as f:
    params = f.getparams()
    assert params[:3] == (1, 2, 44100)
    original = np.frombuffer(f.readframes(params.nframes), dtype="<i2")

def at(ms):
    return round(ms * 44.1)

def ramp(n):
    return .5 - .5*np.cos(np.linspace(0, np.pi, n))

# Shape the two adjacent fourth tones in one pitch tier. Keep the vocal
# tract resonances and the unvoiced burst of the aspirated k intact.
start = 8800
source = original[at(start):at(9430)].astype(float)
snd = pm.Sound(source/32768, 44100)
man = call(snd,"To Manipulation",.005,130,450)
tier = call(man, "Extract pitch tier")
call(tier,"Remove points between",.05,.6)
curve = [(8872,218),(8895,212),(8930,205),(8965,195),(9000,191),
         (9116,234),(9130,233),(9150,228),(9175,218),(9200,198),
         (9225,183),(9255,176)]
for ms,hz in curve:
    call(tier,"Add point",(ms-start)/1000,hz)
call([tier,man],"Replace pitch tier")
shaped = call(man,"Get resynthesis (overlap-add)").values[0]*32768
local = np.arange(len(source))/44.1+start
join = np.interp(local,[8850,8861,8985,9005,9110,9117,9255,9270],[0,1,1,0,0,1,1,0])
level = np.interp(local,[8850,8878,8955,8990,9060,9115,9145,9190,9250],
                  [1,1.03,1.21,1,1,1,.88,.98,1])
part = source*(1-join)+shaped*join*level
# Carry the vowel of bi directly into the short k closure, bypassing
# the original phrase-final decay. Let the breath fall after kuai.
cut = at(8960-start)
delta = at(80)
fade = at(15)
part[cut:cut+fade] *= 1-ramp(fade)
tail = part[cut+delta:].copy()
tail[:fade] *= ramp(fade)
tail[-at(10):] *= 1-ramp(at(10))
part[cut+fade:] = 0
part[cut:cut+len(tail)] += tail
part[-at(18):] = source[-at(18):]*ramp(at(18))
assert np.abs(part).max()<32767
result=original.copy()
result[at(start):at(9430)] = np.rint(part).astype("<i2")
assert np.array_equal(result[:at(8850)],original[:at(8850)])
assert np.array_equal(result[at(9430):],original[at(9430):])
with wave.open(str(assets/"bestie-v8.wav"),"wb") as f:
    f.setparams(params)
    f.writeframes(result.tobytes())
