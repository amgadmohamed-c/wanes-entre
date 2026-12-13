"""WANES login: home-visit bag scene (still + Rive rig source). Generates layered SVG.

python3 build_art.py OUT.svg [pose] [role]
  pose: source | rest | pw | ok | peek | error | asleep | pack | rig
  role: none | patient | doctor | nurse | admin   (badge icon)
  python3 build_art.py OUT.svg badges              (the four role badges, large)
Layers are named <g id="Group/Part">; data-pivot="x y" marks rotation pivots in the
group's parent space for the Rive build. Flat colour only, no gradients.
"rig" keeps every part (hidden ones carry display="none") and leaves the bound
tag text as empty <g> slots for tools/build_scene.py to fill.
"""
import math
import sys

C = dict(
    out="#170a36", plum="#23104f", body="#2f1868", bodyL="#40258a", stitch="#7a62c9",
    vio="#6d4aff", vioD="#5130dc", vioL="#8e73ff", vioS="#c4b6ff", vioDD="#3f22b8",
    soft="#eee8ff", soft2="#e3daff", soft3="#d2c4fb", soft4="#b9a6f2",
    lin="#efe9ff", linD="#d8ccfb",
    honey="#EBBE4E", honeyD="#c8972c", honeyL="#f7dc8f", honeyInk="#8A5A00",
    cream="#fbf4e6", cream2="#f2e4c8", cream3="#e6d2aa", white="#fffdf8",
    # warm ground (round 2): cream plaster wall, cement-tile floor, putty door
    wall="#f5ead7", wallD="#e9d8ba", floor="#efdfc1", floorL="#e2cba1",
    door="#e8d6b6", doorP="#e0cca8", doorD="#d2b98d",
    leaf="#4a2470", leafD="#341752", leafL="#6a3a95",
)
SW = 2.2  # one outline weight for the bag
MONO = "'IBM Plex Mono', monospace"
SANS = "Manrope, sans-serif"
ARAB = "'Aref Ruqaa', serif"
BAG_TF = "translate(266 708) scale(1.15) translate(-270 -644)"  # bag local -> artboard
BAG_PIVOT = (266, 708)


# ---------- path sampling (for stitches and hatching) ----------
def parse(d):
    import re
    toks = re.findall(r"[MCLHVZ]|-?[\d.]+", d)
    segs, i, cur, start = [], 0, None, None
    cmd = None
    while i < len(toks):
        t = toks[i]
        if t in "MCLHVZ":
            cmd = t
            i += 1
            if t == "Z":
                segs.append(("L", cur, start)); cur = start
            continue
        n = {"M": 2, "L": 2, "C": 6, "H": 1, "V": 1}[cmd]
        v = [float(x) for x in toks[i:i + n]]; i += n
        if cmd in "HV":
            nxt = (v[0], cur[1]) if cmd == "H" else (cur[0], v[0])
            segs.append(("L", cur, nxt)); cur = nxt
        elif cmd == "M":
            cur = start = (v[0], v[1]); cmd = "L"
        elif cmd == "L":
            segs.append(("L", cur, (v[0], v[1]))); cur = (v[0], v[1])
        else:
            segs.append(("C", cur, (v[0], v[1]), (v[2], v[3]), (v[4], v[5]))); cur = (v[4], v[5])
    return segs


def sample(d, step=0.5):
    pts = []
    for s in parse(d):
        if s[0] == "L":
            (x0, y0), (x1, y1) = s[1], s[2]
            n = max(2, int(math.hypot(x1 - x0, y1 - y0) / step))
            pts += [(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n) for k in range(n)]
        else:
            p0, p1, p2, p3 = s[1:]
            n = 200
            for k in range(n):
                t = k / n; u = 1 - t
                pts.append((u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0],
                            u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1]))
    return pts


def stitches(d, color, dash=5.0, gap=3.6, w=1.6, slant=0.0):
    """Dashed seam pre-split into short subpaths (Rive-safe, no dasharray)."""
    pts = sample(d)
    out, acc, on, seg_start = [], 0.0, True, pts[0]
    for a, b in zip(pts, pts[1:]):
        acc += math.hypot(b[0] - a[0], b[1] - a[1])
        lim = dash if on else gap
        if acc >= lim:
            if on:
                out.append(f"M{seg_start[0]:.1f} {seg_start[1]:.1f}L{b[0]:.1f} {b[1]:.1f}")
            on, acc, seg_start = not on, 0.0, b
    return f'<path d="{"".join(out)}" fill="none" stroke="{color}" stroke-width="{w}"/>'


def hatch(x0, y0, x1, y1, step, color, w=1.0, angle=90):
    lines = []
    if angle == 90:
        x = x0
        while x <= x1:
            lines.append(f"M{x:.1f} {y0}V{y1}"); x += step
    else:
        k = math.tan(math.radians(angle))
        x = x0 - (y1 - y0) / k
        while x <= x1:
            lines.append(f"M{x:.1f} {y1}L{x + (y1 - y0) / k:.1f} {y0}"); x += step
    return f'<path d="{"".join(lines)}" fill="none" stroke="{color}" stroke-width="{w}"/>'


