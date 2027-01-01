import sys,json
from playwright.sync_api import sync_playwright
from PIL import Image
J='/home/claude/jeu9g/';lib=open('/home/claude/package/build/three.min.js').read()
def F(r):
    u=r.request.url
    if 'three.min' in u:return r.fulfill(body=lib,content_type='text/javascript')
    if 'jeu.test' in u:
        n=u.split('jeu.test/')[1].split('#')[0] or 'index.html'
        return r.fulfill(body=open(J+n).read(),content_type='text/html' if n.endswith('html') else 'text/javascript')
    return r.abort()
shots=[];err=[];import functools;print=functools.partial(print,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':393,'height':800},has_touch=True);pg.set_default_timeout(20000)
    pg.on('console',lambda m:print(m.type,m.text[:700]) if m.type=='error' and 'ERR_FAILED' not in m.text else None);pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:500]))
    pg.route('**/*',F);pg.goto('https://jeu.test/#test')
    def snap(n):pg.screenshot(path=f'/home/claude/tools/g_{n}.png');shots.append(n)
    def T(k=20,dt=.05):pg.evaluate(f"window.rr??=TEST.R.render.bind(TEST.R);for(let i=0;i<{k};i++){{TEST.R.render=i=={k}-1?rr:()=>{{}};TEST.frame({dt})}}")
    A=lambda s:pg.evaluate(s)
    def click(a):
        q=pg.locator(f'[data-a="{a}"]')
        if q.count():return q.first.click()
        k,_,x=a.partition(':');A(f"(()=>{{TEST.ACT['{k}']({json.dumps(x) if x else ''});}})()")
    def nav(t):A(f"TEST.goTo('{t}')");T(6);assert A("TEST.tab")==t,(t,A("TEST.tab"))
    def part(k,t='vehicule'):
        if A("TEST.tab")!=t:nav(t)
        pg.locator(f'[data-a="part:{k}"][aria-pressed=false]').click();T(4)
    def mount():
        while A("TEST.S.eng?.todo.length||0"):pg.locator('[data-a^="mount:"]').first.click()
        pg.wait_for_timeout(850);T(8)
    A("""window.auto=(sec)=>{const D=TEST.D;for(let i=0;i<sec*20;i++){if(document.getElementById('drive').hidden)return 'fini';const r=TEST.RD.at(D.s),b=TEST.RD.at(D.s+D.v*1.5+4),lim=Math.sqrt(6/Math.max(.004,Math.abs(b.cur)));D.th=D.v<lim?1:0;D.br=D.v>lim*1.1?1:0;D.st=Math.max(-1,Math.min(1,-D.u*.8-r.cur*D.v*D.v*.46/(4.8+D.v*.07)));TEST.R.render=i<sec*20-1?()=>{}:rr;TEST.frame(.05)}return [D.s|0,(D.v*3.6)|0,D.e.T|0,D.u.toFixed(1),document.getElementById('pos').textContent].join(' ')};0""")
    T(3);snap('debut');nav('atelier');click('build');T(12);snap('montage');mount()
    nav('essai');T(6);click('ride');pg.wait_for_timeout(4500);T(2);print('essai',A("auto(20)"));snap('route');print(A("auto(260)"));pg.wait_for_timeout(100);T(5)
    nav('atelier');T(5);A("TEST.ACT.pin()");T(25);snap('postit');A("TEST.openTab('');window.t0=TEST.S.t;TEST.S.t=TEST.S.t-TEST.S.t%768+416+32");T(20);snap('nuit');A("TEST.S.t=t0;0");nav('atelier')
    # touche le post-it en 3D, reprend, modifie, annule
    A("TEST.S.draft.velo.c=9;TEST.draw()");print('annuler visible',pg.locator('[data-a=undo]').count());click('undo')
    nav('clients');click('sell:etudiant');T(1700);snap('clients')
    # mobylette
    A("TEST.S.money=9000;TEST.S.done.tient=1;TEST.S.done.pin=1;Object.assign(TEST.S.own,{vide:1,banc:1,tours:1,thermo:1,mesure:1});TEST.fix();0");nav('achats');T(20);snap('achats');click('stage');T(5);nav('atelier');click('frame');A("Object.assign(TEST.S.draft.mob,{cc:101,c:8.5,r:6500,n:3,g:8,d:5});TEST.draw()");click('build');mount()
    part('susp');T(30);snap('mob')
    nav('essai');click('race');pg.wait_for_timeout(4500);T(2);print('course',A("auto(16)"));snap('course');print(A("auto(300)"));pg.wait_for_timeout(100);T(3);print(A("TEST.S.last.race"))
    A('''window.va=(sec)=>{const D=TEST.D,W=TEST.VW;for(let i=0;i<sec*20;i++){if(document.getElementById('drive').hidden)return 'fini';const t=TEST.target()||{x:350,z:560};const q=W.nearRoad(D.x,D.z);let dir=Math.atan2(t.x-D.x,t.z-D.z);if(q){const r=q.r,k=q.k,b=[1,-1].map(s=>{const j=r.loop?(k+s*5+r.N)%r.N:Math.max(0,Math.min(r.N,k+s*5));return r.p[j]});const f=[Math.sin(D.hd),Math.cos(D.hd)];const p=b.map(p=>(p.x-D.x)*f[0]+(p.z-D.z)*f[1]);const g=p[0]>p[1]?b[0]:b[1];dir=Math.atan2(g.x-D.x,g.z-D.z)}let a=dir-D.hd;while(a>Math.PI)a-=6.283;while(a<-Math.PI)a+=6.283;D.st=Math.max(-1,Math.min(1,-a*2.5));D.th=D.v<11?1:0;TEST.R.render=i<sec*20-1?()=>{}:rr;TEST.frame(.05)}return [D.x|0,D.z|0,(D.v*3.6)|0,W.dist(D.x,D.z).toFixed(1),document.getElementById('act').textContent].join(' ')};0''')
    nav('essai');click('roam');pg.wait_for_timeout(3500);T(3);snap('vallee0');pg.click('#act');T(2);print('vallee',A("va(25)"));snap('vallee1');print(A("va(40)"));snap('vallee2')
    A("(()=>{const D=TEST.D,t=TEST.target();D.x=t.x;D.z=t.z;D.v=0;D.th=0;return 0})()");T(8);print('charge',pg.inner_text('#act'));pg.click('#act');T(4);A("(()=>{const D=TEST.D,t=TEST.target();D.x=t.x;D.z=t.z;D.v=0;return 0})()");T(8);snap('livrer');m0=A("TEST.S.money");pg.click('#act');print('gain',A("TEST.S.money")-m0)
    A("(()=>{const D=TEST.D;D.th=0;D.st=0;D.br=1;return 0})()");T(60);print('marche arrière',A("TEST.D.rv.toFixed(2)"));pg.click('#rentrer');pg.wait_for_timeout(200);T(3)
    # usine
    A("TEST.S.sat.mob=2;TEST.S.money=90000;0");nav('achats');click('stage');T(3);nav('atelier');click('frame');A("Object.assign(TEST.S.draft.moto,{cc:330,c:8,r:5800,y:4,g:6});TEST.draw()");click('build');mount();A("TEST.ACT.pin()");T(3);part('caren');T(30);snap('moto')
    nav('essai');click('ride');pg.wait_for_timeout(4500);T(2);print('moto',A("auto(45)"));snap('motoroute');pg.click('#rentrer');pg.wait_for_timeout(100)
    A("TEST.ACT.tbuy()");pg.wait_for_timeout(300);T(5);A("TEST.goTo('bat')");click('ttool:hall');T(3);snap('terrain0');P=lambda x,y:A(f"(()=>{{const p=Terrain.pos({x}+.5,{y}+.5);return TEST.scr(p)}})()")
    a=P(11,12);z=P(15,14);pg.mouse.move(*a[:2]);pg.mouse.down();pg.mouse.move(*z[:2],steps=6);T(2);pg.mouse.up();T(2);print('plan',A("JSON.stringify(TEST.TP)"));click('tbuild');A("TEST.S.t+=400;0");T(50);print('ateliers',A("JSON.stringify((TEST.S.facs||[]).map(F=>[F.nom,F.w,F.h]))"));snap('terrain1')
    nav('poste');T(3);A("document.querySelector('[data-a^=\"fpin:\"]')||document.querySelector('[data-a^=\"gty:\"]').click();0");T(2);A("document.querySelector('[data-a^=\"fpin:\"]').click()");nav('usine');click('fline');T(3);print('avant',A("TEST.S.money|0"));T(4200);A("TEST.openTab('')");T(30);snap('usine');A("TEST.S.fac.e.forEach(e=>{if(e.k!='belt')e.s=.35})");T(3);snap('machinesusees');print('usine',A("JSON.stringify([TEST.S.fac.n,TEST.S.money|0,TEST.S.fac.gain|0,TEST.S.fac.q])"))
    # convoyeur tracé au doigt et machine touchée
    nav('usine');click('fcat:log');click('tool:belt');n0=A("TEST.S.fac.e.length");pg.mouse.move(120,330);pg.mouse.down();[pg.mouse.move(120+i*9,330+i*3) for i in range(12)];pg.mouse.up();print('tapis',A("TEST.S.fac.e.length")-n0);pg.click('#back')
    A("TEST.S.own.hsol=TEST.S.own.hmur=1;TEST.fix();0");T(120);snap('usinepropre')
    # voiture
    A("TEST.S.fac.n=55;TEST.S.money=400000;TEST.S.own.sol=TEST.S.own.murs=TEST.S.own.mob=1;0");nav('achats');T(2);click('stage');click('stage');click('stage');click('stage');T(3);nav('atelier');click('frame');T(2);part('chas');T(20);snap('chassis');part('tole');T(5);snap('matieres');part('forme');T(40);snap('corps')
    bx=pg.locator('#pts button').nth(3).bounding_box();print('point',bx);y=A("TEST.S.draft.auto.p[3]");pg.mouse.move(bx['x']+22,bx['y']+22);pg.mouse.down();pg.mouse.move(bx['x']+22,bx['y']+44,steps=4);pg.mouse.up();print('toit',y,A("TEST.S.draft.auto.p[3]"));
    A("TEST.S.draft.auto.p=[.6,.72,1.05,1.12,.8,.7,.52];Object.assign(TEST.S.draft.auto,{cc:1100,c:8.5,r:6000,g:5.2});TEST.rebuild();TEST.draw()");T(20);snap('corps2');click('build');mount();part('peint');click('col:3');T(30);snap('auto')
    nav('essai');click('race');pg.wait_for_timeout(4500);T(2);print('course auto',A("auto(30)"));snap('autoroute');print(A("auto(300)"));pg.wait_for_timeout(100);T(3);print(A("TEST.S.last.race"),A("TEST.S.stage"),A("document.getElementById('but').textContent"))
    # mode complet : hall agrandi, haut fourneau, voiture en serie
    A("TEST.S.money=400000;TEST.S.eng.set.ar=1;0");nav('atelier');T(3);A("TEST.ACT.pin()");nav('achats');T(2);A("TEST.S.fac.w=26;TEST.S.fac.h=16;Fac.index(TEST.S.fac);TEST.selHall(0);TEST.ACT.buy('hyb')");nav('usine');T(3)
    A('''(()=>{const S=TEST.S,F=S.fac,A=Fac.add,p=S.pins[S.pins.length-1];TEST.ACT.fpin(p.id);A(F,'emb',17,2,0);A(F,'src',21,13,0,'acier');A(F,'rac',18,9,0);A(F,'elec',23,0,0);A(F,'lab',22,5,0);F.eq=[...Array(5).fill("op"),...Array(6).fill("po")].map(x=>Fac.recruit(x));Fac.team(F);return 0})()''')
    T(3600);snap('complete');print('voitures',A("JSON.stringify([TEST.S.fac.n,TEST.S.money|0,TEST.S.fac.e.filter(e=>e.why).map(e=>e.k+':'+e.why)])"))
    nav('essai');click('roam');pg.wait_for_timeout(1500);T(3);print(A("va(30)"));snap('valauto');print('perf',A("[TEST.R.info.render.calls,TEST.R.info.render.triangles].join()"));pg.click('#rentrer');pg.wait_for_timeout(200)
    nav('carnet');T(10);snap('carnet')
    # ancienne sauvegarde
    old={"v":1,"money":88,"rep":2,"t":50,"draft":{"c":8,"r":5000,"f":4,"g":14},"eng":{"id":2,"set":{"c":8,"r":5000,"f":4,"g":14},"real":{"c":8.1,"r":5100,"f":4,"g":14.1},"w":{"p":.1,"k":.1,"b":.1,"h":.1},"km":30,"todo":[],"c":{}},"frame":{"km":60},"book":[{"id":2,"set":{"c":8,"r":5000,"f":4,"g":14},"km":30,"notes":["Essai : ok"]}],"sold":[],"board":["facteur","maraich"],"next":3,"own":{"tours":1},"prest":None,"bench":None,"done":{"monte":1,"essai":1},"n":2}
    print('grille',1) if 0 else print('sauvegarde v7',A('''(()=>{const s=TEST.START();s.stage=3;s.money=5000;const F={w:18,h:12,staff:2,mould:{},set:0,e:[],pin:'z',n:12,dem:1,bad:0,ret:0,gain:0,log:[]};for(const [k,x,y,m] of [['src',0,1,'alu'],['fond',4,1],['tour',8,1]])F.e.push({k,x,y,r:0,s:1,p:0,m,inv:{},out:[]});for(const x of [2,3,6,7])F.e.push({k:'belt',x,y:1,r:0,s:1,p:0,it:[]});s.fac=F;delete s.facs;s.pins=[{id:'z',ty:'moto',v:1,n:'A',set:Sim.full('moto',{}),note:''}];s.park=[];TEST.begin(TEST.upgrade(JSON.parse(JSON.stringify(s))));for(let i=0;i<400;i++)TEST.frame(.05);const m0=TEST.S.money;TEST.goTo('usine');return JSON.stringify([TEST.S.facs.length,TEST.S.fac.e.map(e=>e.pc),TEST.S.ter.b.map(b=>b.k),TEST.S.fac.staff])})()''')) or print('ancienne partie',A("(()=>{TEST.begin(TEST.upgrade("+json.dumps(old)+"));TEST.frame(.05);return [TEST.S.v,TEST.S.money,TEST.S.eng.set.cc,TEST.S.draft.velo.c,TEST.S.book.length].join()})()"))
    pg.goto('about:blank');pg.goto('https://jeu.test/');pg.wait_for_timeout(2500);print('repris',pg.inner_text('#arg'),pg.inner_text('#but'))
    b.close()
n=len(shots);o=Image.new('RGB',(393*6,800*((n+5)//6)))
for i,k in enumerate(shots):o.paste(Image.open(f'/home/claude/tools/g_{k}.png').convert('RGB'),(i%6*393,i//6*800))
o.save('/home/claude/tools/full9.png');print(shots)
