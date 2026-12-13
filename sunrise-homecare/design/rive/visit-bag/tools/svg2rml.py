"""Minimal SVG -> RML converter (copied from the Mutune login tape, unchanged).

Handles exactly what assets/cassette-mutune.svg uses: g / rect / circle / path /
line / use, translate/rotate/scale transforms, solid + linear-gradient fills,
strokes, opacity and clip-path. Output keeps the SVG's own coordinate space, so
the animation rig can address parts by their SVG ids.
"""
import math
import re
import xml.etree.ElementTree as ET

SVG_NS = "{http://www.w3.org/2000/svg}"
XLINK = "{http://www.w3.org/1999/xlink}href"


def fmt(v):
    s = f"{v:.3f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def argb(color, alpha=1.0):
    c = color.strip().lstrip("#")
    if len(c) == 3:
        c = "".join(ch * 2 for ch in c)
    a = max(0, min(255, round(alpha * 255)))
    return f"{a:02X}{c.upper()}"


def esc(s):
    return s.replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;")


# --------------------------------------------------------------------------- paths
TOKEN = re.compile(r"[MmLlHhVvCcSsQqTtZzAa]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?")


def parse_path(d):
    """Return list of subpaths; each is {'pts': [(x,y)], 'segs': [(c1,c2,p)], 'closed': bool}
    where every segment is a cubic from the previous point."""
    toks = TOKEN.findall(d)
    i = 0
    subs = []
    cur = None
    x = y = 0.0
    sx = sy = 0.0
    last_c2 = None  # for S
    last_q = None   # for T
    cmd = None

    def num():
        nonlocal i
        v = float(toks[i])
        i += 1
        return v

    def start(px, py):
        nonlocal cur
        cur = {"start": (px, py), "segs": [], "closed": False}
        subs.append(cur)

    def line(px, py):
        cur["segs"].append(((x, y), (px, py), (px, py), "L"))

    while i < len(toks):
        t = toks[i]
        if re.match(r"[A-Za-z]", t):
            cmd = t
            i += 1
            if cmd in "Zz":
                cur["closed"] = True
                x, y = sx, sy
                last_c2 = last_q = None
                continue
        rel = cmd.islower()
        C = cmd.upper()
        if C == "M":
            px, py = num(), num()
            if rel:
                px, py = x + px, y + py
            start(px, py)
            x, y = sx, sy = px, py
            cmd = "l" if rel else "L"
            last_c2 = last_q = None
        elif C == "L":
            px, py = num(), num()
            if rel:
                px, py = x + px, y + py
            line(px, py)
            x, y = px, py
            last_c2 = last_q = None
        elif C == "H":
            px = num()
            if rel:
                px += x
            line(px, y)
            x = px
            last_c2 = last_q = None
        elif C == "V":
            py = num()
            if rel:
                py += y
            line(x, py)
            y = py
            last_c2 = last_q = None
        elif C == "C":
            a = [num() for _ in range(6)]
            if rel:
                a = [a[0] + x, a[1] + y, a[2] + x, a[3] + y, a[4] + x, a[5] + y]
            cur["segs"].append(((a[0], a[1]), (a[2], a[3]), (a[4], a[5]), "C"))
            last_c2 = (a[2], a[3])
            last_q = None
            x, y = a[4], a[5]
        elif C == "S":
            a = [num() for _ in range(4)]
            if rel:
                a = [a[0] + x, a[1] + y, a[2] + x, a[3] + y]
            c1 = (2 * x - last_c2[0], 2 * y - last_c2[1]) if last_c2 else (x, y)
            cur["segs"].append((c1, (a[0], a[1]), (a[2], a[3]), "C"))
            last_c2 = (a[0], a[1])
            last_q = None
            x, y = a[2], a[3]
        elif C in "QT":
            if C == "Q":
                a = [num() for _ in range(4)]
                if rel:
                    a = [a[0] + x, a[1] + y, a[2] + x, a[3] + y]
                q = (a[0], a[1])
                p = (a[2], a[3])
            else:
                a = [num(), num()]
                if rel:
                    a = [a[0] + x, a[1] + y]
                q = (2 * x - last_q[0], 2 * y - last_q[1]) if last_q else (x, y)
                p = (a[0], a[1])
            c1 = (x + 2 / 3 * (q[0] - x), y + 2 / 3 * (q[1] - y))
            c2 = (p[0] + 2 / 3 * (q[0] - p[0]), p[1] + 2 / 3 * (q[1] - p[1]))
            cur["segs"].append((c1, c2, p, "C"))
            last_q = q
            last_c2 = None
            x, y = p
        elif C == "A":
            rx, ry, rot, large, sweep, px, py = [num() for _ in range(7)]
            if rel:
                px, py = x + px, y + py
            for seg in arc_to_cubics(x, y, rx, ry, rot, int(large), int(sweep), px, py):
                cur["segs"].append(seg)
            x, y = px, py
            last_c2 = last_q = None
        else:
            raise ValueError(f"unsupported path command {cmd}")
    return subs


