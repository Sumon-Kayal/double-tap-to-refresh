#!/usr/bin/env python3
"""Compare a ZIP/XPI or unpacked directory against its source (not signature validation)."""
import argparse
from pathlib import Path
import stat
import zipfile

from package_integrity import manifests_match

# Only these Mozilla-generated files may differ in a signed XPI.
SIGNATURES = {"META-INF/manifest.mf", "META-INF/mozilla.sf", "META-INF/mozilla.rsa",
              "META-INF/cose.manifest", "META-INF/cose.sig"}


def archive_name(browser, package):
    """Classify by signature-file presence, not cryptographic authenticity."""
    if browser == "chromium":
        return "chromium.zip"
    with zipfile.ZipFile(package) as archive:
        present = SIGNATURES.intersection(archive.namelist())
    if not present:
        return "firefox-unsigned.xpi"
    required = {"META-INF/manifest.mf", "META-INF/mozilla.sf", "META-INF/mozilla.rsa"}
    cose = {"META-INF/cose.manifest", "META-INF/cose.sig"}
    if not required.issubset(present) or (present & cose and not cose.issubset(present)):
        raise ValueError("incomplete Mozilla signature files")
    return "firefox-signed.xpi"


def verify(browser, source, package, *, unsigned=False):
    src = source / "src"
    if not src.is_dir():
        raise ValueError("missing src/ in archived source")
    expected = {p.relative_to(src).as_posix(): p.read_bytes()
                for p in src.rglob("*") if p.is_file()
                and p.name not in {".DS_Store", "Thumbs.db"} and not p.name.endswith("~")}
    expected["manifest.json"] = (source / "manifests" / f"{browser}.json").read_bytes()
    license_file = next((source / name for name in ("LICENSE.md", "LICENSE", "LICENSE.txt")
                         if (source / name).is_file()), None)
    if license_file is None:
        raise ValueError("missing license in archived source")
    expected["LICENSE.txt"] = license_file.read_bytes()
    if not expected["LICENSE.txt"]:
        raise ValueError("empty license in source")
    allowed = SIGNATURES if browser == "firefox" and not unsigned else set()
    if package.is_dir():
        allowed = set()
        actual = {}
        for entry in package.rglob("*"):
            if entry.is_symlink():
                raise ValueError("symbolic link in unpacked payload")
            if entry.is_file():
                actual[entry.relative_to(package).as_posix()] = entry.read_bytes()
            elif not entry.is_dir():
                raise ValueError("unexpected entry in unpacked payload")
    else:
        with zipfile.ZipFile(package) as archive:
            entries = archive.infolist()
            if len({entry.filename for entry in entries}) != len(entries):
                raise ValueError("duplicate ZIP entries")
            if any(stat.S_ISLNK(entry.external_attr >> 16) for entry in entries):
                raise ValueError("symbolic link in ZIP payload")
            actual = {entry.filename: archive.read(entry) for entry in entries if not entry.is_dir()}
    missing = sorted(expected.keys() - actual.keys())
    extra = sorted(actual.keys() - expected.keys() - allowed)
    changed = sorted(name for name in expected.keys() & actual.keys() if expected[name] != actual[name])
    if (browser == "firefox" and not unsigned and not package.is_dir()
            and "manifest.json" in changed
            and manifests_match(expected["manifest.json"], actual["manifest.json"])):
        changed.remove("manifest.json")
    if missing or extra or changed:
        raise ValueError(f"package differs from archived source: missing={missing}, extra={extra}, changed={changed}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("browser", choices=("chromium", "firefox"))
    parser.add_argument("source", type=Path)
    parser.add_argument("package", type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--unsigned", action="store_true", help="reject signature entries in ZIP/XPI payloads")
    mode.add_argument("--archive-name", action="store_true", help="verify a package and print its local archive filename (not signature authentication)")
    args = parser.parse_args()
    try:
        name = archive_name(args.browser, args.package) if args.archive_name else None
        verify(args.browser, args.source, args.package,
               unsigned=args.unsigned or name in {"chromium.zip", "firefox-unsigned.xpi"})
        if name:
            print(name)
    except (OSError, ValueError, RuntimeError, zipfile.BadZipFile) as error:
        parser.exit(1, f"error: {error}\n")
