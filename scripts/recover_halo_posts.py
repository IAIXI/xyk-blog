#!/usr/bin/env python3

from __future__ import annotations

import argparse
import codecs
import json
import re
import tarfile
from pathlib import Path


POST_ENTRY_TEMPLATE = r"\('/registry/content\.halo\.run/posts/[^']+',_binary '((?:\\.|[^'])*)',\d+\)"
SNAPSHOT_ENTRY_TEMPLATE = (
    r"\('/registry/content\.halo\.run/snapshots/{snapshot_id}',_binary '((?:\\.|[^'])*)',\d+\)"
)


def decode_sql_payload(payload: str) -> str:
    return codecs.decode(payload, "unicode_escape").encode("latin1", "ignore").decode("utf-8", "ignore")


def load_sql_dump(backup_path: Path) -> str:
    with tarfile.open(backup_path, "r:gz") as tf:
        return tf.extractfile("halo/mysqlBackup/all-databases.sql").read().decode("utf-8", errors="ignore")


def find_base_snapshot_id(sql_dump: str, slug: str) -> tuple[str, str]:
    pattern = re.compile(
        r'\{"spec":\{"title":"([^"]+)","slug":"'
        + re.escape(slug)
        + r'","releaseSnapshot":"([^"]+)"(?:,"headSnapshot":"[^"]+")?,"baseSnapshot":"([^"]+)"'
    )
    match = pattern.search(decode_sql_payload(sql_dump))
    if not match:
        raise ValueError(f"Post slug not found in backup: {slug}")
    title, _, base_snapshot = match.groups()
    return title, base_snapshot


def extract_snapshot_content(sql_dump: str, snapshot_id: str) -> str:
    pattern = re.compile(SNAPSHOT_ENTRY_TEMPLATE.format(snapshot_id=re.escape(snapshot_id)))
    match = pattern.search(sql_dump)
    if not match:
        raise ValueError(f"Snapshot not found in backup: {snapshot_id}")
    payload = decode_sql_payload(match.group(1))
    snapshot = json.loads(payload)
    content = snapshot["spec"]["contentPatch"]
    if content.startswith("[{"):
        raise ValueError(
            f"Snapshot {snapshot_id} stores only a diff patch. Pick a full base snapshot instead."
        )
    return content.strip() + "\n"


def replace_body(file_path: Path, new_body: str) -> None:
    raw = file_path.read_text()
    if not raw.startswith("---\n"):
        raise ValueError(f"Unsupported frontmatter format: {file_path}")

    second = raw.find("\n---\n", 4)
    if second == -1:
        raise ValueError(f"Missing closing frontmatter delimiter: {file_path}")

    frontmatter = raw[: second + 5]
    file_path.write_text(frontmatter + "\n" + new_body)


def main() -> None:
    parser = argparse.ArgumentParser(description="Recover damaged Halo post bodies from a backup tar.gz.")
    parser.add_argument("backup", type=Path, help="Path to halo-backup-*.tar.gz")
    parser.add_argument("posts", nargs="+", type=Path, help="Markdown files to recover")
    args = parser.parse_args()

    sql_dump = load_sql_dump(args.backup)

    for post_file in args.posts:
        slug = post_file.stem
        title, snapshot_id = find_base_snapshot_id(sql_dump, slug)
        content = extract_snapshot_content(sql_dump, snapshot_id)
        replace_body(post_file, content)
        print(f"Recovered {post_file} from base snapshot {snapshot_id} ({title})")


if __name__ == "__main__":
    main()