def arc_to_cubics(x1, y1, rx, ry, phi, fa, fs, x2, y2):
    # Standard endpoint -> center parameterisation (rotation assumed 0 here).
    assert abs(phi) < 1e-9
    dx, dy = (x1 - x2) / 2, (y1 - y2) / 2
    lam = dx * dx / (rx * rx) + dy * dy / (ry * ry)
    if lam > 1:
        rx *= math.sqrt(lam)
        ry *= math.sqrt(lam)
    num = rx * rx * ry * ry - rx * rx * dy * dy - ry * ry * dx * dx
    den = rx * rx * dy * dy + ry * ry * dx * dx
    co = math.sqrt(max(0, num / den)) if den else 0
    if fa == fs:
        co = -co
    cxp, cyp = co * rx * dy / ry, -co * ry * dx / rx
    cx, cy = cxp + (x1 + x2) / 2, cyp + (y1 + y2) / 2
    t1 = math.atan2((dy - cyp) / ry, (dx - cxp) / rx)
    t2 = math.atan2((-dy - cyp) / ry, (-dx - cxp) / rx)
    dt = t2 - t1
    if fs and dt < 0:
        dt += 2 * math.pi
    if not fs and dt > 0:
        dt -= 2 * math.pi
    n = max(1, math.ceil(abs(dt) / (math.pi / 2)))
    out = []
    step = dt / n
    k = 4 / 3 * math.tan(step / 4)
    a = t1
    for _ in range(n):
        b = a + step
        p0 = (cx + rx * math.cos(a), cy + ry * math.sin(a))
        p3 = (cx + rx * math.cos(b), cy + ry * math.sin(b))
        c1 = (p0[0] - k * rx * math.sin(a), p0[1] + k * ry * math.cos(a))
        c2 = (p3[0] + k * rx * math.sin(b), p3[1] - k * ry * math.cos(b))
        out.append((c1, c2, p3, "C"))
        a = b
    return out


def subpath_vertices(sub):
    """Turn one subpath into RML vertex elements (in the same coordinate space)."""
    start = sub["start"]
    segs = sub["segs"]
    pts = [start] + [s[2] for s in segs]
    ins = [None] * len(pts)
    outs = [None] * len(pts)
    for k, (c1, c2, p, kind) in enumerate(segs):
        if kind == "C":
            outs[k] = c1
            ins[k + 1] = c2
    closed = sub["closed"]
    # A closed path whose last point returns to the start: merge the two.
    if len(pts) > 1 and math.dist(pts[0], pts[-1]) < 1e-6:
        ins[0] = ins[-1]
        pts, ins, outs = pts[:-1], ins[:-1], outs[:-1]
        closed = True
    els = []
    for p, hi, ho in zip(pts, ins, outs):
        def polar(h):
            if h is None:
                return 0.0, 0.0
            dx, dy = h[0] - p[0], h[1] - p[1]
            return math.atan2(dy, dx), math.hypot(dx, dy)

        ir, idist = polar(hi)
        orr, odist = polar(ho)
        if idist < 1e-4 and odist < 1e-4:
            els.append(f'<StraightVertex x="{fmt(p[0])}" y="{fmt(p[1])}"/>')
        else:
            els.append(
                f'<CubicDetachedVertex x="{fmt(p[0])}" y="{fmt(p[1])}" '
                f'inRotation="{ir:.5f}" inDistance="{fmt(idist)}" '
                f'outRotation="{orr:.5f}" outDistance="{fmt(odist)}"/>'
            )
    return els, closed


def path_geometry(d, name="Path"):
    out = []
    for sub in parse_path(d):
        if not sub["segs"]:
            continue
        verts, closed = subpath_vertices(sub)
        out.append(
            f'<PointsPath isClosed="{"true" if closed else "false"}" name="{name}">'
            + "".join(verts)
            + "</PointsPath>"
        )
    return out


# --------------------------------------------------------------------------- transforms
def parse_transform(t):
    """Return (tx, ty, rot_rad, sx, sy, rotate_center) for the subset used in the file."""
    tx = ty = 0.0
    rot = 0.0
    sx = sy = 1.0
    center = None
    if not t:
        return tx, ty, rot, sx, sy, center
    for fn, args in re.findall(r"(\w+)\(([^)]*)\)", t):
        a = [float(v) for v in re.split(r"[\s,]+", args.strip()) if v]
        if fn == "translate":
            tx, ty = a[0], a[1] if len(a) > 1 else 0.0
        elif fn == "rotate":
            rot = math.radians(a[0])
            if len(a) == 3:
                center = (a[1], a[2])
        elif fn == "scale":
            sx = a[0]
            sy = a[1] if len(a) > 1 else a[0]
        else:
            raise ValueError(fn)
    return tx, ty, rot, sx, sy, center


