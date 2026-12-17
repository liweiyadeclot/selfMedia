"""Build the Monte Carlo animation data and the extended V6 narration."""
import json
import random
import wave
from pathlib import Path
from itertools import accumulate

root = Path(__file__).parent
project = root / "remotion-queue"
source = project / "src"
assets = project / "public"
edit = json.loads((source / "timing.json").read_text("utf8"))
cut = edit["scenes"][6]["start"]
duration = 177
randomizer = random.Random(20261213)
stats = [[0, 0, 0]]
rounds = []
for trial in range(10000):
    lanes = [list(accumulate(randomizer.expovariate(1) for _ in range(3))) for _ in range(3)]
    end = [lane[-1] for lane in lanes]
    order = sorted(range(3), key=end.__getitem__)
    counts = stats[-1].copy()
    counts[order.index(1)] += 1
    stats.append(counts)
    if trial in [0, 99, 799, 1999, 4999, 7999, 9999]:
        rounds.append([[round(t/max(end), 5) for t in lane] for lane in lanes])
assert stats[-1] == [3430, 3238, 3332]
data = []
for frame in range(duration):
    u = min(1, frame/108)
    n = round(10000*u*u*(3-2*u))
    first, second, third = stats[n]
    data.append([n, second+third, third])
simulation = dict(start=cut, frames=duration, samples=rounds, counters=data)
(source/"simulation.json").write_text(json.dumps(simulation, separators=(',',':')), "utf8")
with wave.open(str(assets/"bestie-v6.wav")) as src:
    assert (src.getframerate(),src.getnchannels(),src.getsampwidth()) == (44100,1,2)
    split = 1470*cut
    assert src.getnframes()==edit["frames"]*1470
    lead=src.readframes(split)
    tail=src.readframes(src.getnframes()-split)
    with wave.open(str(assets/"bestie-v7.wav"),"wb") as dst:
        dst.setparams(src.getparams())
        dst.writeframes(lead+bytes(1470*duration*2)+tail)
print("Simulation", data[-1], "duration", (edit["frames"]+duration)/30)
