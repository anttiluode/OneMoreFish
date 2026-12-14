"""Loopback-only local cast for One More Fish. No livestream integration."""
import argparse
import json
import math
from pathlib import Path
import re
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = Path(__file__).resolve().parent
FILES = {'/': 'index.html', '/index.html': 'index.html', '/world.js': 'world.js', '/show.js': 'show.js'}
lock = threading.Lock()
brain = None
mode = 'Offline cast'


def snapped(angle):
    return int(round(math.degrees(angle) / 45)) * 45 % 360


def parse(text, options):
    text = text.split('</think>')[-1].strip().replace('*', '')
    m = re.match(r'^(?:Action\s*:\s*)?([a-z]+)\b(.*)', text, re.I)
    if not m or m[1].upper() not in options:
        return {}
    line = re.sub(r'^(?:SAY|LINE):', '', m[2].strip(' |:,-"'), flags=re.I)
    return dict(action=m[1].upper(), line=line.strip(' "|')[:90])


class Cast:
    def __init__(self, path, device, model):
        import qwen
        import sense
        self.q, self.s = qwen, sense
        self.model, self.tok = qwen.load(model, revision=None if model != qwen.MODEL else qwen.REVISION, device=device)
        self.proj = sense.load_projector(path, self.model.device) if path else None
        self.cache = {}

    def play(self, jobs):
        keys = {(name, snapped(angle)) for j in jobs for name, angle, d in j['local']}
        missing = sorted(keys - self.cache.keys())
        if self.proj and missing:
            items = [(self.s.QUESTIONS['where'].format(obj=n), math.radians(a)) for n, a in missing]
            self.cache.update(zip(missing, self.s.answer(self.model, self.tok, self.proj, items, max_new_tokens=18)))
        prompts = []
        for j in jobs:
            seen = []
            for n, angle, d in j['local']:
                a = snapped(angle)
                line = self.cache.get((n, a), n + ' ' + self.s.PHRASES[a if a <= 180 else a - 360])
                seen.append(f'{line} ({d} m)')
            prompts.append(f"""You are {j['name']}, a Finnish robot, {j['role']}. Finland 2186. Only the fish-powered sauna can recharge your friends after the AI shutdown. Survive to spring. A flat battery means permanent death.
Battery {j['charge']}%. Fish carried {j['fish']}/4. Grid {j['grid']}/100. Blizzard {j['storm']}.
You sense {' '.join(seen) or 'nothing visible'}. Memory {' '.join(j['memory'])}. Heard {j['heard'] or 'silence'}.
HOME delivers fish and recharges. SEARCH finds a new hole. FISH risks another catch. HELP shares charge with {j.get('near')}. FOLLOW trails {j.get('pal')} home.
Choose only from {', '.join(j['opts'])}. Return one line, chosen word first, then | then a dry funny English remark under ten words. Respond to your pal if heard. No explanations.""")
        texts = self.q.reply(self.model, self.tok, prompts, max_new_tokens=36)
        return [parse(t, j['opts']) for t, j in zip(texts, jobs)]


def boot(args):
    global mode, brain
    try:
        paths = [ROOT / 'sense.pt', ROOT.parent / 'MotorCircuitLLM2Claude/results_sense/sense.pt',
                 ROOT.parent / 'MotorCircuitLLM2Claude-main/results_sense/sense.pt', ROOT.parent / 'QwenWarehouse/sense.pt']
        path = args.sense or next((p for p in paths if p.is_file()), None)
        brain = Cast(path, args.device, args.model)
        mode = 'Qwen + sense.pt' if path else 'Qwen + text bearings'
        print(mode, flush=True)
    except Exception:
        import traceback
        traceback.print_exc()
        mode = 'Offline cast • model load failed'


class Handler(BaseHTTPRequestHandler):
    def send(self, data, mime='application/json', code=200):
        if not isinstance(data, bytes):
            data = json.dumps(data).encode()
        self.send_response(code)
        self.send_header('Content-Type', mime + '; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        key = self.path.split('?')[0]
        if key == '/status':
            return self.send(dict(mode=mode, ready=brain is not None))
        if key in FILES:
            file = ROOT / FILES[key]
            return self.send(file.read_bytes(), 'text/html' if file.suffix == '.html' else 'text/javascript')
        self.send_error(404)

    def do_POST(self):
        if self.path != '/think' or self.headers.get_content_type() != 'application/json':
            return self.send_error(400)
        size = int(self.headers.get('Content-Length', '0'))
        if not 0 < size <= 8192:
            return self.send_error(413)
        if not brain or not lock.acquire(False):
            return self.send_error(503)
        try:
            jobs = json.loads(self.rfile.read(size))
            if not isinstance(jobs, list) or not 1 <= len(jobs) <= 4:
                return self.send_error(400)
            self.send(brain.play(jobs))
        except Exception:
            import traceback
            traceback.print_exc()
            self.send_error(500)
        finally:
            lock.release()

    def log_message(self, fmt, *args):
        if args and args[0].startswith('POST'):
            super().log_message(fmt, *args)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--demo', action='store_true')
    parser.add_argument("--open", action="store_true")
    parser.add_argument('--sense', type=Path)
    parser.add_argument('--device', default='auto')
    parser.add_argument('--model', default='Qwen/Qwen3-1.7B')
    parser.add_argument('--port', type=int, default=8017)
    args = parser.parse_args()
    server = ThreadingHTTPServer(('127.0.0.1', args.port), Handler)
    if not args.demo:
        mode = 'Offline cast • loading Qwen'
        threading.Thread(target=boot, args=(args,), daemon=True).start()
    print(f'Open http://127.0.0.1:{args.port}/ in your browser', flush=True)
    if args.open:
        import webbrowser
        webbrowser.open(f"http://127.0.0.1:{args.port}/?loop")
    server.serve_forever()
