"""Generates visit-bag/scene.rml: the WANES visit-bag login scene + its interaction rig.
Pattern follows the Mutune login tape (tools/build_scene.py there).

Run from anywhere:   python3 tools/build_scene.py   then   rive <visit-bag dir> --once

View model `VisitBag` (auto-bound default instance; the page writes, the file reacts):
  emailText       string   typed on tag line 1 (page tail-trims to 18 chars)
  passwordText    string   dots on tag line 2 (page sends bullets, never the password)
  successText     string   the name on the flipped tag ("On our way, <name>")
  role            enum     none | patient | doctor | nurse | admin   badge icon
  focus           enum     none | email | password   email: tag swings to face you; password: seal slaps on
  status          enum     idle | submitting | error | success
  passwordVisible bool     flap cracks, the stethoscope chestpiece peeks out
  asleep          bool     tag droops, handle lies down, a slow z rises
  progress        number   0..100, tools sink into the bag and the frame closes
  lookX, lookY    number   -1..1, the bag leans and the tag sways (damped)
  keystroke       trigger  tag jiggle + clasp tick
"""
import itertools
import re
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from build_art import build  # noqa: E402
from svg2rml import fmt  # noqa: E402
from svgconv import Converter, Outliner  # noqa: E402

ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "scene.rml")
FONTS = os.path.join(ROOT, "fonts")

_counter = itertools.count(100)
ids = {}


def nid():
    return f"0:{next(_counter)}"


def I(name):
    if name not in ids:
        ids[name] = nid()
    return ids[name]


# ---------------------------------------------------------------- eases (cubic x1 y1 x2 y2)
SINE = (0.37, 0, 0.63, 1)
IN_OUT = (0.42, 0, 0.58, 1)
OUT_SOFT = (0, 0, 0.35, 1)
IN_FAST = (0.4, 0, 1, 1)
LAND = (0.3, 0, 0.4, 1)
FALL = (0.55, 0, 0.9, 0.45)
PROP = dict(x=13, y=14, rotation=15, scaleX=16, scaleY=17, opacity=18)


def kf(frame, value, ease):
    v = fmt(value)
    if ease == "hold":
        return f'<KeyFrameDouble value="{v}" frame="{frame}" interpolationType="hold"/>'
    if ease in ("linear", None):
        return f'<KeyFrameDouble value="{v}" frame="{frame}" interpolationType="linear"/>'
    x1, y1, x2, y2 = ease
    return (f'<KeyFrameDouble value="{v}" frame="{frame}" interpolationType="cubic">'
            f'<CubicEaseInterpolator x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/></KeyFrameDouble>')


class Anim:
    def __init__(self, name, duration, loop=None):
        self.name, self.duration, self.loop = name, duration, loop
        self.id = I("anim:" + name)
        self.tracks = {}

    def key(self, obj, prop, *frames):
        """frames: (frame, value, ease); ease shapes the segment that starts at that key."""
        self.tracks.setdefault(I(obj), {})[PROP[prop]] = frames
        return self

    def pose(self, obj, **props):
        for p, v in props.items():
            self.key(obj, p, (0, v, "hold"))
        return self

    def rml(self):
        loop = f' loopValue="{self.loop}"' if self.loop else ""
        out = [f'<LinearAnimation duration="{self.duration}"{loop} name="{self.name}" id="{self.id}">']
        for obj, props in self.tracks.items():
            out.append(f'<KeyedObject objectId="{obj}">')
            for prop, frames in props.items():
                out.append(f'<KeyedProperty propertyKey="{prop}">' + "".join(kf(*f) for f in frames) + "</KeyedProperty>")
            out.append("</KeyedObject>")
        return "".join(out) + "</LinearAnimation>"


# ---------------------------------------------------------------- view model
VM, VMI = I("vm"), I("vmi")
ENUMS = {
    "role": ("Role", ("none", "patient", "doctor", "nurse", "admin")),
    "focus": ("Focus", ("none", "email", "password")),
    "status": ("Status", ("idle", "submitting", "error", "success")),
}
STRINGS = ("emailText", "passwordText", "successText")
BOOLS = ("passwordVisible", "asleep")
NUMBERS = ("progress", "lookX", "lookY")
PR = {n: I("prop:" + n) for n in (*ENUMS, *STRINGS, *BOOLS, *NUMBERS, "keystroke")}
EV = {(k, v): I(f"ev:{k}:{v}") for k, (_, vals) in ENUMS.items() for v in vals}


