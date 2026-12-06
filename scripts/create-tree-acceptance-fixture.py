#!/usr/bin/env python3
"""Create a disposable, offline Git tree for installed FLOE acceptance.

No existing repository is touched. The printed manifest is the source of truth
for tree completeness, content, history and stale-selection checks.
"""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile

root = Path(tempfile.mkdtemp(prefix="floe-tree-acceptance-"))
repo = root / "repository"
repo.mkdir()
home = root / "git-home"
home.mkdir()
env = {key: value for key, value in os.environ.items() if not key.startswith("GIT_")}
env.update({"GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull,
            "GIT_TERMINAL_PROMPT": "0", "GIT_AUTHOR_NAME": "FLOE Fixture",
            "GIT_AUTHOR_EMAIL": "fixture@example.invalid", "GIT_COMMITTER_NAME": "FLOE Fixture",
            "GIT_COMMITTER_EMAIL": "fixture@example.invalid", "HOME": str(home),
            "GIT_AUTHOR_DATE": "2026-01-01T00:00:00Z", "GIT_COMMITTER_DATE": "2026-01-01T00:00:00Z"})

def git(*args):
    return subprocess.check_output(["git", "-c", "core.hooksPath=" + str(root / "no-hooks"),
                                    "-c", "commit.gpgSign=false", *args], cwd=repo, env=env)

git("init", "-q", "-b", "main")
for directory in (repo, repo / "한글 folder"):
    directory.mkdir(exist_ok=True)
    for index in range(2050):
        (directory / f"file-{index:04d}.txt").write_text(f"fixture file {index}\n", encoding="utf-8")
tracked = repo / "한글 folder" / "history target.txt"
tracked.write_text("original content\n", encoding="utf-8")
(repo / "removed.txt").write_text("present only in first commit\n", encoding="utf-8")
(repo / "leaf-link").symlink_to("does-not-exist-outside-the-tree")
deep = repo
for _ in range(65):
    deep /= "d"
deep.mkdir(parents=True)
(deep / "deep.txt").write_text("depth-limit sentinel\n", encoding="utf-8")
git("add", "--all")
git("commit", "-qm", "Tree fixture baseline")
base = git("rev-parse", "HEAD").decode().strip()
tracked.write_text("updated 한글 content\n", encoding="utf-8")
(repo / "removed.txt").unlink()
(repo / "added.txt").write_text("present only in second commit\n", encoding="utf-8")
git("add", "--all")
git("commit", "-qm", "Update history target and replace one file")
head = git("rev-parse", "HEAD").decode().strip()
paths = sorted(git("ls-tree", "-r", "-z", "--name-only", "HEAD").decode().rstrip("\0").split("\0"))
# Keep unsupported working-tree layouts in history only: native open rejects
# on-disk symlinks and excessive depth. Historical tree reads must not follow them.
git("rm", "-qr", "--", "leaf-link", "d")
git("commit", "-qm", "Use supported checkout for historical tree acceptance")
checkout_head = git("rev-parse", "HEAD").decode().strip()
manifest = {"repository": str(repo), "base": base, "head": head, "checkoutHead": checkout_head,
            "leafCountIncludingSymlink": len(paths), "pathListSha256": hashlib.sha256("\0".join(paths).encode()).hexdigest(),
            "historyPath": "한글 folder/history target.txt", "baseContent": "original content\n",
            "headContent": "updated 한글 content\n", "symlink": "leaf-link",
            "depthLimitedPath": "/".join(["d"] * 65 + ["deep.txt"]),
            "expected": {"rootAndNestedPagination": True, "symlinkNotFollowed": True,
                         "depthLimitReportedAsPartial": True, "historyCommits": [head, base]},
            "clean": not bool(git("status", "--porcelain"))}
manifest_path = root / "manifest.json"
manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(manifest_path)
print(json.dumps(manifest, ensure_ascii=False, indent=2))
