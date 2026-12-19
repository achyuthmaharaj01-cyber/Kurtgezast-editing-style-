"""Align a narration script to its voiceover with speech recognition anchors (more robust than align.py).

usage: python3 -I scripts/align_asr.py <script.txt> <voice.wav> <out.json>

Needs `pip install pocketsphinx` (the PyPI wheel ships its own English model, no download).
How:
1. pocketsphinx transcribes the voice in ~30 s pieces cut at quiet points, with word times.
2. The script is expanded to spoken words (numbers, $, %) and matched to the transcript with
   difflib. Matched words are anchors; names the recogniser does not know (Loopt, Sutskever) and
   misheard words are simply unmatched.
3. Every script word gets the time of its anchor, or is spread between the neighbouring anchors
   by syllable weight. Sentence start/end = first/last word.
Output has the same format as align.py: {"duration", "sentences": [{par, text, start, end, words}]}.
Use align.py when pocketsphinx is not available; it drifts when the voice does not match the
script's spoken length (fast reads, numbers read differently).
"""
import array
import difflib
import json
import os
import re
import subprocess
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from align import spoken, split_sentences, weight  # noqa: E402


def norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


def transcribe(audio):
    from pocketsphinx import Decoder

    with tempfile.NamedTemporaryFile(suffix=".raw") as tmp:
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", audio, "-ar", "16000", "-ac", "1", "-f", "s16le", tmp.name], check=True)
        pcm = array.array("h")
        pcm.frombytes(open(tmp.name, "rb").read())
    d = Decoder(samprate=16000)
    out, n, i = [], len(pcm), 0
    while i < n:
        j = min(n, i + 16000 * 30)
        if j < n:  # cut at the quietest 20 ms within +-1.5 s
            best, bv = j, float("inf")
            for c in range(j - 24000, min(n, j + 24000), 320):
                v = sum(abs(x) for x in pcm[c : c + 320])
                if v < bv:
                    bv, best = v, c
            j = best
        d.start_utt()
        d.process_raw(pcm[i:j].tobytes(), full_utt=True)
        d.end_utt()
        for s in d.seg():
            w = s.word
            if w.startswith("<") or w.startswith("["):
                continue
            out.append({"w": norm(w.split("(")[0]), "s": i / 16000 + s.start_frame / 100, "e": i / 16000 + s.end_frame / 100})
        i = j
    return out


def main():
    script, audio, out = sys.argv[1:4]
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audio]).decode())
    pars = [p.strip() for p in open(script, encoding="utf-8").read().split("\n") if p.strip()]
    sents, words = [], []  # words: (sent idx, word idx, script word, [spoken tokens])
    for pi, p in enumerate(pars):
        for s in split_sentences(p):
            k = len(sents)
            sents.append({"par": pi, "text": s})
            for wi, w in enumerate(s.split()):
                toks = [norm(t) for t in spoken(w).split() if norm(t)]
                words.append((k, wi, w, toks))
    asr = transcribe(audio)
    flat, owner = [], []  # spoken tokens of the script, and which script word each came from
    for idx, (_, _, _, toks) in enumerate(words):
        for t in toks:
            flat.append(t)
            owner.append(idx)
    sm = difflib.SequenceMatcher(None, flat, [a["w"] for a in asr], autojunk=False)
    t_s = [None] * len(words)
    t_e = [None] * len(words)
    for blk in sm.get_matching_blocks():
        for q in range(blk.size):
            wi, a = owner[blk.a + q], asr[blk.b + q]
            t_s[wi] = a["s"] if t_s[wi] is None else min(t_s[wi], a["s"])
            t_e[wi] = a["e"] if t_e[wi] is None else max(t_e[wi], a["e"])
    matched = sum(1 for x in t_s if x is not None)
    # fill unmatched runs between anchors by syllable weight
    W = [max(0.6, weight(w[2])) for w in words]
    anch = [q for q in range(len(words)) if t_s[q] is not None]
    # seconds per weight unit, measured over the anchored span (pauses included)
    spw = (t_e[anch[-1]] - t_s[anch[0]]) / max(1e-6, sum(W[anch[0] : anch[-1] + 1])) if len(anch) > 1 else 0.06
    # a run of script after the last anchor that the audio has no room for: the voice is shorter
    # than the script. Extrapolate it at the measured rate (past the end of the audio) and warn.
    tail_from = anch[-1] + 1 if anch else 0
    need = spw * sum(W[tail_from:])
    if tail_from < len(words) and (dur - t_e[anch[-1]]) < 0.5 * need:
        k0 = words[tail_from][0]
        print(f"WARNING: the voice ends before the script: sentences {k0}..{words[-1][0]} "
              f"(about {need:.0f} s) are not in the audio; their times are extrapolated past {dur:.1f} s.")
        t = t_e[anch[-1]] + 0.3
        prev_k = words[tail_from - 1][0] if tail_from else -1
        for q in range(tail_from, len(words)):
            if words[q][0] != prev_k:
                t += 0.45  # sentence pause
                prev_k = words[q][0]
            t_s[q] = t
            t += spw * W[q]
            t_e[q] = t
    i = 0
    while i < len(words):
        if t_s[i] is not None:
            i += 1
            continue
        j = i
        while j < len(words) and t_s[j] is None:
            j += 1
        a = t_e[i - 1] if i > 0 else (asr[0]["s"] if asr else 0.0)
        b = t_s[j] if j < len(words) else (asr[-1]["e"] if asr else dur)
        if b < a:
            b = a
        tot = sum(W[i:j])
        acc = 0.0
        for q in range(i, j):
            t_s[q] = a + (b - a) * acc / tot
            acc += W[q]
            t_e[q] = a + (b - a) * acc / tot
        i = j
    for k, s in enumerate(sents):
        ws = [(q, w) for q, w in enumerate(words) if w[0] == k]
        s["words"] = [{"w": w[2], "s": round(t_s[q], 3), "e": round(max(t_e[q], t_s[q] + 0.05), 3)} for q, w in ws]
        s["start"], s["end"] = s["words"][0]["s"], s["words"][-1]["e"]
    for k in range(1, len(sents)):  # keep sentences ordered and non-overlapping
        if sents[k]["start"] < sents[k - 1]["end"]:
            sents[k]["start"] = sents[k - 1]["end"]
    json.dump({"duration": dur, "sentences": sents}, open(out, "w"), indent=1)
    print(f"{len(sents)} sentences, {len(words)} words, {matched} anchored ({100 * matched / len(words):.0f}%)")
    worst = sorted(sents, key=lambda s: (s["end"] - s["start"]) / max(1, len(s["words"])))[:5]
    for s in worst:
        print(f"  shortest per word: {s['start']:7.2f}-{s['end']:7.2f} {s['text'][:60]}")


if __name__ == "__main__":
    main()