def P(d, fill, stroke=None, w=SW, extra=""):
    s = f' stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round"' if stroke else ""
    return f'<path d="{d}" fill="{fill}"{s}{extra}/>'


def G(gid, body, hidden=False, pivot=None, tf=None):
    a = f' id="{gid}"'
    if pivot: a += f' data-pivot="{pivot[0]} {pivot[1]}"'
    if tf: a += f' transform="{tf}"'
    if hidden: a += ' display="none"'
    return f"<g{a}>{body}</g>"


def T(x, y, s, fam, size, fill, anchor="start", ls=0, rtl=False):
    a = f' text-anchor="{anchor}"' if anchor != "start" else ""
    a += f' letter-spacing="{ls}"' if ls else ""
    a += ' direction="rtl"' if rtl else ""
    return f'<text x="{x}" y="{y}" font-family="{fam}" font-size="{size}" fill="{fill}"{a}>{s}</text>'


# ---------- SCENE (flat, no outlines) ----------
def scene():
    s = [G("Scene/Wall", P("M0 0H560V760H0Z", C["wall"]))]
    win = "M70 380V200C70 148 110 112 150 112C190 112 230 148 230 200V380Z"
    roofs_far = ("M70 300H84V286H102V296H116V270L119 262L122 270V296H134V282C134 270 156 270 156 282V292"
                 "H172V276H196V290H212V268H222V300H230V380H70Z")
    roofs_near = ("M70 322H92V312H96V306H112V312H116V322H130V316H146V304H150V316H160V310"
                  "C160 302 174 302 174 310V328H186V318H206V306H210V318H230V380H70Z")
    minaret = ("M120 228L123 214L126 228Z M119.5 232H126.5V238H119.5Z M118 238H128V250H118Z"
               "M116.5 250H129.5V254H116.5Z M118.5 254H127.5V300H118.5Z")
    dish = "M190 300C190 290 200 284 208 288L196 302Z M197 300L201 306H195Z"
    s.append(G("Scene/Window",
               P("M58 392V200C58 140 104 100 150 100C196 100 242 140 242 200V392Z", C["white"])
               + f'<clipPath id="cpWin"><path d="{win}"/></clipPath>'
               + '<g clip-path="url(#cpWin)">'
               + P("M60 100H240V400H60Z", C["soft"])
               + f'<circle cx="190" cy="262" r="22" fill="{C["honeyL"]}"/>'
               + P(roofs_far, C["soft3"]) + P(minaret, C["soft3"])
               + P(roofs_near, C["soft4"]) + P(dish, C["soft4"])
               + P("M96 306C108 312 120 312 130 306", "none", C["soft4"], 1.2)
               + P("M104 310H110V318H104Z M116 311H123V320H116Z", C["white"])
               + "</g>"
               + P("M146 112H154V380H146Z M70 262H230V269H70Z", C["white"])
               + P("M50 388H250V400H50Z", C["white"]) + P("M54 400H246V406H54Z", C["wallD"])))
    door = (P("M404 128H560V604H404Z", C["white"])
            + P("M418 142H560V604H418Z", C["door"])
            + P("M436 164H560V360H436Z M436 384H560V580H436Z", C["doorP"])
            + P("M436 164H560V170H442V360H436Z M436 384H560V390H442V580H436Z", C["doorD"])
            + P("M432 396H456V404H448V430H440V404H432Z", C["honey"])
            + P("M440 404H448V430H440Z", C["honeyD"])
            + f'<circle cx="490" cy="248" r="5" fill="{C["honey"]}"/><circle cx="490" cy="248" r="2.2" fill="{C["plum"]}"/>')
    s.append(G("Scene/Door", door))
    floor = [P("M0 604H560V760H0Z", C["floor"]),
             P("M0 588H560V606H0Z", C["white"]), P("M0 604H560V608H0Z", C["wallD"])]
    vx, vy = 280, 330
    lines = []
    for k in range(-9, 10):
        x0 = vx + k * 64
        t1 = (760 - vy) / (608 - vy)
        lines.append(f"M{x0:.1f} 608L{vx + (x0 - vx) * t1:.1f} 760")
    for y in (624, 650, 690, 748):
        lines.append(f"M0 {y}H560")
    floor.append(f'<path d="{"".join(lines)}" fill="none" stroke="{C["floorL"]}" stroke-width="1.3"/>')
    s.append(G("Scene/Floor", "".join(floor)))
    s.append(G("Scene/Plant", plant(), tf="translate(-26 0)"))
    s.append(G("Scene/Mat", mat()))
    s.append(G("Scene/Shadow", P("M84 712C128 700 360 700 404 712C398 724 90 724 84 712Z", C["honeyD"]),
               pivot=(244, 712)))
    return "".join(s)


