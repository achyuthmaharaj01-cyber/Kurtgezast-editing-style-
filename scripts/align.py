"""Align a narration script to its voiceover without speech recognition.

usage: python3 -I scripts/align.py <script.txt> <voice.mp3> <out.json>

How: ffmpeg silencedetect gives the pauses. Each sentence gets a spoken-length weight (syllable
estimate, numbers expanded to words). A dynamic program picks, for every sentence boundary, one
pause so that the speech between pauses matches the sentence weights at a constant speaking rate
(paragraph boundaries prefer long pauses). Words are then spread over each sentence's speech
time, skipping the pauses inside it (commas). Accurate to roughly +-0.15 s on TTS narration.
"""
import json
import re
import subprocess
import sys

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def num_words(n: int) -> str:
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    if n < 1000:
        return ONES[n // 100] + " hundred" + ("" if n % 100 == 0 else " " + num_words(n % 100))
    for div, name in ((10**9, "billion"), (10**6, "million"), (1000, "thousand")):
        if n >= div:
            return num_words(n // div) + " " + name + ("" if n % div == 0 else " " + num_words(n % div))
    return ""


def spoken(text: str) -> str:
    def rep(m):
        s = m.group(0).replace(",", "")
        if "." in s:
            a, b = s.split(".", 1)
            return num_words(int(a or 0)) + " point " + " ".join(ONES[int(c)] for c in b if c.isdigit())
        n = int(s)
        if 1900 <= n <= 2099 and len(s) == 4:  # years: "nineteen fifty-six"
            hi, lo = divmod(n, 100)
            return num_words(hi) + " " + ("hundred" if lo == 0 else num_words(lo))
        return num_words(n)

    t = re.sub(r"\d[\d,]*(\.\d+)?", rep, text)
    t = t.replace("%", " percent").replace("$", " dollars ")
    return t


def syllables(word: str) -> float:
    w = re.sub(r"[^a-z]", "", word.lower())
    if not w:
        return 0.0
    groups = re.findall(r"[aeiouy]+", w)
    n = len(groups)
    if w.endswith("e") and n > 1 and not w.endswith("le"):
        n -= 1
    return max(1, n) + 0.15  # +consonant time


def weight(text: str) -> float:
    return sum(syllables(w) for w in spoken(text).split())


def split_sentences(par: str):
    par = par.replace("U.S.", "U<S>")
    parts = re.split(r'(?<=[.!?])["”]?\s+(?=[A-Z"“0-9])', par.strip())
    return [p.replace("U<S>", "U.S.") for p in parts if p.strip()]


def main():
    script, audio, out = sys.argv[1:4]
    pars = [p.strip() for p in open(script, encoding="utf-8").read().split("\n") if p.strip()]
    sents = []
    for pi, p in enumerate(pars):
        for s in split_sentences(p):
            sents.append({"par": pi, "text": s, "w": weight(s)})
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audio]).decode())
    log = subprocess.run(["ffmpeg", "-i", audio, "-af", "silencedetect=noise=-35dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    sil = list(zip(st, en + [dur] * (len(st) - len(en))))
    speech0 = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    if sil and sil[0][0] < 0.05:
        sil = sil[1:]
    speech1 = sil[-1][0] if sil and sil[-1][1] >= dur - 0.05 else dur
    if sil and sil[-1][1] >= dur - 0.05:
        sil = sil[:-1]
    N, M = len(sents), len(sil)
    W = sum(s["w"] for s in sents)
    para_end = [sents[k]["par"] != sents[k + 1]["par"] for k in range(N - 1)]

    def solve(rate):
        INF = float("inf")
        # dp[k][j]: best cost with boundary k (after sentence k) placed at silence j
        dp = [[INF] * M for _ in range(N - 1)]
        bk = [[-1] * M for _ in range(N - 1)]

        def seg_cost(k, t0, t1):
            pred = sents[k]["w"] / rate
            act = t1 - t0
            return ((act - pred) / (0.18 * pred + 0.35)) ** 2

        for j in range(M):
            dp[0][j] = seg_cost(0, speech0, sil[j][0]) - (1.6 if para_end[0] else 0.8) * min(1.2, sil[j][1] - sil[j][0])
        for k in range(1, N - 1):
            bonus = 1.6 if para_end[k] else 0.8
            for j in range(k, M):
                sl = min(1.2, sil[j][1] - sil[j][0])
                best, arg = INF, -1
                for jp in range(max(0, j - 12), j):
                    if dp[k - 1][jp] == INF:
                        continue
                    c = dp[k - 1][jp] + seg_cost(k, sil[jp][1], sil[j][0])
                    if c < best:
                        best, arg = c, jp
                dp[k][j] = best - bonus * sl
                bk[k][j] = arg
        best, arg = float("inf"), -1
        for j in range(M):
            c = dp[N - 2][j] + seg_cost(N - 1, sil[j][1], speech1)
            if c < best:
                best, arg = c, j
        path = [arg]
        for k in range(N - 2, 0, -1):
            path.append(bk[k][path[-1]])
        return path[::-1], best

    rate = W / ((speech1 - speech0) * 0.86)
    for _ in range(3):
        path, cost = solve(rate)
        spans = []
        t0 = speech0
        for k in range(N):
            t1 = sil[path[k]][0] if k < N - 1 else speech1
            spans.append((t0, t1))
            t0 = sil[path[k]][1] if k < N - 1 else speech1
        rate = W / sum(b - a for a, b in spans)

    for k, (a, b) in enumerate(spans):
        s = sents[k]
        s["start"], s["end"] = round(a, 3), round(b, 3)
        inner = [(x, y) for x, y in sil if a < x and y < b]
        # speech-only sub-intervals
        pieces, t = [], a
        for x, y in inner:
            pieces.append((t, x))
            t = y
        pieces.append((t, b))
        total = sum(q - p for p, q in pieces)
        words = s["text"].split()
        ws = [max(0.6, weight(w)) for w in words]
        tw = sum(ws)

        def at(frac):
            target = frac * total
            for p, q in pieces:
                if target <= q - p:
                    return p + target
                target -= q - p
            return b

        acc, out_words = 0.0, []
        for w, wt in zip(words, ws):
            out_words.append({"w": w, "s": round(at(acc / tw), 3), "e": round(at((acc + wt) / tw), 3)})
            acc += wt
        s["words"] = out_words
        del s["w"]
    json.dump({"duration": dur, "sentences": sents}, open(out, "w"), indent=1)
    print(f"{N} sentences, {M} pauses, rate {rate:.2f} syl/s, cost {cost:.1f}")
    for s in sents[:6] + sents[-3:]:
        print(f"{s['start']:7.2f}-{s['end']:7.2f} p{s['par']:2d} {s['text'][:70]}")


if __name__ == "__main__":
    main()
