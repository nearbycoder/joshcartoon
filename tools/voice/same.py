"""One actor per character. Re-voices every chosen take through that character's single approved reference with Seed-VC,
which keeps the performance (words, timing, melody) and replaces the throat. Pitch is pulled toward the reference too, but only
as far as it needs to be: a scream should still be higher than a mumble.
usage: same.py <seed-vc checkout> <lines.json> <takesdir> <picks.json> <refsdir> <outdir> [--only ids.json] [--steps 20] [--seed 7]"""
import hashlib, json, os, shutil, sys, time, types
KEEP = {"bear", "dot", "judge", "timmy", "tort", "vinny"} # already the same person every time, and cleaner left alone (blind listening test)
A = [os.path.abspath(a) if os.path.exists(a) else a for a in sys.argv[1:7]]; src, lines, takes, picks, refs, out = A; out = os.path.abspath(sys.argv[6]); opt = dict(zip(sys.argv[7::2], sys.argv[8::2])); only = set(json.load(open(opt["--only"]))) if "--only" in opt else None; STEPS, SEED = int(opt.get("--steps", 20)), int(opt.get("--seed", 7)); os.makedirs(out, exist_ok=True)
L = json.load(open(lines)); P = json.load(open(picks)); os.chdir(src); sys.path.insert(0, src)
import librosa, numpy as np, soundfile as sf, torch, torchaudio
torch.backends.cudnn.enabled = False
import inference as I
model, semantic, f0fn, vocode, campp, mel, margs = I.load_models(types.SimpleNamespace(fp16=False, f0_condition=True, checkpoint=None, config=None)); dev, SR = I.device, 44100
est = model.cfm.estimator.forward # it was only ever fed one clip at a time; teach it to take six
def several(x, px, n, t, st, mu, **k): B = x.size(0); return est(x, px, n if n.size(0) == B else n.repeat(B // n.size(0)), t if t.size(0) == B else t.repeat_interleave(B // t.size(0)), st, mu, **k)
model.cfm.estimator.forward = several
res = lambda x: torchaudio.functional.resample(x, SR, 16000)
S = {}
for f in os.listdir(takes):
    if f.startswith("score") and f.endswith(".json"): S.update(json.load(open(f"{takes}/{f}")))
for l in L: l["id"] = hashlib.sha1(f"{l['voice']}|{l['how']}|{l['text']}".encode()).hexdigest()[:14]
R = json.load(open(refs + "/score.json")) if os.path.exists(refs + "/score.json") else {}
unit = lambda e: np.array(e) / np.linalg.norm(e)
@torch.no_grad()
def person(v):
    """The approved reference, plus the lines that sound most like it, up to twelve seconds."""
    x = [librosa.load(f"{refs}/{v}.wav", sr=SR)[0]]; n = len(x[0])
    if v in R:
        near = sorted({l["id"] for l in L if l["voice"] == v and P.get(l["id"]) in S}, key=lambda i: -float(unit(S[P[i]]["emb"]) @ unit(R[v]["emb"])))
        for i in near[:6]:
            y = librosa.load(f"{takes}/{P[i]}.wav", sr=SR)[0]
            if n + len(y) < SR * 12: x.append(np.zeros(SR // 8)); x.append(y * (np.sqrt(np.mean(x[0] ** 2)) / (np.sqrt(np.mean(y ** 2)) + 1e-6))); n += len(y)
    a = torch.tensor(np.concatenate(x)[:SR * 12]).float()[None].to(dev); w = res(a); f0 = torch.from_numpy(f0fn(w[0], thred=0.03)).to(dev)[None]; m = mel(a)
    fb = torchaudio.compliance.kaldi.fbank(w, num_mel_bins=80, dither=0, sample_frequency=16000); st = campp((fb - fb.mean(0, keepdim=True))[None]); cond = model.length_regulator(semantic(w), ylens=torch.LongTensor([m.size(2)]).to(dev), n_quantizers=3, f0=f0)[0]
    return m, st, cond, float(torch.median(torch.log(f0[f0 > 1])))
@torch.no_grad()
def listen(path, home):
    """What was said, how, and how high; pitch nudged toward the character's own."""
    x = librosa.load(path, sr=SR)[0]; a = torch.tensor(x).float()[None].to(dev); w = res(a); f0 = torch.from_numpy(f0fn(w[0], thred=0.03)).to(dev)[None]; on = f0 > 1
    if on.any(): d = 12 * (float(torch.median(torch.log(f0[on]))) - home) / np.log(2); f0[on] = f0[on] * 2 ** ((3.5 * np.tanh(d / 3.5) - d) / 12)
    return model.length_regulator(semantic(w), ylens=torch.LongTensor([mel(a).size(2)]).to(dev), n_quantizers=3, f0=f0)[0]
@torch.no_grad()
def convert(paths, who):
    m2, st, pc, home = who; cs = [listen(p, home) for p in paths]; n = [c.size(1) for c in cs]; P2, B = m2.size(-1), len(cs)
    cat = torch.cat([pc.expand(B, -1, -1), torch.cat([torch.nn.functional.pad(c, (0, 0, 0, max(n) - c.size(1))) for c in cs])], 1)
    with torch.autocast("cuda", dtype=torch.bfloat16): z = model.cfm.inference(cat, torch.LongTensor([P2 + k for k in n]).to(dev), m2.expand(B, -1, -1), st.expand(B, -1), None, STEPS, inference_cfg_rate=0.7)[:, :, P2:]
    return [vocode(z[i:i + 1, :, :k].float()).squeeze().cpu().numpy() for i, k in enumerate(n)]
for l in L:
    if l["voice"] in KEEP and P.get(l["id"]) and only is None: shutil.copyfile(f"{takes}/{P[l['id']]}.wav", f"{out}/{P[l['id']]}.wav")
todo = [l for l in L if P.get(l["id"]) and l["voice"] not in KEEP and (only is None or l["id"] in only) and not os.path.exists(f"{out}/{P[l['id']]}.wav")]; todo = list({l["id"]: l for l in todo}.values()); size = lambda l: os.path.getsize(f"{takes}/{P[l['id']]}.wav"); todo.sort(key=lambda l: (l["voice"], size(l)))
n, t0, talk = 0, time.time(), 0
for v in sorted({l["voice"] for l in todo}):
    who, mine = person(v), [l for l in todo if l["voice"] == v]
    for i in range(0, len(mine), 6):
        b = [P[l["id"]] for l in mine[i:i + 6]]; torch.manual_seed(SEED)
        for k, y in zip(b, convert([f"{takes}/{k}.wav" for k in b], who)): sf.write(f"{out}/{k}.tmp.wav", y, SR); os.replace(f"{out}/{k}.tmp.wav", f"{out}/{k}.wav"); talk += len(y) / SR
        n += len(b)
    print(f"{v}: {n}/{len(todo)}  {talk:.0f}s of talk in {time.time() - t0:.0f}s", flush=True)
print("SAME DONE", flush=True)
