#!/usr/bin/env bash
# Rebuild every voice line. Only records lines whose text, voice or delivery changed.
#   QWEN  = python with torch, qwen-tts, onnxruntime, torchaudio      (default ~/.cache/josh-cartoons-voice/qwen/bin/python)
#   VOX   = python with torch, voxcpm                                 (…/vox/bin/python)
#   JUDGE = python with numpy, scipy, soundfile                       (…/ming/bin/python)
#   SVC   = a folder with a checkout of github.com/Plachtaa/seed-vc in seed-vc/ and a python for it in venv/  (…/same)
#   CAMPPLUS = path to a CAM++ speaker embedding model, campplus.onnx
set -euo pipefail; cd "$(dirname "$0")/../.."
C=~/.cache/josh-cartoons-voice; QWEN=${QWEN:-$C/qwen/bin/python}; VOX=${VOX:-$C/vox/bin/python}; SVC=${SVC:-$C/same} JUDGE=${JUDGE:-$C/ming/bin/python}; export CAMPPLUS=${CAMPPLUS:-$(find ~/.cache/huggingface/hub -name campplus.onnx | head -1)} PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True
W=.cache/voice; mkdir -p $W/refs; bun tools/lines.ts > $W/lines.json; cp tools/voice/banned.json $W/; for f in tools/voice/refs/*.flac; do ffmpeg -y -loglevel error -i "$f" "$W/refs/$(basename "${f%.flac}").wav"; done
VOICES=clump,bear,tort,dot,judge,fay,glenda # the ones VoxCPM2 plays; record.py does everybody else
score() { $QWEN -W ignore tools/voice/score.py $W/refs; mkdir -p $W/takes; cp $W/refs/score.json $W/takes/refs.json; $QWEN -W ignore tools/voice/score.py $W/takes; $JUDGE tools/voice/pick.py $W/lines.json $W/takes $W; }
$QWEN -W ignore tools/voice/record.py $W/lines.json $W/takes; $VOX -W ignore tools/voice/perform.py $W/lines.json $W/takes --take 8 --voices $VOICES; score
for n in 1 2 3; do $QWEN -W ignore tools/voice/record.py $W/lines.json $W/takes $n $W/redo.json; $VOX -W ignore tools/voice/perform.py $W/lines.json $W/takes --take $((n + 8)) --only $W/redo.json --voices $VOICES; score; done
# one actor per character: every chosen take goes through that character's one approved voice
$SVC/venv/bin/python -W ignore tools/voice/same.py $SVC/seed-vc $W/lines.json $W/takes $W/picks.json $W/refs $W/same
$QWEN -W ignore tools/voice/score.py $W/same
$JUDGE tools/voice/mix.py $W/lines.json $W/same $W/picks.json media/vo
