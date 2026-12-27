"""Refresh data/citations.json from OpenAlex in the weekly and Pages builds.

Use the published DOI when indexed, otherwise the arXiv DOI. Adding both
versions could count a citing work twice. All counts share a single date,
so a failed request must leave the entire previous snapshot untouched.
"""
import datetime
import json
import sys
import tomllib
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBS = ROOT / "data" / "publications.toml"
OUT = ROOT / "data" / "citations.json"


def citation_count(doi):
    url = ("https://api.openalex.org/works/doi:" + urllib.parse.quote(doi.lower(), safe="/.")
           + "?select=id,cited_by_count")
    req = urllib.request.Request(url, headers={"User-Agent": "ccao2679.com citation refresh"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            data = json.load(r)
    except urllib.error.HTTPError as e:
        e.close()
        if e.code == 404:
            return None
        raise
    count = data.get("cited_by_count") if isinstance(data, dict) else None
    if type(count) is not int or count < 0 or not data.get("id"):
        raise ValueError(f"Invalid OpenAlex response for {doi}")
    return count


def main():
    pubs = tomllib.loads(PUBS.read_text())["pub"]
    by_id = {}
    for p in pubs:
        count = citation_count(p["doi"]) if p.get("doi") else None
        if count is None and p.get("arxiv"):
            count = citation_count(f"10.48550/arXiv.{p['arxiv']}")
        if count is not None:
            by_id[p["id"]] = count
    if not by_id:
        sys.exit("No works indexed by OpenAlex; keeping the old snapshot")
    counts = sorted(by_id.values(), reverse=True)
    h = sum(1 for i, c in enumerate(counts, 1) if c >= i)
    out = {"source": "OpenAlex", "updated": datetime.date.today().isoformat(),
           "total": sum(counts), "h_index": h, "by_id": by_id}
    OUT.write_text(json.dumps(out, indent=2) + "\n")
    print(f"{len(by_id)}/{len(pubs)} papers indexed, {out['total']} citations, h-index {h}")


if __name__ == "__main__":
    main()
