"""Refresh recent channel uploads without a YouTube API key."""
import concurrent.futures
import datetime as dt
import html
import json
import pathlib
import re
import subprocess
import xml.etree.ElementTree as ET

root = pathlib.Path(__file__).resolve().parents[1]
directory = root / "directory"
channels = json.loads((root / "tools/channels.json").read_text())
now = dt.datetime.now(dt.timezone.utc)
cache = directory / "latest/uploads.json"
previous = json.loads(cache.read_text()) if cache.exists() else {}


def fetch(channel):
    url = "https://www.youtube.com/feeds/videos.xml?channel_id=" + channel
    xml = subprocess.check_output(["curl", "-fsSL", "--max-time", "18", "--retry", "1", url])
    feed = ET.fromstring(xml)
    name = feed.findtext("{*}title")
    videos = []
    for entry in feed.findall("{*}entry"):
        vid = entry.findtext("{*}videoId", "")
        link = entry.find("{*}link").get("href", "")
        if not re.fullmatch(r"[\w-]{11}", vid, re.ASCII) or "/shorts/" in link:
            continue
        stats = entry.find(".//{*}statistics")
        videos.append(dict(id=vid, title=entry.findtext("{*}title"), channel=name,
                           date=entry.findtext("{*}published"),
                           views=int(stats.get("views")) if stats is not None else None))
    if not videos:
        raise ValueError("empty feed")
    print(name, len(videos), videos[0]["date"])
    return videos


def refresh(channel):
    try:
        return fetch(channel)
    except (ValueError, AttributeError, ET.ParseError, subprocess.CalledProcessError) as error:
        print("Feed unavailable", channel, error)
        return None


if __name__ == "__main__":
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        results = dict(zip(channels.values(), pool.map(refresh, channels.values())))
    if sum(bool(v) for v in results.values()) < len(channels) // 2:
        raise SystemExit("Too few feeds available. Keeping previous snapshot.")
    data = {key: (rows or previous.get(key, []))[:12] for key, rows in results.items()}
    cache.parent.mkdir(exist_ok=True)
    cache.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
