"""Resume an identical AMO submission; exit 3 if absent.

API: https://mozilla.github.io/addons-server/topics/api/addons.html#version-detail
"""
import argparse
import base64
import hashlib
import hmac
import io
import json
import os
from pathlib import Path
import secrets
import stat
import time
from urllib.error import HTTPError
from urllib.parse import quote, urlparse
from urllib.request import HTTPRedirectHandler, Request, build_opener
import zipfile

from package_integrity import manifests_match

API = "https://addons.mozilla.org/api/v5/addons/addon/"
SIGNATURES = {"META-INF/manifest.mf", "META-INF/mozilla.sf", "META-INF/mozilla.rsa",
              "META-INF/cose.manifest", "META-INF/cose.sig"}


class SafeRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if req.get_method() == "PATCH":
            raise ValueError("Refusing a Mozilla source upload redirect")
        if urlparse(newurl).scheme != "https":
            raise ValueError("Refusing an insecure Mozilla download redirect")
        redirected = super().redirect_request(req, fp, code, msg, headers, newurl)
        redirected.remove_header("Authorization")
        return redirected


def jwt_token():
    """Create the short-lived AMO token used for an authenticated request."""
    def encode(value):
        return base64.urlsafe_b64encode(value).rstrip(b"=")

    now = int(time.time())
    payload = {"iss": os.environ["WEB_EXT_API_KEY"], "iat": now,
               "exp": now + 60, "jti": secrets.token_hex(16)}
    data = encode(b'{"alg":"HS256","typ":"JWT"}') + b"." + encode(json.dumps(payload).encode())
    signature = hmac.new(os.environ["WEB_EXT_API_SECRET"].encode(), data, hashlib.sha256).digest()
    return (data + b"." + encode(signature)).decode()


def request(url, *, authenticated=True):
    parsed = urlparse(url)
    if parsed.scheme != "https":
        raise ValueError("Refusing an insecure Mozilla URL")
    headers = {}
    if authenticated and parsed.hostname == "addons.mozilla.org":
        headers["Authorization"] = "JWT " + jwt_token()
    with build_opener(SafeRedirect()).open(Request(url, headers=headers), timeout=60) as response:
        return response.read()


def attach_source(url, archive):
    """Attach a missing source archive to the authenticated version endpoint."""
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.netloc != "addons.mozilla.org":
        raise ValueError("Refusing to upload source outside the Mozilla API")
    data = archive.read_bytes()
    if not data:
        raise ValueError("Source archive is empty")
    boundary = secrets.token_hex(24)
    body = (f'--{boundary}\r\nContent-Disposition: form-data; name="source"; '
            'filename="firefox-source.tar.gz"\r\nContent-Type: application/gzip\r\n\r\n').encode()
    body += data + f'\r\n--{boundary}--\r\n'.encode()
    headers = {"Authorization": "JWT " + jwt_token(),
               "Content-Type": "multipart/form-data; boundary=" + boundary}
    with build_opener(SafeRedirect()).open(
            Request(url, data=body, headers=headers, method="PATCH"), timeout=60) as response:
        return response.read()


def verify_payload(data, source):
    expected = {p.relative_to(source).as_posix(): p.read_bytes()
                for p in source.rglob("*") if p.is_file()}
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        entries = archive.infolist()
        if len({entry.filename for entry in entries}) != len(entries):
            raise ValueError("Existing version contains duplicate ZIP entries")
        if any(stat.S_ISLNK(entry.external_attr >> 16) for entry in entries):
            raise ValueError("Existing version contains symbolic links")
        entries = [entry for entry in entries if not entry.is_dir()]
        by_name = {entry.filename: entry for entry in entries}
        actual = {name: archive.read(entry) for name, entry in by_name.items()
                  if name not in SIGNATURES}
    if ("manifest.json" in actual and "manifest.json" in expected
            and manifests_match(expected["manifest.json"], actual["manifest.json"])):
        actual["manifest.json"] = expected["manifest.json"]
    if actual != expected:
        raise ValueError("Existing Mozilla version has different contents; bump the manifest version")


def resume(source=Path("firefox"), destination=Path("dist/firefox-signed.xpi"),
           fetch=request, sleep=time.sleep, clock=time.monotonic, *, channel="unlisted",
           source_archive=None, upload_source=attach_source):
    if channel not in {"listed", "unlisted"}:
        raise ValueError("Invalid Mozilla distribution channel")
    if source_archive is not None and channel != "listed":
        raise ValueError("Source attachment recovery requires the listed channel")
    manifest = json.loads((source / "manifest.json").read_text())
    addon = manifest["browser_specific_settings"]["gecko"]["id"]
    # The API reads a version without a dot as an id; a "v" prefix makes it a lookup by number.
    lookup = manifest["version"] if "." in manifest["version"] else "v" + manifest["version"]
    url = API + quote(addon, safe="") + "/versions/" + quote(lookup, safe="") + "/"
    try:
        version = json.loads(fetch(url))
    except HTTPError as error:
        if error.code == 404:
            return False
        raise
    deadline = clock() + 900
    while True:
        if version.get("channel") != channel or version.get("version") != manifest["version"]:
            raise ValueError("Existing Mozilla version does not match the requested distribution channel and version")
        file = version.get("file") or {}
        if file.get("status") in {"disabled", "rejected"}:
            raise ValueError("Existing Mozilla version is disabled or rejected")
        # The developer API provides the uploaded file even while approval is pending.
        # Compare before polling, and again on the final signed file.
        if not file.get("url"):
            raise ValueError("Cannot verify the existing Mozilla submission: no file URL")
        data = fetch(file["url"])
        verify_payload(data, source)
        if source_archive is not None:
            if "source" not in version:
                raise ValueError("Cannot determine existing Mozilla source attachment")
            if not version["source"]:
                if version.get("is_source_editable") is not True:
                    raise ValueError("Mozilla source attachment is missing and cannot be edited")
                upload_source(url, source_archive)
                version = json.loads(fetch(url))
                if not version.get("source"):
                    raise ValueError("Mozilla did not confirm the source attachment; retry recovery")
                continue
        if file.get("status") == "public":
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(data)
            return True
        if clock() >= deadline:
            raise TimeoutError("Mozilla approval timeout; retry to resume this submission")
        sleep(10)
        version = json.loads(fetch(url))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--channel", choices=("listed", "unlisted"), default="unlisted")
    parser.add_argument("--source-archive", type=Path, help="Verified archive for new listed version recovery")
    args = parser.parse_args()
    try:
        raise SystemExit(0 if resume(channel=args.channel, source_archive=args.source_archive) else 3)
    except Exception as error:
        raise SystemExit(f"Signing resume failed: {error}") from None
