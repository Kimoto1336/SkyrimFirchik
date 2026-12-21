"""Generate and validate Skyrim in-game console TXT batches from one manifest."""
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
DOWNLOADS = Path("downloads/console-batches")
MANIFEST = Path("data/console-batches.json")
COMMAND = re.compile(
    r"(?:player\.additem 00[0-9A-F]{6} [1-9][0-9]{0,5}|"
    r"player\.addperk 00[0-9A-F]{6}|"
    r"player\.modav (?:carryweight|health|magicka|stamina) [1-9][0-9]{0,3}|"
    r"advskill (?:smithing|alchemy|enchanting) [1-9][0-9]{0,5}|"
    r"player\.setlevel [1-9][0-9]?)"
)
NAME = re.compile(r"[a-z][a-z0-9_]*\.txt")
README = "README_RU.txt"

def load_manifest():
    data = json.loads((ROOT / MANIFEST).read_text(encoding="utf-8"))
    seen = set()
    groups = set()
    assert data.get("groups") and data.get("sources"), "Empty batch manifest"
    for group in data["groups"]:
        assert re.fullmatch(r"[a-z][a-z0-9_-]*", group["id"])
        assert group["id"] not in groups and group["title"] and group["description"]
        groups.add(group["id"])
        assert group["files"], "Empty batch group"
        for batch in group["files"]:
            name = batch["name"]
            assert NAME.fullmatch(name) and name not in seen, f"Bad or repeated name: {name}"
            seen.add(name)
            assert batch["title"] and batch["description"]
            assert batch["commands"], f"{name}: no commands"
            assert len(batch["commands"]) == len(set(batch["commands"])), f"{name}: repeated commands"
            for cmd in batch["commands"]:
                assert COMMAND.fullmatch(cmd), f"{name}: unsupported command {cmd}"
    for source in data["sources"]:
        assert source["title"] and source["url"].startswith("https://")
    return data

def files(data):
    result = {
        batch["name"]: ("\n".join(batch["commands"]) + "\n").encode("ascii")
        for group in data["groups"] for batch in group["files"]
    }
    instructions = [
        "SKYRIMFIRCHIK — КОНСОЛЬНЫЕ BAT/TXT НАБОРЫ",
        "",
        "УСТАНОВКА",
        "1. Скачай нужный .txt, распакуй ZIP, если скачал весь архив.",
        "2. Положи TXT рядом со SkyrimSE.exe (Skyrim Special Edition / Anniversary Edition).",
        "   Steam: ...\\Steam\\steamapps\\common\\Skyrim Special Edition\\",
        "   Для оригинального Skyrim — рядом с TESV.exe. Если консоль не видит файл,",
        "   проверь расширение .txt и попробуй папку Data.",
        "3. Создай отдельное сохранение, открой консоль клавишей ~ / ё.",
        "4. Введи bat и имя без .txt, например bat materials_light, затем Enter.",
        "   Это текстовые скрипты консоли игры, не исполняемые BAT-файлы Windows.",
        "",
        "НАБОРЫ",
    ]
    for group in data["groups"]:
        instructions.append(group["title"].upper())
        for batch in group["files"]:
            instructions.append(f"  bat {batch['name'][:-4]} — {batch['title']}. {batch['description']}")
        instructions.append("")
    instructions.extend([
        "ВАЖНО",
        "Только для одиночной игры на ПК. Сохраняйся перед изменением персонажа.",
        "Пакеты с предметами и modav накапливают эффект при повторном запуске.",
        "Заменять количество предметов можно в Блокноте (последнее число в additem).",
        "Файлы используют стабильные Form ID Skyrim.esm. Болты Dawnguard, предметы",
        "Creation Club и модов не включены, поскольку их префиксы могут отличаться.",
        'Уточни ID через help "название предмета" 4 и используй player.additem с найденным ID.',
        "Прокачка навыков через advskill может привести к обычному повышению уровня.",
        "setlevel не выдаёт очки способностей и не заменяет естественную прокачку.",
        "Модификации деревьев навыков могут изменить действие пакета crafting_perks.",
        "",
        "ИСТОЧНИКИ",
        *[source["title"] + " — " + source["url"] for source in data["sources"]],
        "",
        "Неофициальный фанатский проект SkyrimFirchik. Наборы составлены для проекта.",
    ])
    result[README] = ("\n".join(instructions) + "\n").encode("utf-8")
    return result

def validate(data):
    expected = files(data)
    folder = ROOT / DOWNLOADS
    actual = {p.name for p in folder.iterdir() if p.is_file()}
    assert actual == set(expected), f"Batch files differ: {actual ^ set(expected)}"
    for name, content in expected.items():
        assert (folder / name).read_bytes() == content, f"{name}: regenerate with python scripts/console_batches.py --write"
    print(f"CONSOLE_BATCHES_OK files={len(expected)-1} commands={sum(len(f['commands']) for g in data['groups'] for f in g['files'])}")
    return expected

def publish(data, dist):
    expected = validate(data)
    folder = dist / DOWNLOADS
    folder.mkdir(parents=True, exist_ok=True)
    for name, content in expected.items():
        (folder / name).write_bytes(content)
    with ZipFile(folder / "skyrim_console_batches.zip", "w", compression=ZIP_DEFLATED) as archive:
        for name, content in sorted(expected.items()):
            # Fixed ZIP metadata keeps the built site hash deterministic.
            info = ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            info.compress_type = ZIP_DEFLATED
            archive.writestr(info, content)

if __name__ == "__main__":
    import sys
    data = load_manifest()
    if "--write" in sys.argv:
        folder = ROOT / DOWNLOADS
        folder.mkdir(parents=True, exist_ok=True)
        for name, content in files(data).items():
            (folder / name).write_bytes(content)
    validate(data)