def path(p):
    return f"{VM}-{PR[p]}"


def view_model_rml():
    enums = "".join(
        f'<DataEnumCustom name="{name}" id="{I("enum:" + k)}">'
        + "".join(f'<DataEnumValue key="{v}" value="{v.capitalize()}" id="{EV[(k, v)]}"/>' for v in vals)
        + "</DataEnumCustom>" for k, (name, vals) in ENUMS.items())
    props = ([f'<ViewModelPropertyEnumCustom enumId="{I("enum:" + k)}" name="{k}" id="{PR[k]}"/>' for k in ENUMS]
             + [f'<ViewModelPropertyString name="{k}" id="{PR[k]}"/>' for k in STRINGS]
             + [f'<ViewModelPropertyBoolean name="{k}" id="{PR[k]}"/>' for k in BOOLS]
             + [f'<ViewModelPropertyNumber name="{k}" id="{PR[k]}"/>' for k in NUMBERS]
             + [f'<ViewModelPropertyTrigger name="keystroke" id="{PR["keystroke"]}"/>'])
    inst = ([f'<ViewModelInstanceEnum propertyValue="{EV[(k, vals[0])]}" viewModelPropertyId="{PR[k]}"/>'
             for k, (_, vals) in ENUMS.items()]
            + [f'<ViewModelInstanceString propertyValue="{"Mona" if k == "successText" else ""}" viewModelPropertyId="{PR[k]}"/>' for k in STRINGS]
            + [f'<ViewModelInstanceBoolean propertyValue="false" viewModelPropertyId="{PR[k]}"/>' for k in BOOLS]
            + [f'<ViewModelInstanceNumber propertyValue="0" viewModelPropertyId="{PR[k]}"/>' for k in NUMBERS]
            + [f'<ViewModelInstanceTrigger viewModelPropertyId="{PR["keystroke"]}"/>'])
    return (enums + f'<ViewModel defaultInstanceId="{VMI}" name="VisitBag" id="{VM}">' + "".join(props)
            + f'<ViewModelInstance exports="true" name="Default" id="{VMI}">' + "".join(inst)
            + "</ViewModelInstance></ViewModel>")


def converters_rml():
    def mapper(name, a, b, c, d):
        return (f'<DataConverterRangeMapper minInput="{a}" maxInput="{b}" minOutput="{c}" maxOutput="{d}" '
                f'clampLower="true" clampUpper="true" name="{name}" id="{I("cv:" + name)}"/>')

    def interp(name, seconds, ease):
        x1, y1, x2, y2 = ease
        return (f'<DataConverterInterpolator interpolationType="cubic" duration="{seconds}" name="{name}" id="{I("cv:" + name)}">'
                f'<CubicEaseInterpolator x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/></DataConverterInterpolator>')

    def group(name, *members):
        return (f'<DataConverterGroup name="{name}" id="{I("cv:" + name)}">'
                + "".join(f'<DataConverterGroupItem converterId="{I("cv:" + m)}"/>' for m in members)
                + "</DataConverterGroup>")

    return "".join([
        mapper("LookToLean", -1, 1, -0.028, 0.028),     # whole bag leans ~1.6 deg at most
        mapper("LookToSway", -1, 1, 0.07, -0.07),       # the tag trails the lean
        mapper("LookToDrift", -1, 1, -5, 5),
        mapper("ProgressToTools", 0, 100, 30, 84),      # tools poke out 54 units when the form is empty
        mapper("ProgressToLens", 0, 100, 1, 0),         # frame lens closes as the form fills
        interp("EaseLean", 0.9, (0.25, 0, 0.2, 1)),
        interp("EaseSway", 1.4, (0.3, 0, 0.2, 1)),
        interp("EasePack", 0.7, IN_OUT),
        group("Lean", "LookToLean", "EaseLean"),
        group("Sway", "LookToSway", "EaseSway"),
        group("Drift", "LookToDrift", "EaseLean"),
        group("PackTools", "ProgressToTools", "EasePack"),
        group("PackLens", "ProgressToLens", "EasePack"),
    ])


def bind(prop, key, conv=None):
    c = f' converterId="{I("cv:" + conv)}"' if conv else ""
    return f'<DataBindContext sourcePathIds="{path(prop)}" propertyKey="{key}"{c}/>'


