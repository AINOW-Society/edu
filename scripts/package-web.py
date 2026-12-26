from pathlib import Path
import hashlib
import json
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
NAME = 'AINOW-Literacy-v0.96'
START = ROOT / 'scripts/start.html'
DATE = (2026, 12, 26)
PUBLIC_ROOTS = ('assets', 'edu', 'biz', 'dev')
PUBLIC_FILES = ('index.html', 'landing.css', 'help.html', 'about.html', 'settings.html',
                'manifest.json', 'service-worker.js', 'LICENSE', 'THIRD_PARTY_NOTICES.md')
SKIP = {'tools', 'tests', '__pycache__', 'node_modules'}
PRIVATE = {'android', 'mobile-prototype', '.git', '.codex', '.agents'}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def public_files():
    paths = [ROOT / name for name in PUBLIC_FILES]
    for folder in PUBLIC_ROOTS:
        paths.extend(p for p in (ROOT / folder).rglob('*') if p.is_file()
                     and not any(x.startswith('.') or x in SKIP for x in p.relative_to(ROOT).parts)
                     and not p.is_relative_to(ROOT / 'assets/screenshots')
                     and p.suffix.lower() not in {'.zip', '.pyc', '.bak'})
    return sorted(set(paths))


def layout():
    files = {'app/' + p.relative_to(ROOT).as_posix(): p for p in public_files()}
    files['index.html'] = START
    return dict(sorted(files.items()))


def write_entry(target, name, content):
    entry = zipfile.ZipInfo(name, (*DATE, 0, 0, 0))
    entry.create_system = 3
    entry.compress_type = zipfile.ZIP_DEFLATED
    entry.external_attr = 0o100644 << 16
    target.writestr(entry, content)


def package(files, archive):
    records = {}
    with zipfile.ZipFile(archive, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as target:
        for name, path in files.items():
            assert path.resolve().is_relative_to(ROOT)
            assert not PRIVATE.intersection(path.relative_to(ROOT).parts)
            content = path.read_bytes()
            write_entry(target, name, content)
            records[name] = digest(content)
        write_entry(target, 'app/SHA256SUMS.json', json.dumps(records, indent=2, sort_keys=True) + '\n')
    with zipfile.ZipFile(archive) as check:
        assert check.testzip() is None
        for name, sha in records.items():
            assert digest(check.read(name)) == sha == digest(files[name].read_bytes())
    return {'file': archive.name, 'files': len(records), 'bytes': archive.stat().st_size,
            'sha256': digest(archive.read_bytes()), 'sourceMatch': True, 'crcPassed': True}


def build(out):
    out.mkdir(parents=True, exist_ok=True)
    report = {'version': '0.96', 'date': '%d-%d-%d' % DATE, 'deployed': False,
              'archives': [package(layout(), out / (NAME + '.zip'))]}
    text = json.dumps(report, indent=2) + '\n'
    (out / (NAME + '-checksums.json')).write_text(text, encoding='utf-8')
    return text


def main(args):
    if args == ['--list']:
        return json.dumps({name: path.relative_to(ROOT).as_posix() for name, path in layout().items()})
    if len(args) > 1 or any(arg.startswith('-') for arg in args):
        raise SystemExit('Usage: python scripts/package-web.py [--list | output-folder]')
    return build(Path(args[0]).resolve() if args else ROOT / 'dist')


if __name__ == '__main__':
    print(main(sys.argv[1:]), end='')
