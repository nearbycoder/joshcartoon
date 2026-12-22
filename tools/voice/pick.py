"""Choose the best take of every line, and list the ones worth another go.
usage: pick.py <lines.json> <takesdir> <outdir>   -> picks.json, redo.json
Score = right words (Whisper vs script) + right person (closeness to that character's approved voice in refs/).
If <outdir>/banned.json exists, those takes were rejected by ear and never win."""
import collections, difflib, glob, hashlib, json, os, re, sys
import numpy as np
L = json.load(open(sys.argv[1])); d, out = sys.argv[2], sys.argv[3]; S = {}; BAN = set(json.load(open(out + '/banned.json'))) if os.path.exists(out + '/banned.json') else set(); REF = json.load(open(d + '/refs.json')) if os.path.exists(d + '/refs.json') else {}
for f in glob.glob(d + "/score*.json"): S.update(json.load(open(f)))
W = "zero one two three four five six seven eight nine ten eleven twelve".split()
norm = lambda s: " ".join(W[int(w)] if w.isdigit() and int(w) < 13 else w for w in re.sub(r"[^a-z0-9 ]", "", s.lower().replace("-", " ").replace("%", " percent")).split())
ODD = re.compile(r"pirate|muffled|sea captain|stomach|cough|autotune|deep|whisper|sing|scream|deflat|impression|imitat|robot", re.I)  # meant to sound unlike themselves
for l in L: l["id"] = hashlib.sha1(f"{l['voice']}|{l['how']}|{l['text']}".encode()).hexdigest()[:14]
by = collections.defaultdict(dict)
for l in L: by[l["voice"]][l["id"]] = l
picks, redo, rows = {}, [], []
for v, ls in by.items():
    takes = [(i, k) for i in ls for k in (f"{i}.{t}" for t in range(16)) if k in S]
    if not takes: continue
    E = np.array([S[k]["emb"] for _, k in takes]); c = np.array(REF[v]['emb']) if v in REF else E.mean(0)
    for _ in range(3): c /= np.linalg.norm(c); s = E @ c; c = E[s >= np.percentile(s, 80 if v in REF else 40)].mean(0)  # start from the approved voice, settle on the takes nearest to it
    c /= np.linalg.norm(c); sim = dict(zip((k for _, k in takes), E @ c)); med = float(np.median(list(sim.values())))
    for i, l in ls.items():
        ks = [k for j, k in takes if j == i]
        if not ks: redo.append(i); continue
        ks = [k for k in ks if k not in BAN] or ks
        def grade(k):
            a = difflib.SequenceMatcher(None, norm(l["text"]), norm(S[k]["asr"])).ratio(); n = len(l["text"]); slow = max(0, S[k]["dur"] - (1.6 + n * 0.115)); fast = max(0, n * 0.034 - S[k]["dur"])
            return a, float(sim[k]), 1.2 * a + (0.35 if ODD.search(l["how"]) else 1.0) * float(sim[k]) - 0.12 * slow - 0.3 * fast, slow
        g = {k: grade(k) for k in ks}; b = max(ks, key=lambda k: g[k][2]); a, m, _, slow = g[b]; picks[i] = b; rows.append((a, m, slow, v, l["text"], S[b]["asr"], b))
        if b in BAN or a < 0.86 or slow > 2 or (m < med - 0.14 and not ODD.search(l["how"])): redo.append(i)
    print(f"{v:9} lines {len(ls):3}  same-voice median {np.median([r[1] for r in rows if r[3] == v]):.2f}  worst {min(r[1] for r in rows if r[3] == v):.2f}")
json.dump(picks, open(out + "/picks.json", "w")); json.dump(redo, open(out + "/redo.json", "w"))
a = np.array([r[0] for r in rows]); print(f"{len(picks)} lines picked, words matching: mean {a.mean():.3f}, {int((a > .95).sum())} near-perfect, {int((a < .8).sum())} poor. redo: {len(redo)}")
for r in sorted(rows)[:int(os.environ.get("SHOW", 12))]: print(f"  {r[0]:.2f} {r[3]}: {r[4][:70]!r} heard {r[5][:70]!r}")
