"""Build the local Windows desktop without changing Git, workspaces or releases."""
import argparse
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from scripts.versions import ROOT, current, require

EXE = ROOT / 'XA Charts.exe'
BINARY = ROOT / 'build/desktop/release/xa-charts.exe'


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def checked_executable(path, version):
    with path.open('rb') as stream:
        require(stream.read(2) == b'MZ', 'Missing executable')
        stream.seek(60)
        stream.seek(int.from_bytes(stream.read(4), 'little'))
        require(stream.read(6) == b'PE\0\0\x64\x86', 'Expected a Windows x64 executable')
    script = '$v=(Get-Item -LiteralPath $env:XA_BINARY).VersionInfo; $v.ProductVersion; $v.FileVersion'
    metadata = subprocess.check_output(['powershell.exe','-NoProfile','-NonInteractive','-Command',script],
                                       text=True, env=dict(os.environ, XA_BINARY=str(path))).splitlines()
    require(len(metadata) == 2 and all(s in (version, version+'.0') for s in metadata),
            f'Unexpected Windows resource versions {metadata!r}')


def compiler_environment():
    env = os.environ.copy()
    flags = env.get('CARGO_ENCODED_RUSTFLAGS')
    args = flags.split('\x1f') if flags else env.get('RUSTFLAGS', '').split()
    # Cargo passes each option separately, including paths containing spaces.
    for folder, label in ((Path.home(), 'home'), (Path.home()/'.cargo', 'cargo'),
                          (Path(env.get('CARGO_HOME') or Path.home()/'.cargo').resolve(), 'cargo'),
                          (ROOT, 'xa-charts')):
        for prefix in dict.fromkeys((str(folder), folder.as_posix())):
            option = f'--remap-path-prefix={prefix}={label}'
            if option not in args:
                args.append(option)
    env['CARGO_ENCODED_RUSTFLAGS'] = '\x1f'.join(args)
    return env


def compile_desktop(offline=False):
    version = current()
    subprocess.run(['node','src/check-install.js'], cwd=ROOT, check=True)
    args = ['cargo','build','--release','--locked','--manifest-path','src/desktop/Cargo.toml',
            '--target-dir','build/desktop']
    if offline:
        args.append('--offline')
    subprocess.run(args, cwd=ROOT, check=True, env=compiler_environment())
    require(version == current(), 'Version changed during compilation')
    checked_executable(BINARY, version)
    return BINARY


def install(binary, before_replace=None):
    require(EXE.resolve() == EXE and not EXE.is_symlink(), 'Linked executable')
    with tempfile.TemporaryDirectory(dir=ROOT, prefix='.desktop-') as tmp:
        new = Path(tmp) / EXE.name
        shutil.copyfile(binary, new)
        require(digest(new) == digest(binary), 'Copy verification failed')
        if before_replace:
            before_replace()
        os.replace(new, EXE)
    print('Updated', EXE)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--offline', action='store_true')
    parser.add_argument('--no-pause', action='store_true')
    args = parser.parse_args()
    install(compile_desktop(args.offline))


if __name__ == '__main__':
    from scripts.console import run
    sys.exit(run('Build', main))
