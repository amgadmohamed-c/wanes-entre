"""SVG -> RML converter for the WANES visit-bag scene (adapted from the Mutune tape's svgconv).

Differences from the Mutune version, because build_art.py writes hand-made SVG
rather than an Illustrator export:
  * full transform lists on groups are decomposed into x/y/rotation/scale;
  * data-pivot="x y" groups become pivot nodes (animate rotation/scale about it);
  * display="none" becomes opacity 0 (the rig animates it back in);
  * clip paths are emitted next to the content they clip, so they move with it;
  * <text> is outlined with HarfBuzz shaping (Arabic joins correctly);
  * empty <g id> slots can be replaced with hand-built RML (bound text).
"""
import math
import re
import xml.etree.ElementTree as ET

from svg2rml import SVG_NS, argb, esc, fmt, path_geometry


def parse_matrix(t):
    m = (1.0, 0.0, 0.0, 1.0, 0.0, 0.0)

    def mul(p, q):
        a1, b1, c1, d1, e1, f1 = p
        a2, b2, c2, d2, e2, f2 = q
        return (a1 * a2 + c1 * b2, b1 * a2 + d1 * b2, a1 * c2 + c1 * d2,
                b1 * c2 + d1 * d2, a1 * e2 + c1 * f2 + e1, b1 * e2 + d1 * f2 + f1)

    for fn, args in re.findall(r"(\w+)\(([^)]*)\)", t or ""):
        a = [float(v) for v in re.split(r"[\s,]+", args.strip()) if v]
        if fn == "translate":
            m = mul(m, (1, 0, 0, 1, a[0], a[1] if len(a) > 1 else 0))
        elif fn == "scale":
            m = mul(m, (a[0], 0, 0, a[1] if len(a) > 1 else a[0], 0, 0))
        elif fn == "rotate":
            r = math.radians(a[0])
            if len(a) == 3:
                m = mul(m, (1, 0, 0, 1, a[1], a[2]))
            m = mul(m, (math.cos(r), math.sin(r), -math.sin(r), math.cos(r), 0, 0))
            if len(a) == 3:
                m = mul(m, (1, 0, 0, 1, -a[1], -a[2]))
        elif fn == "matrix":
            m = mul(m, tuple(a))
        else:
            raise ValueError(fn)
    return m


def node_attrs(t):
    """Decompose an SVG transform (no skew) into Rive Node attributes."""
    if not t:
        return ""
    a, b, c, d, e, f = parse_matrix(t)
    sx = math.hypot(a, b)
    rot = math.atan2(b, a)
    sy = (a * d - b * c) / sx
    out = f' x="{fmt(e)}" y="{fmt(f)}"'
    if abs(rot) > 1e-6:
        out += f' rotation="{rot:.6f}"'
    if abs(sx - 1) > 1e-6:
        out += f' scaleX="{fmt(sx)}"'
    if abs(sy - 1) > 1e-6:
        out += f' scaleY="{fmt(sy)}"'
    return out


class Outliner:
    """Shapes text with HarfBuzz and returns SVG path data in user units."""

    def __init__(self, fonts):
        import uharfbuzz as hb
        from fontTools.ttLib import TTFont
        self.hb = hb
        self.fonts = {}
        for key, path in fonts.items():
            tt = TTFont(path)
            face = hb.Face(hb.Blob.from_file_path(path))
            self.fonts[key] = (tt, tt.getGlyphSet(), tt.getGlyphOrder(), hb.Font(face), tt["head"].unitsPerEm)

    def pick(self, family):
        fam = family.lower()
        for key in self.fonts:
            if key.lower() in fam:
                return self.fonts[key]
        raise KeyError(family)

    def __call__(self, el):
        from fontTools.pens.svgPathPen import SVGPathPen
        from fontTools.pens.transformPen import TransformPen
        tt, gs, order, font, upm = self.pick(el.get("font-family"))
        size = float(el.get("font-size"))
        ls = float(el.get("letter-spacing", 0))
        if not (el.text or "").strip():
            return ""
        buf = self.hb.Buffer()
        buf.add_str(el.text or "")
        buf.guess_segment_properties()
        self.hb.shape(font, buf, {})
        k = size / upm
        glyphs = list(zip(buf.glyph_infos, buf.glyph_positions))
        total = sum(p.x_advance * k + ls for _, p in glyphs) - (ls if glyphs else 0)
        x = float(el.get("x", 0))
        y = float(el.get("y", 0))
        anchor = el.get("text-anchor", "start")
        if anchor == "middle":
            x -= total / 2
        elif anchor == "end":
            x -= total
        pen = SVGPathPen(gs)
        for info, pos in glyphs:
            name = order[info.codepoint]
            gx, gy = x + pos.x_offset * k, y - pos.y_offset * k
            gs[name].draw(TransformPen(pen, (k, 0, 0, -k, gx, gy)))
            x += pos.x_advance * k + ls
        return pen.getCommands()