def leaf(cx, cy, ang, L, W, tone, vein):
    a = math.radians(ang)
    def r(x, y): return (cx + x * math.cos(a) - y * math.sin(a), cy + x * math.sin(a) + y * math.cos(a))
    p0, p1 = r(0, 0), r(L, 0)
    c1, c2, c3, c4 = r(L * .25, -W), r(L * .8, -W * .9), r(L * .8, W * .9), r(L * .25, W)
    v1, v2 = r(L * .08, 0), r(L * .78, W * .06)
    d = (f"M{p0[0]:.1f} {p0[1]:.1f}C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p1[0]:.1f} {p1[1]:.1f}"
         f"C{c3[0]:.1f} {c3[1]:.1f} {c4[0]:.1f} {c4[1]:.1f} {p0[0]:.1f} {p0[1]:.1f}Z")
    half = (f"M{p0[0]:.1f} {p0[1]:.1f}C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p1[0]:.1f} {p1[1]:.1f}"
            f"L{p0[0]:.1f} {p0[1]:.1f}Z")
    return (P(d, tone) + P(half, C["leafL"] if tone != C["leafD"] else C["leaf"])
            + P(f"M{v1[0]:.1f} {v1[1]:.1f}L{v2[0]:.1f} {v2[1]:.1f}", "none", vein, 1.3))


def plant():
    stems = P("M74 520C72 470 78 430 86 390 M76 500C92 470 104 452 118 436 M75 478C62 456 52 440 40 430",
              "none", C["leafD"], 3)
    leaves = "".join([
        leaf(86, 392, -96, 58, 21, C["leaf"], C["leafD"]),
        leaf(86, 420, -140, 54, 21, C["leafD"], C["leaf"]),
        leaf(84, 424, -48, 56, 21, C["leaf"], C["leafD"]),
        leaf(118, 436, -20, 52, 20, C["leaf"], C["leafD"]),
        leaf(40, 430, -150, 46, 19, C["leafD"], C["leaf"]),
        leaf(78, 470, -168, 48, 20, C["leaf"], C["leafD"]),
        leaf(98, 462, -60, 44, 18, C["leafD"], C["leaf"]),
        leaf(76, 500, -10, 46, 19, C["leaf"], C["leafD"]),
    ])
    pot = (P("M44 528H108L100 604H52Z", C["honey"])
           + P("M86 528H108L100 604H82Z", C["honeyD"])
           + P("M40 520H112V534H40Z", C["honeyL"]) + P("M90 520H112V534H90Z", C["honey"])
           + P("M47 556H105L104.3 562H47.7Z M49.6 580H102.4L101.8 586H50.2Z", C["honeyD"]))
    return stems + leaves + pot


def mat():
    m = "M72 676H428L462 748H38Z"
    inner = "M82 683H418L447 741H53Z"
    ticks = []
    y = 687
    while y < 740:
        t = (y - 676) / 72
        xl, xr = 72 - 34 * t + 12, 428 + 34 * t - 12
        x = xl
        while x < xr:
            ticks.append(f"M{x:.1f} {y}V{y+4}")
            x += 4.4
        y += 7
    return (P("M38 748H462V754H38Z", C["honeyD"]) + P(m, C["honeyD"]) + P(inner, C["honey"])
            + f'<clipPath id="cpMat"><path d="{inner}"/></clipPath>'
            + f'<g clip-path="url(#cpMat)"><path d="{"".join(ticks)}" fill="none" stroke="{C["honeyD"]}" stroke-width="1.2"/></g>'
            + P("M222 724H278V744H222Z", C["honey"])
            + T(250, 739, "أهلاً", ARAB, 17, C["honeyInk"], "middle", rtl=True))


# ---------- BAG (bag-local coordinates; BAG_TF places it) ----------
BODY = ("M124 470C116 524 106 574 108 606C110 630 128 643 156 644L344 644C372 643 390 630 392 606"
        "C394 574 384 524 376 470C300 462 200 462 124 470Z")
GUSSET = "M374 466C388 467 398 471 405 476C409 530 415 582 412 610C410 628 401 638 386 642C390 632 392 620 392 606C394 574 384 524 376 470Z"
FLAP = ("M122 462C200 453 300 453 378 462C381 488 381 512 377 528C373 538 365 542 352 543"
        "C312 546 292 548 272 552H228C208 548 188 546 148 543C135 542 127 538 123 528C119 512 119 488 122 462Z")
FLAP_ST = ("M130 474C204 466 296 466 370 474C372 494 372 510 369 522C366 530 360 534 350 535"
           "C310 538 290 540 270 544H230C210 540 190 538 150 535C140 534 134 530 131 522C128 510 128 494 130 474Z")
BODY_ST = "M133 488C126 530 117 578 118 604C120 622 134 632 158 634L342 634C366 632 380 622 382 604C383 578 374 530 367 488"