# ---------------------------------------------------------------- bound tag text
FONT_MONO, FONT_SANS = I("font:mono"), I("font:sans")


def text_run(name, x, y, prop, font, size, color, spacing=0, sample=""):
    sid = I("ts:" + name)
    return (f'<Text x="{x}" y="{y}" originValue="baseline" sizingValue="autoWidth" wrapValue="noWrap" name="{name}" id="{I("text:" + name)}">'
            f'<TextStylePaint fontSize="{size}" letterSpacing="{spacing}" fontAssetId="{font}" name="Style" id="{sid}">'
            f'<Fill name="Fill"><SolidColor colorValue="{color}" name="Color"/></Fill></TextStylePaint>'
            f'<TextValueRun styleId="{sid}" text="{sample}" name="Run">{bind(prop, 268)}</TextValueRun></Text>')


SLOTS = {
    "Bag/Tag/Line1": text_run("Line1", 42, 46, "emailText", FONT_MONO, 13, "FF23104F"),
    "Bag/Tag/Line2": text_run("Line2", 42, 84, "passwordText", FONT_MONO, 13, "FF23104F", spacing=1.5),
    "Bag/Tag/Name": text_run("Name", 42, 76, "successText", FONT_SANS, 16, "FF23104F"),
}
CHAINS = {
    "Bag": ["BagLook", "BagLift", "BagBreath"],
    "Bag/Tag": ["TagLook", "TagAmb", "TagMood"],
    "Bag/Tag/Card": ["CardFace", "CardFlip"],
    "Tools": ["ToolsPack"],
    "Bag/MouthLens": ["LensPack"],
}
BINDS = {  # node -> [(prop, propertyKey, converter)]
    "BagLook": [("lookX", 15, "Lean")],
    "TagLook": [("lookX", 15, "Sway")],
    "ToolsPack": [("progress", 14, "PackTools")],
    "LensPack": [("progress", 17, "PackLens")],
}


