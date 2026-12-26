"""Read the package version and verify its five mirrors without reformatting locks."""
import json
import os
from pathlib import Path
import re
import tempfile
import tomllib

ROOT = Path(__file__).resolve().parents[1]
FILES = ('package.json', 'package-lock.json', 'src/desktop/Cargo.toml',
         'src/desktop/Cargo.lock', 'packaging/windows.iss')


def require(value, message):
    if not value:
        raise ValueError(message)


def normalize(value):
    require(re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', value), 'Expected X.Y.Z')
    a, b, c = map(int, value.split('.'))
    require(max(a, b) <= 65535 and c <= 999, 'Windows components exceed 65535 or patch exceeds 999')
    return f'{a}.{b}.{c}'


def unique(pairs):
    require(len(dict(pairs)) == len(pairs), 'Duplicate JSON key')
    return dict(pairs)


def inspect(raw):
    package, lock = [json.loads(raw[name], object_pairs_hook=unique) for name in FILES[:2]]
    version = package['version']
    require(normalize(version) == version, 'Noncanonical version')
    root = lock['packages']['']
    require(package['name'] == lock['name'] == root['name'] == 'xa-charts', 'Wrong npm project')
    require('AssemblyVersion' not in package, 'Ambiguous DevHub version')
    manifest, crates = [tomllib.loads(raw[name].decode()) for name in FILES[2:4]]
    name = 'xa-charts'
    require(manifest['package']['name'] == name, 'Wrong Cargo project')
    crate, = [item for item in crates['package'] if item['name'] == name and 'source' not in item]
    installer, = re.findall(r'(?im)^AppVersion=([^\r\n]+)', raw[FILES[4]].decode())
    require(all(v == version for v in (root['version'], lock['version'], manifest['package']['version'],
                                       crate['version'], installer)), 'Version mismatch, no files changed')
    return version, [package, lock, manifest, crates]


def read(root=ROOT):
    raw = {}
    for name in FILES:
        path = root / name
        require(path.resolve(strict=True) == path and not path.is_symlink(), f'Unsafe path {name}')
        raw[name] = path.read_bytes()
    return raw


def current(root=ROOT):
    return inspect(read(root))[0]


def plan(raw, target):
    old, expected = inspect(raw)
    target = normalize(target)
    patterns = (r'^(  "version": ")', r'^(  "version": "|    "": \{\r?\n      "name": "xa-charts",\r?\n      "version": ")',
                r'(^\[package\]\r?\nname = "xa-charts"\r?\nversion = ")',
                r'(^\[\[package\]\]\r?\nname = "xa-charts"\r?\nversion = ")', r'^(AppVersion=)')
    result = {}
    for i, (name, prefix) in enumerate(zip(FILES, patterns)):
        changed, count = re.subn(prefix + re.escape(old) + (r'(?=")' if i != 4 else r'(?=\r?$)'),
                                 lambda m: m[1] + target, raw[name].decode(), flags=re.M)
        require(count == (2 if i == 1 else 1), f'Unexpected version layout in {name}')
        result[name] = changed.encode()
    expected[0]['version'] = expected[1]['version'] = target
    expected[1]['packages']['']['version'] = expected[2]['package']['version'] = target
    for crate in expected[3]['package']:
        if crate['name'] == 'xa-charts' and 'source' not in crate:
            crate['version'] = target
    require(inspect(result) == (target, expected), 'Unexpected dependency or metadata change')
    return result


def replace(path, data):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as stream:
        temp = Path(stream.name)
        stream.write(data)
        stream.flush()
        os.fsync(stream.fileno())
    try:
        os.replace(temp, path)
    finally:
        temp.unlink(missing_ok=True)


def update(original, target, root=ROOT):
    result = plan(original, target)
    if result == original:
        return
    lock = root / '.version-update.lock'
    with lock.open('xb'):
        pass
    try:
        require(read(root) == original, 'Files changed while awaiting selection')
        with tempfile.TemporaryDirectory(prefix='versions-', dir=root) as tmp:
            for name, data in original.items():
                backup = Path(tmp) / Path(name).name
                backup.write_bytes(data)
                require(backup.read_bytes() == data, 'Backup verification failed')
            written = []
            try:
                for name in reversed(FILES):
                    require((root / name).read_bytes() == original[name], f'Concurrent edit in {name}')
                    replace(root / name, result[name])
                    written.append(name)
                require(read(root) == result, 'Version verification failed')
            except BaseException:
                for name in reversed(written):
                    if (root / name).read_bytes() == result[name]:
                        replace(root / name, original[name])
                raise
    finally:
        lock.unlink()


if __name__ == '__main__':
    print('XA Charts v' + current())
