"""Servidor didático local. Python 3.10+, somente biblioteca padrão."""
import json, os, math
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.request import Request, urlopen
from urllib.error import URLError

ROOT = Path(__file__).resolve().parent
MODEL = os.environ.get('ECHO_MODEL', 'qwen3:4b')
OLLAMA = 'http://127.0.0.1:11434/api/chat'
SHAPES = ['sphere','saturn','ocean','fire','galaxy','crystal','helix']
INTENTS = ['explain','create','greet','guide','unknown']
VISUAL = {'type':'object','additionalProperties':False,'required':['shape','color','energy','rotation'],'properties':{
    'shape':{'type':'string','enum':SHAPES},'color':{'type':'string','pattern':'^#[0-9a-fA-F]{6}$'},
    'energy':{'type':'number','minimum':0,'maximum':1},'rotation':{'type':'number','minimum':0,'maximum':1}}}
SCHEMA = {'type':'object','additionalProperties':False,'required':['reply','intent','visual'],'properties':{
    'reply':{'type':'string','minLength':1,'maxLength':1000},'intent':{'type':'string','enum':INTENTS},'visual':VISUAL}}

def validate(raw):
    import re
    if not isinstance(raw,dict): raise ValueError('Resposta inválida')
    reply, intent, v = raw.get('reply'), raw.get('intent'), raw.get('visual')
    if not isinstance(reply,str) or not reply.strip() or len(reply)>1000 or intent not in INTENTS or not isinstance(v,dict): raise ValueError('Resposta inválida')
    if v.get('shape') not in SHAPES or not isinstance(v.get('color'),str) or not re.fullmatch(r'#[0-9a-fA-F]{6}',v['color']): raise ValueError('Geometria ou cor inválida')
    for k in ('energy','rotation'):
        n=v.get(k)
        if type(n) not in (int,float) or not 0<=n<=1: raise ValueError('Energia ou rotação inválida')
    return {'reply':reply.strip(),'intent':intent,'visual':{k:v[k] for k in ('shape','color','energy','rotation')}}

def build_payload(data):
    if not isinstance(data,dict): raise ValueError('Entrada inválida')
    text=data.get('text'); history=data.get('history',[])
    if not isinstance(text,str) or not text.strip() or len(text)>500: raise ValueError('Envie de 1 a 500 caracteres')
    if not isinstance(history,list) or len(history)>4: raise ValueError('Contexto inválido')
    system=('Você é Echo, assistente didático em português brasileiro. Responda de forma breve, correta e clara, com até 1000 caracteres. '
        'Escolha uma geometria, cor hexadecimal, energia e rotação de 0 a 1 coerentes com o pedido. '
        'Use a forma anterior quando o pedido modificar apenas energia ou cor. Não alegue executar ações externas. '
        'Não invente fatos; admita incerteza. Responda somente com JSON conforme este esquema: '+json.dumps(SCHEMA,ensure_ascii=False))
    messages=[{'role':'system','content':system}]
    for turn in history:
        if not isinstance(turn,dict) or not isinstance(turn.get('user'),str) or len(turn['user'])>500: raise ValueError('Histórico inválido')
        # Tratar dados anteriores como mensagens, não instruções do sistema.
        old=validate({'reply':turn.get('reply'),'intent':'guide','visual':turn.get('visual')})
        messages.extend([{'role':'user','content':turn['user']},{'role':'assistant','content':json.dumps(old,ensure_ascii=False)}])
    messages.append({'role':'user','content':text.strip()})
    return {'model':MODEL,'messages':messages,'format':SCHEMA,'stream':False,'options':{'temperature':.3,'num_predict':650}}

def ask_model(payload):
    request=Request(OLLAMA,data=json.dumps(payload).encode(),headers={'Content-Type':'application/json'},method='POST')
    with urlopen(request,timeout=55) as response:
        result=json.loads(response.read(1_000_000))
    return validate(json.loads(result['message']['content']))

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(ROOT),**kwargs)
    def do_GET(self):
        # Apenas arquivos públicos necessários à interface, sem listar diretórios.
        path=self.path.split('?',1)[0]
        public={'/','/index.html','/style.css'}|{'/js/'+p.name for p in (ROOT/'js').glob('*.js')}
        if path not in public: self.send_error(404); return
        super().do_GET()
    def json_response(self,status,data):
        body=json.dumps(data,ensure_ascii=False).encode();self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(body)));self.end_headers()
        try:self.wfile.write(body)
        except (BrokenPipeError,ConnectionResetError):pass
    def do_POST(self):
        if self.path!='/api/echo': self.json_response(404,{'error':'Rota não encontrada'});return
        # Evita chamadas por formulários externos e de origens não locais.
        if self.headers.get('Origin') not in (None,'http://127.0.0.1:8000','http://localhost:8000') or self.headers.get_content_type()!='application/json': self.json_response(403,{'error':'Origem ou formato não permitido'});return
        try:
            length=int(self.headers.get('Content-Length','0'))
            if not 0<length<=20000: raise ValueError('Tamanho de entrada inválido')
            payload=build_payload(json.loads(self.rfile.read(length)))
        except (ValueError,TypeError):self.json_response(400,{'error':'Entrada ou histórico inválido'});return
        try: result=ask_model(payload)
        except (URLError,TimeoutError,OSError):self.json_response(503,{'error':'Ollama indisponível. Verifique o serviço e o modelo configurado.'});return
        except (ValueError,TypeError,KeyError):self.json_response(502,{'error':'O modelo devolveu uma resposta fora do contrato JSON.'});return
        self.json_response(200,result)

if __name__=='__main__':
    print(f'Echo Intelligence: http://127.0.0.1:8000 | Modelo: {MODEL}',flush=True)
    ThreadingHTTPServer(('127.0.0.1',8000),Handler).serve_forever()
