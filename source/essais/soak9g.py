import sys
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
shots=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':393,'height':800},has_touch=True);pg.set_default_timeout(60000)
    pg.on('console',lambda m:print(m.type,m.text[:500]) if m.type=='error' and 'ERR_FAILED' not in m.text else None);pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:500]))
    pg.route('**/*',F);pg.goto('https://jeu.test/#test');A=pg.evaluate
    def snap(n):pg.screenshot(path=f'/home/claude/tools/w_{n}.png');shots.append(n)
    def T(k=30,dt=.05):A(f"window.rr??=TEST.R.render.bind(TEST.R);for(let i=0;i<{k};i++){{TEST.R.render=i=={k}-1?rr:()=>{{}};TEST.frame({dt})}};TEST.R.render=rr;0")
    click=lambda a:pg.locator(f'[data-a="{a}"]').first.click()
    tag=lambda t:pg.locator('#hots .tag',has_text=t).first.click()
    def dial(dx):
        q=pg.locator('.dial').bounding_box();x=q['x']+q['width']/2;y=q['y']+25;pg.mouse.move(x,y);pg.mouse.down();pg.mouse.move(x+dx,y,steps=6);pg.wait_for_timeout(250);pg.mouse.up();T(12)
    try:
        T();print(A("""(()=>{const s=TEST.S;Object.assign(s,{money:3e6,stage:4});Object.assign(s.done,{monte:1,essai:1,pin:1,vendu:1,tient:1});s.pins.push({id:'x1',ty:'moto',v:3,n:'A',set:Sim.full('moto',{cc:330,r:5800,g:6}),note:''},{id:'x2',ty:'auto',v:4,n:'B',set:Sim.full('auto',{cc:1100,g:5.2}),note:''});TEST.begin(s);TEST.ACT.tbuy();const S=TEST.S,A=TEST.ACT,L=Math.random,log={},c=k=>log[k]=(log[k]||0)+1;S.ter.p=[3,4,5,6,7,8];TEST.R.render=()=>{};
        const build=(k,x,y,w,h)=>{const s0=Terrain.K[k].s||[w,h];if(!Terrain.clear(S.ter,x,y,...s0)||!Terrain.owned(S.ter,x,y,...s0))throw 'place '+k;S.ter.b.push({k,x,y,w:s0[0],h:s0[1],id:++S.ter.n,t0:S.t,t1:S.t+5,pc:0})};build('hall',11,12,5,3);build('hall',16,12,6,3);build('cit',0,12);build('bur',4,12);build('mus',0,14);build('cir',8,7);build('con',15,7);for(const k of ['casse','gare','moulin','marche','ferme','carriere','refuge']){S.biz[k]=1;TEST.lotOf(k)}TEST.lotOf('gare').b.push({k:'hall',x:11,y:13,w:4,h:3,id:70,t0:0,t1:S.t+5,pc:0});for(let i=0;i<400;i++)TEST.frame(.05);
        if(S.facs.length!=3)throw 'ateliers '+S.facs.length;
        for(const [i,pin] of [[0,'x1'],[1,'x1'],[2,'x2']]){TEST.selHall(i);A.fpin(pin);A.fline();}
        TEST.selHall(0);const F0=S.facs[0],F1=S.facs[1];const qd=Fac.add(F0,'qd',17,3,0,'bloc'),qa=Fac.add(F1,'qa',18,3,0,'bloc');for(const F of [F0,F1]){F.eq=[...'aaapppppp'].map(x=>Fac.recruit(x=='a'?'op':'po'));Fac.team(F)}const hist=[];
        for(let i=0;i<16000;i++){for(let j=0;j<3;j++)TEST.frame(.05);
          if(L()<.004){TEST.selHall(L()*S.facs.length|0);c('entrer')}if(L()<.01){const F=S.fac,k=['rac','bac','all','pal-acier','lab','labm','pau','fin','mot','tour','src-acier','belt','elec'][L()*13|0],x=L()*F.w|0,y=L()*F.h|0;const [a,m]=k.split('-');if(Fac.free(F,a,x,y)){TEST.goTo('usine');const e=Fac.add(F,a,x,y,L()*4|0,m);c('pose')}}
          if(L()<.004&&S.fac.e.length>14){const F=S.fac;Fac.remove(F,F.e[F.e.length-1]);TEST.selHall(S.fi);c('retire')}
          if(L()<.01){A[['hire','fire','hirep','firep','agv','robo','fall'][L()*7|0]]();c('equipe')}if(L()<.003)A.fpin(['x1','x2'][L()*2|0]);if(L()<.01)TEST.goTo(['garage','rem','terrain','hall','clients','carnet','achats','bat','poste','usine'][L()*10|0]);if(L()<.012){const A0=L()*15|0;try{if(A0==0)TEST.toSite(['gar','casse','gare','moulin','marche','ferme','carriere','refuge'][L()*8|0]);if(A0==1){const B=S.ter.b.filter(b=>['bur','cit','mus','dep','cen','con','cir','sie'].includes(b.k)&&b.t1<S.t);if(B.length)TEST.enter(B[L()*B.length|0])}if(A0==2&&TEST.INT)A[['ieng','iloy','ifour','iven','ibil','ipub'][['bur','cit','cen','con','mus','sie'].indexOf(TEST.INT.k)]]?.(L()<.5?-1:1);if(A0==3)for(const k in TEST.EXP)A.expo(k);if(A0==4){TEST.goTo('carnet');A.seg('mar')}if(A0==5){A.flux()}if(A0==6){const q=S.rl.findIndex(q=>1);if(q>=0)A.reptake?.(q)}if(A0==7)A.back?.();if(A0==8){A.take((L()*3|0)+':'+(L()<.5?'op':'po'))}if(A0==9&&S.fac.eq?.length)A.zone((L()*S.fac.eq.length|0)+':'+['','mat','comp','veh'][L()*4|0]);if(A0==10&&S.fac.eq?.length)A.role(L()*S.fac.eq.length|0);if(A0==11&&S.fac.eq?.length>8)A.bye(L()*S.fac.eq.length|0);if(A0==12){TEST.goTo('carnet');A.seg(['prj','mar','exp','gaz','cli','def','rech'][L()*7|0])}if(A0==13){A.pal?.()}if(A0==14)TEST.saveNow();c('n'+A0)}catch(e){throw 'action '+A0+' '+(e.stack||e)}}if(i%4000==0)hist.push(Math.round(S.money))}
        TEST.begin(TEST.upgrade(JSON.parse(TEST.pack(TEST.S))));for(let i=0;i<50;i++)TEST.frame(.05);
        return JSON.stringify({log,hist,fin:Math.round(TEST.S.money),n:TEST.S.facs.map(F=>[F.n,F.trips,F.staff,F.e.length]),quai:[qd.out.length,qa.out.length],trs:S.trs.length,ppl:Object.keys(TEST.S.ppl||{}).length,sv:TEST.S.sv,sites:TEST.S.facs.map(F=>F.site),exp:Object.fromEntries(Object.entries(TEST.S.exp).map(([k,v])=>[k,v.g|0])),jobs:TEST.JOBS.length,mar:TEST.S.mar,part:['moto','auto'].map(t=>TEST.share(t)[0].toFixed(2)),err:0})})()"""))
    except Exception as e:print(str(e)[:900]);snap('ECHEC')
    b.close()
n=len(shots)
for z in range(0,n,10):
    L=shots[z:z+10];o=Image.new('RGB',(393*5,1600))
    for i,k in enumerate(L):o.paste(Image.open(f'w_{k}.png').convert('RGB'),(i%5*393,i//5*800))
    o.save(f'ui14_{z//10}.png')
print(shots)
