"""Migrate a closed XA Charts workspace to a fresh side-by-side installation."""
from pathlib import Path
import argparse
import hashlib
import os
import shutil
import sqlite3
import tempfile


def files(folder):
    if not folder.is_dir() or folder.resolve() != folder:
        raise ValueError(f'Expected an unlinked directory at {folder}')
    result = {}
    for item in folder.rglob('*'):
        if item.is_symlink() or item.is_junction() or item.resolve() != item:
            raise ValueError('Linked workspace content')
        if item.is_file():
            with item.open('rb') as f:
                result[item.relative_to(folder)] = hashlib.file_digest(f,'sha256').hexdigest()
    return result


def migrate(old, new):
    if old.is_relative_to(new) or new.is_relative_to(old) or old.resolve()!=old or new.resolve()!=new:
        raise ValueError('Choose two separate installation folders')
    if not all(any((path/entry).is_file() for entry in ('src/server.js','server.js')) for path in (old,new)):
        raise ValueError('Both installations need server.js')
    data = new / 'data'
    if data.exists() or data.is_symlink():
        raise ValueError('Use an unused installation without a data directory')
    original = files(old/'data')
    scripts = files(old/'Indicators')
    bundled = files(new/'Indicators')
    if any(scripts[k] != bundled[k] for k in scripts.keys() & bundled.keys()):
        raise ValueError('Conflicting indicators. Compare and rename custom files in a private copy first.')
    with tempfile.TemporaryDirectory(dir=new) as temp:
        stage = Path(temp)
        copy = stage/'data'
        shutil.copytree(old/'data',copy)
        if files(copy) != original:
            raise ValueError('Workspace changed while copying')
        for db in copy.rglob('*.sqlite'):
            connection = sqlite3.connect(db.as_uri()+'?mode=ro',uri=True)
            try:
                if connection.execute('PRAGMA integrity_check').fetchall()!=[('ok',)]:
                    raise ValueError('Corrupted database')
            finally:
                connection.close()
        extra = scripts.keys()-bundled.keys()
        for k in extra:
            target = stage/'Indicators'/k
            target.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(old/'Indicators'/k,target)
        if files(old/'data')!=original or files(old/'Indicators')!=scripts or files(new/'Indicators')!=bundled:
            raise ValueError('Workspace changed. Close both applications and retry with a fresh copy.')
        installed = []
        try:
            for k in sorted(extra):
                dest = new/'Indicators'/k
                dest.parent.mkdir(parents=True,exist_ok=True)
                (stage/'Indicators'/k).rename(dest)
                installed.append(dest)
            if files(new/'Indicators') != bundled | scripts:
                raise ValueError('Indicator verification failed')
            copy.rename(data)
        except BaseException:
            for path in installed:
                path.unlink()
            raise
    print('Restored workspace and',len(extra),'custom indicator files. Keep your original browser profile and origin.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('old',type=Path)
    parser.add_argument('new',type=Path)
    args = parser.parse_args()
    migrate(args.old.absolute(),args.new.absolute())
