import json
from playwright.sync_api import sync_playwright
lib=open('/home/claude/package/build/three.min.js').read();V='jeu8'
def F(r):
    u=r.request.url
    if 'three.min' in u:return r.fulfill(body=lib,content_type='text/javascript')
    if 'jeu.test' in u:
        n=u.split('jeu.test/')[1].split('#')[0] or 'index.html'
        return r.fulfill(body=open(f'/home/claude/{V}/'+n).read(),content_type='text/html' if n.endswith('html') else 'text/javascript')
    return r.abort()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    def page():
        pg=b.new_page(viewport={'width':393,'height':800},has_touch=True);pg.set_default_timeout(60000);pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:500]));pg.on('console',lambda m:print(m.type,m.text[:500]) if m.type=='error' and 'ERR_FAILED' not in m.text else None);pg.route('**/*',F);pg.goto('https://jeu.test/#test');return pg
    pg=page()
    sv=pg.evaluate("""(()=>{const s=TEST.S;Object.assign(s,{money:500000,stage:4});Object.assign(s.done,{monte:1,essai:1,pin:1,vendu:1,tient:1});s.pins.push({id:'x1',ty:'moto',v:3,n:'A',set:Sim.full('moto',{}),note:''});TEST.begin(s);TEST.R.render=()=>{};TEST.ACT.tbuy();const S=TEST.S;S.ter.b.push({k:'hall',x:11,y:12,w:4,h:3,id:++S.ter.n,t0:0,t1:S.t+1,pc:0},{k:'cit',x:0,y:12,w:3,h:2,id:++S.ter.n,t0:0,t1:S.t+1,pc:0});S.biz.gare=1;for(let i=0;i<60;i++)TEST.frame(.05);TEST.selHall(0);TEST.ACT.fpin('x1');TEST.ACT.fline();for(let i=0;i<14000;i++)TEST.frame(.05);return TEST.pack(TEST.S)})()""");pg.close();V='jeu9';pg=page();A=pg.evaluate
    print('sauvegarde jeu8',len(sv),A("""(sv)=>{TEST.R.render=()=>{};TEST.begin(TEST.upgrade(JSON.parse(sv)));const S=TEST.S,n=S.facs[0].n,m=S.money;for(let i=0;i<9000;i++)TEST.frame(.05);for(const t of ['hall','poste','carnet','clients','achats','usine','atelier','vehicule'])TEST.goTo(t);TEST.toSite('gare');return JSON.stringify([n,S.facs[0].n,m|0,S.money|0,S.facs[0].eq.length,S.rl.map(q=>q.kind),S.ads.length,S.lots])}""",sv))
    print('reparations',A("""()=>{const S=TEST.S,out={};TEST.move?.('garage');S.money=9e6;const run=n=>{for(let i=0;i<n;i++)TEST.frame(.05)};run(10);const seen={};let g=0;for(let r=0;r<260&&g<60;r++){run(300);while(S.rl.length){const q=S.rl[0];if(seen[q.kind+q.ty]){S.rl.shift();continue}seen[q.kind+q.ty]=1;g++;S.frame=S.eng=null;S.park=S.park.slice(0,1);const i=0;TEST.repTake(0);const p=S.frame?.rep?null:S.park.find(p=>p.frame.rep);if(!S.frame?.rep){out['pas pris '+q.kind]=1;break}const e=S.eng,rep=S.frame.rep;for(const k in e.w)e.w[k]=.02;if(rep.r)for(const k in rep.r){e.set[k]=rep.r[k];e.real[k]=rep.r[k]}if(rep.want!=null)S.frame.col=rep.want;S.frame.mud=0;S.t;const m0=S.money;const nrr=(S.rr||[]).length;TEST.repBack();run(1600);const z=(S.rr||[]).find(x=>x.who==rep.who&&x.step);const k=rep.kind+' '+q.ty;out[k]=z?(z.g>0?'payé':'IMPAYÉ ')+' '+(z.m.length>90&&z.g>0?'':z.m):'?'}}return JSON.stringify(out,null,0)}""") if A("!!(TEST.repTake&&TEST.repBack)") else 'non exporté')
    print('projets',A("""()=>{const S=TEST.S,run=n=>{for(let i=0;i<n;i++)TEST.frame(.05)},put=(ty,set)=>{S.ty=ty;S.frame={ty,km:0,col:0x1f5f4a};const q=Sim.full(ty,set);S.eng={ty,id:7,set:q,real:{...q},w:Sim.fresh(),km:0,todo:[],c:{}}};const o=[];for(const p of TEST.PRJ){put(p[1],{});TEST.tryP(p[0]);run(900);o.push(p[0]+':'+(S.prj.ok[p[0]]?'OK':S.prj.m[p[0]]))}const s=TEST.salon();put(s.ty,{});TEST.ACT.salgo();run(900);o.push('salon '+JSON.stringify(S.sal));return o.join(' / ')}"""))
    print('cadence',A("""()=>new Promise(ok=>{const L=[];let last=0;const f=TEST.R.render;const o=requestAnimationFrame;let n=0;const S0=TEST.S.t,t0=performance.now();setTimeout(()=>ok(JSON.stringify({s:(performance.now()-t0)/1000,jeu:TEST.S.t-S0})),3000)})"""),'(boucle coupée en mode test)' )
    b.close()