# ---------------------------------------------------------------- animations
def animations():
    A = []
    amb = Anim("Ambient", 662, "loop")  # 662 = 2 x 331; the tag runs on 263 inside it
    amb.key("BagBreath", "scaleY", (0, 1, SINE), (165, 1.006, SINE), (331, 1, SINE), (496, 1.004, SINE), (662, 1, "linear"))
    amb.key("TagAmb", "rotation", (0, -0.012, SINE), (131, 0.016, SINE), (263, -0.012, SINE), (394, 0.012, SINE),
            (526, -0.016, SINE), (662, -0.012, "linear"))
    A.append(amb)

    # sleep
    A.append(Anim("Awake", 1).pose("TagMood", rotation=0).pose("Zee", opacity=0, y=0, x=0)
             .pose("Bag/Handle/Strap", scaleY=1))
    sl = Anim("Asleep", 283, "loop")
    sl.key("TagMood", "rotation", (0, 0.27, SINE), (141, 0.3, SINE), (283, 0.27, "linear"))
    sl.pose("Bag/Handle/Strap", scaleY=0.62)
    sl.key("Zee", "opacity", (0, 0, OUT_SOFT), (60, 0.85, "hold"), (190, 0.85, IN_FAST), (250, 0, "hold"), (283, 0, "hold"))
    sl.key("Zee", "y", (0, 14, "linear"), (250, -34, "hold"), (283, -34, "hold"))
    sl.key("Zee", "x", (0, 0, SINE), (125, 7, SINE), (250, 0, "hold"), (283, 0, "hold"))
    A.append(sl)

    # keystroke: two alternating jiggles so every key restarts one
    A.append(Anim("Key_Rest", 1).pose("Bag/Tag", rotation=0).pose("Bag/Clasp/Turn", rotation=0))
    for name, a, b in (("Key_A", 0.045, -0.02), ("Key_B", 0.038, -0.024)):
        k = Anim(name, 26)
        k.key("Bag/Tag", "rotation", (0, 0, OUT_SOFT), (6, a, IN_OUT), (15, b, IN_OUT), (26, 0, "linear"))
        k.key("Bag/Clasp/Turn", "rotation", (0, 0, OUT_SOFT), (5, 0.28, IN_OUT), (16, 0, "linear"))
        A.append(k)

    # focus: card swing (email) and the CONFIDENTIAL seal (password)
    seal_off = dict(opacity=0, y=-64, rotation=-0.2, scaleX=1.15, scaleY=1.15)
    A.append(Anim("F_None", 1).pose("CardFace", rotation=0, scaleX=1, scaleY=1).pose("Seal", **seal_off))
    A.append(Anim("F_Email", 1).pose("CardFace", rotation=-0.15, scaleX=1.07, scaleY=1.07).pose("Seal", **seal_off))
    A.append(Anim("F_SealOn", 1).pose("CardFace", rotation=0, scaleX=1, scaleY=1)
             .pose("Seal", opacity=1, y=0, rotation=0, scaleX=1, scaleY=1))
    slap = Anim("F_Slap", 30).pose("CardFace", rotation=0, scaleX=1, scaleY=1)
    slap.key("Seal", "opacity", (0, 0, (0, 0, 0.2, 1)), (4, 1, "linear"))
    slap.key("Seal", "y", (0, -64, (0.5, 0, 0.9, 0.6)), (10, 4, LAND), (18, -2, IN_OUT), (26, 0, "linear"))
    slap.key("Seal", "rotation", (0, -0.2, (0.3, 0, 0.2, 1)), (10, 0.01, IN_OUT), (26, 0, "linear"))
    for p in ("scaleX", "scaleY"):
        slap.key("Seal", p, (0, 1.15, (0.3, 0, 0.2, 1)), (10, 0.96, IN_OUT), (19, 1.01, IN_OUT), (28, 1, "linear"))
    A.append(slap)

    # peek (Show password)
    A.append(Anim("P_Closed", 1).pose("Bag/Flap", scaleY=1).pose("Bag/Peek", opacity=0, y=-18, x=0))
    pk = Anim("P_Peek", 223, "loop").pose("Bag/Flap", scaleY=0.84).pose("Bag/Peek", opacity=1, y=0)
    pk.key("Bag/Peek", "x", (0, -2, SINE), (111, 3, SINE), (223, -2, "linear"))
    A.append(pk)

    # role badge
    icons = dict(none="Cross", patient="Patient", doctor="Doctor", nurse="Nurse", admin="Admin")
    for role in icons:
        r = Anim("R_" + role.capitalize(), 24)
        for k, v in icons.items():
            r.pose(f"Bag/Badge/{v}", opacity=1 if k == role else 0)
        for p in ("scaleX", "scaleY"):
            r.key("Bag/Badge", p, (0, 0.88, OUT_SOFT), (10, 1.05, IN_OUT), (24, 1, "linear"))
        A.append(r)

    # status
    def rest(a):
        a.pose("BagLift", y=0).pose("BagTip", rotation=0).pose("Scene/Shadow", scaleX=1, scaleY=1)
        a.pose("Spill", opacity=0)
        for t in ("Spill/Thermometer", "Spill/Bandage"):
            a.pose(t, x=0, y=0, rotation=0)
        a.pose("Bag/Flap", opacity=1).pose("Bag/FlapOpen", opacity=0, scaleY=1).pose("Bag/Mouth", opacity=0, scaleY=1)
        a.pose("Tools", y=0).pose("Tools/StethoscopeDrape", opacity=0).pose("Bag/Body/FlapShadow", opacity=1)
        a.pose("Bag/Clasp/Keeper", opacity=1).pose("CardFlip", scaleX=1)
        a.pose("Bag/Tag/Front", opacity=1).pose("Bag/Tag/Back", opacity=0)
        for t in ("Tools/Stethoscope", "Tools/Thermometer", "Tools/Bandage"):
            a.pose(t, rotation=0)
        return a

    A.append(rest(Anim("S_Idle", 1)))
    sub = rest(Anim("S_Submitting", 113, "loop"))   # lifted by the handle, slow bob
    sub.key("BagLift", "y", (0, -24, SINE), (56, -29, SINE), (113, -24, "linear"))
    for p in ("scaleX", "scaleY"):
        sub.key("Scene/Shadow", p, (0, 0.82, SINE), (56, 0.78, SINE), (113, 0.82, "linear"))
    A.append(sub)

    ok = rest(Anim("S_Success", 90))   # timed so the tag has flipped before the page routes (~1 s)
    ok.key("BagLift", "y", (0, -24, IN_OUT), (16, 3, LAND), (24, 0, "linear"))
    for p in ("scaleX", "scaleY"):
        ok.key("Scene/Shadow", p, (0, 0.82, IN_OUT), (16, 1, "linear"))
    for part in ("Bag/Flap", "Bag/Body/FlapShadow", "Bag/Clasp/Keeper"):
        ok.key(part, "opacity", (0, 1, "hold"), (8, 0, "hold"))
    for part, s0 in (("Bag/FlapOpen", 0.25), ("Bag/Mouth", 0.35)):
        ok.key(part, "opacity", (0, 0, "hold"), (8, 1, "hold"))
        ok.key(part, "scaleY", (0, s0, "hold"), (8, s0, OUT_SOFT), (20, 1.05, IN_OUT), (28, 1, "linear"))
    ok.key("Tools/StethoscopeDrape", "opacity", (0, 0, "hold"), (8, 1, "hold"))
    ok.key("Tools", "y", (0, 0, "hold"), (10, 0, (0.2, 0, 0.1, 1)), (32, -88, IN_OUT), (42, -84, "linear"))
    for t, r0, f0 in (("Tools/Stethoscope", 0.1, 12), ("Tools/Thermometer", -0.12, 15), ("Tools/Bandage", 0.14, 18)):
        ok.key(t, "rotation", (0, r0, "hold"), (f0, r0, OUT_SOFT), (f0 + 26, 0, "linear"))
    ok.key("CardFlip", "scaleX", (0, 1, "hold"), (18, 1, (0.5, 0, 0.9, 0.5)), (27, 0.02, (0.1, 0.5, 0.3, 1)), (40, 1, "linear"))
    ok.key("Bag/Tag/Front", "opacity", (0, 1, "hold"), (27, 0, "hold"))
    ok.key("Bag/Tag/Back", "opacity", (0, 0, "hold"), (27, 1, "hold"))
    A.append(ok)

    err = rest(Anim("S_Error", 168))   # tips over, tools spill, rights itself
    err.key("BagLift", "y", (0, -20, (0.5, 0, 0.9, 0.4)), (12, 0, "linear"))
    err.key("BagTip", "rotation", (0, 0, "hold"), (10, 0, FALL), (28, -0.165, LAND), (36, -0.148, IN_OUT),
            (46, -0.158, "hold"), (100, -0.158, (0.45, 0, 0.4, 1)), (132, 0.01, IN_OUT), (146, 0, "linear"))
    err.key("Scene/Shadow", "scaleX", (0, 1, "hold"), (12, 1, IN_OUT), (30, 0.9, "hold"), (100, 0.9, IN_OUT), (132, 1, "linear"))
    err.key("Spill", "opacity", (0, 0, "hold"), (24, 1, "hold"), (112, 1, IN_FAST), (130, 0, "hold"))
    err.key("Spill/Thermometer", "x", (0, 30, "hold"), (24, 30, OUT_SOFT), (46, 0, "hold"), (104, 0, IN_FAST), (128, 30, "linear"))
    err.key("Spill/Thermometer", "y", (0, -44, "hold"), (24, -44, (0.3, 0, 0.6, 1)), (42, 2, LAND), (48, 0, "hold"),
            (104, 0, IN_FAST), (128, -44, "linear"))
    err.key("Spill/Thermometer", "rotation", (0, -0.5, "hold"), (24, -0.5, OUT_SOFT), (46, 0, "hold"), (104, 0, IN_FAST), (128, -0.5, "linear"))
    err.key("Spill/Bandage", "x", (0, -64, "hold"), (28, -64, OUT_SOFT), (62, 0, "hold"), (106, 0, IN_FAST), (130, -64, "linear"))
    err.key("Spill/Bandage", "y", (0, -36, "hold"), (28, -36, (0.3, 0, 0.6, 1)), (44, 0, "hold"), (106, 0, IN_FAST), (130, -36, "linear"))
    err.key("Spill/Bandage", "rotation", (0, -2.6, "hold"), (28, -2.6, OUT_SOFT), (62, 0, "hold"), (106, 0, IN_FAST), (130, -2.6, "linear"))
    A.append(err)
    return A


