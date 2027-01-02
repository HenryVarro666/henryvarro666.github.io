#!/usr/bin/env python3
"""Enhance Hugo's listed Notes after rendering. Use only public, listed URLs."""

import argparse
import hashlib
import json
import subprocess
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

from catalog import build as read_catalog

HERE = Path(__file__).resolve().parent
SITE = HERE.parents[2]
CENTRAL = ZoneInfo("America/Chicago")

# Only count files that belong to the article. Rebuilding the site or changing a
# global layout should never move every article to the top of the library.
PARTS = ["data/autoParts.json", "static/media/auto-parts"]
CALLS = ["content/notes/garage/dialogs.json", "static/media/auto-repair-english/[0-9]*.mp3"]
TRADE_LAB = ["layouts/_shortcodes/trading-lab.html", "assets/js/trading-lab.js", "assets/css/trading-lab.css"]
MARKET_SCREEN = ["layouts/_shortcodes/market-screen.html", "assets/js/market-screen.js", "assets/css/market-screen.css"]
EXTRAS = {
    "texas-private-sale": ["layouts/_shortcodes/tx-sale.html", "assets/figs/texas-private-sale.svg"],
    "michigan-to-texas": ["layouts/_shortcodes/mi-tx-tax.html", "assets/figs/michigan-to-texas.svg"],
    "home-public-ip": ["assets/figs/home-public-ip.svg", "layouts/_shortcodes/home-ip-check.html"],
    "llm-architectures": ["assets/figs/llm-architectures.svg", "layouts/_shortcodes/kv-cache-lab.html",
                          "layouts/_shortcodes/model-figures.html"],
    "reading-charts": MARKET_SCREEN,
    "market-events": MARKET_SCREEN,
    "trade-review": TRADE_LAB + MARKET_SCREEN,
    "option-chain": TRADE_LAB,
    "garage": [*CALLS, "layouts/_partials/garage-apr-diy.html"],
    "rs7-apr": ["layouts/_partials/garage-apr-diy.html", "content/notes/garage/apr-diy.js"],
    "auto-parts": PARTS,
    "auto-english-plan": PARTS + CALLS + ["assets/js/repair-progress.js"],
    "auto-repair-english": ["content/notes/garage/dialogs.json", "layouts/_shortcodes/repair-call.html"],
    "japanese-from-zero": ["layouts/_shortcodes/kana-board.html", "layouts/_shortcodes/word-board.html"],
    "spanish-from-zero": ["layouts/_shortcodes/spanish-practice.html"],
    "spanish-56-days": ["content/notes/spanish-from-zero/workbook.pdf", "assets/js/spanish-reader.js"],
    "tan-diet": ["assets/figs/tan-diet.svg", "layouts/_shortcodes/tan-swaps.html", "content/notes/tan-90-day-plan/foods.json"],
    "tan-three-day-split": ["layouts/_shortcodes/tan-split.html", "layouts/_shortcodes/tan-cues.html", "layouts/_partials/tan-art.html", "static/media/tan-split"],
    "tan-90-day-plan": ["layouts/_shortcodes/tan-plan.html"],
    "texas-california-salary": ["layouts/_shortcodes/tx-ca-salary.html"],
}


def modified(note):
    slug = note["id"]
    stem = "spanish-56" if slug == "spanish-56-days" else slug
    paths = [f"content/notes/{slug}", f"content/notes/{slug}.md", f"content/notes/{slug}.zh.md",
             f"layouts/notes/{slug}.html", f"static/media/{stem}", f"assets/js/{stem}.js",
             f"assets/css/{stem}.css", *EXTRAS.get(slug, [])]
    timestamp = subprocess.check_output(
        ["git", "log", "-1", "--format=%ct", "HEAD", "--", *paths], cwd=SITE, text=True
    ).strip()
    if timestamp:
        return datetime.fromtimestamp(int(timestamp), CENTRAL).isoformat()
    # Not yet committed, e.g. a new note in a local build.
    return note["date"]


def read_json(name):
    return json.loads((HERE / name).read_text(encoding="utf-8"))


def require(condition, message):
    if not condition:
        raise ValueError(message)


