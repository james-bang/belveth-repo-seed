#!/usr/bin/env python3
"""Replay this batch's provenance without changing the workspace or old evidence.

Run from the seed root:
  python3 migration/records/capability-lifecycle/replay.py \
    --baseline .artifacts/capability-lifecycle/workspace-baseline.json \
    --output .artifacts/capability-lifecycle/replay-2026-09-20.json

The output path must be new. The JSON retains every identity check and patch
command's exit status, stdout and stderr, including unsuccessful replays.
"""

import argparse
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import platform
import re
import subprocess
import sys
import tempfile


def sha256(content):
    return hashlib.sha256(content).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--baseline", type=Path, help="Pre-change workspace JSON with a protected path/hash dictionary")
    parser.add_argument("--output", type=Path, help="New JSON result path; otherwise print the full result to stdout")
    args = parser.parse_args()
    if args.output and args.output.exists():
        parser.error(f"output already exists: {args.output}; choose a new result path")

    root = Path(__file__).resolve().parents[3]
    manifest_path = root / "migration/files.json"
    manifest_bytes = manifest_path.read_bytes()
    manifest = json.loads(manifest_bytes)
    errors = []
    identities = []
    replays = []
    env = {**os.environ, "LC_ALL": "C"}

    def run(command, cwd):
        result = subprocess.run(command, cwd=cwd, env=env, capture_output=True, text=True, errors="backslashreplace", check=False)
        return {"command": command, "cwd": str(cwd), "status": result.returncode, "stdout": result.stdout, "stderr": result.stderr}

    def check_identity(path, expected, role):
        absolute = root / path
        actual = sha256(absolute.read_bytes()) if absolute.is_file() else None
        identities.append({"role": role, "path": path, "expected": expected, "actual": actual, "match": actual == expected})
        if actual is None:
            errors.append(f"{role} {path}: recorded file is missing")
        elif actual != expected:
            errors.append(f"{role} {path}: SHA-256 differs: expected {expected}, got {actual}")

    report = {
        "startedAt": datetime.now(timezone.utc).isoformat(),
        "workspace": str(root),
        "runner": {"path": str(Path(__file__).resolve()), "sha256": sha256(Path(__file__).read_bytes())},
        "manifest": {"path": "migration/files.json", "sha256": sha256(manifest_bytes), "sourceCommit": manifest["sourceCommit"]},
        "environment": {"python": sys.version, "platform": platform.platform(), "patch": run(["patch", "--version"], root)},
        "gitHead": run(["git", "rev-parse", "HEAD"], root),
        "gitStatus": run(["git", "--no-optional-locks", "status", "--porcelain=v1", "--untracked-files=all"], root),
        "baseline": None,
        "identities": identities,
        "replays": replays,
        "errors": errors,
    }
    for name in ["gitHead", "gitStatus"]:
        if report[name]["status"]:
            errors.append(f"{name}: command failed: {report[name]['stderr'].strip()}")
    if report["environment"]["patch"]["status"]:
        errors.append("patch --version failed")

    if args.baseline:
        baseline_bytes = args.baseline.read_bytes()
        baseline = json.loads(baseline_bytes)
        report["baseline"] = {"path": str(args.baseline.resolve()), "sha256": sha256(baseline_bytes), "head": baseline["head"], "protectedCount": len(baseline["protected"])}
        for path, expected in sorted(baseline["protected"].items()):
            check_identity(path, expected, "protected")

    with tempfile.TemporaryDirectory(prefix="capability-lifecycle-replay-") as temporary:
        for index, entry in enumerate(manifest["files"]):
            target = entry["target"]
            check_identity(target, entry["targetHash"], "target")
            if entry["original"] is not None:
                check_identity(entry["original"], entry["originalHash"], "original")
            if entry["patch"] is not None:
                check_identity(entry["patch"], entry["patchHash"], "patch")

            item = {"target": target, "original": entry["original"], "patch": entry["patch"], "resultSha256": None, "targetSha256": None, "bytesEqual": False, "commandResult": None}
            replays.append(item)
            missing = [path for path in [target, entry["original"], entry["patch"]] if path is not None and not (root / path).is_file()]
            if missing:
                item["skipped"] = f"required input missing: {', '.join(missing)}"
                continue

            directory = Path(temporary) / str(index)
            directory.mkdir()
            product = directory / "target"
            if entry["original"] is not None:
                product.write_bytes((root / entry["original"]).read_bytes())
            if entry["patch"] is not None:
                command = ["patch", "--batch", "--forward", "--fuzz=0", "--no-backup-if-mismatch", "--", str(product), str(root / entry["patch"])]
                item["commandResult"] = run(command, directory)
                result = item["commandResult"]
                if result["status"]:
                    errors.append(f"{target}: patch exited {result['status']}")
                if re.search(r"\b(?:offset|fuzz)\b", result["stdout"] + result["stderr"], re.IGNORECASE):
                    errors.append(f"{target}: patch reported offset or fuzz; exact replay required")
            if not product.is_file():
                errors.append(f"{target}: replay produced no target file")
                continue
            produced = product.read_bytes()
            current = (root / target).read_bytes()
            item.update(resultSha256=sha256(produced), targetSha256=sha256(current), bytesEqual=produced == current)
            if produced != current:
                errors.append(f"{target}: replay bytes differ from current target")

    for reference in manifest["references"]:
        check_identity(reference["path"], reference["hash"], "reference")
    report["manifest"]["afterSha256"] = sha256(manifest_path.read_bytes())
    if report["manifest"]["afterSha256"] != report["manifest"]["sha256"]:
        errors.append("migration/files.json changed during replay")
    report["finishedAt"] = datetime.now(timezone.utc).isoformat()
    report["summary"] = {"targets": len(replays), "patchCommands": sum(item["commandResult"] is not None for item in replays), "byteMatches": sum(item["bytesEqual"] for item in replays), "identityChecks": len(identities), "errors": len(errors), "passed": not errors}
    rendered = json.dumps(report, ensure_ascii=False, indent=2) + "\n"
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        with args.output.open("x", encoding="utf-8") as output:
            output.write(rendered)
        print(json.dumps({"output": str(args.output.resolve()), **report["summary"]}, ensure_ascii=False))
        for error in errors:
            print(error, file=sys.stderr)
    else:
        print(rendered, end="")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
