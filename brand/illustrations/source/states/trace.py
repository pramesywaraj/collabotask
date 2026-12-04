"""Trace the state drawings into brand/illustrations/states/.

Each PNG in this folder is traced with potrace. The script then flattens potrace's
transform, crops the result to the drawing with a margin of 4% of the drawing's height
on every side, and rounds every coordinate to a whole unit. Each file is written as one
plum path with see-through holes, the same format as brand/illustrations/login.svg.
The plum is only a placeholder: in the app the drawing is a CSS mask, and the theme
supplies its colour.

The PNGs are the user's originals, generated with ChatGPT. They are 1536x1024 and about
1.1 MB each, so they are kept out of git (.gitignore). Keep a copy outside this machine:
ChatGPT will not draw the same picture again.

Needs macOS (for `sips`) and potrace (`brew install potrace`).

    python3 brand/illustrations/source/states/trace.py              # all nine
    python3 brand/illustrations/source/states/trace.py gone         # just one
    python3 brand/illustrations/source/states/trace.py --out /tmp/x # check without overwriting
"""
import argparse, os, re, subprocess, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
NAMES = ['no-workspaces', 'no-boards', 'nothing-archived', 'session-ended', 'gone',
         'private-board', 'didnt-load', 'no-columns', 'not-found']
POTRACE = ['--flat', '-t', '12', '-k', '0.55', '-O', '0.4']  # drop specks under 12px; threshold 0.55; curve tolerance 0.4
MARGIN = 0.04          # of the drawing's height, on every side
FILL = '#6B4E9E'
tok = re.compile(r'[MmCcLlZz]|-?\d*\.?\d+(?:e-?\d+)?')


def parse(d):
    """Return subpaths as lists of segments in absolute coordinates."""
    t = tok.findall(d); i = 0; cmd = None; cx = cy = sx = sy = 0; subs = []; cur = None
    def num():
        nonlocal i; v = float(t[i]); i += 1; return v
    while i < len(t):
        if t[i] in 'MmCcLlZz': cmd = t[i]; i += 1
        if cmd in 'Mm':
            x, y = num(), num()
            if cmd == 'm': x += cx; y += cy
            cx, cy, sx, sy = x, y, x, y; cur = [('M', (x, y))]; subs.append(cur)
            cmd = 'l' if cmd == 'm' else 'L'
        elif cmd in 'Ll':
            x, y = num(), num()
            if cmd == 'l': x += cx; y += cy
            cur.append(('L', (x, y))); cx, cy = x, y
        elif cmd in 'Cc':
            p = [num() for _ in range(6)]
            if cmd == 'c': p = [p[0]+cx, p[1]+cy, p[2]+cx, p[3]+cy, p[4]+cx, p[5]+cy]
            cur.append(('C', tuple(p))); cx, cy = p[4], p[5]
        elif cmd in 'Zz':
            cur.append(('Z', ())); cx, cy = sx, sy
    return subs


def fmt(v):
    return str(int(v))


def trace(name, out_dir, tmp):
    png = os.path.join(HERE, name + '.png')
    bmp = os.path.join(tmp, name + '.bmp'); raw = os.path.join(tmp, name + '.raw.svg')
    subprocess.run(['sips', '-s', 'format', 'bmp', png, '--out', bmp], check=True, capture_output=True)
    subprocess.run(['potrace', bmp, '-s', *POTRACE, '-o', raw], check=True)
    s = open(raw).read()
    m = re.search(r'translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)', s)
    tx, ty, sx_, sy_ = map(float, m.groups())
    d = ' '.join(re.findall(r'<path d="([^"]+)"', s, re.S)).replace('\n', ' ')
    subs = parse(d)
    T_ = lambda x, y: (tx + x * sx_, ty + y * sy_)
    pts = []
    for sp in subs:
        for k, (c, p) in enumerate(sp):
            if c == 'Z': continue
            q = [T_(p[j], p[j+1]) for j in range(0, len(p), 2)]
            sp[k] = (c, q); pts += q
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    mg = MARGIN * (y1 - y0)
    ox, oy = x0 - mg, y0 - mg
    W, H = round(x1 - x0 + 2 * mg), round(y1 - y0 + 2 * mg)
    out = []
    for sp in subs:
        px = py = None; seg = []
        for c, q in sp:
            if c == 'Z': seg.append('z'); continue
            r = [(round(x - ox), round(y - oy)) for x, y in q]
            if c == 'M': seg.append(f'M{fmt(r[0][0])} {fmt(r[0][1])}')
            elif c == 'L': seg.append(f'l{fmt(r[0][0]-px)} {fmt(r[0][1]-py)}')
            else: seg.append('c' + ' '.join(f'{fmt(a-px)} {fmt(b-py)}' for a, b in r))
            px, py = r[-1]
        out.append(''.join(seg))
    path = re.sub(r' -', '-', ''.join(out))
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">\n'
           f'<g fill="{FILL}" fill-rule="evenodd">\n<path d="{path}"/>\n</g>\n</svg>\n')
    open(os.path.join(out_dir, name + '.svg'), 'w').write(svg)
    print('%-17s viewBox %4d x %-4d  %5.1f KB' % (name, W, H, len(svg) / 1024))


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description='Trace the state drawings.')
    ap.add_argument('names', nargs='*', default=NAMES, help='drawings to trace (default: all nine)')
    ap.add_argument('--out', default=os.path.normpath(os.path.join(HERE, '..', '..', 'states')),
                    help='where the SVGs go (default: brand/illustrations/states)')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for n in a.names:
            trace(n, a.out, tmp)
