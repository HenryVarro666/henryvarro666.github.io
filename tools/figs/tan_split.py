"""Draw the bilingual split guide's paired movement diagrams. No external assets."""

from math import atan2, degrees, hypot
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / "static" / "media" / "tan-split"
OUT.mkdir(parents=True, exist_ok=True)
INK, HAIR, CLOTH, EDGE = "#19334b", "#142d43", "#264967", "#123148"
SKIN, SHADE, FAR = "#f1af7e", "#d17a55", "#cf805c"
TEAL, DIM, MINT = "#007d74", "#015d60", "#89e3c4"
BAD, GRAY, METAL = "#c1432c", "#7e94a6", "#49627b"
WHITE, PALE = "#fff", "#dce7ec"


def pt(a):
    return " ".join(f"{n:.2f}".rstrip("0").rstrip(".") for n in a)


def move(a, x, y):
    return a[0] + x, a[1] + y


def line(points, color=INK, w=2, dash=""):
    pattern = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<polyline points="{" ".join(map(pt, points))}" stroke="{color}" stroke-width="{w}" fill="none"{pattern}/>'


def shape(d, fill, outline="none", w=1):
    return f'<path d="{d}" fill="{fill}" stroke="{outline}" stroke-width="{w}"/>'


def circ(p, r, c, border="none", w=1):
    return f'<circle cx="{p[0]}" cy="{p[1]}" r="{r}" fill="{c}" stroke="{border}" stroke-width="{w}"/>'


def oval(x, y, rx, ry, fill):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}"/>'


def group(data, t):
    return f'<g transform="{t}">{data}</g>'


def at(p, d, angle=0):
    return group(d, f"translate({pt(p)}) rotate({angle:.1f})")


def symbol(name, p, angle=0):
    return at(p, f'<use href="#{name}"/>', angle)


def angle(a, b):
    return degrees(atan2(b[1] - a[1], b[0] - a[0]))


def bar(a, b, w=8, color=GRAY):
    return line([a, b], METAL, w + 1.8) + line([a, b], color, w) + line([a, b], "#adbecb", w * 0.29)


def pad(a, b, width=13):
    return (
        line([a, b], INK, width + 2) + line([a, b], "#415e78", width) + line([a, b], "#58738b", width * 0.5)
    )


def base(x, y=236, length=38):
    return pad((x - length / 2, y), (x + length / 2, y), 5)


def bench(x, y, x2, y2, seat=40):
    return (
        bar((x - 12, y + 6), (x - 25, 234))
        + bar((x + seat - 5, y + 4), (x + seat + 7, 234))
        + bar((x - 25, 230), (x + seat + 7, 230), 5)
        + base(x - 25)
        + base(x + seat + 7)
        + pad((x - 3, y), (x2, y2))
        + pad((x + 10, y), (x + seat, y))
    )


def target(p, r=13, c=TEAL):
    return circ(p, r, "none", WHITE, 4.8) + circ(p, r, "none", c, 2.6)


def guide(a, b, c=TEAL):
    return line([a, b], WHITE, 4, "5 4") + line([a, b], c, 2.35, "5 4")


def arrow(a, b, bend=0, c=TEAL):
    x, y = b[0] - a[0], b[1] - a[1]
    length = max(1, hypot(x, y))
    mid = move(a, x * 0.5 - y / length * bend, y * 0.5 + x / length * bend)
    data = f"M{pt(a)} Q{pt(mid)} {pt(b)}"
    tip = at(b, shape("M-10 -6 L2 0 -10 6 -8 0Z", c), angle(mid, b))
    return shape(data, "none", WHITE, 6.4) + shape(data, "none", c, 3.6) + tip


def cable(a, b):
    return line([a, b], METAL, 2.3) + circ(a, 7, INK, GRAY, 2.5) + circ(a, 2, WHITE) + circ(b, 4, INK)


def segment(a, b, thick, thin, far=False, calf=False):
    length = hypot(b[0] - a[0], b[1] - a[1])
    edge = "#99523d" if far else "#a45b41"
    tone = FAR if far else SKIN
    if length < 5:
        return circ(a, thick, tone, edge)
    x = length
    y = thick
    z = thin
    bulge = 1.26 if calf else 1.14
    d = (
        f"M0 {-y} Q{x * 0.42:.1f} {-y * bulge:.1f} {x:.1f} {-z} "
        f"A{z} {z} 0 1 1 {x:.1f} {z} Q{x * 0.37:.1f} {y * bulge:.1f} 0 {y} A{y} {y} 0 1 1 0 {-y}Z"
    )
    shade = (
        f"M-3 {y - 0.8} Q{x * 0.32:.1f} {y * 0.42:.1f} {x:.1f} {z - 0.65} "
        f"Q{x * 0.31:.1f} {y * bulge:.1f} -3 {y - 0.8}Z"
    )
    return at(a, shape(d, tone, edge, 1.15) + shape(shade, "#b55b43" if far else SHADE), angle(a, b))


def arm(s, e, w, far=False):
    return (
        segment(s, e, 10, 6.4, far)
        + segment(e, w, 7, 4.3, far, True)
        + circ(e, 6.25, FAR if far else SKIN)
        + circ(w, 6, FAR if far else SKIN, "#ac664d", 1)
    )


