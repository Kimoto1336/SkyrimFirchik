"""Validate the source catalog and publish only compact, versioned static files."""
import hashlib
import json
from pathlib import Path
import re
import shutil
from urllib.parse import urlsplit
import console_batches

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
SECTIONS = ("weapons", "armor", "ammo", "spells", "alchemy", "collectibles", "artifacts", "companions")


def read_json(name):
    return json.loads((ROOT / "data" / name).read_text(encoding="utf-8"))


def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def validate(db, art):
    ids = set()
    for section in SECTIONS:
        assert isinstance(db[section], list), f"{section}: expected a list"
        for item in db[section]:
            assert item.get("id") and item.get("name"), f"{section}: missing id/name"
            assert item["id"] not in ids, f"Duplicate id: {item['id']}"
            ids.add(item["id"])
    # Existing non-catalog illustrations can remain as archival source records.
    for id_, artwork in art.items():
        for candidate in [artwork, *artwork.get("alternatives", [])]:
            for key in ("imageUrl", "sourceUrl"):
                url = candidate.get(key)
                assert not url or urlsplit(url).scheme == "https", f"{id_}: invalid {key}"
            for url in candidate.get("fallbackImageUrls", []):
                assert urlsplit(url).scheme == "https", f"{id_}: invalid fallback URL"
    return ids


def main():
    db, source, images = (read_json(n) for n in ("db.json", "sources.json", "item-art.json"))
    art = images["items"]
    validate(db, art)
    batches = console_batches.load_manifest()
    console_batches.validate(batches)
    builds, factions = read_json("builds.json"), read_json("factions.json")
    assert len({b["id"] for b in builds["builds"]}) == len(builds["builds"])
    assert len({f["id"] for f in factions["entries"]}) == len(factions["entries"])
    catalog_keys = {(section, item["id"]) for section in SECTIONS for item in db[section]}
    for b in builds["builds"]:
        assert b["level"] in ("beginner", "advanced", "challenge") and len(b["stages"]) == 3
        assert all((g["section"], g["id"]) in catalog_keys for g in b["gear"]), b["id"]
        assert b["skills"] and b["perks"] and b["sources"]
    for f in factions["entries"]:
        assert f["category"] in ("guild", "war", "story", "dlc", "quest")
        assert f["join"] and f["benefits"] and f["quests"] and f["outcomes"] and f["sources"]
        assert all(o["choice"] and o["result"] for o in f["outcomes"])
    for row in builds["builds"] + factions["entries"]:
        assert all(urlsplit(url).scheme == "https" and urlsplit(url).netloc for url in row["sources"])
    if DIST.exists():
        shutil.rmtree(DIST)
    shutil.copytree(ROOT / "assets", DIST / "assets")
    (DIST / ".nojekyll").touch()
    write_json(DIST / "data/db.json", db)
    write_json(DIST / "data/sources.json", source)
    write_json(DIST / "data/console-batches.json", batches)
    write_json(DIST / "data/builds.json", builds)
    write_json(DIST / "data/factions.json", factions)
    console_batches.publish(batches, DIST)
    for section in SECTIONS:
        write_json(DIST / "data/art" / f"{section}.json", {
            "items": {i["id"]: art[i["id"]] for i in db[section] if i["id"] in art}
        })
    # Fingerprint all published assets and data to prevent old JS from reading new data.
    digest = hashlib.sha256()
    for path in sorted(DIST.rglob("*")):
        if path.is_file():
            digest.update(path.relative_to(DIST).as_posix().encode())
            digest.update(path.read_bytes())
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    batch_count = sum(len(group["files"]) for group in batches["groups"])
    html = html.replace('id="batches-count">—', f'id="batches-count">{batch_count}')
    html = html.replace('id="builds-count">—', f'id="builds-count">{len(builds["builds"])}')
    html = html.replace('id="factions-count">—', f'id="factions-count">{len(factions["entries"])}')
    digest.update(html.encode())
    version = digest.hexdigest()[:12]
    html = html.replace("</head>", f'<meta name="site-version" content="{version}"></head>')
    html = re.sub(r'((?:href|src)="\./assets/[^"?]+\.(?:css|js))"', rf'\1?v={version}"', html)
    (DIST / "index.html").write_text(html, encoding="utf-8")
    size = sum(p.stat().st_size for p in DIST.rglob("*") if p.is_file())
    print(f"Built {len(SECTIONS)} catalogs, {len(art)} image records, {size:,} bytes; version {version}")


if __name__ == "__main__":
    main()