# ---------------------------------------------------------------- state machine
def cond(prop, kind, value=None, op="equal"):
    if kind == "enum":
        return (f'<TransitionViewModelCondition opValue="{op}"><TransitionPropertyViewModelComparator>'
                f'<BindablePropertyEnum><DataBindContext sourcePathIds="{path(prop)}" propertyKey="637"/></BindablePropertyEnum>'
                f'</TransitionPropertyViewModelComparator><TransitionValueEnumComparator value="{EV[(prop, value)]}"/></TransitionViewModelCondition>')
    if kind == "bool":
        return (f'<TransitionViewModelCondition opValue="equal"><TransitionPropertyViewModelComparator>'
                f'<BindablePropertyBoolean><DataBindContext sourcePathIds="{path(prop)}" propertyKey="634"/></BindablePropertyBoolean>'
                f'</TransitionPropertyViewModelComparator><TransitionValueBooleanComparator value="{"true" if value else "false"}"/>'
                f'</TransitionViewModelCondition>')
    return (f'<TransitionViewModelCondition><TransitionPropertyViewModelComparator>'
            f'<BindablePropertyTrigger><DataBindContext sourcePathIds="{path(prop)}" propertyKey="686"/></BindablePropertyTrigger>'
            f'</TransitionPropertyViewModelComparator><TransitionValueTriggerComparator/></TransitionViewModelCondition>')


