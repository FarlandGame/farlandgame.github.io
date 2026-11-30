"""Build small WebP prints from the exact public preview declared by each active work."""
import argparse
import hashlib
import io
import json
import os
import re
import time
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit
from urllib.request import Request, urlopen

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
PRINTS = DIST / "assets" / "prints"
MANIFEST = ROOT / "tools" / "archive-prints.json"
RECIPE = "max800x560-q78-v1"
OWNER = "FarlandGame"
MAX_BYTES = 32 * 1024 * 1024


def fetch(url, limit=MAX_BYTES):
    headers = {"User-Agent": "Farland-Studio-gallery", "Accept": "*/*"}
    if urlsplit(url).hostname == "api.github.com" and os.getenv("GH_TOKEN"):
        headers["Authorization"] = "Bearer " + os.environ["GH_TOKEN"]
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers=headers), timeout=30) as response:
                data = response.read(limit + 1)
                if len(data) > limit:
                    raise ValueError("Preview exceeds size budget")
                return data
        except OSError:
            if attempt == 2:
                raise
            time.sleep(1 + attempt)


def inside(base, relative):
    resolved = (base / relative).resolve()
    if not resolved.is_relative_to(base.resolve()) or resolved == base.resolve():
        raise ValueError(f"Invalid source path: {relative}")
    return resolved


def git_blob(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()


@lru_cache(maxsize=None)
def tree(repository):
    api = f"https://api.github.com/repos/{OWNER}/{repository}/git/trees/HEAD?recursive=1"
    payload = json.loads(fetch(api))
    if payload.get("truncated"):
        raise ValueError(f"Incomplete tree: {repository}")
    return {row["path"]: row["sha"] for row in payload["tree"] if row["type"] == "blob"}


def source(row, local):
    url = urlsplit(row["media"])
    if url.scheme != "https" or url.username or url.password or url.port:
        raise ValueError("Expected an approved HTTPS preview")
    parts = unquote(url.path).lstrip("/").split("/")
    if url.hostname == "farlandgame.github.io" and parts[0] == "assets":
        path = inside(DIST, "/".join(parts))
    elif url.hostname == "raw.githubusercontent.com" and len(parts) > 3 and parts[0] == OWNER and parts[2] in ("HEAD", "main"):
        repository, relative = parts[1], "/".join(parts[3:])
        if not re.fullmatch(r"[\w.-]+", repository) or any(p in ("", ".", "..") for p in parts):
            raise ValueError("Invalid raw image path")
        if repository == "farlandgame.github.io":
            path = inside(ROOT, relative)
        elif local:
            path = inside(local, repository + "/" + relative)
        else:
            sha = tree(repository)[relative]
            # Validate the response against the tree even if HEAD changes during the build.
            return sha, lambda: fetch("https://raw.githubusercontent.com/" + OWNER + "/" + repository + "/HEAD/" + quote(relative, safe="/"))
    else:
        raise ValueError("Unrecognized preview host or source path")
    if path.stat().st_size > MAX_BYTES:
        raise ValueError("Preview exceeds size budget")
    data = path.read_bytes()
    return git_blob(data), lambda: data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sources", type=Path, help="Use trusted local checkouts of the public subject repositories")
    parser.add_argument("--index", type=Path, default=DIST / "works-index.js")
    args = parser.parse_args()
    snapshot = args.index.read_text(encoding="utf-8").strip().removeprefix("window.STUDIO_WORKS = ").removesuffix(";")
    rows = json.loads(snapshot)
    old = json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.exists() else {}
    PRINTS.mkdir(parents=True, exist_ok=True)
    if not rows:
        raise ValueError("Refusing to build the gallery from an empty catalogue")
    jobs = []
    for row in rows:
        if not re.fullmatch(r"[a-z][a-z0-9-]{0,90}", row["id"]):
            raise ValueError("Invalid work ID")
        if row.get("media"):
            try:
                sha, read = source(row, args.sources)
            except Exception as exc:
                raise RuntimeError(f"Preview lookup failed for {row['id']}") from exc
            jobs.append((row["id"], sha, read))

    def generate(job):
        name, sha, read = job
        out = PRINTS / (name + ".webp")
        key = sha + ":" + RECIPE
        if old.get(name) == key and out.is_file() and out.stat().st_size:
            return name, key
        try:
            data = read()
            if git_blob(data) != sha:
                raise ValueError("Source image changed during sync")
            with Image.open(io.BytesIO(data)) as original:
                if original.width * original.height > 50_000_000:
                    raise ValueError("Source image exceeds pixel budget")
                im = ImageOps.exif_transpose(original).convert("RGB")
                im.thumbnail((800, 560), Image.Resampling.LANCZOS)
                temp = out.with_suffix(".tmp")
                im.save(temp, format="WEBP", quality=78, method=4)
                temp.replace(out)
        except Exception as exc:
            raise RuntimeError(f"Thumbnail build failed for {name}") from exc
        return name, key

    with ThreadPoolExecutor(max_workers=6) as pool:
        fresh = dict(pool.map(generate, jobs))
    for photo in PRINTS.glob("*.webp"):
        if photo.stem not in fresh:
            photo.unlink()
    MANIFEST.write_text(json.dumps(fresh, sort_keys=True, indent=2) + "\n", encoding="utf-8")
    print(f"{len(fresh)} verified gallery previews, {sum(p.stat().st_size for p in PRINTS.glob('*.webp')):,} bytes.")


if __name__ == "__main__":
    main()
