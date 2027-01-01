// garde-fou : rouler ne doit jamais changer le poids, le vent ni la tenue d'un véhicule, quels que soient ses réglages
const v=require('vm'),fs=require('fs');v.runInThisContext(fs.readFileSync('/home/claude/jeu9/sim.js','utf8')+';globalThis.Sim=Sim');
let ko=0,n=0;const X=(h,w)=>{const o={};for(let i=0;i<5;i++){o['xh'+i]=h;o['xw'+i]=w}return o};
for(const t in Sim.TYPES)for(const o of [{},X(0,0),X(10,10),{...X(0,5),ot:1,oq:3,dq:1},{...X(10,5),dq:2,bs:3},{bs:4,en:1,em:3,eb:3,pe:10,be:6,wi:7,...X(0,5)},{en:1,ez:2,...X(3,8)}]){
 const s=Sim.norme(Sim.full(t,o));let q=Sim.start(),x=0,m=0;const w=Sim.fresh();q.live=1;const a=Sim.prep(t,s,0),m0=a.m0,cx=a.cx,lt=a.lt;for(let i=0;i<3000;i++){x=Sim.step(t,s,w,q,x,0,0,1,0,.05);m=Math.max(m,x*3.6);Sim.prep(t,s,40);q.bat=1;for(const k in w)if(w[k]!==w[k]||w[k]==null){ko++;console.log('usure',t,k)}else w[k]=0}
 const b=Sim.prep(t,s,0);n++;if(Math.abs(b.m0-m0)>1e-6||Math.abs(b.cx-cx)>1e-9||b.lt!==lt||m0<Sim.TYPES[t].m*.5||m>(t=='sup'||t=='mono'||t=='crea'?345:t=='crem'?300:260)){ko++;console.log('ECHEC',t,JSON.stringify(o),m0.toFixed(1),b.m0.toFixed(1),m.toFixed(0))}else if(process.argv[2])console.log(t,JSON.stringify(o).slice(0,60),m0.toFixed(0),m.toFixed(0))}
console.log('masse',n,'cas,',ko,'écarts');process.exit(ko?1:0);