def body(closed=True):
    b = [P(BODY, C["bodyL"], C["out"]),
         f'<clipPath id="cpBody"><path d="{BODY}"/></clipPath>',
         '<g clip-path="url(#cpBody)">',
         P(BODY, C["body"], extra=' transform="translate(8 0)"'),
         P("M110 600C180 612 320 612 390 600V660H110Z", C["plum"]),
         hatch(110, 600, 390, 650, 5, C["body"], 1.1, 60),
         G("Bag/Body/FlapShadow", P(FLAP, C["plum"], extra=' transform="translate(2 9)"'), hidden=not closed),
         "</g>",
         P(BODY, "none", C["out"]),
         stitches(BODY_ST, C["stitch"], 5, 3.4, 1.7),
         T(250, 609, "ونيس", ARAB, 21, C["bodyL"], "middle", rtl=True),
         T(250, 608, "ونيس", ARAB, 21, C["plum"], "middle", rtl=True)]
    gus = (P(GUSSET, C["plum"], C["out"])
           + f'<clipPath id="cpGus"><path d="{GUSSET}"/></clipPath>'
           + f'<g clip-path="url(#cpGus)">{hatch(362, 466, 402, 642, 3.6, C["body"], 1.2)}</g>'
           + P(GUSSET, "none", C["out"])
           + P("M380 478C386 530 390 590 386 624", "none", C["out"], 1.4))
    feet = P("M136 641C138 651 160 653 164 643Z M336 643C340 653 362 651 364 641Z M392 638C394 647 408 644 410 632Z",
             C["out"])
    return gus + "".join(b) + feet


def mouth():
    # open bag: dark rim, pale lilac lining so the dark-outlined tools read against it
    return (P("M118 458C148 410 352 410 382 458Z", C["out"])
            + P("M126 458C156 420 344 420 374 458Z", C["lin"])
            + P("M126 458C160 442 340 442 374 458Z", C["linD"])
            + stitches("M140 446C170 428 330 428 360 446", C["soft4"], 4, 3, 1.2))


def mouth_lens():
    # frame cracked a little: thin lining lens above the rail (scaled by progress in Rive)
    return (P("M116 458C142 408 358 408 384 458Z", C["out"])
            + P("M125 458C151 418 349 418 375 458Z", C["linD"]))


def flap_open():
    d = "M116 456C118 434 130 414 152 408C210 398 290 398 348 408C370 414 382 434 384 456Z"
    return (P(d, C["vio"], C["out"])
            + P("M124 456C126 438 137 421 156 416C212 407 288 407 344 416C363 421 374 438 376 456Z", C["lin"])
            + stitches("M132 452C134 438 143 426 158 422C212 414 288 414 342 422C357 426 366 438 368 452", C["vioS"], 4.5, 3.2, 1.3))


def handle():
    h = "M192 456C190 424 212 402 250 402C288 402 310 424 308 456L292 456C293 432 276 420 250 420C224 420 207 432 208 456Z"
    light = "M195 446C194 424 214 405 250 405C232 408 208 420 201 446Z"
    tab = lambda x: (P(f"M{x-10} 441C{x-10} 438 {x-7} 436 {x} 436C{x+7} 436 {x+10} 438 {x+10} 441V456"
                       f"C{x+10} 463 {x+5} 467 {x} 467C{x-5} 467 {x-10} 463 {x-10} 456Z", C["body"], C["out"], 1.8)
                     + P(f"M{x-6} 444V455C{x-6} 460 {x-3} 462 {x} 462C{x+3} 462 {x+6} 460 {x+6} 455V444", "none", C["stitch"], 1.2)
                     + screw(x, 453, 2.8, 20))
    ring = lambda x: P(f"M{x-14} 443C{x-14} 427 {x+14} 427 {x+14} 443Z M{x-9} 440C{x-9} 433 {x+9} 433 {x+9} 440Z",
                       C["honey"], C["out"], 1.6, ' fill-rule="evenodd"')
    return (G("Bag/Handle/Strap", P(h, C["bodyL"], C["out"]) + P(light, C["vioL"], extra=' opacity=".55"')
              + stitches("M200 450C199 428 218 411 250 411C282 411 301 428 300 450", C["stitch"], 4.5, 3.2, 1.5),
              pivot=(250, 456))
            + G("Bag/Handle/RivetL", ring(200) + tab(200))
            + G("Bag/Handle/RivetR", ring(300) + tab(300)))


def flap():
    return (P(FLAP, C["vioDD"], extra=' transform="translate(0 4)"')
            + P(FLAP, C["vio"], C["out"])
            + f'<clipPath id="cpFlap"><path d="{FLAP}"/></clipPath>'
            + '<g clip-path="url(#cpFlap)">'
            + P("M100 440C210 446 290 446 400 440V472C290 463 210 463 100 472Z", C["vioL"])
            + P("M100 526C200 534 300 534 400 526V600H100Z", C["vioD"])
            + "</g>"
            + P(FLAP, "none", C["out"])
            + stitches(FLAP_ST, C["vioS"], 5, 3.4, 1.6))


