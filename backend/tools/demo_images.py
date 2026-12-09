"""
Draws the demo artwork (book covers, banners, portraits, avatars) in the brand colours
and saves it to backend/seed-assets/, which the seed script then loads.

    pip install -r requirements-dev.txt     # CairoSVG (needs the Cairo library: `brew install cairo` on a Mac)
    python -m tools.demo_images             # run from the backend/ folder

Fonts used: "Source Serif 4" and "Inter" (install them on the computer first).
Real photos and covers replace these images through the admin panel.
"""

import base64
import io
import json
import math
import random
import re
import sys
from pathlib import Path

import cairosvg
from PIL import Image

BACKEND = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND))
from app.utils import slugify  # noqa: E402

DATA = BACKEND / "app" / "seed_data"
LOGO = BACKEND.parent / "public" / "images" / "logo.jpg"  # the project's logo (from the Telegram channel)
OUT = BACKEND / "seed-assets"

PALETTE = {
    "green950": "#052618",
    "green900": "#093D24",
    "green800": "#0C4B2C",
    "green700": "#105E36",
    "green600": "#187142",
    "turquoise": "#1E8C86",
    "turquoiseDark": "#135E5A",
    "gold": "#C9962B",
    "goldLight": "#E3C27A",
    "terracotta": "#B5532C",
    "terracottaDark": "#7E3518",
    "plum": "#4A2E5C",
    "ivory": "#FBF8F2",
    "sand": "#EFE6D2",
}
P = PALETTE
SERIF = "'Source Serif 4', serif"
SANS = "Inter, sans-serif"


# --------------------------------------------------------------------------- helpers


def rng(seed: str) -> random.Random:
    """Same seed -> same picture every time."""
    return random.Random(seed)


def esc(text: str) -> str:
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def wrap(text: str, width: int) -> list[str]:
    lines, line = [], ""
    for word in text.split():
        if line and len(f"{line} {word}") > width:
            lines.append(line)
            line = word
        else:
            line = f"{line} {word}".strip()
    if line:
        lines.append(line)
    return lines


def star(cx, cy, r, stroke, sw, opacity=1.0, fill="none") -> str:
    """8-point girih star = two squares, one rotated 45°."""
    s = r * 0.72
    sq = f'<rect x="{-s}" y="{-s}" width="{2 * s}" height="{2 * s}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
    return f'<g transform="translate({cx} {cy})" opacity="{opacity}">{sq}<g transform="rotate(45)">{sq}</g></g>'


def star_grid(w, h, step, stroke, opacity, sw=1.5) -> str:
    out = []
    for row, y in enumerate(range(0, h + step + 1, step)):
        offset = (row % 2) * step / 2
        for x in range(0, w + step + 1, step):
            out.append(star(x + offset, y, step * 0.42, stroke, sw, opacity))
    return "".join(out)


def arches(w, h, n, stroke, opacity) -> str:
    aw = w / n
    out = []
    for i in range(n):
        x = i * aw
        out.append(
            f'<path d="M{x + aw * 0.1} {h} V{h * 0.45} Q{x + aw * 0.1} {h * 0.2} {x + aw / 2} {h * 0.12} '
            f'Q{x + aw * 0.9} {h * 0.2} {x + aw * 0.9} {h * 0.45} V{h}" fill="none" stroke="{stroke}" stroke-width="2" opacity="{opacity}"/>'
        )
    return "".join(out)


def rings(cx, cy, r, n, stroke, opacity) -> str:
    return "".join(
        f'<circle cx="{cx}" cy="{cy}" r="{r / n * i}" fill="none" stroke="{stroke}" stroke-width="1.5" opacity="{opacity}"/>'
        for i in range(1, n + 1)
    )


def svg(w, h, body) -> str:
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{body}</svg>'


def save(name: str, svg_text: str) -> None:
    png = cairosvg.svg2png(bytestring=svg_text.encode("utf-8"))
    Image.open(io.BytesIO(png)).convert("RGB").save(OUT / f"{name}.webp", "WEBP", quality=86)


