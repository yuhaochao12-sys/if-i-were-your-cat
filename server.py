from http.cookies import SimpleCookie
import json,secrets,time,sqlite3,datetime,os,pathlib,hashlib
root=pathlib.Path(__file__).resolve().parent/'web'
model=json.loads((root/'model.js').read_text()[12:].strip().rstrip(';'))
def match(x):
    return min(model['cats'],key=lambda k:sum(abs(a-b)*w for a,b,w in zip(x,model['cats'][k],model['w'])))
db=sqlite3.connect(':memory:',check_same_thread=False)
import threading
lock=threading.Lock()
db.executescript('''
create table starts(token text primary key,visitor text,stamp real,cat text);
create table ledger(day text,visitor text,cat text,choice integer,primary key(day,visitor));
create table rate(ip text,stamp real);
''')
def handle(path,data,user,ip,now):
    day=datetime.datetime.utcfromtimestamp(now).date().isoformat()
    month=day[:7]
    total=db.execute('select count(*) from ledger where day like ?',(month+'%',)).fetchone()[0]
    summary=dict(month=month,total=total)
    if path=='/fund':return summary
    db.execute('delete from starts where stamp<?',(now-600,))
    db.execute('delete from rate where stamp<?',(now-60,))
    if db.execute('select count(*) from rate where ip=?',(ip,)).fetchone()[0]>=30:return dict(error='Please wait a minute, then try again.')
    db.execute('insert into rate values(?,?)',(ip,now))
    if path=='/begin':
        x=data.get('answers')
        if type(x)!=list or len(x)!=4 or any(type(i) not in (int,float) or i not in (0,.5,1,1.5,2) for i in x):return dict(error='Invalid answers')
        token=secrets.token_hex(16)
        db.execute('insert into starts values(?,?,?,?)',(token,user,now,match(x)))
        return dict(token=token)
    token=data.get('token')
    choice=data.get('choice')
    row=db.execute('select stamp,cat from starts where token=? and visitor=?',(token,user)).fetchone() if type(token)==str else None
    if not row or type(choice)!=int or choice not in (0,1):return dict(error='Scene expired or already used.',restart=True)
    if now-row[0]<3:return dict(error='Take a moment to read, then try again in three seconds.')
    db.execute('delete from starts where token=?',(token,))
    if total>=500:return dict(summary,message='Fully funded!')
    if db.execute('insert or ignore into ledger values(?,?,?,?)',(day,user,row[1],choice)).rowcount:
        return dict(month=month,total=total+1,message='RM1 unlocked!')
    return dict(summary,message='Already counted today.')
# Run one process. The demo ledger is intentionally volatile.
import hmac,re
from urllib.parse import urlsplit
origin=os.environ.get('PUBLIC_ORIGIN','http://127.0.0.1:48767')
if origin!='http://127.0.0.1:48767' and not re.fullmatch(r'https://[A-Za-z0-9.-]+',origin):
    raise RuntimeError('Use a single HTTPS origin without a trailing slash')
secure=origin.startswith('https://')
key=secrets.token_bytes(32)
assets={'/'+f:((root/f).read_bytes(),mime) for f,mime in [
    ('index.html','text/html'),('style.css','text/css'),('app.js','application/javascript'),('model.js','application/javascript')]}
assets['/']=assets['/index.html']
def application(env,start):
    def send(body=b'',mime='text/plain',status='200 OK',cookie=None):
        headers=[('Content-Type',mime+'; charset=utf-8'),('Content-Length',str(len(body))),
            ('Cache-Control','no-store'),('X-Content-Type-Options','nosniff'),
            ('Referrer-Policy','no-referrer'),('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'")]
        if cookie:headers.append(('Set-Cookie',cookie))
        start(status,headers)
        return [body]
    path=env['PATH_INFO']
    method=env['REQUEST_METHOD']
    if env.get('HTTP_HOST')!=urlsplit(origin).netloc:return send(status='403 Forbidden')
    if method=='GET' and path in assets:return send(*assets[path])
    if method=='GET' and path=='/fund':
        with lock:summary=handle(path,{},'', '',time.time())
        return send(json.dumps(summary).encode(),'application/json')
    if method!='POST' or path not in ('/begin','/claim'):return send(status='404 Not Found')
    if env.get('HTTP_ORIGIN')!=origin or env.get('CONTENT_TYPE')!='application/json':return send(status='403 Forbidden')
    try:
        n=int(env.get('CONTENT_LENGTH') or 0)
        if not 0<n<1024:raise ValueError
        payload=json.loads(env['wsgi.input'].read(n))
        if type(payload)!=dict:raise ValueError
    except (ValueError,RecursionError):return send(status='400 Bad Request')
    def sign(v):return hmac.new(key,v.encode(),hashlib.sha256).hexdigest()
    raw=env.get('HTTP_COOKIE','')
    match_cookie=re.search(r'(?:^|; *)catdemo=([a-f0-9]{32})\.([a-f0-9]{64})(?:;|$)',raw)
    visitor=match_cookie[1] if match_cookie and hmac.compare_digest(sign(match_cookie[1]),match_cookie[2]) else secrets.token_hex(16)
    cookie='catdemo='+visitor+'.'+sign(visitor)+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400'+('; Secure' if secure else '')
    with lock,db:
        now=time.time()
        db.execute('delete from rate where stamp<?',(now-60,))
        if db.execute('select count(*) from rate').fetchone()[0]>=300:
            return send(b'{"error":"Busy. Try again in a minute."}','application/json','429 Too Many Requests')
        result=handle(path,payload,visitor,sign(env.get('REMOTE_ADDR','unknown')),now)
    return send(json.dumps(result).encode(),'application/json',cookie=cookie)
if __name__=='__main__':
    from wsgiref.simple_server import make_server
    if secure:raise RuntimeError('Use a production WSGI runner with HTTPS termination')
    make_server('127.0.0.1',48767,application).serve_forever()