def screw(x, y, r=2.6, a=30):
    dx, dy = r * .7 * math.cos(math.radians(a)), r * .7 * math.sin(math.radians(a))
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{C["honeyL"]}" stroke="{C["out"]}" stroke-width="1.1"/>'
            + f'<path d="M{x-dx:.1f} {y-dy:.1f}L{x+dx:.1f} {y+dy:.1f}" stroke="{C["out"]}" stroke-width="1"/>')


def frame():
    rail = "M116 453C200 443 300 443 384 453L387 466C300 456 200 456 113 466Z"
    return (P(rail, C["honey"], C["out"])
            + P("M114.5 460C200 450 300 450 385.5 460L387 466C300 456 200 456 113 466Z", C["honeyD"])
            + P(rail, "none", C["out"])
            + P("M106 452C106 446 118 446 118 452V468C118 474 106 474 106 468Z", C["honey"], C["out"], 1.6)
            + P("M106 460H118", "none", C["out"], 1.1)
            + P("M382 452C382 446 394 446 394 452V468C394 474 382 474 382 468Z", C["honey"], C["out"], 1.6)
            + P("M382 460H394", "none", C["out"], 1.1))


def clasp(open_=False):
    plate = "M226 548C226 543 230 540 235 540H265C270 540 274 543 274 548L271 572C270 577 266 580 261 580H239C234 580 230 577 229 572Z"
    keeper = "M236 538C236 533 240 530 245 530H255C260 530 264 533 264 538V552C264 557 260 560 255 560H245C240 560 236 557 236 552Z"
    return (P(plate, C["honey"], C["out"]) + P("M231 568H269L268 572C267 576 264 578 260 578H240C236 578 233 576 232 572Z", C["honeyD"])
            + screw(234, 572) + screw(266, 572, a=-40)
            + G("Bag/Clasp/Keeper", P(keeper, C["honeyL"], C["out"]), hidden=open_)
            + G("Bag/Clasp/Turn", P("M250 536C246 536 244 540 244 545C244 550 246 554 250 554C254 554 256 550 256 545C256 540 254 536 250 536Z",
                    C["honey"], C["out"], 1.4)
                + P("M250 539V551", "none", C["out"], 2), pivot=(250, 545),
                tf="translate(0 12) rotate(90 250 545)" if open_ else None))


def badge_icons(cx=250, cy=500):
    cross = P(f"M{cx-4.5} {cy-12}H{cx+4.5}V{cy-4.5}H{cx+12}V{cy+4.5}H{cx+4.5}V{cy+12}H{cx-4.5}V{cy+4.5}H{cx-12}V{cy-4.5}H{cx-4.5}Z",
              C["vio"], C["vio"], 2)
    heart = P(f"M{cx} {cy+11}C{cx-15} {cy+1} {cx-13} {cy-12} {cx-5.5} {cy-11}C{cx-2.5} {cy-11} {cx} {cy-8} {cx} {cy-5.5}"
              f"C{cx} {cy-8} {cx+2.5} {cy-11} {cx+5.5} {cy-11}C{cx+13} {cy-12} {cx+15} {cy+1} {cx} {cy+11}Z", C["vio"])
    steth = (P(f"M{cx-8} {cy-12}C{cx-10} {cy+1} {cx-5} {cy+5} {cx-1} {cy+5}C{cx+3} {cy+5} {cx+8} {cy+1} {cx+6} {cy-12}",
               "none", C["vio"], 2.6, ' stroke-linecap="round"')
             + P(f"M{cx-1} {cy+5}C{cx-1} {cy+11} {cx+4} {cy+13} {cx+8} {cy+10}", "none", C["vio"], 2.6, ' stroke-linecap="round"')
             + f'<circle cx="{cx+9}" cy="{cy+7}" r="4.2" fill="{C["vio"]}"/>'
             + f'<circle cx="{cx+9}" cy="{cy+7}" r="1.6" fill="{C["white"]}"/>')
    cap = (P(f"M{cx-13} {cy+7}C{cx-13} {cy-6} {cx-7} {cy-11} {cx} {cy-11}C{cx+7} {cy-11} {cx+13} {cy-6} {cx+13} {cy+7}Z", C["vio"])
           + P(f"M{cx-15} {cy+6}H{cx+15}V{cy+10}H{cx-15}Z", C["vioDD"])
           + P(f"M{cx-2} {cy-7}H{cx+2}V{cy-3.5}H{cx+5.5}V{cy+.5}H{cx+2}V{cy+4}H{cx-2}V{cy+.5}H{cx-5.5}V{cy-3.5}H{cx-2}Z", C["white"]))
    clip = (P(f"M{cx-8} {cy-8}H{cx+8}C{cx+9.5} {cy-8} {cx+10} {cy-7.5} {cx+10} {cy-6}V{cy+11}C{cx+10} {cy+12.5} {cx+9.5} {cy+13} {cx+8} {cy+13}"
              f"H{cx-8}C{cx-9.5} {cy+13} {cx-10} {cy+12.5} {cx-10} {cy+11}V{cy-6}C{cx-10} {cy-7.5} {cx-9.5} {cy-8} {cx-8} {cy-8}Z", C["vio"])
            + P(f"M{cx-4.5} {cy-12}H{cx+4.5}V{cy-5}H{cx-4.5}Z", C["honey"], C["out"], 1)
            + P(f"M{cx-5} {cy-1}H{cx+5} M{cx-5} {cy+3.5}H{cx+5} M{cx-5} {cy+8}H{cx+1}", "none", C["white"], 1.7))
    return dict(none=cross, patient=heart, doctor=steth, nurse=cap, admin=clip)