# --------------------------------------------------------------------------- artwork


def book_cover(title, author, bg, label, seed=None) -> str:
    r = rng(seed or title)
    W, H = 600, 900
    variant = r.randrange(3)
    accent = r.choice([P["gold"], P["goldLight"], P["sand"]])
    lines = wrap(title, 18 if len(title) > 40 else 15)[:5]
    fs = 46 if len(lines) > 3 else 54
    if variant == 0:
        art = star_grid(W, 420, 120, accent, 0.28)
    elif variant == 1:
        art = arches(W, 420, 4, accent, 0.4)
    else:
        art = rings(W / 2, 220, 260, 9, accent, 0.35) + star(W / 2, 220, 90, accent, 3, 0.9)
    title_svg = "".join(
        f'<text x="60" y="{550 + i * fs * 1.12}" font-family="{SERIF}" font-size="{fs}" font-weight="700" fill="{P["ivory"]}">{esc(t)}</text>'
        for i, t in enumerate(lines)
    )
    return svg(
        W, H,
        f'<rect width="{W}" height="{H}" fill="{bg}"/><g>{art}</g>'
        f'<rect x="0" y="440" width="{W}" height="{H - 440}" fill="{bg}"/>'
        f'<rect x="36" y="36" width="{W - 72}" height="{H - 72}" fill="none" stroke="{accent}" stroke-width="2" opacity="0.65"/>'
        f'<rect x="0" y="0" width="22" height="{H}" fill="#000" opacity="0.18"/>'
        f'<text x="60" y="470" font-family="{SANS}" font-size="17" font-weight="700" letter-spacing="3" fill="{accent}">{esc(label.upper())}</text>'
        f'<line x1="60" y1="488" x2="160" y2="488" stroke="{accent}" stroke-width="3"/>{title_svg}'
        f'<text x="60" y="{H - 80}" font-family="{SANS}" font-size="24" font-weight="600" fill="{accent}">{esc(author)}</text>',
    )


