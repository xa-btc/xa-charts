"""Build an unsigned local release from an explicit, extracted source snapshot."""
from pathlib import Path
import argparse
import datetime
import hashlib
import json
import os
import re
import shutil
import subprocess as sp
import sys
import tempfile
import uuid
import zipfile

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from scripts.build import checked_executable, digest, require
from scripts.versions import current

NODE_SHA = 'b1ace379282a421fdd144e7b4b6870bec23daba268f8919e3405b307d7c5500e'
LICENSE = re.compile('license|licence|copying|notice|copyright', re.I)
SECRET = re.compile(rb'(?i)[a-z]:[/\\](?:Users[/\\]|\.AI)|gh[pousr]_[a-z0-9]{22,}|BEGIN [A-Z ]*PRIVATE KEY|discord(?:app)?\.com/api/webhooks/[0-9]|github_pat_[A-Za-z0-9_]{40,}|AKIA[A-Z0-9]{16}')
PRIVATE = re.compile(r'(?i)(^|/)(data|backups|\.runtime|xapr|\.env[^/]*|checks|logs|temp|\.git|\.ssh|staging|operator|target|dist)(/|$)|\.(sqlite.*|log|pem|key|cmd|ps1|pfx|lnk|db)$')
TESTS = {'tests/'+name+'.case.js' for name in ('chart-layouts','health','heatmaps','market-day','provider-matrix','volume-profile')}
OLD_NAME = re.compile(rb'(?i)\bxa[ _-]?charts[ _-]+(?:new|future)\b')


def verify_archive(path, expected):
    with zipfile.ZipFile(path) as z:
        names = z.namelist()
        require(len(names) == len(expected) and set(names) == set(expected),
                'Unexpected, missing or duplicate archive entries in '+path.name)
        for key in names:
            require(hashlib.sha256(z.read(key)).hexdigest() == expected[key],
                    'Archive content mismatch: '+key)


def check_desktop_privacy(path):
    raw = path.read_bytes().lower()
    for prefix in [str(Path.home()), str(ROOT), str(path.parent)]:
        for text in {prefix.lower().replace('\\','/'), prefix.lower().replace('/','\\')}:
            require(all(text.encode(codec) not in raw for codec in ('utf8','utf-16le')),
                    'Private build path in packaged desktop. Check Rust path remapping.')
    require(not re.search(rb'[a-z]:[/\\](?:users|\.ai)[/\\]',raw.replace(b'\0',b'')),
            'Local account or project path in packaged desktop')
    require(not OLD_NAME.search(raw) and not OLD_NAME.search(raw.replace(b'\0',b'')),
            'Obsolete product name in desktop')


def approved(root):
    names = [s[2:] for s in (root/'.gitignore').read_text().splitlines() if s.startswith('!/') and not s.endswith('/')]
    require(len(names) == len(set(s.lower() for s in names)), 'Duplicate or conflicting public path')
    index = root/'src/workspace/lang/index.json'
    require(index.resolve(strict=True)==index and index.is_file(),'Unsafe language index')
    locales = json.loads(index.read_bytes())
    codes = {code for code, _ in locales}
    require(len(codes)==len(locales) and 'en' in codes and
            all(re.fullmatch(r'[a-z]{2,3}(?:-[A-Z][A-Za-z]{1,3})?',code) for code in codes) and
            {f'src/workspace/lang/{code}.json' for code in codes | {'index'}} ==
            {n for n in names if n.startswith('src/workspace/lang/')},
            'Review interface languages before packaging documentation')
    docs = {'docs/workspace.png', 'docs/readme/README.md'}
    docs.update(f'docs/readme/{code}.md' for code in codes if code != 'en')
    docs.update(f'docs/readme/badges/{key}.svg' for key in ('keys','registration','telemetry','cost'))
    require({n for n in names if n.startswith(('docs/','tests/'))} == TESTS | docs,
            'Review translated READMEs, badges, screenshot or tests')
    require(len([n for n in names if n.endswith('.pine')])==69,'Review indicator count')
    for name in names:
        path = root / name
        require(path.is_relative_to(root) and path.relative_to(root).as_posix()==name and '..' not in path.parts
                and path.resolve(strict=True)==path and path.is_file() and not path.is_symlink()
                and not PRIVATE.search(name) and not name.startswith(('runtime/','node_modules/'))
                and not name.endswith('.exe'), 'Unsafe source path '+name)
        raw = path.read_bytes()
        require(not SECRET.search(raw),'Potential private material in '+name)
        require(not OLD_NAME.search(raw),'Obsolete product name in '+name)
        if name.startswith('Indicators/') or name.endswith('.pine'):
            require(name.startswith('Indicators/XA/') and name.endswith('.pine') and
                    not re.search(rb'lux[ -]?algo',raw,re.I),'Unreviewed indicator '+name)
    return {key:digest(root/key) for key in sorted(names)}