def badge(role="none", rig=False):
    cx, cy = 250, 500
    base = (f'<circle cx="{cx}" cy="{cy+2}" r="25" fill="{C["vioDD"]}"/>'
            f'<circle cx="{cx}" cy="{cy}" r="25" fill="{C["white"]}" stroke="{C["out"]}" stroke-width="{SW}"/>'
            + stitches(f"M{cx-20} {cy}C{cx-20} {cy-26.5} {cx+20} {cy-26.5} {cx+20} {cy}C{cx+20} {cy+26.5} {cx-20} {cy+26.5} {cx-20} {cy}",
                       C["vioS"], 3.2, 2.6, 1.3))
    icons = badge_icons(cx, cy)
    names = dict(none="Cross", patient="Patient", doctor="Doctor", nurse="Nurse", admin="Admin")
    return base + "".join(G(f"Bag/Badge/{names[k]}", v, hidden=(k != role), pivot=(cx, cy)) for k, v in icons.items())


TAG_W, TAG_H = 186, 98


def tag(mode, rig=False):
    """Luggage tag. Local coords: eyelet at (16,49). mode: rest | pw | blank | ok."""
    w, h = TAG_W, TAG_H
    shape = f"M0 18L18 0H{w-8}C{w-3} 0 {w} 3 {w} 8V{h-8}C{w} {h-3} {w-3} {h} {w-8} {h}H18L0 {h-18}Z"
    patch = f"M0 18L18 0H32V{h}H18L0 {h-18}Z"
    eye = ('<path d="M16 41C11.6 41 8 44.6 8 49C8 53.4 11.6 57 16 57C20.4 57 24 53.4 24 49C24 44.6 20.4 41 16 41Z'
           'M16 45C13.8 45 12 46.8 12 49C12 51.2 13.8 53 16 53C18.2 53 20 51.2 20 49C20 46.8 18.2 45 16 45Z" '
           f'fill="{C["honey"]}" fill-rule="evenodd" stroke="{C["out"]}" stroke-width="1.3"/>')
    lab = lambda x, y, s: T(x, y, s, MONO, 8.2, C["honeyInk"], ls=1.2)
    val = lambda x, y, s: T(x, y, s, MONO, 13, C["plum"])
    front_txt = (lab(42, 22, "VISIT FOR") + P(f"M42 53H{w-10} M42 88H{w-10}", "none", C["cream3"], 1.2)
                 + lab(42, 68, "KEY"))
    if rig:
        front_txt += '<g id="Bag/Tag/Line1"/><g id="Bag/Tag/Line2"/>'
    else:
        email = "mona@wanes.health" if mode in ("rest", "pw") else ""
        dots = "".join(f'<circle cx="{46 + i*10}" cy="80" r="2.8" fill="{C["plum"]}"/>' for i in range(8)) if mode == "pw" else ""
        front_txt += val(42, 46, email) + dots
    back_txt = (lab(42, 22, "VISIT CONFIRMED")
                + T(42, 52, "On our way,", SANS, 16, C["plum"])
                + P("M148 66C148 58 154 54 160 54C166 54 172 58 172 66C172 74 166 78 160 78C154 78 148 74 148 66Z", C["honey"], C["out"], 1.4)
                + P("M154.5 66.5L158.5 70.5L166 62", "none", C["out"], 2))
    back_txt += '<g id="Bag/Tag/Name"/>' if rig else T(42, 76, "Mona", SANS, 16, C["plum"])
    card = (P(shape, C["cream3"], extra=' transform="translate(1.5 3)"')
            + P(shape, C["white"], C["out"]) + P(patch, C["honey"], C["out"])
            + P(f"M32 0V{h}", "none", C["out"], 1.4)
            + P(f"M37 6H{w-6}V{h-6}H37Z", "none", C["cream2"], 1)
            + eye
            + G("Bag/Tag/Front", front_txt, hidden=(mode == "ok" and not rig))
            + G("Bag/Tag/Back", back_txt, hidden=(mode != "ok")))
    loop = P("M300 446C312 456 322 484 328 506C329 512 335 514 337 508C332 486 322 458 306 442Z", C["body"], C["out"], 1.7)
    return loop + G("Bag/Tag/Card", card, tf="translate(330 504) rotate(9) translate(-16 -49)", pivot=(330, 504))