def leg(h, k, a, shoe=0, far=False, front=False):
    # The cuff follows the thigh even when bent at the hip.
    hem = tuple(round(h[i] + (k[i] - h[i]) * 0.56, 1) for i in (0, 1))
    return (
        segment(h, k, 14, 8.7, far)
        + segment(k, a, 9, 5.3, far, True)
        + circ(k, 8, FAR if far else SKIN)
        + line([h, hem], EDGE, 29)
        + line([h, hem], INK if far else CLOTH, 26)
        + at(
            hem,
            shape("M-7 -14H5V14H-7Z", INK if far else CLOTH) + shape("M1 -14H4V14H1Z", GRAY if far else MINT),
            angle(h, k),
        )
        + symbol("toe" if front else "shoe", a, shoe)
    )


def trunk(h, s, front=False, back=False, sag=False):
    length = max(30, hypot(s[0] - h[0], s[1] - h[1]))
    if front:
        d = "M-19 5 Q-18 -17 -28 -47 Q-33 -61 -24 -66 L-8 -71 Q0 -59 8 -71 L24 -66 Q33 -60 28 -46 Q18 -19 19 5Z"
        accents = "M-26 -47 Q-20 -41 -16 -55 Q-15 -35 -9 -25 L-16 2H-19Q-17 -18 -26 -47Z M24 -54Q21 -38 15 -30L13 2H18Q18 -21 24 -54Z"
        stripe = "M-14 -63 Q0 -57 14 -63" if back else "M5 -51L13 -52"
    else:
        d = "M-16 5 Q-13 -15 -20 -40 Q-25 -61 -13 -66 L2 -70 Q11 -69 15 -57 Q23 -47 17 -33 Q13 -20 15 -4 L16 4Z"
        accents = "M-18 -52 Q-15 -35 -7 -41 L-6 -18 L-11 3 L-16 3 Q-13 -20 -18 -52Z"
        stripe = "M7 -49 L13 -50"
    if sag:
        d = "M-16 5 Q-2 -16 -19 -40 Q-27 -61 -13 -66 L2 -70 Q11 -69 15 -57 Q23 -47 20 -33 Q21 -20 15 -4 L16 4Z"
        accents = "M-15 -42 Q0 -18 -6 0L-12 3Q-4 -18 -15 -42Z"
    torso = (
        shape(d, "url(#jersey)", DIM, 1.4)
        + shape(accents, "#006568")
        + shape(stripe, "none", MINT, 2.5)
        + shape("M-11 -4 Q1 -10 13 -7", "none", DIM, 1.2)
    )
    return at(h, group(torso, f"scale(1 {length / 62:.3f})"), angle(h, s) + 90)


def head(s, rot=0, front=False, back=False):
    return at(
        s,
        shape("M-7 -3L-7 -22H6V-7L0 -3Z", SHADE, "#9d5b44")
        + symbol("rear" if back else "face" if front else "profile", (0, -24)),
        rot,
    )


def side(
    h,
    s,
    k,
    a,
    e,
    w,
    *,
    rear=None,
    other=None,
    tilt=None,
    shoe=0,
    backshoe=None,
    near_weight="",
    far_weight="",
    sag=False,
):
    rot = angle(h, s) + 90
    if rot > 180:
        rot -= 360
    if tilt is None:
        tilt = rot * 0.86
    if rear is None:
        rear = (move(k, 6, -2), move(a, 7, -2))
    if other is None:
        other = (move(e, 6, -3), move(w, 6, -3))
    data = arm(move(s, 5, 0), *other, True) + far_weight
    data += leg(move(h, 3, -1), *rear, shoe if backshoe is None else backshoe, True)
    data += leg(h, k, a, shoe) + trunk(h, s, sag=sag) + head(s, tilt) + arm(s, e, w) + near_weight
    return data


def front(h, s, k, a, e, w, *, back=False, weight=""):
    # Input is the viewer's left side. Mirror about the hip's horizontal center.
    x = h[0]

    def mirror(p):
        return (2 * x - p[0], p[1])

    shoulders = (move(s, -25, 0), move(s, 25, 0))
    limbs = arm(shoulders[0], e, w) + arm(shoulders[1], mirror(e), mirror(w))
    legs = (
        leg(move(h, -12, 0), k, a, 0, False, True)
        + leg(move(h, 12, 0), mirror(k), mirror(a), 0, False, True)
        + line([move(h, -12, 2), move(h, 12, 2)], CLOTH, 22)
    )
    body = trunk(h, s, True, back) + head(s, 0, True, back)
    return legs + (limbs + body if back else body + limbs) + weight


def weight(p, kind="bell", tilt=0):
    return symbol(kind, p, tilt)


