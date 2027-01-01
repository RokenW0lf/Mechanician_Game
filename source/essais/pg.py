import sys,functools,http.server,threading
from playwright.sync_api import sync_playwright
J='/home/claude/jeu9/'
class Q(http.server.SimpleHTTPRequestHandler):
    def do_GET(s):
        if s.path.startswith('/game.js'):
            b=open(J+'game.js').read().replace('window.TEST={','window.EV9 = s => eval(s); window.TEST={',1).encode()
            s.send_response(200);s.send_header('Content-Type','text/javascript');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
        else:super().do_GET()
    def log_message(s,*a):pass
def run(js,port=8141,q='#test'):
    sv=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory=J));threading.Thread(target=sv.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=b.new_page(viewport={'width':393,'height':800});pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:600]))
        pg.goto(f'http://127.0.0.1:{port}/{q}');pg.wait_for_function('window.TEST&&TEST.S',timeout=60000)
        print(pg.evaluate('s=>EV9(s)',js));b.close()
if __name__=='__main__':run(open(sys.argv[1]).read())
