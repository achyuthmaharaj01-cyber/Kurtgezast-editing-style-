#!/usr/bin/env python3
"""Static taste linter for src/ (Remotion TSX/TS).

Usage: python3 -I .claude/skills/taste-skill/scripts/taste_lint.py [paths...]   (default: src)

Suppress a finding only with a reason, on the same line or the line above:
    // taste-ok: <why this is right here>
Exit code 1 if any ERROR remains.
"""
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[4]
STYLE_DIR = "src/style/"
PRIMITIVE_DIRS = ("src/components/primitives/", "src/components/rigs/", "src/components/world/")
LIGHT_FILE = re.compile(r"(Light|Glow|Lamp|Fire|Magic|Shaft)", re.I)
CAMERA_FILE = re.compile(r"Camera", re.I)

OK = re.compile(r"taste-ok:\s*\S")
HEX = re.compile(r"(?<![\w&])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b")
PURE = re.compile(r"""(?ix)(?<![\w-])(?:\#(?:000(?:000)?|fff(?:fff)?)\b|['"](?:black|white)['"]|rgba?\(\s*(?:0\s*,\s*0\s*,\s*0|255\s*,\s*255\s*,\s*255)\b)""")
RGB = re.compile(r"\b(?:rgba?|hsla?)\(")
RAW_SHAPE = re.compile(r"<(circle|rect|ellipse|polygon|Circle|Rect|Ellipse|Triangle|Star|Polygon)\b")
BLUR = re.compile(r"feGaussianBlur|blur\(")
GRAIN = re.compile(r"\b(grain|noise|turbulence|feTurbulence)\b", re.I)


def call_args(text, start):
    """Return the text inside the parentheses that open at text[start] == '('."""
    depth = 0
    for i in range(start, len(text)):
        c = text[i]
        if c == "(":
            depth += 1
        elif c == ")":
            depth -= 1
            if depth == 0:
                return text[start + 1:i]
    return text[start + 1:]


def lint_file(path, rel):
    text = path.read_text(encoding="utf-8")
    lines = text.splitlines()
    found = []

    def suppressed(ln):
        return OK.search(lines[ln]) or (ln > 0 and OK.search(lines[ln - 1]))

    def add(ln, level, rule, msg):
        if not suppressed(ln):
            found.append((rel, ln + 1, level, rule, msg))

    in_style = rel.startswith(STYLE_DIR)
    in_prims = rel.startswith(PRIMITIVE_DIRS)
    is_light = bool(LIGHT_FILE.search(path.name))
    is_camera = bool(CAMERA_FILE.search(path.name))
    file_shades = bool(re.search(r"\b(shade|lift|mixLab|RAMP)\b", text))

    for ln, line in enumerate(lines):
        stripped = line.lstrip()
        code = "" if stripped.startswith(("*", "/*")) else re.split(r"(?<!:)//", line)[0]
        if "Easing.linear" in code and not (in_style or is_camera):
            add(ln, "ERROR", "linear-tween", "Easing.linear outside camera drift: use an EASE preset or a spring")
        if PURE.search(code):
            add(ln, "ERROR", "pure-black-white", "pure black/white: use mood `deep` / `highlight` tokens")
        if not in_style:
            if HEX.search(code):
                add(ln, "ERROR", "hex-outside-tokens", "colour literal outside src/style: use MOODS/CHARACTER/LIGHTS tokens")
            if RGB.search(code):
                add(ln, "ERROR", "rgb-outside-tokens", "rgb()/hsl() literal outside src/style: use tokens + color.ts")
        if RAW_SHAPE.search(code):
            if not in_prims:
                add(ln, "ERROR", "flat-shape", "raw shape outside primitives/rigs/world: use a shaded primitive")
            elif not file_shades:
                add(ln, "WARN", "unshaded-file", "file draws shapes but never calls shade()/lift()/RAMP: check for flat fills")
        if BLUR.search(code) and not is_light:
            add(ln, "WARN", "decorative-blur", "blur only on emissive sources (LightingOverlay/Glow files) and light shafts")
        if GRAIN.search(code) and not in_style:
            add(ln, "WARN", "grain", "the references have no grain; keep it off")
        if "Math.random(" in code:
            add(ln, "ERROR", "nondeterministic", "Math.random breaks Remotion rendering: use random(seed) from remotion")

    for m in re.finditer(r"\binterpolate\s*\(", text):
        args = call_args(text, m.end() - 1)
        ln = text.count("\n", 0, m.start())
        if "easing" not in args and not (in_style or is_camera):
            add(ln, "ERROR", "uneased-interpolate", "interpolate() without easing is a linear tween: pass { easing: EASE.* }")
    return found


def main():
    targets = [Path(p) for p in sys.argv[1:]] or [REPO / "src"]
    files = []
    for t in targets:
        t = t if t.is_absolute() else (Path.cwd() / t)
        files += [t] if t.is_file() else sorted(p for p in t.rglob("*") if p.suffix in (".ts", ".tsx"))
    findings = []
    for f in files:
        try:
            rel = str(f.resolve().relative_to(REPO))
        except ValueError:
            rel = str(f)
        findings += lint_file(f, rel)
    for rel, ln, level, rule, msg in findings:
        print(f"{rel}:{ln}: {level} [{rule}] {msg}")
    n_err = sum(1 for x in findings if x[2] == "ERROR")
    n_warn = len(findings) - n_err
    print(f"taste-lint: {len(files)} files, {n_err} errors, {n_warn} warnings")
    sys.exit(1 if n_err else 0)


if __name__ == "__main__":
    main()