def wide_cover(seed, bg, bg2=P["green900"], motif=None, label=None, big=None) -> str:
    """1200×675 banner used for courses, papers, roundtables and competitions."""
    r = rng(seed)
    W, H = 1200, 675
    accent = P["gold"] if r.random() > 0.5 else P["goldLight"]
    motif = motif or r.choice(["stars", "arches", "rings"])
    cx = 760 + r.random() * 200
    cy = 300 + r.random() * 80
    if motif == "stars":
        art = star_grid(W, H, 150, accent, 0.18) + star(cx, cy, 230, accent, 4, 0.9) + star(cx, cy, 150, P["ivory"], 2, 0.5)
    elif motif == "arches":
        art = arches(W, H, 6, accent, 0.25) + (
            f'<path d="M{cx - 170} {H} V{cy} Q{cx - 170} {cy - 220} {cx} {cy - 280} Q{cx + 170} {cy - 220} {cx + 170} {cy} V{H}" '
            f'fill="{P["ivory"]}" fill-opacity="0.08" stroke="{accent}" stroke-width="4"/>'
        )
    elif motif == "rings":
        art = rings(cx, cy, 420, 12, accent, 0.3) + f'<circle cx="{cx}" cy="{cy}" r="70" fill="{accent}" opacity="0.9"/>'
    elif motif == "table":
        art = rings(cx, cy, 300, 4, accent, 0.25) + f'<circle cx="{cx}" cy="{cy}" r="120" fill="none" stroke="{accent}" stroke-width="5"/>'
        for i in range(9):
            a = i / 9 * math.pi * 2 + r.random()
            fill, op = (accent, 0.95) if i % 3 == 0 else (P["ivory"], 0.75)
            art += f'<circle cx="{cx + math.cos(a) * 200}" cy="{cy + math.sin(a) * 200}" r="{26 + r.random() * 8}" fill="{fill}" opacity="{op}"/>'
    elif motif == "pen":
        art = star_grid(W, H, 170, accent, 0.14) + (
            f'<g transform="translate({cx} {cy}) rotate(-35)">'
            f'<path d="M0 -260 L60 -40 L0 140 L-60 -40 Z" fill="{P["ivory"]}" opacity="0.92"/>'
            f'<path d="M0 -40 L0 140" stroke="{bg}" stroke-width="6"/><circle cx="0" cy="-40" r="14" fill="{bg}"/>'
            f'<rect x="-70" y="-330" width="140" height="70" rx="10" fill="{accent}"/></g>'
        )
    else:  # columns
        ccx, ccy = min(cx, 820), 400
        art = star_grid(W, H, 170, accent, 0.12)
        for i in range(5):
            art += f'<rect x="{ccx - 260 + i * 130}" y="{ccy - 130}" width="54" height="290" fill="{P["ivory"]}" opacity="{0.2 + i * 0.1}"/>'
        art += (
            f'<path d="M{ccx - 320} {ccy - 140} L{ccx + 30} {ccy - 290} L{ccx + 380} {ccy - 140} Z" fill="{accent}" opacity="0.9"/>'
            f'<rect x="{ccx - 320}" y="{ccy + 165}" width="700" height="26" fill="{accent}" opacity="0.9"/>'
        )
    big_svg = (
        f'<text x="70" y="{H - 80}" font-family="{SERIF}" font-size="190" font-weight="700" fill="{P["ivory"]}" opacity="0.95">{esc(big)}</text>'
        if big else ""
    )
    label_svg = (
        f'<text x="72" y="96" font-family="{SANS}" font-size="24" font-weight="700" letter-spacing="5" fill="{accent}">{esc(label.upper())}</text>'
        f'<line x1="72" y1="118" x2="200" y2="118" stroke="{accent}" stroke-width="4"/>'
        if label else ""
    )
    return svg(
        W, H,
        f'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{bg}"/>'
        f'<stop offset="1" stop-color="{bg2}"/></linearGradient></defs>'
        f'<rect width="{W}" height="{H}" fill="url(#g)"/>{art}{label_svg}{big_svg}',
    )


def medallion(name, initials, era, bg, seed=None) -> str:
    """900×1100 portrait-style card for classical thinkers."""
    r = rng(seed or name)
    W, H = 900, 1100
    accent = P["gold"]
    lines = wrap(name, 18)
    names = "".join(
        f'<text x="450" y="{975 + i * 52}" text-anchor="middle" font-family="{SERIF}" font-size="46" font-weight="700" fill="{P["ivory"]}">{esc(t)}</text>'
        for i, t in enumerate(lines)
    )
    return svg(
        W, H,
        f'<rect width="{W}" height="{H}" fill="{bg}"/>{star_grid(W, H, 140, accent, 0.12 + r.random() * 0.05)}'
        f'<path d="M170 900 V470 Q170 230 450 140 Q730 230 730 470 V900 Z" fill="{P["green950"]}" fill-opacity="0.55" stroke="{accent}" stroke-width="6"/>'
        f'<path d="M205 880 V478 Q205 262 450 182 Q695 262 695 478 V880 Z" fill="none" stroke="{P["goldLight"]}" stroke-width="2" opacity="0.7"/>'
        f'{star(450, 330, 70, accent, 4, 0.95)}'
        f'<text x="450" y="640" text-anchor="middle" font-family="{SERIF}" font-size="200" font-weight="700" fill="{P["ivory"]}">{esc(initials)}</text>'
        f'{names}<text x="450" y="{975 + len(lines) * 52 + 10}" text-anchor="middle" font-family="{SANS}" font-size="24" '
        f'font-weight="600" letter-spacing="3" fill="{accent}">{esc(era.upper())}</text>',
    )


