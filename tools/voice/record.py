"""Record every line with Qwen3-TTS VoiceDesign, then keep the best take.

A designed voice drifts a little from line to line, so each character gets a reference
clip; score.py and pick.py then judge every take and send the weak ones back here.
"""
import json, os, sys, time, hashlib, glob
import numpy as np, torch, soundfile as sf
torch.backends.cudnn.enabled = False  # MIOpen compiles a kernel per input shape; native conv is far faster here
from qwen_tts import Qwen3TTSModel

here = os.path.dirname(os.path.abspath(__file__)); lines = json.load(open(sys.argv[1])); out = sys.argv[2]; B = int(os.environ.get("BATCH", 20))
os.makedirs(out, exist_ok=True); cast = json.load(open(here + "/cast.json"))
REF = "Well, look who finally showed up. Sit down, I have something to tell you, and you are not going to like it."
for l in lines: l["id"] = hashlib.sha1(f"{l['voice']}|{l['how']}|{l['text']}".encode()).hexdigest()[:14]
uniq = {l["id"]: l for l in lines}
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cuda:0", dtype=torch.bfloat16, attn_implementation="sdpa")

def gen(jobs, seed):
    torch.manual_seed(seed); cap = int(12.5 * (max(len(j["text"]) for j in jobs) / 7.5 + 5))
    w, sr = m.generate_voice_design(text=[j["text"] for j in jobs], instruct=[f"{cast[j['voice']]} Delivery: {j['how']}." for j in jobs], language=["English"] * len(jobs), max_new_tokens=cap)
    return w, sr

def run(jobs, take, seed):
    jobs = sorted([j for j in jobs if not os.path.exists(f"{out}/{j['id']}.{take}.wav")], key=lambda j: len(j["text"])); t = time.time()
    for i in range(0, len(jobs), B):
        b = jobs[i:i + B]; w, sr = gen(b, seed + i)
        for j, x in zip(b, w): sf.write(f"{out}/{j['id']}.{take}.wav", x, sr)
        print(f"take {take}: {min(i + B, len(jobs))}/{len(jobs)}  {time.time() - t:.0f}s", flush=True)

run([{"id": "ref_" + v, "voice": v, "how": "natural, in character", "text": REF} for v in cast], 0, 7)
take = int(sys.argv[3]) if len(sys.argv) > 3 else 0
todo = uniq.values() if take == 0 else [uniq[i] for i in json.load(open(sys.argv[4])) if i in uniq]
run(list(todo), take, 100 + 1000 * take)
print("DONE", flush=True)