def tr(to, conds="", ms=0, ease=None, exit_full=False):
    e = ""
    if ease:
        x1, y1, x2, y2 = ease
        e = f'<CubicEaseInterpolator x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/>'
    it = ' interpolationType="cubic"' if ease else ""
    ex = ' enableExitTime="true" exitTimeIsPercetange="true" exitTime="100"' if exit_full else ""
    return f'<StateTransition stateToId="{I("st:" + to)}" duration="{ms}"{it}{ex}>{e}{conds}</StateTransition>'


def state(name, anim, x, y, transitions, reset=False):
    r = ' reset="true"' if reset else ""
    return f'<AnimationState x="{x}" y="{y}" animationId="{I("anim:" + anim)}"{r} id="{I("st:" + name)}">{"".join(transitions)}</AnimationState>'


def layer(name, entry, states):
    return (f'<StateMachineLayer name="{name}" id="{I("layer:" + name)}">'
            f'<AnyState x="640" y="-140"/><ExitState x="800" y="-140"/>'
            f'<EntryState x="0" y="0"><StateTransition stateToId="{I("st:" + entry)}"/></EntryState>'
            + "".join(states) + "</StateMachineLayer>")


def state_machine():
    L = [layer("Ambient", "amb", [state("amb", "Ambient", 160, 0, [])])]

    sleep_on, sleep_off = cond("asleep", "bool", True), cond("asleep", "bool", False)
    L.append(layer("Sleep", "awake", [
        state("awake", "Awake", 160, 0, [tr("asleep", sleep_on, 900, IN_OUT)]),
        state("asleep", "Asleep", 360, 0, [tr("awake", sleep_off, 450, IN_OUT)]),
    ]))

    key = cond("keystroke", "trigger")
    L.append(layer("Keystroke", "krest", [
        state("krest", "Key_Rest", 160, 0, [tr("keyA", key)]),
        state("keyA", "Key_A", 360, -80, [tr("keyB", key), tr("krest", exit_full=True)], reset=True),
        state("keyB", "Key_B", 360, 80, [tr("keyA", key), tr("krest", exit_full=True)], reset=True),
    ]))

    f = {k: cond("focus", "enum", k) for k in ("none", "email", "password")}
    vis, hid = cond("passwordVisible", "bool", True), cond("passwordVisible", "bool", False)
    leave = (0.5, 0, 0.75, 0.35)
    L.append(layer("Focus", "fnone", [
        state("fnone", "F_None", 160, 0, [tr("femail", f["email"], 420, IN_OUT), tr("fslap", f["password"] + hid)]),
        state("femail", "F_Email", 160, 160, [tr("fnone", f["none"], 420, IN_OUT), tr("fslap", f["password"] + hid)]),
        state("fslap", "F_Slap", 400, 0, [
            tr("fnone", f["none"], 320, leave), tr("femail", f["email"], 320, leave), tr("fnone", vis, 360, leave),
            tr("fon", exit_full=True)], reset=True),
        state("fon", "F_SealOn", 400, 160, [
            tr("fnone", f["none"], 320, leave), tr("femail", f["email"], 320, leave), tr("fnone", vis, 360, leave)]),
    ]))

    L.append(layer("Peek", "pclosed", [
        state("pclosed", "P_Closed", 160, 0, [tr("ppeek", vis, 520, (0.3, 0, 0.2, 1))]),
        state("ppeek", "P_Peek", 360, 0, [tr("pclosed", hid, 380, IN_OUT)]),
    ]))

    roles = ENUMS["role"][1]
    L.append(layer("Role", "r_none", [
        state("r_" + r, "R_" + r.capitalize(), 160 + i * 160, 0,
              [tr("r_" + o, cond("role", "enum", o), 200, IN_OUT) for o in roles if o != r], reset=True)
        for i, r in enumerate(roles)]))

    s = {k: cond("status", "enum", k) for k in ENUMS["status"][1]}
    L.append(layer("Status", "sidle", [
        state("sidle", "S_Idle", 160, 0, [
            tr("ssub", s["submitting"], 520, IN_OUT), tr("sok", s["success"], 200, IN_OUT), tr("serr", s["error"], 120)]),
        state("ssub", "S_Submitting", 360, 0, [
            tr("sok", s["success"], 160, IN_OUT), tr("serr", s["error"], 160), tr("sidle", s["idle"], 400, IN_OUT)]),
        state("sok", "S_Success", 560, -100, [tr("sidle", s["idle"], 400, IN_OUT)], reset=True),
        state("serr", "S_Error", 560, 100, [tr("sidle", s["idle"], 400, IN_OUT), tr("ssub", s["submitting"], 300, IN_OUT)], reset=True),
    ]))
    return f'<StateMachine name="VisitBagMachine" id="{I("sm")}">{"".join(L)}</StateMachine>'