def tools():
    headset = (P("M168 452C160 424 152 400 144 382 M186 452C194 426 202 404 210 386", "none", C["out"], 5.4)
               + P("M168 452C160 424 152 400 144 382 M186 452C194 426 202 404 210 386", "none", C["honey"], 3)
               + P("M138 384C135 377 141 371 147 374L150 379C152 384 148 388 143 388Z"
                   "M207 388C206 381 212 376 217 379C221 382 219 388 214 390Z", C["out"]))
    thermo = (P("M258 462L270 368C271 361 280 361 280 369L268 462Z", C["white"], C["out"], 1.9)
              + P("M265 456L274 378", "none", C["vio"], 2.6)
              + P("M274.2 388H278.6 M273.2 397H276.8 M272.2 406H276.4 M271.2 415H274.8 M270.2 424H274.2", "none", C["out"], 1))
    roll = (P("M328 462C324 438 332 420 352 418C372 416 382 432 380 452L378 462Z", C["cream2"], C["out"], 1.9)
            + P("M352 434C345 435 344 447 353 447C362 447 361 433 354 431C345 429 339 438 341 448", "none", C["cream3"], 1.5)
            + P("M376 442C388 436 396 444 394 454L390 462H380Z", C["white"], C["out"], 1.6))
    return (G("Tools/Bandage", roll, pivot=(248, 446), tf="translate(-106 -16)") + G("Tools/Thermometer", thermo, pivot=(322, 462), tf="translate(56 0) rotate(4 266 462)")
            + G("Tools/Stethoscope", headset, pivot=(178, 462)))


def peek():
    # chestpiece peeking from under the lifted flap edge (an eye under a lid)
    return (P("M206 528C214 534 218 544 216 556", "none", C["out"], 6.6, ' stroke-linecap="round"')
            + P("M206 528C214 534 218 544 216 556", "none", C["plum"], 4, ' stroke-linecap="round"')
            + P("M200 543C189 543 182 551 182 560C182 569 189 577 200 577C211 577 218 569 218 560C218 551 211 543 200 543Z", C["honey"], C["out"])
            + P("M200 549C193.5 549 189 554 189 560C189 566 193.5 571 200 571C206.5 571 211 566 211 560C211 554 206.5 549 200 549Z", C["cream"], C["out"], 1.3)
            + P("M195 556C196 553 198 552 201 552", "none", C["white"], 1.8, ' stroke-linecap="round"'))


def steth_drape():
    d = "M178 446C180 470 160 486 156 510C153 526 160 538 170 541"
    return (P(d, "none", C["out"], 7.6, ' stroke-linecap="round"') + P(d, "none", C["plum"], 5, ' stroke-linecap="round"')
            + P("M172 534L180 540L174 547Z", C["honeyD"], C["out"], 1.2)
            + P("M182 530C172 530 166 538 166 546C166 554 172 561 182 561C192 561 198 554 198 546C198 538 192 530 182 530Z", C["honey"], C["out"])
            + P("M182 536C176 536 172 540 172 546C172 552 176 556 182 556C188 556 192 552 192 546C192 540 188 536 182 536Z", C["cream"], C["out"], 1.3)
            + P("M176 543C177 540 179 539 182 539", "none", C["white"], 1.6))


def spill():
    # error: tools tumble out onto the mat in front of the bag (bag-local, below the tip)
    thermo = (P("M150 660L232 652C238 652 238 660 232 661L150 668Z", C["white"], C["out"], 1.9)
              + P("M156 664L222 657.6", "none", C["vio"], 2.6))
    roll = (P("M318 664C304 664 298 654 298 646C298 636 306 628 318 628C330 628 338 636 338 646C338 656 330 664 318 664Z", C["cream2"], C["out"], 1.9)
            + P("M318 638C312 638 310 646 318 646C326 646 325 636 319 634", "none", C["cream3"], 1.5)
            + P("M318 664H362C366 664 368 668 364 670H318Z", C["white"], C["out"], 1.5))
    return G("Spill/Thermometer", thermo, pivot=(192, 660)) + G("Spill/Bandage", roll, pivot=(318, 646))