PAINT = ("fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "fill-rule")


class Converter:
    DRAWN = ("rect", "circle", "path", "text")

    def __init__(self, svg_text, ids, named_id, outliner):
        self.root = ET.fromstring(svg_text)
        self.ids = ids              # () -> fresh id
        self.named_id = named_id    # name -> stable id (for parts the rig animates)
        self.outline = outliner
        self.defs = {el.get("id"): el for el in self.root.iter() if el.get("id")}
        self.clip_ids = {}

    # ---------------------------------------------------------------- paint
    @staticmethod
    def fill_xml(fill, rule=None):
        if not fill or fill == "none":
            return ""
        r = ' fillRule="evenOdd"' if rule == "evenodd" else ""
        return f'<Fill{r} name="Fill"><SolidColor colorValue="{argb(fill)}" name="Color"/></Fill>'

    @staticmethod
    def stroke_xml(st):
        s = st.get("stroke")
        if not s or s == "none":
            return ""
        return (f'<Stroke thickness="{fmt(float(st.get("stroke-width", 1)))}" cap="{st.get("stroke-linecap", "butt")}" '
                f'join="{st.get("stroke-linejoin", "miter")}" name="Stroke">'
                f'<SolidColor colorValue="{argb(s)}" name="Color"/></Stroke>')

    def geometry(self, el):
        tag = el.tag.replace(SVG_NS, "")
        if tag == "rect":
            x, y = float(el.get("x", 0)), float(el.get("y", 0))
            w, h = float(el.get("width")), float(el.get("height"))
            return [f'<Rectangle x="{fmt(x)}" y="{fmt(y)}" width="{fmt(w)}" height="{fmt(h)}" originX="0" originY="0" name="Path"/>']
        if tag == "circle":
            cx, cy, r = float(el.get("cx", 0)), float(el.get("cy", 0)), float(el.get("r"))
            return [f'<Ellipse x="{fmt(cx)}" y="{fmt(cy)}" width="{fmt(2*r)}" height="{fmt(2*r)}" name="Path"/>']
        if tag == "path":
            return path_geometry(el.get("d"))
        if tag == "text":
            return path_geometry(self.outline(el))
        raise ValueError(tag)

    def clip(self, attr):
        """-> (ClippingShape xml, clip source Shape xml to place in the same space)."""
        if not attr:
            return "", ""
        cid = re.match(r"url\(#(.+)\)", attr).group(1)
        rid = self.ids()
        geom = "".join(self.geometry(self.defs[cid][0]))
        return (f'<ClippingShape sourceId="{rid}" name="Clip"/>',
                f'<Shape name="Clip_{cid}" id="{rid}">{geom}</Shape>')

    # ---------------------------------------------------------------- elements
    def shape(self, el, inherited):
        tag = el.tag.replace(SVG_NS, "")
        st = dict(inherited)
        st.update({k: el.get(k) for k in PAINT if el.get(k) is not None})
        geom = self.geometry(el)
        if not geom:
            return ""
        fill = st.get("fill", "#000")
        if tag == "path" and "fill" not in st and el.get("stroke"):
            fill = "none"  # open seam lines in build_art.py carry no fill
        attrs = ""
        op = el.get("opacity")
        if op is not None and float(op) != 1:
            attrs += f' opacity="{fmt(float(op))}"'
        clip, clip_src = self.clip(el.get("clip-path"))
        body = (f'<Shape{attrs} name="{esc(el.get("id") or tag.capitalize())}" id="{self.ids()}">' + "".join(geom)
                + self.fill_xml(fill, st.get("fill-rule")) + self.stroke_xml(st) + clip + "</Shape>")
        if el.get("transform"):
            body = f'<Node{node_attrs(el.get("transform"))} name="T" id="{self.ids()}">{body}</Node>'
        return body + clip_src

    def node(self, el, inherited, hooks):
        tag = el.tag.replace(SVG_NS, "")
        if tag in self.DRAWN:
            return self.shape(el, inherited)
        if tag != "g":
            return ""
        sid = el.get("id")
        if sid in hooks.get("slot", {}):
            return hooks["slot"][sid]
        st = dict(inherited)
        st.update({k: el.get(k) for k in PAINT if el.get(k) is not None})
        inner = self.children(el, st, hooks)
        clip, clip_src = self.clip(el.get("clip-path"))
        if clip:
            inner = inner.replace("</Shape>", clip + "</Shape>") + clip_src
        hidden = ' opacity="0"' if el.get("display") == "none" else ""
        tf = node_attrs(el.get("transform"))
        if el.get("data-pivot"):
            px, py = (float(v) for v in el.get("data-pivot").split())
            chain = hooks.get("chain", {}).get(sid, []) + [sid]
            if tf:
                inner = f'<Node{tf} name="{esc(sid)}/tf" id="{self.ids()}">{inner}</Node>'
            inner = f'<Node x="{fmt(-px)}" y="{fmt(-py)}" name="{esc(sid)}/offset" id="{self.ids()}">{inner}</Node>'
            # every animated node in the chain rests at 0,0 so keys are offsets from the pose
            for name in reversed(chain):
                op = hidden if name == sid else ""
                inner = f'<Node{op} name="{esc(name)}" id="{self.named_id(name)}">{inner}</Node>'
            inner = f'<Node x="{fmt(px)}" y="{fmt(py)}" name="{esc(sid)}/pivot" id="{self.ids()}">{inner}</Node>'
            return inner
        rid = self.named_id(sid) if sid else self.ids()
        return f'<Node{tf}{hidden} name="{esc(sid or "Group")}" id="{rid}">{inner}</Node>'

    def children(self, el, inherited, hooks):
        kids = [k for k in el if k.tag.replace(SVG_NS, "") in self.DRAWN + ("g",)]
        # SVG paints later siblings on top; in RML the first child is on top.
        return "".join(self.node(k, inherited, hooks) for k in reversed(kids))