def git_check(root, files, relocations=None):
    def paths(*args):
        return set(filter(None,sp.check_output(['git','ls-files','-z',*args],cwd=root).decode().split('\0')))
    tracked = paths()
    new = paths('--others','--exclude-standard')
    # A reviewed move can be unstaged. Preserve the operator's index and check
    # every removed path against its actual destination until Git catches up.
    deleted = paths('--deleted')
    for old in deleted:
        candidates = ['src/'+old, 'scripts/'+old, 'config/'+old]
        if relocations and old in relocations:
            candidates = [relocations[old]]
        require(sum(k in files for k in candidates)==1, 'Unreviewed missing Git path '+old)
    require((tracked - deleted) | new == set(files),'Git file set differs from approved paths')
    require(not paths('--unmerged'), 'Unresolved Git conflicts')
    print('Public files',len(files),'including',len(new),'reviewed unstaged additions')


PENDING = re.compile(r'\b(?:unreleased|unpublished|private release rehearsal|test only)\b',re.I)
HEADING = re.compile(r'\[([0-9]+\.[0-9]+\.[0-9]+)\] - ([0-9]{4}-[0-9]{2}-[0-9]{2})( \(Local baseline\))?')


def blocked(path,line,section,problem,fix):
    title = ''.join(c if c.isprintable() else ' ' for c in section)[:180]
    raise ValueError(f'RELEASE BLOCKED | {problem}\nFile: {path.absolute()}:{line}\n'
                     f'Section: {title}\nFix: {fix}\nRun 2 Prep again before Push.')


def check_markers(path,text,fix):
    section = 'Document start'
    for line,value in enumerate(text.splitlines(),1):
        if value.lstrip().startswith('#'):
            section = value.strip()
        match = PENDING.search(value)
        if match:
            blocked(path,line,section,f'Pending marker "{match[0]}" is not allowed.',fix)


def validate_log(path,version,channel):
    today = datetime.date.today()
    example = f'## [{version}] - {today.isoformat()}'
    fix = f'Use the actual date in YYYY-MM-DD format. Current release example: {example}'
    try:
        text = path.read_text(encoding='utf8')
    except (OSError,UnicodeError):
        blocked(path,1,'Changelog','Missing or unreadable UTF-8 changelog.',fix)
    check_markers(path,text,fix)
    lines = text.splitlines()
    headings = [i for i,line in enumerate(lines) if re.match(r'^\s*##(?:\s|$)',line)]
    if not headings:
        blocked(path,1,'Changelog','No dated release section found.',fix)
    seen, contents, last = set(), set(), None
    for position,index in enumerate(headings):
        section = lines[index]
        def reject(reason):
            blocked(path,index+1,section,reason,fix)
        match = HEADING.fullmatch(section.removeprefix('## ')) if section.startswith('## ') else None
        if not match:
            reject('Missing date or invalid release heading.')
        number, raw_day, baseline = match.groups()
        try:
            day = datetime.date.fromisoformat(raw_day)
        except ValueError:
            reject('Invalid calendar date.')
        if day > today:
            reject('Release date is in the future.')
        if last and day > last:
            reject('Put releases in descending date order.')
        if number in seen:
            reject('Duplicate release version.')
        end = headings[position+1] if position+1<len(headings) else len(lines)
        body = '\n'.join(lines[index+1:end]).strip()
        normalized = ' '.join(body.casefold().split())
        if not normalized or normalized in contents:
            reject('Missing or duplicated release notes. Add the changes for this version.')
        if position==0:
            if number!=version or baseline:
                reject(f'The first entry must describe XA Charts {version}.')
            if channel in ('stable','prerelease') and day!=today:
                reject(f'The release date must match today on this computer ({today.isoformat()}).')
            current_entry = day,body
        seen.add(number)
        contents.add(normalized)
        last=day
    return current_entry


def notes(root, version, channel='development'):
    labels={'development':'Unsigned Windows x64 development build',
            'prerelease':'Unsigned Windows x64 prerelease','stable':'Unsigned Windows x64'}
    day,body=validate_log(root/'CHANGELOG.md',version,channel)
    # Only project-owned release documents on the source allowlist belong to this policy.
    for rule in (root/'.gitignore').read_text(encoding='utf8').splitlines():
        if not rule.startswith('!/') or rule.endswith('/'):
            continue
        name=rule[2:]
        if name=='CHANGELOG.md' or not re.fullmatch(r'change[-_ ]?log(?:\.(?:md|markdown|txt|rst))?',Path(name).name,re.I):
            continue
        path=root/name
        require(path.resolve()==path and path.is_relative_to(root),'Unsafe changelog path')
        validate_log(path,version,channel)
    return f'# XA Charts v{version}\n\n{day} · {labels[channel]}\n\n{body}\n'


