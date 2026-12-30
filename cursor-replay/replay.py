"""Replay six Cursor install cases against a local ecc-universal 2.2.3.

Usage: python replay.py PATH_TO_node_modules/ecc-universal
Writes JSON to stdout. The package must be trusted. This is a disposable
workspace with a separate HOME, not a VM. No hooks are enabled.
"""

import hashlib
import json
import os
import platform
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

SKILL = "skills/frontend-slides/STYLE_PRESETS.md"
AGENT = ".agents/" + SKILL
CASES = {
    "clean": {},
    "append": {SKILL: "append"},
    "same length": {SKILL: "flip"},
    "missing": {AGENT: "remove"},
    "both": {SKILL: "flip", AGENT: "remove"},
    "swapped": {SKILL: "remove", AGENT: "flip"},
}
NOTE = "My release notes\r\nΩ\r\n".encode("utf-8")


def check(ok, detail):
    if not ok:
        raise ValueError(detail)


def project_env(root, node):
    env = {k: os.environ[k] for k in
           ("WINDIR", "SystemRoot", "COMSPEC", "OS", "PATHEXT", "PROCESSOR_ARCHITECTURE")
           if k in os.environ}
    env["PATH"] = os.pathsep.join([str(node.parent), os.defpath])
    env.update(CI="1", NO_COLOR="1", LANG="en_US.UTF-8")
    for folder, keys in [
        ("home", "HOME USERPROFILE"), ("tmp", "TMP TEMP TMPDIR"),
        ("home/AppData/Local", "LOCALAPPDATA"), ("home/AppData/Roaming", "APPDATA"),
        ("home/.config", "XDG_CONFIG_HOME"), ("home/.cache", "XDG_CACHE_HOME"),
        ("home/.local/share", "XDG_DATA_HOME"), ("home/.local/state", "XDG_STATE_HOME"),
    ]:
        path = root / folder
        path.mkdir(parents=True)
        for key in keys.split():
            env[key] = str(path)
    return env


def exercise(package, node, root, name, edits):
    env = project_env(root, node)
    project = root / "example"
    cursor = project / ".cursor"
    cursor.mkdir(parents=True)
    note = cursor / "my-notes.txt"
    note.write_bytes(NOTE)
    state = cursor / "ecc-install-state.json"
    record = {"case": name, "changes": edits, "commands": []}

    def invoke(action, rc=0):
        script = action if action != "install" else "install-apply"
        cmd = [node, package / "scripts" / (script + ".js")]
        if action == "install":
            cmd += ["--profile", "core", "--no-hooks"]
        job = subprocess.run(
            cmd + ["--target", "cursor", "--json"], cwd=project, env=env,
            capture_output=True, timeout=90, encoding="utf-8",
        )
        record["commands"].append([action, job.returncode])
        check(job.returncode == rc, (name, action, job.returncode, job.stderr[:250]))
        check(note.read_bytes() == NOTE, (name, action, "user file changed"))
        return json.loads(job.stdout)

    def files():
        names = []
        for op in json.loads(state.read_bytes())["operations"]:
            if op["kind"] != "copy-file" or op["ownership"] != "managed":
                continue
            path = Path(op["destinationPath"]).resolve()
            names.append(path.relative_to(cursor.resolve()).as_posix())
        check(len(names) == len(set(names)), "duplicate installed path")
        return sorted(names)

    def changed():
        return [k for k in baseline
                if not (cursor / k).is_file() or (cursor / k).read_bytes() != baseline[k]]

    invoke("install")
    baseline = {k: (cursor / k).read_bytes() for k in files()}
    check(baseline[SKILL] and baseline[SKILL] == baseline[AGENT], "fixture copies differ")
    record["managedCopies"] = len(baseline)
    record["fixtureBytes"] = len(baseline[SKILL])
    record["presetSHA256"] = hashlib.sha256(baseline[SKILL]).hexdigest()
    invoke("install")
    record["changedOnReinstall"] = changed()
    check(list(baseline) == files() and not record["changedOnReinstall"], "repeat install")
    check(invoke("doctor")["results"][0]["status"] == "ok", "initial health")

    expected = {}
    for key, mode in edits.items():
        path = cursor / key
        data = baseline[key]
        check(path.resolve().is_relative_to(cursor.resolve()), "bad fixture")
        if mode == "remove":
            path.unlink()
            expected[key] = "missing-managed-files"
        else:
            if mode == "flip":
                buf = bytearray(data)
                i = next(i for i, c in enumerate(buf) if 97 <= c <= 122)
                buf[i] -= 32
                data = bytes(buf)
            elif mode == "append":
                data += b"\nFixture line.\n"
            else:
                raise ValueError(mode)
            path.write_bytes(data)
            expected[key] = "drifted-managed-files"

    check(changed() == sorted(edits), "test input mismatch")
    result = invoke("doctor", rc=int(bool(edits)))["results"][0]
    observed = {}
    for issue in result["issues"]:
        check(issue.get("paths"), issue["code"])
        for p in issue["paths"]:
            key = Path(p).resolve().relative_to(cursor.resolve()).as_posix()
            observed[key] = issue["code"]
    record.update(doctor=result["status"], expected=expected, observed=observed)
    check(observed == expected, (expected, observed))
    repair = invoke("repair")
    record["repairedRecords"] = repair["summary"]["repairedCount"]
    record["changedAfterRepair"] = changed()
    check(record["repairedRecords"] == int(bool(edits)), "repair count")
    check(not record["changedAfterRepair"] and files() == list(baseline), "repair bytes")
    record["healthAfterRepair"] = invoke("doctor")["results"][0]["status"]
    check(record["healthAfterRepair"] == "ok", "final health")
    invoke("uninstall")
    record["leftoverCopies"] = [k for k in baseline if (cursor / k).exists()]
    record["stateRemoved"] = not state.exists()
    record["noteIntact"] = note.read_bytes() == NOTE
    check(not record["leftoverCopies"] and record["stateRemoved"], "uninstall")
    return record


def main(package):
    meta = json.loads((package / "package.json").read_bytes())
    check((meta["name"], meta["version"]) == ("ecc-universal", "2.2.3"), "wrong package")
    node = Path(shutil.which("node")).resolve()
    out = {
        "package": meta["name"], "version": meta["version"],
        "node": subprocess.check_output([node, "--version"], text=True).strip(),
        "os": platform.system(), "python": platform.python_version(), "checks": [],
    }
    for name, edits in CASES.items():
        with tempfile.TemporaryDirectory(prefix="replay-") as tmp:
            out["checks"].append(exercise(package, node, Path(tmp).resolve(), name, edits))
    print(json.dumps(out, indent=2))


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve(strict=True))