DEFS = """
<linearGradient id="jersey" x1="0" y1="0" x2="1" y2="1">
<stop stop-color="#009c92"/><stop offset="1" stop-color="#007772"/></linearGradient>
<g id="profile">
 <path fill="#f1af7e" stroke="#a45b41" d="M-7 11Q-14 1-10-9Q-4-17 8-12Q13-9 12-1L15 4L12 5L11 11Q9 15 3 13L-2 11"/>
 <path fill="#142d43" d="M-8 10Q-18-5-10-12Q-7-17 3-16Q10-16 14-12Q12-6 5-7L1-8L-1 2L-5 1Z"/>
 <path fill="#d17a55" d="M0 8Q6 12 11 10L10 13Q3 17 0 8"/>
 <circle cy="1" cx="-3" r="3.4" fill="#e99e73"/>
 <path d="M6-3l4 .5" stroke="#6c4537" stroke-width="1.4"/><circle cx="9" cy="0" r="1.1" fill="#182e42"/>
</g>
<g id="face">
 <path fill="#f1af7e" stroke="#a45b41" d="M-13-6Q-11-14 0-14Q11-14 13-6L10 8Q0 21-10 8Z"/>
 <path fill="#142d43" d="M-12 3Q-17-8-10-13Q-7-17 2-16Q18-17 12 4L9-6Q-4-10-10-5Z"/>
 <path d="M-8-2H-4M4-2H8M-2 7H2" stroke="#7b473c" stroke-width="1.2"/>
 <circle cx="-6" cy="1" r="1.2" fill="#1e3546"/><circle cx="6" cy="1" r="1.2" fill="#1e3546"/>
</g>
<g id="rear"><ellipse cy="-1" rx="13" ry="15" fill="#142d43"/><path d="M-9 9Q0 4 9 9" stroke="#25435e" fill="none"/></g>
<g id="shoe">
 <path d="M-6-4L5-3Q10 2 22 4Q27 6 24 10H-7Q-9 5-6-4Z" fill="#1e394e" stroke="#112b40"/>
 <path d="M-6 8H23" stroke="#bcd6da" stroke-width="2.4"/><path d="M2 0L10 4H5Z" fill="#89e3c4"/>
</g>
<g id="toe">
 <path d="M-6-4Q0-1 6-4L10 6Q9 13-9 10Q-11 4-6-4Z" fill="#1e394e"/>
 <path d="M-7 9H8" stroke="#bcd6da" stroke-width="2.5"/>
</g>
<g id="bell">
 <rect x="-15" y="-3.5" width="30" height="7" rx="2" fill="#577487"/>
 <path stroke="#192f44" stroke-width="8" d="M-12-10V10 M12-10V10"/>
 <path stroke="#4c697c" stroke-width="3" d="M-13-9V8 M11-9V8"/>
 <rect x="-5" y="-5" width="10" height="10" rx="3" fill="#efac7c" stroke="#a45b41"/>
</g>
<g id="end"><circle r="11" fill="#173448"/><circle r="7.5" fill="#415d75"/><circle r="3" fill="#a5c4d1"/></g>
<g id="plate"><circle r="19" fill="#1d394f"/><circle r="15" fill="#395770" stroke="#638399" stroke-width="1.5"/><circle r="8" fill="#18384b"/><circle r="4" fill="#b3c5cf"/></g>
"""


def save(key, first, second, compare=False, drill=False):
    # Keep only symbols used by this drawing. No font or network dependencies.
    import re

    used = first + second
    defs = re.sub(r'<g id="(\w+)">.*?</g>', lambda m: m[0] if f'#{m[1]}"' in used else "", DEFS, flags=re.S)
    floor = oval(160, 237, 109, 7, "#dfebee") + line([(28, 238), (292, 238)], "#cadde2", 1.4)
    # Center horizontal movements vertically, including their contact surface.
    if key in {"c2", "c4", "fix16"}:
        shift = "translate(0 -36)"
        first, second, floor = (group(item, shift) for item in (first, second, floor))
    bg = '<rect width="640" height="264" rx="12" fill="#f4f8f9"/>'
    divider = line([(320, 17), (320, 247)], "#cbdce1", 1.4)
    if compare and not drill:
        for x, c in [(34, BAD), (354, TEAL)]:
            divider += circ((x, 23), 12, c)
            divider += at(
                (x, 23), shape("M-4-4L4 4M-4 4L4-4" if x == 34 else "M-6 0L-2 4L6-5", "none", WHITE, 2.8)
            )
    else:
        divider += (
            circ((320, 131), 14, WHITE, PALE)
            + line([(314, 131), (326, 131)], TEAL, 2.6)
            + line([(321, 126), (326, 131), (321, 136)], TEAL, 2.6)
        )
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="264" viewBox="0 0 640 264" stroke-linejoin="round" stroke-linecap="round">\n'
        + "<defs>"
        + defs.strip()
        + "</defs>\n"
        + bg
        + floor
        + first
        + "\n"
        + group(floor + second, "translate(320 0)")
        + "\n"
        + divider
        + "\n</svg>\n"
    )
    (OUT / (key + ".svg")).write_text(svg, encoding="utf-8")


