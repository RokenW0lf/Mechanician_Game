import base64,re,json,hashlib,os
from PIL import Image
J='/home/claude/jeu9/';P='/home/claude/pwa/'
fonts=[('Barlow Semi Condensed',w,f'/tmp/f1/package/files/barlow-semi-condensed-latin-{w}-normal.woff2') for w in (500,600,700)]+[('Caveat',w,f'/tmp/f2/package/files/caveat-latin-{w}-normal.woff2') for w in (600,700)]
h=open(J+'index.html').read()
link=re.search(r'<link href="https://fonts[^>]+>',h).group(0);cdn='three.min.js';assert 'src="charge.js"' in h
# --- application installable
css=''
for n,w,f in fonts:
    b=os.path.basename(f);open(P+b,'wb').write(open(f,'rb').read());css+=f'@font-face{{font-family:"{n}";font-weight:{w};font-display:swap;src:url({b}) format("woff2")}}'
im=Image.open('/home/claude/art/logo.png').convert('RGB');ro=Image.open('/home/claude/art/logo_rond.png').convert('RGB')
for s in (512,192,180,64):im.resize((s,s),Image.LANCZOS).save(P+f'icon-{s}.png',optimize=True)
for s in (512,192):ro.resize((s,s),Image.LANCZOS).save(P+f'icon-rond-{s}.png',optimize=True)
os.path.exists(P+'charge.webp') and os.remove(P+'charge.webp')
json.dump({"name":"Garage","short_name":"Garage","lang":"fr","start_url":"./","scope":"./","display":"standalone","orientation":"any","background_color":"#1c1813","theme_color":"#25282a","icons":[{"src":f"icon-{q}{s}.png","sizes":f"{s}x{s}","type":"image/png","purpose":u} for q,u in (("","any"),("rond-","maskable")) for s in (192,512)]},open(P+'manifest.webmanifest','w'),ensure_ascii=False)
a=h.replace(link,f'<style>{css}</style><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-64.png"><meta name="theme-color" content="#25282a">').replace(cdn,'three.min.js').replace('</body>','<script>if(navigator.serviceWorker){navigator.serviceWorker.addEventListener("controllerchange",()=>dispatchEvent(new Event("maj-prete")));navigator.serviceWorker.register("sw.js").then(r=>addEventListener("visibilitychange",()=>{if(!document.hidden)r.update().catch(()=>{})}))}</script>\n</body>')
open(P+'index.html','w').write(a)
files=sorted(f for f in os.listdir(P) if f!='sw.js');v=hashlib.sha1(b''.join(open(P+f,'rb').read() for f in files)).hexdigest()[:10]
open(P+'sw.js','w').write(f'''/* garde le jeu sur l'appareil : il s'ouvre sans réseau, et se met à jour quand le réseau revient */
const V = 'garage-{v}', F = {json.dumps(['./']+files)};
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, {{ cache: 'reload' }})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('garage-') && x != V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {{ if (e.request.method == 'GET') e.respondWith(caches.open(V).then(c => c.match(e.request, {{ ignoreSearch: true }})).then(r => r || fetch(e.request))); }});
''')
# --- fichier unique
css=''.join(f'@font-face{{font-family:"{n}";font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(f,"rb").read()).decode()}) format("woff2")}}' for n,w,f in fonts)
o=h.replace(link,f'<style>{css}</style>')
L=json.loads(re.search(r'Charge\.lance\((\[.*?\]\])\)',h).group(1))
def txt(n):
    c=open(J+n).read();assert '</script' not in c.replace('<\\/script',''),n;return c
o=o.replace('<script src="charge.js"></script>',''.join(f'<script type="text/plain" data-f="{n}">'+txt(n)+'</script>\n' for n,_ in L)+'<script>'+txt('charge.js')+'</script>')
assert 'src="http' not in o and 'href="http' not in o
open('/home/claude/Garage.html','w').write(o);print('fichier',len(o)//1024,'Ko')