def person_placeholder(bg=P["green800"]) -> str:
    """Neutral silhouette for team members whose real photo has not been added yet."""
    return svg(
        400, 400,
        f'<rect width="400" height="400" fill="{bg}"/>{star_grid(400, 400, 100, P["gold"], 0.14, 1.2)}'
        f'<circle cx="200" cy="200" r="120" fill="{bg}" stroke="{P["gold"]}" stroke-width="4"/>'
        f'<circle cx="200" cy="170" r="42" fill="{P["ivory"]}" opacity="0.85"/>'
        f'<path d="M122 280 Q122 220 200 220 Q278 220 278 280 Z" fill="{P["ivory"]}" opacity="0.85"/>',
    )


def logo_slide() -> str:
    """First slide of the home page slideshow: the logo on white."""
    data = base64.b64encode(LOGO.read_bytes()).decode()
    return svg(
        1600, 600,
        f'<rect width="1600" height="600" fill="#FFFBFA"/>'  # same off-white as the logo's own background
        f'<image x="250" y="70" width="460" height="460" href="data:image/jpeg;base64,{data}"/>'
        f'<text x="790" y="270" font-family="{SERIF}" font-size="76" font-weight="700" fill="{P["green800"]}">Al-Forob avlodidan</text>'
        f'<line x1="794" y1="305" x2="1000" y2="305" stroke="{P["gold"]}" stroke-width="5"/>'
        f'<text x="792" y="365" font-family="{SANS}" font-size="30" font-weight="600" fill="{P["green700"]}">Siyosiy falsafa · Siyosatshunoslik</text>'
        f'<text x="792" y="410" font-family="{SANS}" font-size="30" font-weight="600" fill="{P["green700"]}">Milliy maʼnaviyat va madaniyat</text>',
    )


def placeholder_slide(label: str, number: int) -> str:
    """Stand-in for a slideshow photo the client still has to provide; says so on the picture."""
    bg = [P["green800"], P["turquoiseDark"], P["terracottaDark"], P["plum"], P["green700"], P["green600"], P["green900"]][number % 7]
    return svg(
        1600, 600,
        f'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{bg}"/>'
        f'<stop offset="1" stop-color="{P["green950"]}"/></linearGradient></defs>'
        f'<rect width="1600" height="600" fill="url(#g)"/>{arches(1600, 600, 8, P["gold"], 0.22)}'
        f'<text x="800" y="270" text-anchor="middle" font-family="{SERIF}" font-size="64" font-weight="700" fill="{P["ivory"]}">{esc(label)}</text>'
        f'<text x="800" y="340" text-anchor="middle" font-family="{SANS}" font-size="28" font-weight="600" fill="{P["goldLight"]}">'
        f'Namuna slayd {number} — mijoz rasmi admin paneldan yuklanadi</text>',
    )


AVATAR_COLOURS = [P["green700"], P["turquoiseDark"], P["terracottaDark"], P["plum"], P["green600"], P["green800"]]


def avatar(name, bg=None) -> str:
    r = rng(name)
    bg = bg or r.choice(AVATAR_COLOURS)
    initials = "".join(part[0] for part in name.split()[:2]).upper()
    return svg(
        400, 400,
        f'<rect width="400" height="400" fill="{bg}"/>{star_grid(400, 400, 100, P["gold"], 0.18, 1.2)}'
        f'<circle cx="200" cy="200" r="120" fill="{bg}" stroke="{P["gold"]}" stroke-width="4"/>'
        f'<text x="200" y="238" text-anchor="middle" font-family="{SERIF}" font-size="112" font-weight="700" fill="{P["ivory"]}">{esc(initials)}</text>',
    )


# --------------------------------------------------------------------------- which picture for which item

BOOK_STYLE = {
    "political-science": (P["green800"], "Siyosatshunoslik"),
    "economics": (P["terracottaDark"], "Iqtisodiyot"),
    "philosophy-law": (P["plum"], "Falsafa va huquq"),
    "islam-modernity": (P["turquoiseDark"], "Islom va zamonaviylik"),
}

