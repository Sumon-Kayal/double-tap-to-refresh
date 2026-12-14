"""Build isolated, unsigned instrumented variants; never modify the production tree."""
# Copyright (C) 2026 Sumon Kayal
# SPDX-License-Identifier: GPL-3.0-only
import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile


def build(source, output, browser="all"):
    source = source.resolve()
    output = output.resolve()
    targets = ("chromium", "firefox") if browser == "all" else (browser,)
    # Resolve the epoch in the original checkout, not the temporary non-Git tree.
    epoch = subprocess.check_output(["bash", "-c", ". scripts/lib.sh; source_epoch"],
                                    cwd=source, text=True).strip()
    env = {**os.environ, "SOURCE_DATE_EPOCH": epoch}
    with tempfile.TemporaryDirectory(prefix="dtr-debug-") as temporary:
        work = Path(temporary)
        for name in ("src", "manifests", "scripts"):
            shutil.copytree(source / name, work / name)
        for name in ("LICENSE.md", "LICENSE", "LICENSE.txt", ".source-date-epoch", "source-date-epoch"):
            if (source / name).is_file():
                shutil.copyfile(source / name, work / name)
        components = work / "src" / "debug"
        components.mkdir()
        for name in ("logger.js", "background.js", "worker.js", "panel.js"):
            shutil.copyfile(source / "debug" / name, components / name)
        hooks = json.loads((source / "debug" / "hooks.json").read_text(encoding="utf-8"))
        for name, edits in hooks.items():
            file = work / "src" / name
            text = file.read_text(encoding="utf-8")
            for before, after, *counts in edits:
                if text.count(before) != (counts[0] if counts else 1):
                    raise ValueError(f"Debug hook no longer matches {name}: {before}")
                text = text.replace(before, after)
            file.write_text(text, encoding="utf-8")
        # Preserve the debug marker in every browser-localized name, in the isolated copy only.
        for file in (work / "src" / "_locales").glob("*/messages.json"):
            catalog = json.loads(file.read_text(encoding="utf-8"))
            catalog["extensionName"]["message"] += " [Debug]"
            file.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        for browser in targets:
            file = work / "manifests" / f"{browser}.json"
            manifest = json.loads(file.read_text(encoding="utf-8"))
            if manifest["name"] != "__MSG_extensionName__":
                manifest["name"] += " [Debug]"
                manifest["action"]["default_title"] += " [Debug]"
            for content in manifest["content_scripts"]:
                content["js"].insert(0, "debug/logger.js")
            if browser == "firefox":
                manifest["background"]["scripts"][:0] = ["debug/logger.js", "debug/background.js"]
                manifest["browser_specific_settings"]["gecko"]["id"] = "double-tap-to-refresh-debug@sumon-kayal"
            else:
                manifest["background"]["service_worker"] = "debug/worker.js"
                manifest["version_name"] = manifest.get("version_name", manifest["version"]) + "-debug"
            file.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        subprocess.run(["bash", "scripts/build.sh", "all" if len(targets) == 2 else targets[0]],
                       cwd=work, env=env, check=True)
        packages = []
        for browser in targets:
            extension = "zip" if browser == "chromium" else "xpi"
            package, = (work / "dist").glob(f"double-tap-to-refresh-{browser}-*.{extension}")
            subprocess.run(["python3", "scripts/verify-package.py", browser, str(work), str(package), "--unsigned"],
                           cwd=work, check=True)
            packages.append((package, f"double-tap-to-refresh-{browser}-debug.{extension}"))
        output.mkdir(parents=True, exist_ok=True)
        for package, name in packages:
            shutil.copyfile(package, output / name)
            print(f"Verified debug package: {output / name}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--browser", choices=("chromium", "firefox", "all"), default="all")
    args = parser.parse_args()
    build(args.source, args.output, args.browser)