def seal(on):
    w, h = 160, 46
    perf = "".join(f"M{x} 4V8 M{x} {h-8}V{h-4}" for x in range(10, w - 8, 7))
    lock = (P("M14 22C14 16 26 16 26 22V24H23V22C23 19 17 19 17 22V24H14Z", C["plum"])
            + P("M12 24H28V36H12Z", C["plum"]) + P("M19 28H21V32H19Z", C["white"]))
    art = (P(f"M3 3H{w+3}V{h+3}H3Z", C["vioDD"])
           + P(f"M0 0H{w}V{h}H0Z", C["white"], C["out"])
           + P(f"M0 0H{w}V{h}H0Z M4 4V{h-4}H{w-4}V4Z", C["vio"], extra=' fill-rule="evenodd"')
           + f'<path d="{perf}" stroke="{C["soft3"]}" stroke-width="1"/>'
           + lock
           + T(36, 26, "CONFIDENTIAL", SANS, 13.5, C["plum"], ls=1.1)
           + T(36, 38, "patient data", MONO, 8.4, C["vio"]))
    return G("Seal", G("Seal/Art", art, tf=f"translate({-w/2} {-h/2})"), hidden=not on, pivot=(250, 553),
             tf="translate(250 553) rotate(-7)")


def zee(on):
    return G("Zee", T(0, 0, "z", SANS, 40, C["vio"]), hidden=not on, pivot=(470, 468), tf="translate(470 468)")


POSES = ("source", "rest", "pw", "ok", "peek", "error", "asleep", "pack", "still", "rig")


def build(pose="source", role="none"):
    rig = pose == "rig"
    is_ok = pose == "ok"
    bag_tf = BAG_TF + (" rotate(-9 112 645)" if pose == "error" else "")
    flap_tf = {"peek": "translate(0 460) scale(1 .84) translate(0 -460)",
               "error": "translate(0 460) scale(1 .92) translate(0 -460)"}.get(pose)
    tools_dy = {"ok": 0, "rig": 0, "pack": 30, "error": 40}.get(pose, 84)
    tag_tf = {"asleep": "rotate(17 300 444)", "error": "rotate(-11 300 444)"}.get(pose)
    tag_mode = {"pw": "pw", "ok": "ok", "pack": "blank", "still": "blank", "asleep": "rest"}.get(pose, "rest")
    strap_tf = "translate(0 456) scale(1 .6) translate(0 -456)" if pose == "asleep" else None
    inner = (G("Bag/FlapOpen", flap_open(), hidden=not is_ok, pivot=(250, 458))
             + G("Bag/Mouth", mouth(), hidden=not is_ok, pivot=(250, 458))
             + G("Bag/MouthLens", mouth_lens(), hidden=pose not in ("pack", "error", "rig"), pivot=(250, 458))
             + G("Tools", tools(), tf=f"translate(0 {tools_dy})", pivot=(250, 462))
             + G("Bag/Body", body(not is_ok))
             + G("Bag/Peek", peek(), hidden=pose != "peek", pivot=(200, 560))
             + G("Bag/Flap", flap() + G("Bag/Badge", badge(role, rig), pivot=(250, 500)),
                 hidden=is_ok, pivot=(250, 460), tf=flap_tf)
             + G("Bag/Frame", frame())
             + G("Bag/Handle", handle(), pivot=(250, 452))
             + G("Tools/StethoscopeDrape", steth_drape(), hidden=not is_ok)
             + G("Bag/Clasp", clasp(is_ok), pivot=(250, 560))
             + G("Bag/Tag", tag(tag_mode, rig), pivot=(300, 444), tf=tag_tf)
             + seal(pose == "pw"))
    if strap_tf:
        inner = inner.replace('id="Bag/Handle/Strap" data-pivot="250 456"',
                              f'id="Bag/Handle/Strap" data-pivot="250 456" transform="{strap_tf}"')
    bag = G("Bag", G("Spill", spill(), hidden=pose != "error") + G("BagTip", inner, pivot=(112, 645)),
            pivot=BAG_PIVOT, tf=bag_tf)
    over = zee(pose == "asleep")
    clip = "" if rig else '<clipPath id="cpPanel"><path d="M0 0H560V760H0Z"/></clipPath>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 760" width="560" height="760" id="WANES-visit-bag">'
            f'<!-- WANES login scene ({pose}). Pivots in data-pivot (parent space). -->'
            + clip + G("Scene", scene()) + bag + over + "</svg>")


def badges_board():
    out = []
    for i, k in enumerate(("patient", "doctor", "nurse", "admin")):
        out.append(f'<g transform="translate({90 + i*160} 90) scale(2.4) translate(-250 -500)">{badge(k)}</g>')
        out.append(T(90 + i * 160, 178, k.capitalize(), SANS, 16, C["plum"], "middle"))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" width="640" height="200">'
            f'<path d="M0 0H640V200H0Z" fill="{C["wall"]}"/>' + "".join(out) + "</svg>")


if __name__ == "__main__":
    out = sys.argv[1]
    pose = sys.argv[2] if len(sys.argv) > 2 else "source"
    role = sys.argv[3] if len(sys.argv) > 3 else "none"
    open(out, "w").write(badges_board() if pose == "badges" else build(pose, role))
