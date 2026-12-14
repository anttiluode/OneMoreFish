"""Use an existing CUDA environment when available; install nothing."""
import os
from pathlib import Path
import shutil
import subprocess
import sys

def select():
    base = Path(__file__).resolve().parent
    if os.environ.get('OUTSIDER_PYTHON'):
        return os.environ['OUTSIDER_PYTHON']
    candidates = [sys.executable]
    for folder in (base, base.parent, base.parent.parent/'QwenWarehouse', base.parent.parent/'MotorCircuitLLM2Claude'):
        for name in ('.venv','venv'):
            candidates.append(folder/name/'Scripts'/'python.exe')
    path = shutil.which('python')
    if path:
        candidates.append(path)
    fallback = None
    for exe in dict.fromkeys(str(Path(p).absolute()) for p in candidates):
        if not Path(exe).is_file():
            continue
        print('Checking',exe,flush=True)
        try:
            check = subprocess.run([exe,'-c','import torch, transformers, numpy; print("GPU" if torch.cuda.is_available() else "CPU")'],
                                   capture_output=True,timeout=25)
        except (OSError,subprocess.TimeoutExpired):
            continue
        if check.returncode:
            continue
        if check.stdout.strip().endswith(b'GPU'):
            return exe
        fallback = fallback or exe
    print('No CUDA-enabled environment found. Using CPU.', flush=True)
    return fallback or sys.executable

if __name__ == '__main__':
    python = select()
    print('Launching with',python,flush=True)
    sys.exit(subprocess.call([python,'server.py','--open']))