# Upper-body presses. All coordinate pairs are projected joint centers.
def dip(high=False, variation=None):
    ok = variation is True
    h = (145, 113) if high else (145, 144)
    s = (162, 52) if high else (162, 83)
    if variation is not None:
        h, s = ((137, 116), (162, 57)) if ok else ((154, 113), (154, 49))
    k = move(h, 7, 48) if variation is not None else move(h, 26, 42)
    a = move(k, -29, 35) if variation is not None else move(k, 31, 32)
    e = (154, 84) if high else (127, 87)
    w = (151, 118)
    d = (
        bar((114, 235), (114, 116))
        + base(114)
        + bar((114, 116), (190, 116), 6)
        + side(
            h,
            s,
            k,
            a,
            e,
            w,
            tilt=(0 if variation is not None else 27),
            shoe=10,
            other=(move(e, 7, -4), move(w, 10, -4)),
        )
        + pad((114, 120), (187, 120), 7)
        + circ(w, 5, SKIN)
        + bar((114, 124), (108, 235), 6)
        + base(107)
    )
    if variation is None:
        return d + (arrow((214, 115), (214, 59), 5) if high else "")
    c = TEAL if ok else BAD
    return d + guide(move(h, -26, 10), move(s, -26, -7), c) + target(h, 17, c)


def press(high=False, machine=False, smith=None, dumbbell=None):
    h, s = (150, 168), (104, 122) if machine else (91, 144)
    bad = smith is False or dumbbell is False
    if dumbbell is not None:
        s = (96, 132) if not bad else (93, 142)
    d = bench(144, 182, 72, 110 if machine else 130 if dumbbell is not None else 152, 43)
    if machine:
        e, w = ((129, 98), (154, 76)) if high else ((87, 143), (115, 110))
        d += bar((50, 233), (50, 50), 11) + bar((50, 50), (87, 37))
        d += bar((87, 37), w, 6) + circ((87, 37), 7, INK) + base(50)
        far = move(w, 12, -4)
        d += side(
            h,
            s,
            (195, 176),
            (204, 228),
            e,
            w,
            tilt=-42,
            other=(move(e, 17, -6), far),
            near_weight=pad(move(w, -5, 0), move(w, 6, 0), 5),
        )
        return d + (arrow((162, 115), (183, 84), 3) if high else "")
    e, w = ((97, 110), (99, 76)) if high else ((105, 162), (105, 126))
    if smith is not None:
        e, w = ((88, 154), (111, 122)) if bad else ((111, 157), (111, 122))
        d += (
            bar((111, 235), (111, 48), 6) + base(111) + bar((64, 235), (64, 48), 6) + bar((64, 48), (111, 48))
        )
    if dumbbell is not None:
        e, w = (107, 139), (116, 104)
        # More lumbar extension changes the torso angle while the bench stays fixed.
        if bad:
            s = (86, 116)
            d += shape("M85 122 Q110 96 164 160 L155 174 Q126 143 90 151Z", TEAL, DIM)
    fw = move(w, 12, -5)
    d += side(
        h,
        s,
        (194, 176),
        (208, 227),
        e,
        w,
        tilt=-56 if dumbbell is not None else -65,
        other=(move(e, 15, -5), fw),
        far_weight=weight(fw, "end") if dumbbell is not None else "",
        near_weight=weight(w, "bell", -20) if dumbbell is not None else weight(w, "plate"),
    )
    if smith is not None:
        c = BAD if bad else TEAL
        return d + guide((111, 86), (111, 179), c) + target(e, 10, c)
    if dumbbell is not None:
        c = BAD if bad else TEAL
        return (
            d
            + target((125, 135 if bad else 152), 13, c)
            + arrow((157, 144 if bad else 107), (147, 113 if bad else 137), 0, c)
        )
    return d + (arrow((146, 123), (142, 74), 5) if high else "")


def overhead(high):
    el, w = ((118, 67), (125, 31)) if high else ((102, 113), (101, 78))
    return (
        bar((160, 177), (160, 233))
        + base(160, 236, 100)
        + pad((160, 177), (160, 84), 36)
        + pad((130, 179), (190, 179), 10)
        + front(
            (160, 163),
            (160, 101),
            (126, 185),
            (121, 228),
            el,
            w,
            weight=weight(w) + weight((320 - w[0], w[1])),
        )
        + (arrow((82, 78), (96, 34), -5) + arrow((238, 78), (224, 34), 5) if high else "")
    )


def wide_bar(x, y, half=85):
    d = bar((x - half - 9, y), (x + half + 9, y), 4)
    for i in [-1, 1]:
        d += pad((x + i * half, y - 15), (x + i * half, y + 15), 8) + line(
            [(x + i * (half - 7), y - 11), (x + i * (half - 7), y + 11)], METAL, 3
        )
    return d


def upright(high):
    e, w = ((99, 78), (123, 102)) if high else ((130, 105), (123, 138))
    return (
        front((160, 133), (160, 71), (143, 180), (140, 228), e, w)
        + wide_bar(160, w[1], 75)
        + circ(w, 5.8, SKIN)
        + circ((320 - w[0], w[1]), 5.8, SKIN)
        + (arrow((67, 119), (66, 76), -9) + arrow((253, 119), (254, 76), 9) if high else "")
    )


def raise_front(high):
    e, w = ((177, 72), (210, 68)) if high else ((155, 105), (164, 139))
    fw = move(w, 9, -6)
    return side(
        (144, 134),
        (142, 72),
        (151, 182),
        (143, 228),
        e,
        w,
        other=(move(e, 9, -6), fw),
        far_weight=weight(fw, "end"),
        near_weight=weight(w, "end"),
    ) + (arrow((183, 138), (225, 87), 20) if high else "")


