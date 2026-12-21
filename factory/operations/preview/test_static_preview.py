import hashlib
import importlib.util
import io
from pathlib import Path
import subprocess
import tarfile
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('preview', Path(__file__).with_name('static-preview.py'))
preview = importlib.util.module_from_spec(spec)
spec.loader.exec_module(preview)


class PreviewTest(unittest.TestCase):
    def test_exact_commit_archive_ignores_dirty_worktree(self):
        with tempfile.TemporaryDirectory() as root:
            def git(*args):
                return subprocess.check_output(['git', *args], cwd=root, stderr=subprocess.PIPE)
            git('init', '-q')
            site = Path(root, 'site')
            site.mkdir()
            (site / 'index.html').write_bytes(b'committed')
            git('add', 'site')
            git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.test', 'commit', '-qm', 'fixture')
            sha = git('rev-parse', 'HEAD').decode().strip()
            (site / 'index.html').write_bytes(b'uncommitted')
            original = subprocess.run
            with patch.object(preview.subprocess, 'run', side_effect=lambda *args, **kw: original(*args, **({"cwd": root} | kw))):
                raw, digest = preview.bundle(sha, 'site')
                self.assertEqual(digest, hashlib.sha256(b'committed').digest())
                with tarfile.open(fileobj=io.BytesIO(raw), mode='r:gz') as tar:
                    self.assertEqual(tar.getnames(), ['index.html', '.well-known/build-sha'])
                    self.assertEqual(tar.extractfile('index.html').read(), b'committed')
                    self.assertEqual(tar.extractfile('.well-known/build-sha').read().strip(), sha.encode())
                with self.assertRaises(ValueError):
                    preview.bundle(sha, '../site')
                with self.assertRaises(ValueError):
                    preview.bundle('main', 'site')
                (site / 'other').symlink_to('index.html')
                git('add', 'site')
                git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.test', 'commit', '-qm', 'symlink')
                with self.assertRaisesRegex(ValueError, 'symlinks'):
                    preview.bundle(git('rev-parse', 'HEAD').decode().strip(), 'site')

    def test_url_binds_exact_preview_namespace(self):
        digest = 'f' * 24
        suffix = '192.0.2.3.sslip.io'
        base = f'https://demo-{digest}.{suffix}/'
        self.assertEqual(preview.preview_host(base, 'demo', suffix), f'prv-demo-{digest}')
        for other in [base.replace('https', 'http'), base + 'x', base + '?x',
                      base.replace('demo', 'prod'), base.replace(suffix, 'vercel.app'),
                      base.replace(suffix, '192.0.2.4.sslip.io'), base.replace('https://', 'https://@')]:
            with self.subTest(other=other), self.assertRaises(ValueError):
                preview.preview_host(other, 'demo', suffix)


if __name__ == '__main__':
    unittest.main()
