"""Cut the chosen takes into one mp3 per cartoon plus an index of where each line starts.
usage: mix.py <lines.json> <takesdir> <picks.json> <media/vo>"""
import hashlib, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt
L = json.load(open(sys.argv[1])); d, picks, out = sys.argv[2], json.load(open(sys.argv[3])), sys.argv[4]; SR = 24000; os.makedirs(out, exist_ok=True)
band = lambda x, lo, hi: sosfilt(butter(3, [lo, hi], "band", fs=SR, output="sos"), x)
low = lambda x, hi: sosfilt(butter(3, hi, fs=SR, output="sos"), x)
def comb(x, ms, g):
    y = np.concatenate([x, np.zeros(SR // 12)]); n = int(SR * ms / 1000)
    for i in range(1, 4): y[n * i:] += (g ** i) * np.concatenate([x, np.zeros(SR // 12)])[:len(y) - n * i]
    return y
def echo(x, ms, g, n=5):
    d = int(SR * ms / 1000); y = np.concatenate([x, np.zeros(d * n)])
    for i in range(1, n + 1): y[d * i: d * i + len(x)] += (g ** i) * low(x, 4200 - i * 500)
    return y
env = lambda x, ms: np.sqrt(np.maximum(sosfilt(butter(1, 1000 / ms / 6.283, fs=SR, output="sos"), x ** 2), 1e-10))
def fx(x, voice, how):
    t = np.arange(len(x)) / SR
    if re.search(r"gurgl|gargl|underwater", how): x = low(x, 2100) * (0.68 + 0.32 * np.sin(2 * np.pi * 8.5 * t))
    elif re.search(r"muffled|inside|stomach", how): x = low(x, 1300)
    elif re.search(r"on speaker|intercom|loudspeaker|voicemail|from phone|phone menu|microphone|megaphone|space helmet", how): x = np.tanh(band(x, 380, 3400) * 9) / 9
    if re.search(r"echoing|megaphone", how): x = echo(x, 130, 0.38)
    if voice == "unit": t = np.arange(len(x)) / SR; x = comb(x * (0.82 + 0.18 * np.sign(np.sin(2 * np.pi * 55 * t))), 9, 0.34)
    if voice == "robo": t = np.arange(len(x)) / SR; x = comb(x * (0.74 + 0.26 * np.sin(2 * np.pi * 70 * t)), 6.5, 0.42)
    return x
def polish(x):
    """A desk's worth of tidying: rumble out, harsh shouts softened, quiet words lifted."""
    x = sosfilt(butter(2, 75, "high", fs=SR, output="sos"), x); h = band(x, 2600, 6500); hot = env(h, 12) / (env(x, 60) + 1e-4); x = x - h * np.clip((hot - 0.55) * 0.9, 0, 0.5)
    e = env(x, 25); ref = np.percentile(e, 90) + 1e-6; return x * np.clip((ref * 0.7 / np.maximum(e, ref * 0.22)) ** 0.35, 0.6, 1.5)
def tighten(x, most):
    """Cartoons don't breathe. Cut any pause longer than `most` seconds down to that."""
    f = SR // 100; e = np.array([np.sqrt(np.mean(x[i:i + f] ** 2)) for i in range(0, len(x) - f, f)]); quiet = e < e.max() * 0.022; out, i = [], 0
    while i < len(quiet):
        j = i
        while j < len(quiet) and quiet[j] == quiet[i]: j += 1
        if quiet[i] and (j - i) / 100 > most: k = int(most * 50) * f; c = np.concatenate([x[i * f:i * f + k], x[j * f - k:j * f]]); w = min(k, SR // 100); c[k - w:k] *= np.linspace(1, 0, w); c[k:k + w] *= np.linspace(0, 1, w); out.append(c)
        else: out.append(x[i * f:j * f])
        i = j
    return np.concatenate(out + [x[len(quiet) * f:]])
def clip(l):
    k = hashlib.sha1(f"{l['voice']}|{l['how']}|{l['text']}".encode()).hexdigest()[:14]; how = l["how"]; x, sr = sf.read(f"{d}/{picks[k]}.wav")
    if sr != SR: x = resample_poly(x, SR // 8000, sr // 8000)
    f = SR // 100; e = np.sqrt(np.array([np.mean(x[i:i + f] ** 2) for i in range(0, len(x) - f, f)]) + 1e-12); on = np.where(e > e.max() * 0.018)[0]
    x = x[max(0, on[0] * f - f * 3): min(len(x), (on[-1] + 1) * f + f * 9)]; x = tighten(polish(x), 1.1 if l["voice"] == "tort" or "pause" in how else 0.5); x = fx(x, l["voice"], how)
    e = np.sqrt(np.array([np.mean(x[i:i + 4 * f] ** 2) for i in range(0, max(1, len(x) - 4 * f), 4 * f)]) + 1e-12); loud = np.sqrt(np.mean(e[e > e.max() * 0.2] ** 2))
    gain = 0.76 if re.search(r"whisper|hush|under the breath|distant", how) else 1.12 if re.search(r"yell|scream|shout|booming|roar|furious|panick", how) else 1  # a whisper should be quieter than a scream, just not by much
    x = x * (0.145 / loud) * gain; p = np.abs(x); x = np.where(p > 0.6, np.sign(x) * (0.6 + 0.36 * np.tanh((p - 0.6) / 0.36)), x); r = min(len(x), SR // 120); x[:r] *= np.linspace(0, 1, r); x[-r * 3:] *= np.linspace(1, 0, len(x[-r * 3:])); return x
def toon(id):
    parts, cues, at = [], {}, 0.0
    for l in [l for l in L if l["toon"] == id]:
        x = clip(l); cues[l["key"]] = [round(at, 3), round(len(x) / SR, 3)]; parts += [x, np.zeros(int(SR * 0.16))]; at += len(x) / SR + int(SR * 0.16) / SR
    y = (np.concatenate(parts) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "64k", f"{out}/{id}.mp3"], input=y, check=True); return id, cues, at
ids = list(dict.fromkeys(l["toon"] for l in L))
with ThreadPoolExecutor(12) as p: R = list(p.map(toon, ids))
json.dump({i: c for i, c, _ in R}, open(out + "/index.json", "w"), separators=(",", ":")); print(f"{len(R)} cartoons, {len(L)} lines, {sum(r[2] for r in R) / 60:.1f} minutes of talking")
