"""Prepare the offline course assets and serve Wortweg on loopback."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent


def prepare():
    with ZipFile(ROOT / 'course-data.zip') as archive:
        for member in archive.infolist():
            if not re.fullmatch(r'freedict-de-ru\.json|voice-v2/[A-Za-z0-9_]+\.mp3', member.filename):
                raise ValueError(f'Unexpected file {member.filename!r}')
            path = ROOT / member.filename
            if path.is_symlink() or ROOT not in path.resolve().parents:
                raise ValueError('Invalid course path')
            path.parent.mkdir(exist_ok=True)
            path.write_bytes(archive.read(member))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8000)
    parser.add_argument('--extract-only', action='store_true')
    args = parser.parse_args()
    prepare()
    if not args.extract_only:
        handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
        with ThreadingHTTPServer(('127.0.0.1', args.port), handler) as server:
            print(f'Open http://127.0.0.1:{args.port}/', flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
