import base64
import hashlib
import hmac
import importlib.util
import io
import json
import os
from pathlib import Path
import tempfile
import sys
import unittest
from unittest.mock import patch
import warnings
from urllib.error import HTTPError
import zipfile

sys.path.insert(0, str(Path(__file__).parents[1] / 'scripts'))
spec = importlib.util.spec_from_file_location('signing', Path(__file__).parents[1] / 'scripts/resume-firefox-signing.py')
signing = importlib.util.module_from_spec(spec)
spec.loader.exec_module(signing)


class SigningTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.source = Path(self.temp.name) / 'firefox'
        self.source.mkdir()
        self.manifest = {'version': '1.2.3', 'browser_specific_settings': {'gecko': {'id': 'addon@example.test'}}}
        (self.source / 'manifest.json').write_text(json.dumps(self.manifest))
        (self.source / 'code.js').write_text('example')
        self.dest = Path(self.temp.name) / 'dist/signed.xpi'
        self.payload = self.zip()
        self.calls = []

    def zip(self, changed=False, manifest=None):
        output = io.BytesIO()
        with zipfile.ZipFile(output, 'w') as archive:
            for file in self.source.iterdir():
                archive.writestr(file.name, manifest if file.name == 'manifest.json' and manifest is not None else (b'changed' if changed else file.read_bytes()))
            archive.writestr('META-INF/mozilla.rsa', b'signature')
        return output.getvalue()

    def version(self, status='public'):
        return json.dumps({'version': '1.2.3', 'channel': 'unlisted',
                           'file': {'url': 'https://example.test/addon.xpi', 'status': status}}).encode()

    def fetch(self, url):
        self.calls.append(url)
        return self.payload if url.endswith('.xpi') else self.version()

    def test_signed_version_reused(self):
        self.assertTrue(signing.resume(self.source, self.dest, fetch=self.fetch))
        self.assertEqual(self.dest.read_bytes(), self.payload)
        self.assertIn('addon%40example.test/versions/1.2.3/', self.calls[0])

    def test_manifest_formatting_only_is_accepted(self):
        self.payload = self.zip(manifest=json.dumps(self.manifest, indent=2, sort_keys=True).encode())
        self.assertTrue(signing.resume(self.source, self.dest, fetch=self.fetch))

    def test_semantic_or_ambiguous_manifest_changes_are_rejected(self):
        for value in [b'{"version":"9"}', b'{"version":"1.2.3","version":"1.2.3"}', b'invalid']:
            with self.subTest(value=value), self.assertRaisesRegex(ValueError, 'different contents'):
                signing.verify_payload(self.zip(manifest=value), self.source)

    def test_listed_channel_recovery(self):
        def listed(url):
            return self.payload if url.endswith('.xpi') else self.version().replace(b'unlisted', b'listed')
        self.assertTrue(signing.resume(self.source, self.dest, fetch=listed, channel='listed'))
        with self.assertRaisesRegex(ValueError, 'distribution channel'):
            signing.resume(self.source, self.dest, fetch=listed)

    def test_listed_missing_source_is_attached_once_before_approval(self):
        archive = Path(self.temp.name) / 'firefox-source.tar.gz'
        archive.write_bytes(b'source')
        attached = []
        def fetch(url):
            if url.endswith('.xpi'):
                return self.payload
            version = json.loads(self.version())
            version.update(channel='listed', source='https://example.test/source' if attached else None,
                           is_source_editable=True)
            return json.dumps(version).encode()
        def upload(url, path):
            self.assertIn('/versions/1.2.3/', url)
            self.assertEqual(path, archive)
            attached.append(path)
        self.assertTrue(signing.resume(self.source, self.dest, fetch=fetch, channel='listed',
                                       source_archive=archive, upload_source=upload))
        self.assertEqual(attached, [archive])
        self.assertTrue(signing.resume(self.source, self.dest, fetch=fetch, channel='listed',
                                       source_archive=archive, upload_source=upload))
        self.assertEqual(attached, [archive])

    def test_source_recovery_fails_closed_on_unknown_or_uneditable_source(self):
        for extra in [{}, {'source': None, 'is_source_editable': False}]:
            def fetch(url):
                if url.endswith('.xpi'):
                    return self.payload
                version = json.loads(self.version())
                version.update(channel='listed', **extra)
                return json.dumps(version).encode()
            with self.assertRaisesRegex(ValueError, 'source attachment'):
                signing.resume(self.source, self.dest, fetch=fetch, channel='listed',
                               source_archive=Path('source.tar.gz'),
                               upload_source=lambda *_: self.fail('must not upload'))
        self.assertFalse(self.dest.exists())

    def test_version_without_a_dot_is_looked_up_by_number(self):
        self.manifest['version'] = '7'
        (self.source / 'manifest.json').write_text(json.dumps(self.manifest))
        self.payload = self.zip()
        found = json.dumps({'version': '7', 'channel': 'unlisted',
                            'file': {'url': 'https://example.test/addon.xpi', 'status': 'public'}}).encode()

        def fetch(url):
            self.calls.append(url)
            return self.payload if url.endswith('.xpi') else found
        self.assertTrue(signing.resume(self.source, self.dest, fetch=fetch))
        self.assertTrue(self.calls[0].endswith('/versions/v7/'), self.calls[0])

    def test_missing_version_preserves_new_submission_path(self):
        def absent(url):
            raise HTTPError(url, 404, 'absent', {}, None)
        self.assertFalse(signing.resume(self.source, self.dest, fetch=absent))
        self.assertFalse(self.dest.exists())

    def test_authentication_and_server_failures_do_not_submit(self):
        for status in [401, 403, 429, 500]:
            def failure(url):
                raise HTTPError(url, status, 'failure', {}, None)
            with self.assertRaises(HTTPError):
                signing.resume(self.source, self.dest, fetch=failure)

    def test_different_contents_rejected(self):
        self.payload = self.zip(changed=True)
        with self.assertRaisesRegex(ValueError, 'different contents'):
            signing.resume(self.source, self.dest, fetch=self.fetch)
        self.assertFalse(self.dest.exists())

    def test_duplicate_signature_entries_rejected(self):
        output = io.BytesIO(self.payload)
        with zipfile.ZipFile(output, 'a') as archive, warnings.catch_warnings():
            warnings.simplefilter('ignore', UserWarning)
            archive.writestr('META-INF/mozilla.rsa', b'another signature')
        with self.assertRaisesRegex(ValueError, 'duplicate ZIP entries'):
            signing.verify_payload(output.getvalue(), self.source)

    def test_pending_approval_is_resumed(self):
        versions = iter([self.version('unreviewed'), self.version()])
        def pending(url):
            return self.payload if url.endswith('.xpi') else next(versions)
        sleeps = []
        self.assertTrue(signing.resume(self.source, self.dest, fetch=pending, sleep=sleeps.append))
        self.assertEqual(sleeps, [10])

    def test_pending_mismatch_rejected_before_waiting(self):
        def mismatch(url):
            return self.zip(changed=True) if url.endswith('.xpi') else self.version('unreviewed')
        with self.assertRaisesRegex(ValueError, 'different contents'):
            signing.resume(self.source, self.dest, fetch=mismatch, sleep=lambda _: self.fail('must not poll'))

    def test_timeout_does_not_submit_or_write(self):
        def pending(url):
            return self.payload if url.endswith('.xpi') else self.version('unreviewed')
        ticks = iter([0, 901])
        with self.assertRaises(TimeoutError):
            signing.resume(self.source, self.dest, fetch=pending, clock=lambda: next(ticks))
        self.assertFalse(self.dest.exists())