def prepare(notes, info, paths):
    index = {n["id"]: n for n in notes}
    nav = {}
    for n in notes:
        slug = n["id"]
        spec = info["notes"].get(slug)
        if spec is None:
            # Keep new public posts searchable before their editorial pass.
            spec = ["other", "guide", *n["title"], ""]
            info["areas"]["other"] = [["Other notes", "其他笔记"], ["More from the archive", "其他公开内容"]]
        area, kind, en, zh, keywords, *more = spec
        require(kind in info["kinds"] and all(k in info["areas"] for k in [area, *more]), slug)
        n.update(area=area, areas=[area, *more], kind=kind, short=[en, zh],
                 keywords=keywords, modified=modified(n))
        nav[slug] = {"collections": [], "before": [], "next": [], "related": []}

    def check(slug, section):
        require(slug in index, f"Unlisted note in navigation: {slug}")
        require(not section or any(s["h"][0] == section for s in index[slug]["sections"]),
                f"Missing chapter: {slug}#{section}")

    for area, links in info["quick"].items():
        for slug, section, *labels in links:
            check(slug, section)
            require(area in index[slug]["areas"] and len(labels) == 2, f"Check shortcut: {slug}")
    for path in paths:
        require(path["area"] in info["areas"] and path["steps"], path["id"])
        ids = []
        for step in path["steps"]:
            slug = step["id"]
            check(slug, step["h"])
            if slug not in ids:
                ids.append(slug)
        for pos, slug in enumerate(ids):
            links = nav[slug]
            links["collections"].append({"name": path["name"], "url": "/notes/?collection=" + path["id"]})
            if path["mode"] == "path":
                links["before"].extend(ids[max(0, pos-1):pos])
                links["next"].extend(ids[pos+1:pos+2])

    for slug, links in nav.items():
        links["related"] = [item for group in info["related"] if slug in group for item in group]
        seen = {slug}
        for kind in ("before", "next", "related"):
            entries = []
            for other in links[kind]:
                if other not in index or other in seen:
                    continue
                seen.add(other)
                entries.append({k: index[other][k] for k in ("url", "short")})
                if len(entries) == 2:
                    break
            links[kind] = entries
        area = index[slug]["area"]
        links["area"] = {"name": info["areas"][area][0], "url": "/notes/?area=" + area}
        links["note"] = index[slug]
    return nav


def enhance(public, url, role, payload, assets):
    target = public / url.strip("/") / "index.html"
    page = target.read_text(encoding="utf-8")
    marker = f'notes-{role}-data'
    require(marker not in page and page.count("</head>") == page.count("</body>") == 1,
            f"Expected a fresh Hugo build at {url}")
    # No HTML from titles or descriptions can close the JSON element.
    data = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    css = f'<link rel="stylesheet" href="{assets[role + ".css"]}">'
    js = (f'<script type="application/json" id="{marker}">{data}</script>'
          f'<script defer src="{assets[role + ".js"]}"></script>')
    page = page.replace("</head>", css + "</head>").replace("</body>", js + "</body>")
    target.write_text(page, encoding="utf-8")


def build(public):
    notes = read_catalog(public)
    info, paths = read_json("areas.json"), read_json("collections.json")
    navigation = prepare(notes, info, paths)
    assets = {}
    for name in ["reader.css", "reader.js", "directory.css", "directory.js"]:
        content = (public / "notes-ui" / name).read_bytes()
        assets[name] = f"/notes-ui/{name}?v={hashlib.sha256(content).hexdigest()[:12]}"
    pages = 0
    for n in notes:
        for url in set(n["url"]):
            enhance(public, url, "reader", navigation[n["id"]], assets)
            pages += 1
    directory = {key: info[key] for key in ("areas", "kinds", "quick")}
    directory.update(notes=notes, collections=paths)
    enhance(public, "/notes/", "directory", directory, assets)
    print(f"Notes: {len(notes)} articles, {pages} pages, "
          f"{sum(len(n['sections']) for n in notes)} sections, {len(paths)} collections")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("public", type=Path, nargs="?", default=SITE / "public")
    build(parser.parse_args().public)
