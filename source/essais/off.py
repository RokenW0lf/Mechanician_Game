import subprocess,time
from playwright.sync_api import sync_playwright
sv=subprocess.Popen(['python3','-m','http.server','8123','-d','/home/claude/pwa'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=b.new_context(viewport={'width':393,'height':800});pg=c.new_page();pg.on('pageerror',lambda e:print('ERR',e))
    pg.goto('http://localhost:8123/');pg.wait_for_timeout(4000);print('installé',pg.evaluate("navigator.serviceWorker.ready.then(r=>!!r.active)"));pg.click('#hots .tag.go');pg.click('[data-a=build]');pg.wait_for_timeout(500)
    sv.kill();sv.wait();c.set_offline(True);pg.reload();pg.wait_for_timeout(3500);print('sans réseau, serveur arrêté :',pg.inner_text('#arg'),'|',pg.inner_text('#but'),'| police',pg.evaluate("document.fonts.check('700 20px Caveat')"));pg.wait_for_timeout(9000);print('threads installés, hors réseau',pg.evaluate('JSON.stringify(Threads.st)'));pg.screenshot(path='/home/claude/tools/off.png')
    c2=b.new_context(viewport={'width':393,'height':800},offline=True);q=c2.new_page();q.on('pageerror',lambda e:print('ERR',e));q.goto('file:///home/claude/Garage.html');q.wait_for_timeout(3000);q.click('#hots .tag.go');q.click('[data-a=build]');q.wait_for_timeout(400);q.reload();q.wait_for_timeout(2500);print('fichier unique :',q.inner_text('#arg'),'|',q.inner_text('#but'))
finally: sv.kill()