def seated_side(hx, hy):
    return bar((hx, hy + 20), (hx, 233)) + base(hx, 236, 62) + pad((hx - 15, hy + 17), (hx + 30, hy + 17), 10)


def seated_press(ok):
    h = (153, 166)
    s = (146, 103) if ok else (109, 123)
    w = move(s, 22, -23)
    e = move(w, -2, 34)
    d = bench(144, 181, 124 if ok else 75, 85 if ok else 111, 38) + side(
        h,
        s,
        (195, 176),
        (206, 228),
        e,
        w,
        other=(move(e, 12, -8), move(w, 10, -9)),
        far_weight=weight(move(w, 10, -9), "bell"),
        near_weight=weight(w, "bell"),
    )
    c = TEAL if ok else BAD
    return d + guide((118, 172), (97, 81), c) if ok else d + guide((123, 181), (54, 113), c)


save("a1", dip(), dip(True))
save("a2", press(), press(True))
save("a3", press(machine=True), press(True, machine=True))
save("a4", overhead(False), overhead(True))
save("a5", upright(False), upright(True))
save("a6", raise_front(False), raise_front(True))
save("fix1", press(smith=False), press(smith=True), True)
save("fix2", press(dumbbell=False), press(dumbbell=True), True)
save("fix3", dip(True, False), dip(True, True), True)
save("fix9", seated_press(False), seated_press(True), True)


# Pulling movements. Keep the pulley and seat fixed in both views.
def tower(x, y):
    return bar((x, 234), (x, y), 10) + base(x, 236, 52) + pad((x, 225), (x, 180), 16)


def neutral_pull(down, check=0, ok=True):
    h, s, k, a = (140, 165), (140, 103), (185, 177), (194, 228)
    e, w = ((139, 135), (168, 106)) if down else ((151, 95), (181, 76))
    if not ok:
        if down:
            s, e, w = (105, 112), (108, 145), (138, 121)
        else:
            s, e, w = (163, 108), (168, 74), (177, 41)
    elif check == 5:
        e, w = (146, 74), (171, 54)
    d = (
        seated_side(*h)
        + tower(239, 19)
        + bar((239, 19), (178, 19))
        + cable((178, 19), move(w, 5, -8))
        + line([w, move(w, 5, -8), move(w, 12, -4)], INK, 4)
        + side(
            h,
            s,
            k,
            a,
            e,
            w,
            other=(move(e, 13, -4), move(w, 12, -4)),
            near_weight=pad(move(w, -5, 1), move(w, 6, -1), 5),
        )
        + pad((164, 161), (186, 163), 12)
    )
    if check:
        c = TEAL if ok else BAD
        d += guide(move(h, -22, 2), move(s, -24, -12), c)
        if check == 5:
            d += arrow((203, 102), (203, 54 if ok else 37), 2, c) + target(w, 12, c)
        return d
    return d + (arrow((203, 80), (200, 109), -2) if down else "")


def row(pulled, kind):
    single = kind == "single"
    h, s, k, a = (117, 140), (166, 103), (151, 177), (135, 228)
    if single:
        h, s, k, a = (109, 141), (168, 121), (131, 184), (113, 228)
    e, w = ((134, 99), (151, 132)) if pulled else ((170, 137), (174, 171))
    if single:
        e, w = ((134, 103), (140, 137)) if pulled else ((170, 155), (172, 189))
    fw = move(w, 18, -4)
    d = ""
    if single:
        d += bar((220, 185), (220, 235)) + base(220, 236, 64) + pad((194, 185), (249, 185), 10)
    d += side(
        h,
        s,
        k,
        a,
        e,
        w,
        other=((194, 147), (213, 175)) if single else (move(e, 16, -6), fw),
        rear=((157, 180), (167, 227)) if single else None,
        far_weight=weight(fw, "end") if kind == "pair" else "",
        near_weight=weight(w, "plate" if kind == "bar" else "end"),
    )
    return d + (
        arrow((178, 169) if single else (211, 170), (153, 142) if single else (208, 126), 12)
        if pulled
        else ""
    )


def diagonal(down):
    e, w = ((109, 142), (143, 126)) if down else ((149, 86), (177, 66))
    return (
        seated_side(135, 165)
        + tower(251, 27)
        + cable((251, 27), move(w, 9, -6))
        + line([move(w, -4, -4), move(w, 9, -6), move(w, 4, 5)], METAL, 3)
        + side((135, 165), (121, 105), (181, 178), (192, 227), e, w, other=((148, 129), (174, 164)))
        + (arrow((205, 83), (159, 132), -6) if down else "")
    )


def lever(down):
    e, w = ((116, 133), (148, 110)) if down else ((142, 69), (150, 35))
    pivot = (78, 72)
    return (
        seated_side(134, 165)
        + tower(74, 72)
        + bar(pivot, w, 8)
        + circ(pivot, 10, INK)
        + circ(pivot, 4, GRAY)
        + side(
            (134, 165),
            (132, 103),
            (181, 178),
            (192, 227),
            e,
            w,
            other=(move(e, 10, -4), move(w, 12, -4)),
            near_weight=pad(move(w, -6, 0), move(w, 6, 0), 5),
        )
        + pad((160, 161), (185, 163), 12)
        + (arrow((184, 38), (176, 111), -20) + arrow((111, 107), (96, 139), 6) if down else "")
    )


