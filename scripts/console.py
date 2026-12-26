"""Shared CLI behavior for Windows launchers."""
import ctypes
import os
import subprocess
import sys
from pathlib import Path

interactive = all(s and s.isatty() for s in (sys.stdin, sys.stdout, sys.stderr))
colors = interactive
if os.name == 'nt' and colors:
    kernel = ctypes.windll.kernel32
    handle = kernel.GetStdHandle(-11)
    mode = ctypes.c_uint()
    colors = kernel.GetConsoleMode(handle, ctypes.byref(mode)) and kernel.SetConsoleMode(handle, mode.value | 4)


def report(message, color=33):
    print(f'\033[38;5;{color}m{message}\033[0m' if colors else message, flush=True)


def run(title, command):
    if not colors:
        os.environ.pop('FORCE_COLOR', None)
        os.environ.update(NO_COLOR='1', CARGO_TERM_COLOR='never', npm_config_color='false')
    if os.name == 'nt':
        programs = Path(os.environ.get('ProgramFiles', 'C:/Program Files'))
        os.environ['PATH'] = os.pathsep.join([os.environ.get('PATH',''), str(Path.home()/'.cargo/bin'),
                                              str(programs/'Git/cmd'), str(programs/'nodejs')])
    code = 0
    try:
        report('XA Charts ' + title)
        command()
    except KeyboardInterrupt:
        code = 130
    except subprocess.CalledProcessError as error:
        code = error.returncode
    except SystemExit as error:
        code = error.code if isinstance(error.code, int) else 1
        if isinstance(error.code, str):
            report(error.code, 196)
    except Exception as error:
        report(str(error), 196)
        code = 1
    if code in (130, -1073741510, 3221225786):
        report(title + ' cancelled', 208)
    elif code:
        report(f'{title} failed ({code})', 196)
    else:
        report(title + ' complete', 46)
    if interactive and '--no-pause' not in sys.argv:
        try:
            input('Press Enter to exit...')
        except (EOFError, KeyboardInterrupt):
            pass
    return code