def check_dependencies(root):
    # Vendor release formats vary. Never rewrite their history.
    for path in (root/'node_modules').rglob('*'):
        if not re.fullmatch(r'change[-_ ]?log(?:\.(?:md|markdown|txt|rst))?',path.name,re.I) or not path.is_file():
            continue
        require(path.resolve()==path,'Linked dependency changelog')
        text=path.read_text(encoding='utf8')
        fix=f'Review the locked dependency for {path.relative_to(root)} and select a dated release. Do not edit generated files.'
        check_markers(path,text,fix)
        date=re.search(r'\b[0-9]{4}-[0-9]{2}-[0-9]{2}\b',text)
        if not date:
            blocked(path,1,'Dependency changelog','No release date found.',fix)
        try:
            valid=datetime.date.fromisoformat(date[0])<=datetime.date.today()
        except ValueError:
            valid=False
        if not valid:
            blocked(path,text.count('\n',0,date.start())+1,'Dependency changelog','Invalid release date.',fix)


def check_notes(path,expected):
    fix='Regenerate this file from the dated CHANGELOG.md entry with 2 Prep.'
    try:
        text=path.read_text(encoding='utf8')
    except (OSError,UnicodeError):
        blocked(path,1,'Release notes','Missing or unreadable release notes.',fix)
    check_markers(path,text,fix)
    if text!=expected:
        a,b=text.splitlines(),expected.splitlines()
        index=next((i for i,(x,y) in enumerate(zip(a,b)) if x!=y),min(len(a),len(b)))
        title=next((line for line in reversed(a[:index+1]) if line.startswith('#')),b[0])
        blocked(path,index+1,title,'Release notes differ from the dated changelog or selected channel.',fix)