def stool():
    return bar((160, 176), (160, 234), 12) + base(160, 236, 80) + pad((128, 180), (192, 180), 11)


def profile_inset(deg):
    # A side projection clarifies torso lean in the rear-view drawings.
    h = (0, 19)
    torso = at(h, trunk((0, 0), (0, -63)) + head((0, -63)), deg)
    d = group(torso, "translate(0 8) scale(.44)" if deg > 30 else "translate(0 11) scale(.47)") + circ(
        (0, 17 if deg > 30 else 20), 4, CLOTH
    )
    return at((61, 189), circ((0, 0), 36, WHITE, "#bad2da", 1.6) + guide((0, 24), (0, -28)) + d)


def wide_pull(down):
    y = 105 if down else 46
    # Seen from slightly above and behind, so the bar travels in front of the head.
    w, e = ((91, 110), (108, 137)) if down else ((91, 51), (113, 76))
    s = (160, 107 if down else 101)
    d = (
        stool()
        + bar((160, 226), (160, 16), 9)
        + bar((132, 16), (188, 16), 6)
        + cable((160, 16), (160, y))
        + bar((110, y), (210, y), 4)
        + pad((110, y), (77, y + 9), 5)
        + pad((210, y), (243, y + 9), 5)
        + front((160, 163), s, (126, 184), (119, 228), e, w, back=True)
        + profile_inset(-13 if down else 0)
    )
    return d + (arrow((68, 55), (68, 105), -5) + arrow((252, 55), (252, 105), 5) if down else "")


def lateral(high, bent=False, wrong=False, pull=False):
    h, s = (160, 133), (160, 83 if bent else 71)
    if pull:
        s = (160, 97)
    if high:
        e, w = (102, s[1] + 3), (70, s[1] + 12)
        if wrong:
            e, w = (108, s[1] + 20), (85, s[1] - 5)
        if pull:
            e, w = (103, 102), (116, 131)
    else:
        e, w = (124, s[1] + 31), (121, s[1] + 63)
        if pull:
            e, w = (127, 126), (126, 155)
    d = front(
        h,
        s,
        (141, 181),
        (135, 228),
        e,
        w,
        back=bent,
        weight=weight(w, "end") + weight((320 - w[0], w[1]), "end"),
    )
    if bent:
        d += profile_inset(45 if pull else 16)
    if wrong:
        return d + target(w, 15, BAD) + arrow((69, 118), (64, 67), -14, BAD)
    if high:
        o = 24 if pull else 0
        d += arrow((100, 140 + o), (53 + o, s[1] + 23), -12) + arrow((227, 143 + o), (267 - o, s[1] + 23), 12)
    return d


def curl(ok=True, check=False):
    e, w = ((169, 102), (154, 74)) if ok else ((158, 128), (149, 96))
    d = (
        tower(243, 76)
        + seated_side(132, 165)
        + cable((243, 76), move(w, 9, 0))
        + side((132, 165), (132, 103), (177, 177), (189, 228), e, w, near_weight=circ(w, 4, INK))
    )
    if check:
        c = TEAL if ok else BAD
        return d + guide((125, 103), (198, 103), c) + target(e, 10, c)
    return d + arrow((201, 108), (175, 63), 23)


def pressdown(check=False, ok=True):
    s, h = (150, 72), (138, 134)
    e, w = ((134, 103), (147, 135)) if check else ((154, 105), (173, 137))
    p = (232, 84 if check and ok else 23)
    d = tower(*p) + side(
        h,
        s,
        (154, 181),
        (139, 228),
        e,
        w,
        other=((175, 99), (191, 122)) if check else (move(e, 9, -5), move(w, 10, -4)),
    )
    d += cable(p, w) + circ(w, 5.6, SKIN, INK)
    if check:
        return d + target((167, 114) if ok else (168, 103), 15, TEAL if ok else BAD)
    return d + arrow((207, 103), (190, 149), -10)


def seated_row(ok):
    s, e, w = ((120, 106), (101, 134), (136, 144)) if ok else ((78, 112), (57, 139), (94, 127))
    d = (
        tower(246, 144)
        + seated_side(108, 166)
        + bar((213, 235), (232, 197))
        + pad((211, 232), (230, 198), 8)
        + cable((246, 144), w)
        + side(
            (108, 166),
            s,
            (158, 172),
            (200, 205),
            e,
            w,
            shoe=-54,
            near_weight=pad(move(w, 0, -7), move(w, 0, 7), 4),
        )
    )
    c = TEAL if ok else BAD
    return d + guide((83, 167), move(s, -25, -8), c) + target(w, 13, c)


save("b1", neutral_pull(False), neutral_pull(True))
save("b2", row(False, "bar"), row(True, "bar"))
save("b3", diagonal(False), diagonal(True))
save("b4", lever(False), lever(True))
save("b5", wide_pull(False), wide_pull(True))
save("b6", lateral(False, True), lateral(True, True))
save("b7", curl(), pressdown())
save("fix4", neutral_pull(True, 4, False), neutral_pull(True, 4), True)
save("fix5", neutral_pull(False, 5, False), neutral_pull(False, 5), True)
save("fix6", seated_row(False), seated_row(True), True)
save("fix8", lateral(True, wrong=True), lateral(True) + target((102, 74), 12), True)
save("fix13", curl(False, True), curl(True, True), True)
save("fix15", pressdown(True, False), pressdown(True), True)