# ---------------------------------------------------------------- assemble
def still_svg(outliner):
    """Reduced-motion / fallback still: rest pose, blank tag, text outlined (no font loading)."""
    import xml.etree.ElementTree as ET
    svg = build("still")

    def outline(m):
        el = ET.fromstring(m.group(0).replace("<text", '<text xmlns="http://www.w3.org/2000/svg"', 1))
        d = outliner(el)
        return f'<path d="{d}" fill="{el.get("fill")}"/>' if d else ""
    svg = re.sub(r"<text [^>]*>[^<]*</text>", outline, svg)
    dst = os.path.join(ROOT, "..", "..", "..", "public", "rive", "wanes-visit-bag-still.svg")
    with open(dst, "w", encoding="utf-8") as fh:
        fh.write(svg)


def main():
    outliner = Outliner({
        "Manrope": os.path.join(FONTS, "Manrope-ExtraBold.ttf"),
        "Plex Mono": os.path.join(FONTS, "IBMPlexMono-Regular.ttf"),
        "Aref Ruqaa": os.path.join(FONTS, "ArefRuqaa-Bold.ttf"),
    })
    conv = Converter(build("rig"), nid, I, outliner)
    art = conv.children(conv.root, {}, {"slot": SLOTS, "chain": CHAINS})
    for node, binds in BINDS.items():   # bound nodes: insert DataBindContext right after the open tag
        tag = f'name="{node}" id="{I(node)}">'
        assert tag in art, node
        art = art.replace(tag, tag + "".join(bind(p, k, c) for p, k, c in binds), 1)
    anims = animations()
    for a in anims:
        for obj in a.tracks:
            assert f'id="{obj}"' in art, (a.name, [k for k, v in ids.items() if v == obj])
    scene = (f'<Rive version="1" kind="fragment">\n'
             f'<Artboard defaultStateMachineId="{I("sm")}" viewModelId="{VM}" viewModelInstanceId="{VMI}" '
             f'width="560" height="760" name="VisitBag" id="0:2">\n{art}\n'
             + "".join(a.rml() for a in anims) + "\n" + state_machine() + "\n</Artboard>\n"
             + view_model_rml() + converters_rml()
             + f'<FontAsset file="fonts/IBMPlexMono-Tag.ttf" name="IBMPlexMono" id="{FONT_MONO}"/>'
             + f'<FontAsset file="fonts/Manrope-Tag.ttf" name="Manrope" id="{FONT_SANS}"/>\n</Rive>\n')
    still_svg(outliner)
    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write(scene)
    print("wrote", OUT, len(scene) // 1024, "KB")


if __name__ == "__main__":
    main()
