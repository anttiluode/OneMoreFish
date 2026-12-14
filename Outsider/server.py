"""One resident at a time, one shared local model. No audience endpoint."""
import argparse, json, re, threading, traceback, webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

root = Path(__file__).resolve().parent
mode = 'WRITTEN CAST'
model = None
gate = threading.Lock()


def boot(args):
    global mode, model, tok, qwen
    try:
        import os
        mode='IMPORTING TORCH'
        print(mode, flush=True)
        import qwen
        print('Device',qwen.pick_device(args.device),flush=True)
        if args.model==qwen.MODEL:
            from huggingface_hub import snapshot_download
            mode='CHECKING CACHE'
            try:
                cached=snapshot_download(args.model,revision=qwen.REVISION,local_files_only=True)
                if (Path(cached)/'config.json').exists() and list(Path(cached).glob('*.safetensors')):
                    args.model=cached
            except FileNotFoundError:
                pass
            except Exception as exc:
                print('Cache lookup', exc,flush=True)
        mode='DOWNLOADING QWEN' if args.model==qwen.MODEL else 'LOADING WEIGHTS'
        print(mode,args.model,flush=True)
        loaded, tok = qwen.load(args.model, revision=qwen.REVISION if args.model == qwen.MODEL else None, device=args.device)
        model = loaded
        mode = 'QWEN • '+str(model.device).upper()
        print(mode, model.device, flush=True)
    except Exception:
        mode = 'LOAD FAILED • SEE TERMINAL'
        traceback.print_exc()


def clean(raw, name):
    s = re.sub(r'<think>.*?</think>', '', raw, flags=re.S).split('</think>')[-1].strip()
    if '<think>' in s:
        return ''
    s = re.sub(r'^(?:'+re.escape(name)+r'|Answer|Dialogue|Line)\s*:\s*', '', s, flags=re.I)
    s = s.strip(' "\n*“”').split('\n')[0].strip(' "“”')
    if len(s)>135:
        s = s[:132].rsplit(' ',1)[0]+'…'
    return s


def think(job):
    name = job['name']
    base = f"""You are {name}, an adult in a fictional Finnish town with no jobs. {job['bio']}
Your life now: {job['state']}
Recent memories: {job['memory']}
Current location and event: {job['scene']}"""
    options = job.get('options')
    if options:
        prompt = base+'\nPick the most useful or interesting next move. Consider your money, recent experiences and people nearby. Avoid repeating yourself. Return just one option number.\n'+'\n'.join(f'{i+1}. {s}' for i,s in enumerate(options))
        raw = qwen.reply(model,tok,[prompt],max_new_tokens=1)[0]
        m = re.search(r'\b(\d+)\b',raw)
        idx = int(m[1])-1 if m else -1
        print(name,'choice',repr(raw),flush=True)
        return {'index':idx if 0<=idx<len(options) else None}
    prompt = base+f"""
{job['last'] or 'Start a conversation about what just happened.'}
Speak as {name} to {job['to']}. Give just one line in English, 6 to 12 words. Use first person. Answer in your own words with dry Finnish humour. Add a new detail. Never narrate scenery or quote the event."""
    raw = qwen.reply(model,tok,[prompt],max_new_tokens=24, speech=True)[0]
    line = clean(raw,name)
    print(name,'says',repr(raw),'->',repr(line),flush=True)
    return {'line':line}


class Handler(BaseHTTPRequestHandler):
    def send(self,data,mime='application/json'):
        if not isinstance(data,bytes):
            data=json.dumps(data).encode()
        self.send_response(200)
        self.send_header('Content-Type',mime+'; charset=utf-8')
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, fmt, *args):
        if self.path!='/status':
            super().log_message(fmt,*args)

    def do_GET(self):
        path=self.path.split('?')[0]
        if path=='/status':
            return self.send(dict(mode=mode,ready=model is not None))
        file={'/':'index.html','/index.html':'index.html','/map.js':'map.js','/score.js':'score.js','/pixels.js':'pixels.js','/town.js':'town.js','/life.js':'life.js'}.get(path)
        if file:
            return self.send((root/file).read_bytes(),'text/html' if file.endswith('html') else 'text/javascript')
        self.send_error(404)

    def do_POST(self):
        size=int(self.headers.get('Content-Length','0'))
        if self.path!='/think' or self.headers.get_content_type()!='application/json' or not 0<size<=8192:
            return self.send_error(400)
        if model is None or not gate.acquire(False):
            return self.send_error(503)
        try:
            self.send(think(json.loads(self.rfile.read(size))))
        except Exception:
            traceback.print_exc()
            self.send_error(500)
        finally:
            gate.release()


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--open',action='store_true')
    p.add_argument('--demo',action='store_true')
    p.add_argument('--device',default='auto')
    p.add_argument('--model',default='Qwen/Qwen3-1.7B')
    p.add_argument('--port',type=int,default=8018)
    args=p.parse_args()
    http=ThreadingHTTPServer(('127.0.0.1',args.port),Handler)
    if not args.demo:
        mode='LOADING QWEN'
        threading.Thread(target=boot,args=(args,),daemon=True).start()
    url=f'http://127.0.0.1:{args.port}/'
    print(url,flush=True)
    if args.open:
        webbrowser.open(url)
    http.serve_forever()
