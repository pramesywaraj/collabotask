"""Make the shape behind each state drawing (ADR-055): Cloud, at Smoother.

The shape is computed from the drawing, never drawn by hand, so every drawing gets one the
same way. shapes.html, beside this file, does the work in headless Chrome: each traced SVG
in brand/illustrations/states/ is drawn 360px tall, its silhouette blurred (r1) and kept
above a low threshold (t1) together with every line, blurred again (r2) and cut at t2. Its
outer edge is then traced, averaged along its length (a Gaussian of sig px), re-spaced every
step px, and drawn as Catmull-Rom curves. If that leaves less than 99.7% of the drawing's
lines inside the shape, t2 drops by 0.05 until it doesn't (or reaches 0.06). The result is
one path in the drawing's own coordinates.

The settings live in shapes.html. The user chose them on 2026-12-05 from three looks and
three levels (docs/architecture/design-review-ux-and-look/review.md, Record):
    cloud: r1 24, t1 0.04, r2 18, t2 0.30, sig 12, step 20

Needs Google Chrome. Run after trace.py whenever a drawing changes.

    python3 brand/illustrations/source/states/shapes.py           # print coverage only
    python3 brand/illustrations/source/states/shapes.py --json x  # write the shapes to x
    python3 brand/illustrations/source/states/shapes.py --write   # put the shape in each SVG
"""
import argparse, html, json, os, re, subprocess, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
STATES = os.path.normpath(os.path.join(HERE, '..', '..', 'states'))
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
NAMES = ['no-workspaces', 'no-boards', 'nothing-archived', 'session-ended', 'gone',
         'private-board', 'didnt-load', 'no-columns', 'not-found']
SHAPE_FILL = '#E9E1F5'  # a placeholder, like the drawing's plum: in the app the theme fills it
SHAPE_RE = re.compile(r'<path id="shape"[^>]*/>\n?')


def shapes(names):
    svgs = {n: SHAPE_RE.sub('', open(os.path.join(STATES, n + '.svg')).read()) for n in names}
    template = open(os.path.join(HERE, 'shapes.html')).read()
    with tempfile.TemporaryDirectory() as tmp:
        page = os.path.join(tmp, 'gen.html')
        open(page, 'w').write(template.replace('/*SVGS*/', json.dumps(svgs)))
        out = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--virtual-time-budget=60000',
                              '--dump-dom', 'file://' + page], capture_output=True, text=True).stdout
    m = re.search(r'<pre id="out">(.*?)</pre>', out, re.S)
    t = html.unescape(m.group(1)) if m else 'no output'
    if not t.startswith('{'):
        raise SystemExit('generator failed: ' + t[:300])
    return {n: v['cloud'] for n, v in json.loads(t).items()}


def write(name, d):
    p = os.path.join(STATES, name + '.svg')
    s = SHAPE_RE.sub('', open(p).read())
    s = s.replace('<g fill=', '<path id="shape" fill="%s" d="%s"/>\n<g fill=' % (SHAPE_FILL, d), 1)
    open(p, 'w').write(s)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description='Make the shape behind each state drawing.')
    ap.add_argument('names', nargs='*', default=NAMES, help='drawings (default: all nine)')
    ap.add_argument('--json', help='write {name: {d, cover, box, ...}} to this file')
    ap.add_argument('--write', action='store_true', help='put the shape in each drawing SVG, under the drawing')
    a = ap.parse_args()
    res = shapes(a.names)
    for n in a.names:
        c = res[n]
        print('%-17s covers %5.1f%%   %4d B   t2 %.2f' % (n, c['cover'] * 100, len(c['d']), c['t2']))
        if a.write:
            write(n, c['d'])
    if a.json:
        json.dump(res, open(a.json, 'w'))
