# Rival com dois jogadores
import coop
from coop import *
from incursao import AJ
sv=subprocess.Popen(['node',os.environ.get('SERV','/home/claude/rede/servidores.js')],stdout=subprocess.DEVNULL);atexit.register(sv.kill);time.sleep(1)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    A=cel(p,b,'Ana','guardiao',70);B=cel(p,b,'Beto','mago',70)
    for g in(A,B):g.evaluate(AJ);g.evaluate("S.nv=70;S.dia=5;S.c.dicaC2=S.c.dicaT=1;0")
    A.evaluate("S.hora=.2;S.px=99;S.rvs={id:1,d:4,l:[{id:1,p:'orcs',k:2,t:'orc_comandante',ci:['gelo'],li:['gelo'],v:2,d:5,m:0}],f:[]};abreSala()");ate(A,"CO.R&&CO.R.prontas()===2");ok('entrou',entra(B,A.evaluate('CO.cod')))
    ok('visitante vê a lista de rivais',ate(B,"S.rvs?.l.length===1",10));ok('visitante não desafia',B.evaluate("/anfitrião/.test(negaRv(S.rvs.l[0]))"))
    A.evaluate("for(let i=0;i<9&&S.ev?.a?.k!=='rival';i++)desafiaR(1)");ok('desafiado, e o visitante recebe',A.evaluate("S.ev.a?.k==='rival'")and ate(B,"S.ev?.a?.k==='rival'&&S.ev.a.r===1&&rumoEv().n==='Drogmar'",8))
    P="(()=>{const a=S.ev.a;for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)W.garante((a.x>>4)+i,(a.z>>4)+j);J.x=a.x+7.5;J.z=a.z+DZ;J.y=chaoCv(J.x,J.z);J.vy=0;J.imune=1e9})()"
    A.evaluate(P.replace('DZ','.5'));B.evaluate(P.replace('DZ','3.5'));ok('visitante vê o rival com nome e cicatriz',ate(B,"E.some(e=>e.rv&&e.cic&&e.barra.textContent.includes('Drogmar, Rosto Gelado'))",12))
    ok('a fala chega aos dois',ate(B,"RECS.some(r=>r[1].startsWith('Drogmar')&&/“/.test(r[2]))",8)and ate(A,"RECS.some(r=>r[1].startsWith('Drogmar')&&/“/.test(r[2]))",3))
    B.evaluate("J.rel=J.rel||0;aplica(E.find(e=>e.rv),'congelado',4);aplica(E.find(e=>e.rv),'veneno',4)");ok('lição vale para o visitante',ate(A,"tem(E.find(e=>e.rv),'veneno')",5)and not A.evaluate("tem(E.find(e=>e.rv),'congelado')"))
    A.evaluate("const q=E.find(e=>e.rv);avisoR(q.x,q.y,q.z,4,3);0");ok('círculo no chão aparece para os dois',ate(B,"AVR.length>0",5))
    B.evaluate("window.d0=S.din||0;0");A.evaluate("window.d0=S.din||0;morreE(E.find(e=>e.rv));limpaE()");ok('os dois recebem o prêmio final',ate(A,"S.c.rvF===1&&S.din>=d0+40",6)and ate(B,"S.c.rvF===1&&S.din>=d0+40&&conta(S,'alma')===1",10),[A.evaluate("S.din-d0"),B.evaluate("[S.din-d0,S.c.rvF]")])
    ok('e ele vai para os vencidos',ate(B,"S.rvs.f.length===1&&!S.rvs.l.length",8));ok('sem erros',not errs,errs[:4]);print('RESULTADO:',falhas or 'tudo certo')
