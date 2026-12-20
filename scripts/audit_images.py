"""Audit the exact image URLs in the weapon and armor catalogs. No downloads are saved."""
import argparse
import concurrent.futures
import json
from pathlib import Path
import urllib.error
import urllib.request

ROOT = Path(__file__).resolve().parents[1]


def probe(url):
    request = urllib.request.Request(url, headers={
        "User-Agent": "SkyrimFirchik/1.0 (public catalog link checker)",
        "Range": "bytes=0-31",
    })
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            content_type = response.headers.get("Content-Type", "").lower()
            header = response.read(32)
            signatures = (b"\x89PNG\r\n\x1a\n", b"\xff\xd8\xff", b"GIF87a", b"GIF89a")
            valid = header.startswith(signatures) or (header[:4] == b"RIFF" and header[8:12] == b"WEBP")
            return {"status": response.status, "image": content_type.startswith("image/") and valid,
                    "contentType": content_type}
    except urllib.error.HTTPError as error:
        return {"status": error.code, "image": False}
    except (urllib.error.URLError, TimeoutError, OSError) as error:
        return {"status": "network", "image": False, "error": str(error)}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", default="image-audit.json")
    parser.add_argument("--workers", type=int, default=6)
    args = parser.parse_args()
    db = json.loads((ROOT / "data/db.json").read_text(encoding="utf-8"))
    art = json.loads((ROOT / "data/item-art.json").read_text(encoding="utf-8"))["items"]
    records = []
    for section in ("weapons", "armor"):
        for item in db[section]:
            artwork = art.get(item["id"], {})
            urls = [artwork.get("imageUrl"), *(a.get("imageUrl") for a in artwork.get("alternatives", [])),
                    *artwork.get("fallbackImageUrls", [])]
            records.append({"id": item["id"], "name": item["name"], "section": section,
                            "urls": list(dict.fromkeys(u for u in urls if u))})
    # Primary URLs first; alternatives checked only for failures.
    cache = {}
    def check_batch(urls):
        urls = sorted(set(urls) - cache.keys())
        with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, min(8, args.workers))) as pool:
            for url, result in zip(urls, pool.map(probe, urls)):
                cache[url] = result
    check_batch(r["urls"][0] for r in records if r["urls"])
    check_batch(u for r in records if r["urls"] and not cache[r["urls"][0]]["image"] for u in r["urls"][1:])
    for row in records:
        row["checked"] = [{"url": u, **cache[u]} for u in row["urls"] if u in cache]
        row["status"] = ("ok" if row["checked"] and row["checked"][0]["image"] else
                         "fallback" if any(v["image"] for v in row["checked"]) else
                         "review")
    totals = {k: sum(r["status"] == k for r in records) for k in ("ok", "fallback", "review")}
    Path(args.output).write_text(json.dumps({"summary": totals, "items": records}, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Image audit:", totals)
    print("HTTP errors or anti-hotlink restrictions may be temporary; review, do not delete mappings automatically.")


if __name__ == "__main__":
    main()
