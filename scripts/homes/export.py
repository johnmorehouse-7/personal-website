"""Build the standalone land-use essay from the repo root with python3 scripts/homes/export.py."""
from base64 import b64encode
from pathlib import Path
import re
import subprocess
import tempfile


def export(root):
    def url(path, mime):
        return 'data:' + mime + ';base64,' + b64encode((root / path).read_bytes()).decode()

    page = (root / 'homes/index.html').read_text()
    css = Path('assets/homes/story.css').read_text()
    css = re.sub(r'\.\./(fonts/[\w-]+\.woff2)', lambda m: url(m[1], 'font/woff2'), css)
    js = Path('assets/homes/story.js').read_text()
    page = re.sub(r'<link rel="preload"[^>]*>|<meta property="og:image"[^>]*>|<script defer src="[^"]+"></script>', '', page)
    page = re.sub(r'<link rel="stylesheet"[^>]*>', lambda _: '<style>' + css + '</style>', page)
    page = re.sub(r'src="/(homes/[^"]+\.webp)"', lambda m: 'src="' + url(m[1], 'image/webp') + '"', page)
    page = page.replace('href="/"', 'href="https://johnmorehouse.com/"')
    page = page.replace('</body>', '<script>' + js + '</script></body>')
    assert 'src="/' not in page and '<link rel="stylesheet"' not in page
    Path('The-Carbon-Footprint-of-Zoning.html').write_text(page)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as folder:
        subprocess.run(['hugo', '--buildDrafts', '--environment', 'production', '--destination', folder], check=True)
        export(Path(folder))