class RequestTests(unittest.TestCase):
    def test_jwt_claims_and_signature(self):
        with patch.dict(os.environ, WEB_EXT_API_KEY='test-issuer', WEB_EXT_API_SECRET='test-secret'), \
                patch.object(signing.time, 'time', return_value=1000), \
                patch.object(signing.secrets, 'token_hex', return_value='nonce'):
            token = signing.jwt_token()
        header, payload, signature = token.split('.')
        decode = lambda value: base64.urlsafe_b64decode(value + '=' * (-len(value) % 4))
        self.assertEqual(json.loads(decode(header)), {'alg': 'HS256', 'typ': 'JWT'})
        self.assertEqual(json.loads(decode(payload)),
                         {'iss': 'test-issuer', 'iat': 1000, 'exp': 1060, 'jti': 'nonce'})
        expected = hmac.new(b'test-secret', f'{header}.{payload}'.encode(), hashlib.sha256).digest()
        self.assertEqual(decode(signature), expected)

    def test_authentication_is_limited_to_mozilla_https_requests(self):
        with patch.object(signing, 'jwt_token', return_value='token') as token, \
                patch.object(signing, 'build_opener') as opener:
            opener.return_value.open.return_value.__enter__.return_value.read.return_value = b'response'
            for url, authenticated, expected in [
                ('https://addons.mozilla.org/api/', True, 'JWT token'),
                ('https://addons.mozilla.org/api/', False, None),
                ('https://example.test/addon.xpi', True, None),
            ]:
                self.assertEqual(signing.request(url, authenticated=authenticated), b'response')
                request = opener.return_value.open.call_args.args[0]
                self.assertEqual(request.get_header('Authorization'), expected)
            token.assert_called_once_with()
            opener.reset_mock()
            with self.assertRaisesRegex(ValueError, 'insecure'):
                signing.request('http://addons.mozilla.org/api/')
            opener.assert_not_called()