def archive(root, names, dest):
    with zipfile.ZipFile(dest,'x',zipfile.ZIP_DEFLATED,compresslevel=3) as z:
        for key in sorted(names):
            info = zipfile.ZipInfo(key,date_time=(1980,1,1,0,0,0))
            z.writestr(info,(root/key).read_bytes(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=3)


def licenses(source, app):
    records = json.loads((source/'notices/sources.json').read_text())
    extras = set()
    for row in records:
        require(digest(source/'notices'/row['file']) == row['sha256'],'Notice digest mismatch')
        extras.update(row['packages'])
    require((source/'notices/node-LICENSE').stat().st_size>1000,'Missing Node license')
    npm = json.loads((source/'package-lock.json').read_text())['packages']
    for folder,pkg in npm.items():
        if folder:
            require(pkg.get('license') and (folder.removeprefix('node_modules/') in extras or
                    any(LICENSE.match(f.name) for f in (app/folder).iterdir() if f.is_file())),folder)
    meta = json.loads(sp.check_output(['cargo','metadata','--locked','--offline','--format-version','1',
                '--manifest-path','src/desktop/Cargo.toml','--filter-platform','x86_64-pc-windows-msvc'],cwd=source))
    for crate in meta['packages']:
        if not crate['source']:
            continue
        base = Path(crate['manifest_path']).parent
        folder = app/'notices/rust'/(crate['name']+'-'+crate['version'])
        matches = [f for f in base.iterdir() if f.is_file() and LICENSE.match(f.name)]
        require(matches or crate['name'] in extras,'Missing notice '+crate['name'])
        if crate['name']=='epaint_default_fonts':
            matches.extend((base/'fonts').glob('*.txt'))
        for f in matches:
            folder.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(f,folder/f.name)
    return {'npm':len(npm)-1,'cargo':len(meta['packages'])-1,'supplemental':len(records)}


def dependencies(folder):
    # cmd.exe drops an inherited PATH over 8191 characters. npm prepends paths for every parent.
    npm=shutil.which('npm.cmd')
    node=shutil.which('node.exe')
    require(npm and node,'Node and npm are required for packaging.')
    system=Path(os.environ['SystemRoot'])
    env=dict(os.environ,PATH=os.pathsep.join(map(str,(Path(node).parent,Path(npm).parent,system/'System32',system))))
    sp.run([npm,'ci','--no-audit','--no-fund','--offline','--no-bin-links'],cwd=folder,check=True,env=env)


def package(out, work, source_only=False, relocations=None, channel='development'):
    require(channel in ('development','prerelease','stable'),'Unknown channel')
    require(not source_only or channel=='development','Use full packages for releases')
    version = current()
    release = notes(ROOT,version,channel)
    files = approved(ROOT)
    git_check(ROOT,files,relocations)
    label = 'XA-Charts-'+version
    (out/'RELEASE_NOTES.md').write_text(release,encoding='utf8')
    (out/'LICENSE').write_bytes((ROOT/'LICENSE').read_bytes())
    source_zip = out/(label+'-Source.zip')
    archive(ROOT,files,source_zip)
    verify_archive(source_zip,files)
    source = work/'source'
    with zipfile.ZipFile(source_zip) as z:
        require(set(z.namelist())==set(files) and not z.testzip(),'Source ZIP mismatch')
        z.extractall(source)
    require(approved(source)==files,'Extracted source mismatch')
    dependencies(source)
    sp.run([sys.executable,'-B','scripts/build.py','--offline','--no-pause'],cwd=source,check=True)
    exe = source/'XA Charts.exe'
    checked_executable(exe,version)
    check_desktop_privacy(exe)
    stamp = datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    build_id = f'build-{version}-{stamp}-{uuid.uuid4().hex[:12]}'
    manifest = dict(project='xa-charts',version=version,channel=channel,buildId=build_id,
                    architecture='x64',signed=False,
                    sourceOnly=source_only,sourceFiles=files)
    if channel=='development':
        manifest.update(published=False,distribution='Local development build. Use a tagged release for distribution.')
    if not source_only:
        app = work/'portable'
        for name in files:
            p = Path(name)
            if (p.parts[0] in ('Indicators','notices') or name.startswith(('src/public/','src/workspace/')) or
                name in ('LICENSE','package.json','package-lock.json','config/app.json',
                         'config/pine-audit-market.json','scripts/workspace-sources.js') or
                (p.parent == Path('src') and p.suffix == '.js' and p.stem != 'launch')):
                (app/p).parent.mkdir(parents=True,exist_ok=True)
                shutil.copyfile(source/p,app/p)
        shutil.copyfile(exe,app/exe.name)
        node = ROOT/'runtime/node.exe'
        require(node.resolve()==node and digest(node)==NODE_SHA,'Wrong Node runtime')
        (app/'runtime').mkdir()
        shutil.copyfile(node,app/'runtime/node.exe')
        dependencies(app)
        check_dependencies(app)
        sp.run([app/'runtime/node.exe','src/check-install.js'],cwd=app,check=True)
        manifest['notices'] = licenses(source,app)
        paths = [f.relative_to(app).as_posix() for f in app.rglob('*') if f.is_file()]
        for key in paths:
            require((app/key).resolve()==app/key and not PRIVATE.search(key.removeprefix('node_modules/').replace('/dist/','/assets/'))
                    and not key.endswith(('.env','.npmrc')), 'Private payload path '+key)
        payload = {key:digest(app/key) for key in sorted(paths)}
        portable = out/(label+'-Portable-x64.zip')
        archive(app,paths,portable)
        verify_archive(portable,payload)
        iscc = shutil.which('ISCC.exe') or str(Path(os.environ['LOCALAPPDATA'])/'Programs/Inno Setup 6/ISCC.exe')
        sp.run([iscc,'/Q','/DPayload='+str(app),'/DOutput='+str(out),'packaging/windows.iss'],cwd=source,check=True)
        setup = out/(label+'-Setup-x64.exe')
        require(setup.is_file(),'Installer filename mismatch')
        require({f.relative_to(app).as_posix():digest(f) for f in app.rglob('*') if f.is_file()} == payload,
                'Installer inputs changed while compiling')
        manifest['portableFiles'] = payload
        info=sp.check_output(['powershell.exe','-NoProfile','-NonInteractive','-Command',
                             '$v=(Get-Item -LiteralPath $env:XA_SETUP).VersionInfo; $v.ProductVersion.Trim(); $v.FileVersion.Trim()'],
                             env=dict(os.environ,XA_SETUP=str(setup)),text=True).splitlines()
        require(info==[version,version+'.0'],'Unexpected installer version fields')
        manifest['desktopSHA256'] = digest(exe)
    manifest['assets'] = {f.name:digest(f) for f in sorted(out.iterdir(),key=lambda p:p.name)}
    (out/'manifest.json').write_text(json.dumps(manifest,sort_keys=True,indent=2)+'\n')
    (out/'SHA256SUMS.txt').write_text(''.join(digest(f)+'  '+f.name+'\n' for f in sorted(out.iterdir(),key=lambda p:p.name)))
    require(approved(ROOT)==files,'Source changed during packaging')
    return manifest


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source-only',action='store_true')
    args = parser.parse_args()
    dist = ROOT/'dist'
    dist.mkdir(exist_ok=True)
    out = Path(tempfile.mkdtemp(dir=dist,prefix='unsigned-'))
    with tempfile.TemporaryDirectory(dir=dist) as tmp:
        package(out,Path(tmp),args.source_only)
    print(out)
