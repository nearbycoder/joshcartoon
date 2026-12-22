"""Listen to every take: what words came out (Whisper) and whose voice it sounds like (CAM++).
usage: score.py <takesdir>   -> <takesdir>/score.json  (only scores takes it hasn't heard)"""
import glob, json, os, sys, time
from concurrent.futures import ThreadPoolExecutor
import numpy as np, librosa, torch, onnxruntime, torchaudio.compliance.kaldi as kaldi
from transformers import WhisperForConditionalGeneration, WhisperProcessor
torch.backends.cudnn.enabled = False; torch.set_num_threads(4)
d = sys.argv[1]; out = f"{d}/score.json"; done = json.load(open(out)) if os.path.exists(out) else {}
o = onnxruntime.SessionOptions(); o.intra_op_num_threads = 2
spk = onnxruntime.InferenceSession(os.environ["CAMPPLUS"], sess_options=o, providers=["CPUExecutionProvider"])
def hear(f):
    x, _ = librosa.load(f, sr=16000)
    if len(x) < 4000: return None
    y = x[slice(*librosa.effects.trim(x, top_db=38)[1])]
    m = kaldi.fbank(torch.from_numpy(y)[None], num_mel_bins=80, dither=0, sample_frequency=16000); m = m - m.mean(0, keepdim=True)
    e = spk.run(None, {spk.get_inputs()[0].name: m[None].numpy()})[0].flatten(); e = e / np.linalg.norm(e)
    return os.path.basename(f)[:-4], x, dict(dur=round(len(y) / 16000, 2), emb=[round(float(v), 4) for v in e])
files = [f for f in sorted(glob.glob(d + "/*.wav")) if os.path.basename(f)[:-4] not in done]; t = time.time()
if files:
    name = "openai/whisper-large-v3-turbo"; P = WhisperProcessor.from_pretrained(name); M = WhisperForConditionalGeneration.from_pretrained(name, dtype=torch.float16, attn_implementation="sdpa").to("cuda").eval()
    with ThreadPoolExecutor(8) as pool:
        for i in range(0, len(files), 32):
            b = [r for r in pool.map(hear, files[i:i + 32]) if r]
            f = P([r[1] for r in b], sampling_rate=16000, return_tensors="pt").input_features.to("cuda", torch.float16)
            with torch.inference_mode(): g = M.generate(f, language="en", task="transcribe", max_new_tokens=120)
            for (k, _, r), s in zip(b, P.batch_decode(g, skip_special_tokens=True)): done[k] = {"asr": s.strip(), **r}
            json.dump(done, open(out, "w")); print(f"{i + len(b)}/{len(files)}  {time.time() - t:.0f}s", flush=True)
print("DONE", flush=True)
