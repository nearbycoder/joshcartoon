"""Perform every line in the character's one approved voice, with VoxCPM2 (Apache-2.0).

Each character has a reference clip in refs/, designed from the description in cast.json. The model
borrows the voice from the clip and the acting from the stage direction, so Hank is always Hank.
usage: perform.py <lines.json> <takesdir> [--take N] [--only ids.json] [--voices a,b] [--shard i/n]"""
import argparse, hashlib, json, os, time
import soundfile as sf, torch
torch.backends.cudnn.enabled = False  # MIOpen compiles a kernel per input shape; native conv is far faster here
from voxcpm import VoxCPM
p = argparse.ArgumentParser(); p.add_argument("lines"); p.add_argument("out"); p.add_argument("--take", type=int, default=0); p.add_argument("--only"); p.add_argument("--voices"); p.add_argument("--shard", default="0/1"); a = p.parse_args()
here = os.path.dirname(os.path.abspath(__file__)); accent = json.load(open(here + "/accents.json")); os.makedirs(a.out, exist_ok=True)
J = {hashlib.sha1(f"{l['voice']}|{l['how']}|{l['text']}".encode()).hexdigest()[:14]: l for l in json.load(open(a.lines))}
if a.only: keep = set(json.load(open(a.only))); J = {k: l for k, l in J.items() if k in keep}
if a.voices: J = {k: l for k, l in J.items() if l["voice"] in a.voices.split(",")}
i, n = map(int, a.shard.split("/")); jobs = sorted((k for k in J if not os.path.exists(f"{a.out}/{k}.{a.take}.wav")), key=lambda k: (len(J[k]["text"]), k))[i::n]
def patient(f):
    """Somebody else may be using the graphics card. Wait for them."""
    for n in range(60):
        try: return f()
        except torch.OutOfMemoryError: print("no room on the GPU, waiting", flush=True)
        torch.cuda.empty_cache(); time.sleep(10)
    raise SystemExit("the GPU never had room")
m = patient(lambda: VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False)); sr = m.tts_model.sample_rate; t = time.time(); said = 0
for c, k in enumerate(jobs, 1):
    l = J[k]; how = ", ".join(x for x in (l["how"], accent.get(l["voice"])) if x); torch.manual_seed(int(k[:8], 16) % 2**31 + 7919 * a.take)
    # later takes lean harder on the direction
    w = patient(lambda: m.generate(text=f"({how}){l['text']}", reference_wav_path=f"{here}/refs/{l['voice']}.flac", cfg_value=[2.0, 2.5, 1.7, 3.0][a.take % 4], inference_timesteps=10))
    tmp = f"{a.out}/{k}.{a.take}.{i}.tmp"; sf.write(tmp, w, sr, format="WAV"); os.replace(tmp, f"{a.out}/{k}.{a.take}.wav"); said += len(w) / sr
    if c % 20 == 0 or c == len(jobs): print(f"shard {i} take {a.take}: {c}/{len(jobs)}  {said:.0f}s of talk in {time.time() - t:.0f}s", flush=True)