# Lower body. Front and side projections emphasize different contact points.
def adduct(close):
    x = 139 if close else 94
    y = 183 if close else 176
    seat = stool() + pad((160, 175), (160, 93), 47)
    for p in (x, 320 - x):
        seat += bar((160, 191), (p, 201), 5) + bar((p, 201), (p, 230), 4) + base(p, 233, 26)
    d = seat + front((160, 161), (160, 99), (x, y), (x, 224), (116, 129), (114, 161))
    for i in (-1, 1):
        p = 160 + i * (160 - x - 14)
        d += bar((160, 207), (p, 192), 4) + pad((p, 177), (p, 194), 9)
        d += bar((160 + i * 32, 180), (160 + i * 46, 162), 4) + pad(
            (160 + i * 46, 156), (160 + i * 46, 166), 6
        )
    if close:
        d += arrow((75, 191), (118, 191), 3) + arrow((245, 191), (202, 191), -3)
    return d


def thrust(high):
    h, s, k, a = (
        ((143, 178), (81, 177), (192, 180), (193, 228))
        if high
        else ((132, 211), (81, 177), (171, 180), (193, 228))
    )
    e, w = ((112, 166), (145, 171)) if high else ((114, 179), (136, 201))
    d = (
        bar((69, 235), (69, 196))
        + base(69, 236, 58)
        + pad((45, 198), (92, 198), 14)
        + side(h, s, k, a, e, w, tilt=-49, near_weight=weight(move(h, 1, -7), "plate"))
    )
    if high:
        d += arrow((144, 140), (144, 98), 0) + guide((72, 178), (200, 180))
    return d


def squat(down, check=False, ok=True):
    h, s, k, a = (
        ((125, 170), (146, 110), (176, 181), (153, 228))
        if down
        else ((151, 133), (149, 71), (154, 181), (153, 228))
    )
    e = move(s, 36, -4) if ok else move(s, 25, 27)
    w = move(s, 10, -5)
    d = side(
        h, s, k, a, e, w, tilt=2, near_weight=group(weight((0, 0), "plate"), f"translate({pt(w)}) scale(.69)")
    )
    if check:
        c = TEAL if ok else BAD
        d += target(e, 12, c) + guide(move(s, -6, -4), move(s, 64, -4), c)
    elif down:
        d += arrow((107, 114), (84, 166), 8) + arrow((200, 120), (200, 90), 7)
    return d


def leg_curl(up):
    h, s, k = (146, 153), (206, 165), (99, 167)
    a = (115, 121) if up else (52, 176)
    roll = move(a, 10, 5) if up else move(a, 4, -13)
    d = (
        bar((117, 182), (110, 235))
        + base(110)
        + bar((212, 187), (216, 235))
        + base(216)
        + pad((109, 184), (146, 174))
        + pad((147, 174), (213, 186))
        + bar((216, 194), (258, 205), 5)
        + side(
            h,
            s,
            k,
            a,
            (224, 195),
            (258, 205),
            shoe=-19 if up else 78,
            tilt=87,
            rear=(move(k, -2, -3), move(a, -4, -4)),
            near_weight=pad((254, 201), (263, 208), 6),
        )
        + bar(k, roll, 6)
        + circ(k, 6, INK)
        + circ(k, 3, GRAY)
        + circ(roll, 12, INK)
        + circ(roll, 6, METAL)
    )
    return d + (arrow((46, 149), (94, 98), -32) if up else "")


def calf(high):
    a = (158, 204) if high else (147, 222)
    h, s, k = move(a, 0, -94), move(a, 2, -154), move(a, 0, -46)
    # Rear leg relaxed. Only the forefoot of the near leg is on the block.
    d = (
        bar((218, 234), (218, 41), 6)
        + base(218)
        + pad((162, 233), (202, 233), 10)
        + side(
            h,
            s,
            k,
            a,
            move(s, 28, 22),
            (216, 90) if not high else (216, 72),
            rear=(move(h, -6, 48), move(h, -51, 60)),
            other=(move(s, 19, 28), move(s, 23, 60)),
            shoe=40 if high else -13,
            backshoe=64,
        )
    )
    if high:
        d += arrow((143, 226), (143, 204), -4) + target((171, 226), 8)
    return d


def split_squat(hinge):
    h, s, k, a = (
        ((144, 177), (182, 128), (194, 181), (194, 228))
        if hinge
        else ((164, 169), (164, 106), (213, 186), (194, 228))
    )
    knee = (118, 217) if hinge else (127, 206)
    d = (
        bar((73, 179), (73, 235))
        + base(73, 236, 64)
        + pad((47, 184), (95, 184), 12)
        + side(
            h,
            s,
            k,
            a,
            move(s, 11, 33),
            move(s, 25, 61),
            rear=(knee, (82, 171)),
            backshoe=165,
            other=(move(s, 17, 31), move(s, 30, 61)),
            near_weight=weight(move(s, 25, 61), "end"),
            far_weight=weight(move(s, 30, 61), "end"),
        )
    )
    return d + guide(move(h, -21, 1), move(s, -22, -8)) + guide(move(k, 14, 0), move(a, 14, 3))