COURSE_STYLE = {  # code -> (colour, motif)
    "POL-101": (P["green700"], "columns"),
    "PHIL-110": (P["plum"], "arches"),
    "ECON-101": (P["terracottaDark"], "rings"),
    "ECON-102": (P["turquoiseDark"], "stars"),
    "GOV-201": (P["green800"], "stars"),
    "NAT-101": (P["green600"], "arches"),
    "NAT-102": (P["terracottaDark"], "arches"),
}

CLASSIC_COLOUR = {  # old blue backgrounds -> green
    "#14275E": P["green800"],
    "#1E3A8A": P["green700"],
}


def publication_style(p):
    series = {
        "national-statehood": (P["terracottaDark"], "arches", "Milliy davlatchiligimiz"),
        "national-spirituality": (P["green700"], "stars", "Milliy maʼnaviyatimiz"),
        "national-culture": (P["turquoiseDark"], "arches", "Milliy madaniyatimiz"),
        "economic-models": (P["green800"], "columns", "Iqtisodiy taraqqiyot modellari"),
    }
    if p["kind"] == "research":
        return series.get(p.get("series"), (P["green700"], None, "Tadqiqot"))
    if p["kind"] == "curated":
        return P["plum"], "rings", "Xalqaro jurnallar"
    if p["kind"] == "brief":
        return P["green600"], "columns", "Policy brief"
    return P["green700"], None, "Ilmiy maqola"


def load(name):
    return json.loads((DATA / f"{name}.json").read_text(encoding="utf-8"))


def main() -> None:
    OUT.mkdir(exist_ok=True)
    count = 0

    def put(name, svg_text):
        nonlocal count
        save(name, svg_text)
        count += 1

    people = load("people")
    for a in people["authors"]:
        art = person_placeholder() if a.get("placeholder") else avatar(re.sub(r"^(Dr\.|Prof\.)\s", "", a["name"]))
        put(f"author-{a['key']}", art)

    library = load("library")
    for b in library["books"]:
        bg, label = BOOK_STYLE[b["category"]]
        put(f"book-{slugify(b['title'])}", book_cover(b["title"], b["authors"], bg, label))
    for c in library["classics"]:
        bg = CLASSIC_COLOUR.get(c["color"], c["color"])
        put(f"classic-{c['slug']}", medallion(c["thinker"].replace(" (nisbat berilgan)", ""), c["initials"], c["era"], bg))

    for p in load("publications"):
        bg, motif, label = publication_style(p)
        put(f"pub-{p['slug']}", wide_cover(p["slug"], bg, motif=motif, label=label))

    for c in load("courses"):
        bg, motif = COURSE_STYLE[c["code"]]
        put(f"course-{c['slug']}", wide_cover(c["slug"], bg, motif=motif, label=c["code"]))

    hub = load("hub")
    for s in hub["sessions"]:
        put(f"session-{s['slug']}", wide_cover(s["slug"], P["green700"], motif="table", label="Davra suhbati"))
    for c in hub["competitions"]:
        put(f"competition-{c['number']}", wide_cover(c["slug"], P["terracottaDark"], motif="pen", big=f"#{c['number']}"))
        for w in c["winners"]:
            put(f"winner-{slugify(w['name'])}", avatar(w["name"]))

    extra = load("extras")
    for i, sl in enumerate(extra["slides"]):
        put(sl["image"], logo_slide() if i == 0 else placeholder_slide(sl["label"], i + 1))
    for t in extra["tour"]:
        put(f"tour-{t['slug']}", wide_cover(t["slug"], r_tour_colour(t["slug"]), motif=random.Random(t["slug"]).choice(["arches", "stars"]), label=t["place"]))

    print(f"{count} images written to {OUT}")


def r_tour_colour(seed: str) -> str:
    return random.Random(seed + "c").choice([P["green700"], P["turquoiseDark"], P["terracottaDark"], P["green800"], P["plum"]])


if __name__ == "__main__":
    main()