def deadlift(ok):
    h, s, k, a = (
        ((151, 133), (151, 71), (152, 181), (151, 228))
        if ok
        else ((168, 143), (149, 84), (182, 187), (151, 228))
    )
    w = (166, 138) if ok else (175, 149)
    d = side(
        h,
        s,
        k,
        a,
        move(s, 10, 33),
        w,
        other=(move(s, 19, 31), move(w, 15, -4)),
        near_weight=weight(w, "end"),
        far_weight=weight(move(w, 15, -4), "end"),
    )
    c = TEAL if ok else BAD
    return d + guide(move(s, -25, 0), move(a, -25, 0), c) + target(k, 14, c)


save("c1", adduct(False), adduct(True))
save("c2", thrust(False), thrust(True))
save("c3", squat(False), squat(True))
save("c4", leg_curl(False), leg_curl(True))
save("c5", calf(False), calf(True))
save("fix10", squat(True, True, False), squat(True, True), True)
save("fix11", split_squat(False), split_squat(True), True, True)
save("fix12", deadlift(False), deadlift(True), True)


# The home workout and three further technique comparisons.
def pull_up(high):
    y = 47 if high else 84
    w = (105, 21)
    e = (103, 59) if high else (120, 52)
    d = (
        bar((62, 21), (258, 21), 5)
        + pad((76, 21), (115, 21), 6)
        + pad((205, 21), (244, 21), 6)
        + front((160, y + 62), (160, y), (143, y + 109), (145, y + 154), e, w, back=True)
    )
    if high:
        d += arrow((78, 130), (78, 55), -4) + arrow((242, 130), (242, 55), 4)
    return group(d, "translate(20 6) scale(.875)")


def extension(up):
    e = (134, 67)
    w = (138, 32) if up else (103, 79)
    return (
        seated_side(145, 165)
        + side(
            (145, 165),
            (145, 102),
            (191, 176),
            (200, 228),
            e,
            w,
            other=(move(e, 6, 2), w),
            near_weight=weight(w, "bell", 90 if up else -22),
        )
        + (arrow((95, 66), (114, 20), -17) + target(e, 9) if up else "")
    )


def fly():
    w = (69, 104)
    return (
        stool()
        + bar((160, 214), (160, 52), 5)
        + pad((160, 85), (160, 147), 9)
        + front((160, 163), (160, 101), (121, 184), (114, 228), (102, 105), w, back=True)
        + line([(69, 104), (69, 57), (160, 49), (251, 57), (251, 104)], GRAY, 5)
        + pad((69, 97), (69, 112), 6)
        + pad((251, 97), (251, 112), 6)
        + arrow((99, 154), (59, 124), -13)
        + arrow((221, 154), (261, 124), 13)
    )


def prone_y():
    # Overhead view of the bench, with the athlete facing the pad.
    d = (
        base(160, 61, 84)
        + base(160, 199, 84)
        + pad((160, 66), (160, 189), 57)
        + front((160, 152), (160, 90), (127, 195), (115, 230), (112, 62), (93, 34), back=True)
    )
    return d + guide((119, 90), (79, 33)) + guide((201, 90), (241, 33))


def standing_curl(ok):
    e, w = ((144, 106), (166, 133)) if ok else ((120, 96), (145, 121))
    c = TEAL if ok else BAD
    return (
        side((144, 134), (144, 72), (151, 182), (143, 228), e, w, near_weight=weight(w, "plate"))
        + guide((144, 59), (144, 120), c)
        + target(e, 11, c)
    )


def rollout(ok):
    knee = (96, 222)
    h, s, w = ((121, 178), (181, 165), (221, 217)) if ok else ((143, 204), (202, 181), (260, 217))
    e = (202, 191) if ok else (232, 201)
    d = line([(27, 235), (285, 235)], GRAY, 5) + side(
        h,
        s,
        knee,
        (51, 212),
        e,
        w,
        tilt=86,
        shoe=144,
        sag=not ok,
        rear=((98, 221), (55, 210)),
        near_weight=weight(w, "plate"),
    )
    if ok:
        d += shape("M123 165 Q144 140 180 145 L186 149 Q152 150 123 168Z", DIM)
        return d + arrow((156, 135), (148, 104)) + target((152, 153), 17)
    return (
        d
        + guide((91, 206), (199, 162), BAD)
        + arrow((154, 133), (160, 166), 0, BAD)
        + target((160, 190), 14, BAD)
    )


save("home1", row(False, "single"), row(True, "single"))
save("home2", row(False, "pair"), row(True, "pair"))
save("home3", pull_up(False), pull_up(True))
save("home4", lateral(False, True, pull=True), lateral(True, True, pull=True))
save("home5", lateral(False), lateral(True))
save("home6", extension(False), extension(True))
save("fix7", fly(), prone_y(), True, True)
save("fix14", standing_curl(False), standing_curl(True), True)
save("fix16", rollout(False), rollout(True), True)
